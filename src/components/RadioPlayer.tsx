import { useEffect, useRef, useState } from 'react'

// Start sound only after a gesture. Use a small generative score so playback
// and interface notes work without downloading or autoplaying a video.
export function RadioPlayer() {
  const [playing, setPlaying] = useState(false)
  const audio = useRef<AudioContext | null>(null)
  useEffect(() => () => { void audio.current?.close() }, [])
  useEffect(() => {
    const ctx = audio.current
    if (!playing || !ctx) return
    let step = 0
    const tone = (frequency: number, gain: number, length: number) => {
      const voice = ctx.createOscillator(), amp = ctx.createGain(), now = ctx.currentTime
      voice.frequency.value = frequency
      amp.gain.setValueAtTime(0, now)
      amp.gain.linearRampToValueAtTime(gain, now + Math.min(.18, length / 8))
      amp.gain.exponentialRampToValueAtTime(.0001, now + length)
      voice.connect(amp).connect(ctx.destination)
      voice.start()
      voice.stop(now + length)
    }
    function beat() {
      const bass = [110, 87.31, 130.81, 98][Math.floor(step / 8) % 4]
      if (!(step % 8)) {
        tone(bass, .075, 5)
        tone(bass * 1.5, .04, 4)
      }
      tone([330, 494, 660, 440, 523.25, 392, 293.66, 440][step % 8], .022, 2.3)
      step++
    }
    const chime = () => tone(660 * (1 + step % 3 / 4), .045, .48)
    beat()
    const id = window.setInterval(beat, 540)
    addEventListener('bajo:chime', chime)
    return () => {
      clearInterval(id)
      removeEventListener('bajo:chime', chime)
    }
  }, [playing])
  async function toggle() {
    const ctx = audio.current ??= new AudioContext()
    if (playing) await ctx.suspend()
    else await ctx.resume()
    setPlaying(ctx.state === 'running')
  }
  return <button className="sound" aria-pressed={playing} onClick={toggle} aria-label="Ambient sound">
    <span aria-hidden="true" className="levels">{[5, 11, 18, 9, 15, 6].map(h => <i key={h} style={{ height: h, animationDelay: -h / 10 + 's' }} />)}</span>
    Sound {playing ? 'on' : 'off'}
  </button>
}
