# Vijay Singh · Three.js portfolio

On Windows, double-click **Open Portfolio.cmd** to serve the local production build and open it in your browser. Keep the preview window open while you use the site. If the server is unavailable, the launcher opens the portable HTML copy when present.

Use Node 22.15 or later. Run `npm ci` in this directory, then `npm run dev` for the local site. The default address is `http://127.0.0.1:3000`.

## Try it

- Scroll either way to move through the orbit trails. The models bank at the edges of the viewport and face forward in the reading area. A mouse also shifts the stars and the hero layers. System reduced motion disables the scroll choreography.
- Drag Bajo, tap for expressions, or focus the robot and use the left and right arrow keys.
- Move the pointer across Vijay Singh or tap a letter on a phone. Nearby letters lift and tilt toward the pointer, sending a wave through both words.
- Press P near the top of the page for Play mode. Choose a finish, press 1–4 for animations, or press Escape to leave.
- Open Orbit Run to collect rings for 30 seconds. Steer with a pointer, touch, WASD or the arrow keys. The best score and theme stay in local storage.
- Choose a project under Selected work. Move the pointer over the model or select Explode view to separate the layers.
- In About, choose Backend, Data or Tools to change the workstation screen. In Experience, choose an employer to visit its miniature world.
- Drag either scene to spin it. Tap to advance or focus it and use the arrow keys. Hold the model or the space bar to reveal a pixel heart or boost the rocket.
- At Contact, drag the courier, hold to fly or tap to change the seal. The three lights respond to field focus and validity. The scene receives no form text.
- Trace the footer name to send a wave through the letters. Tap it or use Enter to flip the name and cycle through the finishes.

## Builds and checks

- `npm run build` outputs the web version to `dist`. Serve it from the origin root with a fallback to `index.html` for the privacy and terms routes.
- `npm run build:portable` writes `preview/Vijay-Singh-Portfolio.html`. Open the file directly. This version embeds the fonts, graphics, scripts and résumé and hides camera mirroring. The activity calendar and form delivery still need internet access.
- `npm test` checks mesh data, gallery layers, game timing, scoring and input cleanup.
- `npm run test:mobile` reruns the checks with a simulated four-core phone profile. The suite also checks adaptive resolution, scroll interruption and clearance between the wax and each moving stamp. These are offline checks, independent of browser or device frame-rate measurements.
- `npm run lint` runs the TypeScript compiler without emitting files.
- `npm run poster` rebuilds the non-WebGL robot poster using the same geometry and a CPU renderer.
- `npm run poster -- --crawler` renders the NDL Scraper fallback. Substitute `--delivery`, `--market` or `--municipal` for the other models. Add `--exploded` to inspect a separated view in `preview/`.
- The profile poster flags are `--backend`, `--data`, `--tools`, `--code`, `--retail`, `--civic`, `--health` and `--chat`. Add `--held` to render a press-and-hold preview.
- Use `--heart`, `--star`, `--bolt` or `--sent` for the contact seals and `--signature` for the wide footer wordmark.
- Add `--transition` to a seal command to inspect the midpoint of its tap animation in `preview/`.

## Source guide

Portfolio content is in `src/components/Work.tsx`, `About/Bento.tsx`, `Experience.tsx` and `Footer.tsx`. The original résumé is in `public/Vijay_Singh_Resume.pdf`. The contact form still sends submissions through FormSubmit.

The renderer, model builder and materials are in `src/scene`. Fixed pieces are batched by joint. Each canvas starts when visible and pauses offscreen or in a hidden tab. Project models, the profile scenes, the game and the GitHub calendar load on demand. About and Experience also rest after five seconds of inactivity. Automatic movement follows the system reduced-motion preference.

Small screens use simpler geometry and a lower resolution ceiling. On devices reporting four or fewer logical processors or at most 4 GB of memory, the renderer uses a lighter shader and smaller buffers. Repeated slow frames reduce resolution, and a sustained recovery brings it back up. Touch scrolling stays native. Section links and discrete wheel steps ease to their destination and stop on direct input.

`src/components/Journey.tsx` measures section positions on resize and schedules frames for native scroll and pointer input. `src/scene/travel.ts` drives the model turns. `src/scene/orbits.ts` draws the shared background with a smaller particle count and pixel budget on compact screens. The background loop sleeps when the view settles.

Camera mirroring requires HTTPS or localhost and a user gesture in Play mode. MediaPipe loads its runtime from jsDelivr and its model from the site. Frames are processed locally. Leaving Play mode, starting a game or switching tabs stops the stream.
