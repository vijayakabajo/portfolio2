import { useEffect, useRef, useState } from 'react'
import type { FaceLandmarker } from '@mediapipe/tasks-vision'
import type { Pilot } from '../scene/pilot'

type Point = { x: number, y: number }
type Calibration = { center: number | null, inverted: boolean }

// Project the nose onto the eye-to-chin line in camera pixels. This fraction
// increases on a downward nod and stays stable with distance and head roll.
function noseHeight(points: Point[], aspect: number) {
  const left = points[33], right = points[263], nose = points[1], chin = points[152]
  if (!left || !right || !nose || !chin) return null
  const x = (left.x + right.x) / 2, y = (left.y + right.y) / 2
  const dx = (chin.x - x) * aspect, dy = chin.y - y
  const lengthSq = dx*dx + dy*dy
  if (lengthSq < 1e-6) return null
  return ((nose.x - x) * aspect * dx + (nose.y - y) * dy) / lengthSq
}

export function facePose(pose: ArrayLike<number>, points: Point[], aspect: number, calibration: Calibration): NonNullable<Pilot['face']> {
  const height = noseHeight(points, aspect)
  let pitch = 0
  if (height !== null) {
    calibration.center ??= height
    const delta = height - calibration.center
    // Ignore tiny landmark jitter around the neutral position.
    pitch = Math.sign(delta) * Math.max(0, Math.abs(delta) - .006) * 3.5
  }
  return {
    pitch: calibration.inverted ? -pitch : pitch,
    yaw: Math.atan2(pose[8],pose[10]),
    roll: -Math.atan2(pose[4],pose[0])
  }
}

// Allocate the camera and model only after an explicit request. Never keep
// tracks open when the user leaves the scene or switches away from this tab.
export function useFaceTracking(pilot: Pilot, enabled: boolean) {
  const [status, setStatus] = useState<'off'|'starting'|'on'|'failed'>('off')
  const [inverted, setInverted] = useState(() => {
    try { return localStorage.getItem('bajo-invert-y') === 'true' } catch { return false }
  })
  const calibration = useRef<Calibration>({center:null, inverted})
  function invert() {
    const next = !calibration.current.inverted
    calibration.current.inverted = next
    setInverted(next)
    try { localStorage.setItem('bajo-invert-y', String(next)) } catch { /* Storage is optional. */ }
  }
  function center() { calibration.current.center = null }
  const requested = status === 'starting' || status === 'on'
  useEffect(() => {
    if (!enabled || !requested) {
      if (!enabled) setStatus('off')
      return
    }
    calibration.current.center = null
    const video = document.createElement('video')
    video.muted = true
    video.playsInline = true
    let stopped = false, timer = 0, previous = -1
    let model: FaceLandmarker | undefined, stream: MediaStream | undefined
    function stop() {
      stopped = true
      clearTimeout(timer)
      stream?.getTracks().forEach(track => track.stop())
      video.srcObject = null
      model?.close()
      model = undefined
      pilot.face = null
    }
    function sample() {
      if (stopped || !model) return
      if (video.readyState >= 2 && video.currentTime !== previous) {
        previous = video.currentTime
        const result = model.detectForVideo(video,performance.now())
        const pose = result.facialTransformationMatrixes?.[0]?.data
        const points = result.faceLandmarks[0]
        pilot.face = pose && points ? facePose(pose, points, video.videoWidth/video.videoHeight, calibration.current) : null
        pilot.wake?.()
      }
      timer = window.setTimeout(sample, 65)
    }
    async function start() {
      try {
        stream = await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:320,height:240},audio:false})
        if (stopped) return stop()
        video.srcObject = stream
        await video.play()
        const { FaceLandmarker, FilesetResolver } = await import('@mediapipe/tasks-vision')
        const vision = await FilesetResolver.forVisionTasks('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.17/wasm')
        if (stopped) return
        model = await FaceLandmarker.createFromOptions(vision, {
          baseOptions:{modelAssetPath:'/models/face_landmarker.task'},
          outputFacialTransformationMatrixes:true, runningMode:'VIDEO', numFaces:1
        })
        if (stopped) return stop()
        setStatus('on')
        sample()
      } catch {
        if (!stopped) setStatus('failed')
        stop()
      }
    }
    const off = () => { if (document.hidden) setStatus('off') }
    document.addEventListener('visibilitychange',off)
    start()
    return () => { document.removeEventListener('visibilitychange',off); stop() }
  }, [enabled, requested, pilot])
  return {status, center, invert, inverted, toggle: () => setStatus(requested ? 'off' : 'starting')}
}
