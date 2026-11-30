# 04 · Motion

There is one piece of motion the visitor didn't ask for: the hero path, once. Everything else moves only in response to something the visitor did.

## The one moment: the hero path

Plays once when the diagram is 40% visible. Never loops, never replays on scroll.

| Time | Stage | What changes |
|---|---|---|
| 0 ms | Discover | Path drawn to the identity node |
| 700 ms | Trace | Path drawn to the API |
| 1500 ms | Validate | Path crosses the boundary into Data. "Boundary crossed" appears in risk red |
| 2500 ms | Fix | The octagon stamps onto the boundary (scale 1.6 → 1, slight overshoot, 380 ms). The segment past the boundary fades to a dashed ghost |
| 3200 ms | Verify | The cyan retest line draws over the same route and ends at the octagon. "Retest: the path stops at the control" |

Total 3.2 s plus the last 900 ms draw. v1's sequence rests for about 11.6 s before it finishes.

Implementation:
- CSS only: `stroke-dasharray` and `stroke-dashoffset` transitions, opacity and transform. Path lengths come from `getTotalLength()` once, written to a `--len` custom property.
- A `data-stage` attribute on the `<figure>` drives everything. The controller is an `IntersectionObserver`, five `setTimeout`s and the stepper's click handlers.
- Any stepper click clears the timers and shows that stage.
- The server-rendered markup is the final state (no `data-stage`), so no JavaScript, slow JavaScript and reduced motion all show the complete story. Only the client sets stage 0 before playing, and only when it is about to play. That avoids a flash of an empty diagram.

## Interaction motion

| Interaction | Motion | Duration |
|---|---|---|
| Button hover / press | Fill color; shape scales to 0.97 on press | 160 ms |
| Link hover | Underline color to orange | 160 ms |
| Index row hover / focus | 2 px orange line draws left to right along the bottom | 240 ms |
| Services menu open | Panel opacity 0 → 1 and translate 4 px | 160 ms |
| Mobile menu open | Dialog slides 8 px from the top and fades | 200 ms |
| Stepper stage change | Path transitions as above | 220–900 ms |
| Form submit | Button shows "Sending…"; on success the panel content is replaced, no animation | — |

Easing: `cubic-bezier(.2, .8, .2, 1)` for everything except the octagon stamp, which uses `cubic-bezier(.3, 1.5, .5, 1)` for its small overshoot.

## Not in v2
- Scroll reveals on sections (v1's `Reveal`). They delay content and read as template. Removing them also drops framer-motion from public pages.
- Parallax, scroll-linked animation, marquees, cursor effects, ambient loops.
- Page transitions.

## Reduced motion
`@media (prefers-reduced-motion: reduce)` sets transition and animation durations to 0, and the controller does not autoplay. The stepper still works; states change instantly.
