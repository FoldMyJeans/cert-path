# Motion spec (round 6, 2026-12-05)

Motion explains what changed. It never decorates. If removing an animation loses no meaning, remove it.

## Thesis
- **Focal moment: the build.** When the player builds a part, its dashed outline draws into a solid line, then the link into it draws, then data flows through it. When the first packet arrives, the part tints and starts showing throughput ("1.2k rows/s"). The reward is proof the system works. There is no confetti anywhere.
- **Continuity:** the player's system carries across screens. The pipeline on Build is the same object on Level complete and on Ottero's cloud.
- **Feedback:** every click gets an answer within 150 ms. A right pick turns green and draws its check. A wrong pick turns amber and shows its consequence. Nothing shakes and nothing buzzes.
- **Budget:** loops run only where data flows (packets), stop when off screen, when the tab is hidden, or when the player pauses them, and never exceed 12 packets in one diagram.

## Tokens
| Token | Value | Use |
|---|---|---|
| `--t-instant` | 100 ms | button press, word highlight |
| `--t-quick` | 150 ms | option select, hover, colour |
| `--t-base` | 250 ms | panel reveal, chip, card answer, link draw |
| `--t-layout` | 300 ms | screen change |
| `--t-move` | 400 ms | node moves, bar resize |
| `--t-focal` | 600 ms | a part's outline drawing solid |
| `--ease-out` | `cubic-bezier(0.16, 1, 0.3, 1)` | everything that arrives |
| `--ease-draw` | `cubic-bezier(0.65, 0, 0.35, 1)` | outline and link draws only, so the draw reads as one even stroke |
| `--ease-in` | `cubic-bezier(0.4, 0, 1, 1)` | everything that leaves, at 70% of the entrance time |
| packets | linear, 120 px/s | each trip between 1.2 s and 4 s, whatever the link length |

Focus rings appear at once (0 ms), never animated. No bounce, no elastic, no spring overshoot.

## Catalogue
| Moment | What moves | Timing | Reduced motion |
|---|---|---|---|
| Build a part (Level, Launch, Onboarding, Complete) | Solid outline draws over the dashed one, the link draws, packets start. When the first packet arrives the part tints `#E8F0FD` and keeps it, and a throughput readout appears | Outline 600 ms `--ease-draw`, link 250 ms after, packets at 850 ms, tint 250 ms on arrival | Solid crossfades over dashed in 250 ms, tint and readout appear together. Packets become static dots with a chevron mid link for direction |
| Packets (any diagram where data flows) | Dots travel along built links | 120 px/s, linear, loop | Static dots and a direction chevron. A shared subscription shows dots on both branches with a count label instead of alternation. A dropped message is a red dot labelled "dropped" |
| Node moves (Onboarding fix, Ottero's cloud) | Its links fade out in 100 ms, the node translates to its new place, then the links redraw | 100 ms, then 400 ms `--ease-out` translate only (never scale), then 250 ms draw | Old spot fades out and the new one fades in, 150 ms. The destination keeps a 2 px blue outline for 1 s |
| Right pick | Border and fill to green, check draws | 150 ms colour, 250 ms check | Colour change only |
| Wrong pick | Card to amber, consequence panel rises 8 px and fades in. The right answer's outline turns green after the consequence has been read | 150 ms colour, 250 ms panel at 150 ms, answer colour at 1000 ms | Fades only, same order |
| Clue word found | Highlight fills from the left | 150 ms | Colour change only |
| Incident resolved | Hot worker bar shrinks to normal and turns green, chip appears | 400 ms bar, chip 250 ms after | Bars crossfade, chip fades |
| Incident dot | Two pulses on arrival, then still | 2 × 900 ms | Still dot |
| Recall answer | Answer area reveals downward (clip) | 250 ms | Fade |
| Launch checks | Checks resolve one at a time, then the live map goes solid green | 250 ms apart, 1 s total | All resolve together, 200 ms fade |
| Launch dot strip | Dots appear left to right, your ring last | 600 ms total, capped | Appear together |
| Progress and streak | Bar grows, day number rolls up, flame swells once | 300 ms bar, 400 ms roll | Number crossfades, flame still |
| Speech bubble | Fades in, rises 4 px | 200 ms | Fade only |
| Screen change (path to level) | Level node expands into the level screen (view transition) | 300 ms | Crossfade 150 ms |

## Control and accessibility
- **Pause flow.** Every diagram with packets has a 44 px "Pause flow" button (`aria-pressed`) in its top right corner. Packets run more than 5 seconds next to content being read, so this is required (WCAG 2.2.2), not optional.
- **Motion setting.** Settings has Motion: Match system, Reduced, Full. Saved per player. Reduced and the system setting give the reduced column above, and also stop packets.
- **Announce what motion shows.** One `aria-live="polite"` region per screen. Examples: "BigQuery built. Data flows from Dataflow to BigQuery." "Not quite. The dashboard is 59 minutes behind. Correct: Storage Write API." "4 of 4 checks passed. Live map is green." Launch checks are announced once as a summary, not row by row.
- **Focus.** Focus stays on the clicked control during a sequence. Controls never wait for an animation to finish. After a screen change, focus moves to the screen's `h1` (`tabindex="-1"`).
- **Flashing.** Nothing flashes more than 3 times a second. The incident pulse is the only repeating highlight and stops after two.

## Never
- Confetti, fireworks, coins, or particle bursts.
- Shake on a wrong answer. A miss is information, not punishment.
- Typing effects on character lines. They make the player wait.
- Page load choreography, scroll reveals, parallax.
- Infinite loops other than packets.
- Sound by default. Sound is opt in and off until the player turns it on.

## Build notes
- Animate `transform`, `opacity`, `stroke-dashoffset` and colours only. Never `width`, `height`, `top` or `left`. The onboarding mockup slides nodes with `left` and `top`; the real build uses translate plus the link fade and redraw above, because SVG links do not follow a transformed node.
- Packets are SVG circles that follow the link's own geometry, with `<animateMotion><mpath href="#link-id"/>` or `getPointAtLength`, so they scale with the diagram. Do not copy link paths into CSS `offset-path` strings: those are screen pixels and do not scale with a `viewBox`. Pause with `svg.pauseAnimations()` or by stopping the frame loop.
- Pause loops with IntersectionObserver and `visibilitychange`.
- Content is visible in its end state if scripts fail. Animations start from the opposite state only after the element is mounted.
- Interrupting is safe: a second click on a replayed moment jumps to the end state, it does not queue.
- The canvas board "Motion" replays each moment, with a reduced motion toggle. It uses CSS `offset-path` for its one fixed size demo only.
