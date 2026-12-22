# Pepstep design notes

## The player’s first minute

A player should be able to recognize their pal, see how the week is going and record a workout on the first screen. The demo shows Riff, an experienced skater, with sample sessions. A new account starts at level 1 and chooses a name, character, rendering style and build. The first workout brings a move to try immediately. Tap Play to revisit learned moves, share a snack or rest. Tap the name to see which activities changed the character and where the next unlock comes from.

## Low-Poly Street

![Switchback, Evergreen and Night shift](street.webp)

Panel 02 is the current art reference. New accounts start with Riff in a forward cap, orange Apex shell, loose cargos and Summit 90 shoes against the Photo studio backdrop. The Kickflip set still includes the skateboard. Existing saved outfits and finishes retain their IDs. All eight pals use the [editable Blender assets](../art/riff/README.md) with three rendering finishes. Their silhouettes differ while clothing, bone names and animation timing stay shared.

Drag to rotate. Tap near the head for a nuzzle or the shoes to jump. Tap the body to cycle through reactions. The wardrobe groups colors under one tile per design. Tap a palette icon or open **Customize → Colors** to change one piece. The preview, thumbnail and selected swatch reflect the choice. Only unowned colors left in the final look cost coins. Saved looks keep these choices across character changes. Choose **Customize → Pal → Favorite move** to set a preferred idle or let Training reflect recent workouts.

Each discipline teaches a signature after three distinct dates. Strength unlocks Salute, endurance unlocks Lookout and agility unlocks Sidebeat. These moves appear in **Play & care** for all eight animals. The server checks earned dates when saving a favorite. A rest day never consumes progress. Removing a qualifying workout temporarily hides an unearned choice. Reaching the threshold again restores it unless the player picked something else.

## Costume sets and signatures

![Six new companions wearing full sets and mixed pieces](lineup.webp)

Choose **Shop → Pal** to try a fox, wolf, golden retriever, reef shark, turtle or capuchin alongside Riff and the tuxedo cat. Picking a pal preserves the name, build, inventory, currency and learned moves. Each face has its own silhouette and fitted moving eyelids. Watch the retriever’s ears settle after a jump, the wolf’s ears turn during Lookout and the monkey’s tail curl as it dances.

The three default costumes are free. **Black Tie** combines a single-button dinner jacket with a silk bow, pleated trousers and Oxfords. **Round Table** pairs plate armor with greaves, sabatons and a circlet. **Orbit** combines a flight suit with matching pants, moon boots and a jetpack. Try a complete set or mix pieces. The jacket controls the move preview, so a fox can straighten its bow tie while wearing moon boots. Changing colors keeps the animation running. The fins, tuft, shell and ears yield space to conflicting accessories. Removing the accessory brings the detail back.

Select the top or a set to preview a move. The green button beside the worn items replays it. Seven dates in the matching discipline add it to **Play & care** and **Favorite move** in any outfit. Training uses the worn jacket’s move once learned, unless a favorite overrides it. On day 21 a finish appears as owned under **Colors → Top**. Each training date counts once per discipline.

## Street collections and personality

![Eight animals in different rooms wearing the eight collections](collections.webp)

The 26 pieces in the two [clothing packs](../client/src/fashion.js) have 78 color choices in total. Every default look is free. Each top carries a gesture even when the rest of the set changes. The watch and wristbands share a slot. The wallet chain attaches at the belt, leaving room for a watch. The cape shares the back slot with wings and packs. A room stays selected when trying a studio look. Saved combinations still recall the exact place and effects.

| Set | Details to try | Gesture |
| --- | --- | --- |
| Neon Ronin | Wrap jacket, wide hakama, braided kasa brim | Palm salute |
| Cyberpunk | Signal jacket, paneled trousers, scan lens | Lens scan |
| Retro Racer | Podium jacket, pit leathers, helmet | Hairpin turn |
| Superhero | Helios suit, boots, separate cape | Liftoff |
| Secret Agent | Double-breasted tailoring, aviators, chronograph | Time check |
| Old Money | Cable knit, chinos, loafers | Tee off |
| Heavy Metal | Studded jacket, wallet chain, boots | Air guitar |
| Beach Club | Floral shirt, board shorts, cork slides | Island wave |

Tap the personality button in **Play & care** or **Customize → Pal**. Riff taps his brim or brow, the cat grooms a paw, the fox adjusts its collar and the wolf presses its knuckles together. The dog hops, the shark spars, the turtle takes a quiet breath and the monkey kicks up into a handstand. Each pal has a different cadence for spontaneous gestures. A favorite move, a worn top or recent training influences the rest of the routine. Reduced motion keeps a representative still pose when a player requests a move.

## Rooms, photos and friends

![A photo saved from the Together tab in the Kyoto courtyard](together.webp)

Open **My room** on Home. Take a seat in the apartment, lift at the rooftop gym, meditate in Kyoto, dribble on the court, dance in the penthouse or spin in orbit. **Set as home** changes the location and saves the visiting preference. The shelf tracks the first training day, seven dates in each discipline, thirty total dates and a completed duo.

- Visits and badge sharing are off by default. A mutual friend can visit after the owner enables sharing. Other profiles substitute the photo studio for a private room. Existing workout sharing remains separate.
- **Together** places up to four pals in a local scene. Turn a pal, choose Wave, Celebrate or Dance and take a photo. A backdrop chosen here stays in **Together**. Returning to **Room** shows the host’s room or your own pending room selection. The 1,440-pixel-wide PNG uses the current camera views. The browser handles saving. Guests are rendered from their saved appearances and do not have to be online. These are local poses, with no live multiplayer session or automatic posting.
- **Compare builds** shows two pals in the same shorts and shoes. The slider blends starter and current proportions. Only the owner can scrub their actual dated training history. Friends see the resulting appearance, including any chosen fixed build.
- **Send a cheer** places a move in a friend’s inbox. **Invite to challenge** proposes a seven-day duo. On acceptance each person gets seven local dates, starting with their own current date. Each needs three distinct training days. Only counts up to three are shown, even when someone trains several times on one day. After both windows close, the pair can start again. The Better together badge stays earned. Removing a friend clears the pair and pending invitations.

## Clubhouse

Open **Friends**. The rooftop shows your own pal and up to two clubmates in their current outfits. With no club it shows mutual friends. Shuffle cycles through a larger group. The track is a painted backdrop. A canvas draws the club colors, pennants and lights behind live 3D pals. Founders choose a badge and palette. Changes carry a club ID and style version to keep a stale editor from overwriting someone’s new look. The demo uses its own private club.

- **Weekly relay** counts each member once per training date, Monday through Sunday. A first contribution from a new log this week adds a shortcut to the workout receipt. Three contributions unlock Stadium wave, six unlock Step out and ten unlock Victory jump. The existing reward of 50 coins and 100 XP applies once per contributing member for a winning week. Replaying a move earns nothing.
- **History** lists previous weeks with contributions. Moves remain available based on the best recorded week. The rooftop uses total contributions from all recorded weeks, with new details at 3, 12, 25, 50 and 100 days. An edit, deletion or a member leaving can change both counts. Rest days never subtract points.
- **Activity** combines each player’s ten most recent shared sessions across friends and clubmates. Private training contributes to weekly totals without publishing individual sessions. Notes and effort stay private. A flame can be toggled once per viewer per post. Other people see the total and their own selection. Unsharing or deleting clears reactions. Leaving the club or removing a friend clears reactions between the two players when the last connection ends. Try this routine copies only the exercises into a private review. It does not log the session.
- **Group photos** stay on the device. The saved PNG includes the live rigs and track artwork. Animated overlays such as confetti only appear in the app. Feed portraits reuse an idle frame for each visible pal’s look while Friends is open. Other members use their regular portrait until they appear on stage.

The [relay rules](../client/src/club.js) use the existing club history. Optional style and reaction data live in existing records. No schema migration is required. The [motion studio](http://127.0.0.1:5173/lab.html?view=Angles&motion=crowdwave) includes both moves under Club relay. Inspect timing in Friends as well. The wave travels across the lineup at 265 ms intervals and Step out starts on the same beat. Use `node tools/check-pal-motion.mjs --street --only=crowdwave,stepout` for the frame scan and `npx playwright test tests/club.spec.js` after building for the small-screen and two-account checks.

## Mixing the street sets

![Full court, Trail mix and Campus in the game renderer](wardrobe.webp)

Open **Shop → Sets** with any pal. These three looks are free. Full court pairs a sleeveless numbered jersey with shorts, striped socks, high tops and wristbands. Trail mix combines a quilted vest and thermal sleeves with the existing cargos, a bucket hat, hiking boots and a roll-top daypack. Campus adds a snap-front letter jacket, wide cuffed jeans and round glasses to Summit 90 shoes in Cloud.

Try a set, then pick individual pieces under **Outfits** and **Extras**. Wristbands fit over sleeves. The daypack, wings and jetpack share the back slot. Selecting a back accessory turns the pal around. Drag or use the turn button to inspect the other side. The jump preview keeps your current angle. **Reset preview** restores the saved look, faces the pal forward and clears any held pose, including when reduced motion is on. Use **Save combination** to store a mix. Older wolf and shark profiles use the new models. Accounts with other retired characters open as Riff with their existing names, inventory, looks and settings. This fallback leaves the saved profile intact until the player saves a change.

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

Early studies compared a flat arcade character, a round toy athlete and a sketchbook pet. The toy had short legs that limited athletic poses. The sketchbook design conveyed care, while streetwear gave the sports gear, sneakers and movement a shared context. The early roster has been retired.

The earlier skater comparison held the clothing and pose constant across pixel arcade, comic ink and low-poly 3D. It established a continuous turn and common attachment points. The current character uses purpose-built facial planes, weighted garments and a separate pose for the optional board.

[Open the motion studio](http://127.0.0.1:5173/lab.html) with the development server running. Compare outfits, angles, finishes or progress. Pick a piece, color and discipline. Pause and scrub a movement or zoom into the face, torso, legs or shoes. The studio never sends account actions. These pages are development tools and are excluded from the production build.

## How growth works

![Riff doing a curl before training, after 30 strength days and after 365](growth.webp)

**Training** starts slim. Each distinct training date adds a credit to each discipline practiced that day. Strength develops the shoulders, chest and arms. Endurance refines the waist and stride. Agility develops the legs and changes the stance. The [build curves](../client/src/physique.js) respond fastest early on and continue changing over years. Contributions blend. The leading discipline only names the build. Rest preserves every credit. These are artistic choices for fictional companions and make no estimate of a person’s physique.

![Example training profiles for Riff over 365 strength dates](training.webp)

Six regional counters reflect the primary focus stored with the exercise. A day with several movements can contribute to several regions, once each. Glutes count with legs. Shoulders, arms, back, chest, core and legs change continuously. Related regions also contribute to the silhouette. For example, pull-ups count toward back and affect the arms. If you then log push-ups on the same day, the receipt shows **Chest +1 day**. You still have one strength day. Another chest exercise that day adds no extra chest credit. Compare a future shoulder press with a squat under **Growth → Training preview → Practice**. The image above uses illustrative mixed strength logs. Your own log determines the result.

![Four training tricks shown on the actual character rigs](tricks.webp)

| Collectible move | Activity | Distinct dates |
| --- | --- | --- |
| First pull-up | Pull-ups | 1 |
| Boxing combo | Push-ups, boxing or shadowboxing | 4 |
| Handstand | Yoga, plank or a manually logged handstand | 5 |
| Muscle-up | Pull-ups | 12 |

Personal records trigger a victory jump. Newly learned tricks can be replayed right from the workout receipt. They stay available across characters and can be selected as favorites. The counts come from saved workouts. A preview never awards a move. Editing or deleting a qualifying log can take the count below the threshold. A favorite that becomes unavailable returns when earned again, unless you choose another favorite or explicitly select automatic behavior. Changing clothes keeps this preference.

The last eight training dates inform posture, gaze, ear movement, tail movement and idle timing. Strength encourages a proud stance, endurance a forward lean, agility a relaxed sway. A tie blends the three. This window contains training dates only, so a break leaves the mood intact. Fixed builds and favorite gestures remain available under **Customize → Pal**. A room can prompt its own activity, such as dribbling on the court. After a wardrobe change the pal can show off the new piece. A visit after 18 hours away gets a welcome. The last visit and the session’s last outfit are kept on this device per account.

| Activity | Day 1 | Day 3 | Summit 90 · Day 5 | Day 7 | Bottoms · Day 10 | Day 12 | Apex shell · Day 14 | Costume color · Day 21 | Master move · Day 30 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Strength | Power pose | Victory stars and Salute | Blaze | Rocket wings and Royal bow | Stack cargos in Pit crew | Double flex | Ignition | Plate armor in Regalia | Sky press |
| Endurance | Quick feet | Snow flurry and Lookout | Aqua | Club visor and Moon spin | Taper jeans in Pace | Finish line | Relay | Flight suit in Nebula | Relay drive |
| Agility | Stretch | Pink petals and Sidebeat | Iris | Bloom crown and Sharp finish | Taper jeans in Orbit | Shuffle | Prism | Dinner jacket in Bordeaux | Crane balance |

Tap **Pal growth** beside the training report or open **Play & care → Growth**. Scrub [Build history](../client/src/build-history.js) from the starting silhouette to the last logged date. The model updates in place as you slide. Keep the current outfit for a fair comparison or tap **Show build** to inspect the shoulders and legs in shorts. After a new qualifying workout, Training users can compare Before workout and After workout from the reward screen.

[Training preview](../client/src/forecast.js) shows up to 730 additional training dates in one discipline. **Try kit** adds earned pieces to the preview. Growth uses the training proportions even when a fixed build is worn. Neither preview saves workouts, purchases or changes to the wardrobe.

**Customize → Pal** lets you choose any of the eight animals. Tops, bottoms and shoes can be swapped independently. **Off duty** is free. **Heavy hitter**, **Slipstream** and **Afterglow** include the pieces earned from each track. Any character can wear any set.

A mixed workout can advance multiple tracks. Repeating the same activity that day adds to training history and analysis. Each track counts the date once. Progress recalculates after edits and deletions. The shop validates the submitted price, available coins, item compatibility, unlocks and account revision on the server. A saved combination recalls gear, places and effects on the current pal. Inventory and saved combinations stay private. Friends see the resulting appearance, including build, even if individual workouts are private.

## Training journal

Open **Training journal** from Home or Training. Training carries its calendar week, month or year into the journal. **Review** compares the automatic build at the start and end with the same outfit. Rotate the model or use the shirt icon to check proportions. **Play recap** uses those dates, including past calendar months and years. Reduced motion opens on the final day. The separate Training report keeps its rolling 30, 90 and 365-day windows.

**Trends** shows eight periods. Tap a bar to see the date range and open that period. A star marks an unfinished period. Prior bars cover whole periods, while the text compares equivalent elapsed dates. A hollow circle means zero. A dash means no history or an unavailable measurement. Average effort uses rated sessions. Effort load adds minutes × effort only when both values exist. These measures describe the log. They cannot establish physiological load, recovery or body composition.

**Muscles** has two views of the same data. The [map](../client/src/muscle-atlas.jsx) and labeled buttons select the same region. Color runs from zero to the period maximum. Exposure counts each exercise name once per workout, with a weight of 1 for a primary region or ½ for a secondary region. Primary days count dates. Legs and glutes share a single lower-body growth credit per date. Tap an exercise to chart recorded values and open the underlying workout. The [comparison](../client/src/journal.js) uses only attempts before the period as a baseline. Lower pace is faster.

**Memories** groups workouts by date across the entire log. The bookmark saves a private workout ID independently of the favorite. Replays always cover the whole day. Deleting a workout removes its bookmark and recalculates the highlights. A saved memory follows edits to the log and shows the current pal and outfit.

## Face, coat and long-term style

Use **Customize → Pal → Face & coat**. Tap the glasses icon to temporarily hide headwear and eyewear. Switch animals to edit several looks, then choose **Wear look** to save. Each animal remembers a coat, iris, pattern and mark. Saved outfit slots continue to hold gear only. Only the active appearance accompanies the public pal. Old saves retain their original colors.

The [palette](../client/src/features.js) is shared with save validation. The [material bindings](../client/src/face-paint.js) distinguish a head material from clothing with the same name. Patterns and marks follow the original mesh coordinates through morphs and skeletal motion. For a new animal, map the head, lids, tail and iris materials and inspect the markings on that animal in a close-up and during movement. Strongly different head proportions may require their own coordinate transform. Static fallback portraits do not render custom pigment.

Recent mood follows up to eight training dates. The [long-term stance](../client/src/pal-story.js) starts after 12 days in one discipline. The leading all-time discipline shapes the pose. A second discipline within 10% gives a mixed stance. Rest does not subtract credit. From day 30 the new signature moves appear in Play & care, favorite moves and replay. Later practice changes the second press, knee height or reach. The [motion studio](http://127.0.0.1:5173/lab.html?view=Angles&motion=crane) can inspect these at any angle. Run `node tools/check-pal-motion.mjs --street --only=press,relay,crane` alongside the dev server to check sampled silhouettes. Also inspect the hands against the tail from multiple angles.

## Training replay

Tap the clapperboard beside your pal, or open a replay from a training report, a milestone or **Growth**. The report passes its exact window, including previous weeks. [The replay](../client/src/replay.jsx) reconstructs the opening build, then one snapshot per training date. Slide to any date, turn the pal, or play up to nine highlights. The graph counts each discipline from the opening date. Day labels count lifetime training days. An activity spanning multiple disciplines can raise several lines. [The selection logic](../client/src/pal-story.js) weighs new moves, equipment, milestones and personal bests. Personal bests use the same earlier baselines and pace rules as the report.

History shows your current pal and outfit throughout. **Show training build** switches to shorts. A fixed build stays saved. No past outfits, video recordings or additional workout history are stored. Correcting a log recalculates the entire sequence. On milestone receipts and during playback the rig interpolates between training snapshots. Manual scrubbing and reduced motion display the requested shape immediately.

On the twelfth distinct day in a discipline a new specialty becomes available. Further practice deepens the second turn in Double flex, lifts the leap in Finish line and adds arm accents to Shuffle. The extra motion grows continuously as `extra / (extra + 24)`, where `extra` counts further dates in that discipline. Select the learned move to compare **First try** with **Latest** after another qualifying day. The comparison respects the chosen period. In the motion studio, **Progress** samples each displayed build independently.

**Make card** opens a frame picker on the selected move. The [local exporter](../client/src/story-card.jsx) composites only the pal, day number, trait and pal name on a branded background. PNG cards are 1080 × 1350. On compatible browsers with motion enabled, MP4 clips show the full move at 720 × 900 and 30 frames per second. The encoder loads on demand and uses a fixed sample clock, so a slower device may need extra time. Keep the tab visible. Saving does not post to the feed. A live WebGL 2 rig is required. Without WebCodecs and H.264 support, or with reduced motion, use a photo.

## Implementation and checks

- [Character](../client/src/toy.js), [expressions and garments](../client/src/riff.js), [joint placement](../client/src/stance.js) and [swatches](../client/src/palette.js) share a pose clock. Headwear travels with the head, wings pivot from the back and the ankle and knee targets follow the deck. Check the back view during a jump and a stretch for separation or clipping.
- [Riff’s earlier pixel pose](riff.png) documents the previous skater proportions. [Rig tests](../tests/rig.test.js) check those bounds and load the shipped street GLB to verify clip timing, independent poses, dyes, expressions and hand and shoe alignment.
- [Ink and pixel rendering](../client/src/ink.js) samples depth and color after posing. [The view](../client/src/toy-view.jsx) supports pointer and keyboard input, reduced motion and offscreen suspension. Browsers without WebGL 2 show a static species portrait. Live gear and pose previews need WebGL 2.
- [Rig tests](../tests/rig.test.js) sample paw rotation and heel travel at 60 frames per second as the hands leave and return to pockets and the board disappears. They also interrupt handstands and check the sleeves during salutes. Run `node --test --test-name-pattern "Pocketed paws" tests/rig.test.js` for this check alone.
- [Motion timing](../client/src/pal-motion.js) blends overlapping actions before solving limb positions. To check for visible gaps, run `node tools/check-pal-motion.mjs --pieces` and repeat with `--cat` while the development server is running with Playwright Chromium installed. Use `--webkit` to check WebKit. The per-piece pass checks 66 designs across 12 common actions at 20 angles and tests the costume moves on their matching tops. Use `--costumes --kind=wolf` to check a single animal in three sets and three mixes. It flags missing or clipped frames, WebGL errors and detached groups of ten or more opaque pixels. Check seams and occlusion by eye in the motion studio as well. A connected silhouette can still hide a crossing sleeve or a texture glitch.
- [Street journeys](../tests/street.spec.js) exercise the collections, six rooms, photos, growth and a paired challenge in separate browser sessions. [Identity tests](../tests/identity.test.js) check dates, privacy, invitations and earned trophies. Run `node tools/check-pal-motion.mjs --showcase --kind=wolf` to sample 3,400 frames of the collections and two mixed looks for one animal. Add `--only=rally,stride,shuffle` to check just the three specialties.
- [Replay checks](../tests/pal-story.test.js) compare historical dates to the live progression, mood and personal record calculations. The rig suite measures the planted foot against its floor position, samples joint travel at 60 Hz with and without a deck, and checks that interrupting a flex with Liftoff clears the shoulder. [Browser journeys](../tests/replay.spec.js) exercise a first workout, saved poses, local exports, scrolling, playback and report dates.
- [Progress and purchase checks](../tests/pep.test.js) exercise price validation, entitlement changes, privacy, body selection and dated snacks. [Browser journeys](../tests/pep.spec.js) cover account creation, mixed activity, wardrobe combinations, live workouts, accessibility and classic mode.

## Art tools

Start with the [Blender workflow and rig contract](../art/riff/README.md) for the current character source, export and recording tools. Run the motion scan with `--street` for Riff or `--cat` for the tuxedo cat.

Run `npm run dev` and use a second terminal at the project root for these commands. The scripts use Playwright Chromium. Set `CHROME=1` to use a local Chrome installation.

- `node tools/pack-pals.mjs` renders WebP thumbnails from the models. The clothing shots isolate the relevant joints before framing each item.

### Legacy procedural turntable

- `node tools/export-pals.mjs path/to/Pepstep.glb` exports four posed models to an existing directory. The file contains their meshes, colors and transforms. The procedural motion, training rules and pixel shader stay in the app.
- `blender --background --factory-startup --python-exit-code 1 --python tools/pal-turntable.py -- path/to` imports that GLB into Blender 5.2, organizes the four poses into collections, and writes `Pepstep.blend` and `Wardrobe.png` in the same directory. Press Space in the Blender viewport to inspect the six-second turntable. Changes in Blender do not sync back into the procedural meshes.
