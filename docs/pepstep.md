# Pepstep design notes

## The player’s first minute

A player should be able to recognize their pal, see how the week is going and record a workout on the first screen. The demo shows Riff, an experienced skater, with sample sessions. A new account starts at level 1 and chooses a name, character, rendering style and build. The first workout brings a move to try immediately. Tap Play to revisit learned moves, share a snack or rest. Tap the name to see which activities changed the character and where the next unlock comes from.

## What informed the design

These comparisons use public product descriptions and support pages. They do not represent hands-on trials or user research.

| Product                                                                                                                                                                                                                                    | Useful precedent                                         | Pepstep decision                                                                                                                |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| [Step Pals](https://apps.apple.com/us/app/step-pals-walking-app/id6747041627)                                                                                                                                                              | Daily activity keeps a virtual pet alive.                | A workout feeds a relationship. Rest days never hurt the pal.                                                                   |
| [Finch shops](https://help.finchcare.com/hc/en-us/articles/37935977276813-Shops-in-Finch-Outfits-Travel-and-More) and [currencies](https://help.finchcare.com/hc/en-us/articles/37780134479757-Energy-vs-Rainbow-Stones)                   | Character outfits and environments give long-term goals. | Coins buy specific pieces. Training milestones teach moves and unlock special items. Preview a complete look before committing. |
| [Walkr](https://apps.apple.com/us/app/walkr-gamified-fitness-walk/id834805518)                                                                                                                                                             | Walking fuels another activity.                          | Each distinct training date gives one snack, which can be saved. Three shared snacks teach a 360 spin.                          |
| [Wokamon](https://apps.apple.com/us/app/wokamon-pedometer-tamagotchi/id686364904)                                                                                                                                                          | Activity grows and outfits a creature.                   | Strength, endurance and agility each lead to a distinct movement and look.                                                      |
| [Widgetable](https://apps.apple.com/ie/app/widgetable-bff-on-your-screen/id1641107226)                                                                                                                                                     | Friends can care for a pet together.                     | Each athlete owns their pal. Friends can inspect each other’s outfits and see explicitly shared sessions.                       |
| [Pikmin Bloom weekly challenges](https://niantic.helpshift.com/hc/en/23-pikmin-bloom/faq/3404-weekly-challenges/) and [Strava group challenges](https://support.strava.com/en-us/articles/15401736-how-do-group-challenges-work-on-strava) | Groups can work toward one target.                       | Clubs combine active dates. A short walk counts as much toward the team target as a long run.                                   |

## Three experiments and the critique

The [early motion sketches](http://127.0.0.1:5173/lab.html?early) compare a flat arcade character, a round toy athlete and a sketchbook pet. The toy had a readable face but looked too young and its short legs limited the range of poses. The sketchbook direction suggested care, but made the connection to training less obvious. The arcade setting gave the sports gear, sneakers and movement a shared context. A skeleton was useful for testing the art direction. It remains an optional character.

The second comparison held the raccoon, clothing and pose constant across pixel arcade, comic ink and low-poly 3D. A jointed 3D rig provides a continuous turn and common attachment points. The pixel shader gives it the high-contrast, stepped silhouette of the selected left-hand concept. The illustrated reference informed the proportions, varsity jacket, tipped skateboard, ears, striped tail and stance. Each frame is rendered from geometry. The environments are separate generated illustrations stored locally as WebP files.

[Open the motion studio](http://127.0.0.1:5173/lab.html) with the development server running. Drag one model to turn all three. Test each action, try a different build, then repeat with wings. The studio never sends account actions. These pages are development tools and are excluded from the production build.

## How growth works

The Training build follows the leading activity type in the last eight distinct training dates. Ties give a balanced build. The leading activity gradually changes proportions up to six days. Strength broadens the torso and arms, endurance slims the silhouette and agility lowers and widens the stance. These are artistic choices for a fictional character. The model makes no estimate of the athlete’s physique. Players can keep a fixed build and change it later. The same recent activity window also changes idle moves and dialogue.

| Activity  | Day 1      | Day 3         | Day 5        | Day 7        | Day 10      | Day 14        |
| --------- | ---------- | ------------- | ------------ | ------------ | ----------- | ------------- |
| Strength  | Power pose | Victory stars | Blaze boots  | Rocket wings | Pit cargos  | Moto jacket   |
| Endurance | Quick feet | Snow flurry   | Aqua runners | Club cap     | Pace tights | Relay zip     |
| Agility   | Stretch    | Pink petals   | Iris kicks   | Bloom crown  | Orbit pants | Prism puffer  |

In **Play & care → Growth**, choose a track and compare today with 1, 5, 10 or 14 additional training dates. The [preview](../client/src/forecast.js) combines the real workout history with hypothetical dates and runs the same personality and build rules. **Show my gear** keeps the current outfit for a closer look at body changes. A fixed build keeps its proportions. The preview does not save workouts, purchases or changes to the wardrobe.

**Customize → Pal** offers eleven characters. Riff, the tiger, arctic wolf and tuxedo cat share the skater rig. Tops, bottoms and shoes can be swapped independently across the whole roster. **Off duty** is free. **Heavy hitter**, **Slipstream** and **Afterglow** include the pieces earned from each track. Any character can wear any set.

A mixed workout can advance multiple tracks. Repeating the same activity that day adds to training history and analysis. Each track counts the date once. Progress recalculates after edits and deletions. The shop validates the submitted price, available coins, item compatibility, unlocks and account revision on the server. A saved combination recalls gear, places and effects on the current pal. Inventory and saved combinations stay private. Friends see the resulting appearance, including build, even if individual workouts are private.

## Implementation and checks

- [Character](../client/src/toy.js), [face](../client/src/racer.js), [joint placement](../client/src/stance.js) and [outfits](../client/src/sportswear.js) share a pose clock. Headwear travels with the head, wings pivot from the back and the ankle and knee targets follow the deck. Check the back view during a jump and a stretch for separation or clipping.
- [Riff’s starter pose](riff.png) uses a 352 × 352 pixel grid with stepped shading. In the front view the full silhouette, including the board, is about 68% as wide as it is tall. The head and cap take up about a quarter of that height. [Rig tests](../tests/rig.test.js) check both ratios through the idle cycle and verify wing attachments across turns, actions and builds.
- [Ink and pixel rendering](../client/src/ink.js) samples depth and color after posing. [The view](../client/src/toy-view.jsx) supports pointer and keyboard input, reduced motion and offscreen suspension. Browsers without WebGL 2 show a static species portrait. Live gear and pose previews need WebGL 2.
- [Motion timing](../client/src/pal-motion.js) blends overlapping actions before solving limb positions. To check for visible gaps, run `node tools/check-pal-motion.mjs` while the development server is running with Playwright Chromium installed. Use `--webkit` to check WebKit. The scan covers eight moves, nine outfits and four skaters from multiple angles. It flags missing or clipped frames, WebGL errors and detached groups of ten or more opaque pixels. Check seams and occlusion by eye in the motion studio as well. A connected silhouette can still hide a crossing sleeve or a texture glitch.
- [Progress and purchase checks](../tests/pep.test.js) exercise price validation, entitlement changes, privacy, body selection and dated snacks. [Browser journeys](../tests/pep.spec.js) cover account creation, mixed activity, wardrobe combinations, live workouts, accessibility and classic mode.

## Art tools

Run `npm run dev` and use a second terminal at the project root for these commands. The scripts use Playwright Chromium. Set `CHROME=1` to use a local Chrome installation.

- `node tools/pack-pals.mjs` renders WebP thumbnails from the models. The clothing shots isolate the relevant joints before framing each item.
- `node tools/export-pals.mjs path/to/Pepstep.glb` exports four posed models to an existing directory. The file contains their meshes, colors and transforms. The procedural motion, training rules and pixel shader stay in the app.
- `blender --background --factory-startup --python-exit-code 1 --python tools/pal-turntable.py -- path/to` imports that GLB into Blender 5.2, organizes the four characters into collections, and writes `Pepstep.blend` and `Wardrobe.png` in the same directory. Press Space in the Blender viewport to inspect the six-second turntable. Changes in Blender do not sync back into the procedural meshes.
