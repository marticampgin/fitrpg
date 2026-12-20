# Pepstep / Low-Poly Street

![Three looks rendered by the game](../../docs/street.webp)

## Source of truth

Open [Riff.blend](Riff.blend) in Blender 5.2. The neutral stance is the bind pose. Use the Outliner to inspect garment boundaries and Object Data Properties → Shape Keys to preview expressions. The [runtime](../../client/src/riff.js) applies the relaxed pocket stance, weight shift, foot contacts and look direction. The default 3D viewport uses material colors. See the [studio](http://127.0.0.1:5173/lab.html) for the lit result.

The previous turntable imported a frozen Three.js pose. It was useful for inspecting silhouettes, but changes to that file could never affect the character in the app. The new source contains editable polygons, vertex groups, material slots, a 38-bone armature, corrective shape keys and keyed actions. The Blender Python construction script created the initial topology. The checked-in blend can now evolve independently.

Save mesh, weight and action edits in Blender. From the repository root, with Blender on PATH, run the following in PowerShell.

```powershell
blender -b art/riff/Riff.blend --python-exit-code 1 --python tools/riff/export.py -- "$PWD"
npm run dev
```

The exporter unhides all variants in the background process and writes [riff.glb](../../client/public/models/riff.glb). It leaves the source file unchanged. Reload the development page after replacing the GLB to clear the in-memory model cache. Commit the blend and the export together.

**Reconstruction only.** `blender -b --factory-startup --python-exit-code 1 --python tools/riff/author.py -- "$PWD"` overwrites the blend with the initial design. Use it in a separate clean checkout to inspect how the mesh was built. It discards subsequent hand edits. The script describes points with X right, Y up, Z forward, converted to Blender space on insertion.

## Build an additional animal or costume

![Three costume sets and three mixed looks in the live renderer](../../docs/lineup.webp)

The editable files in this folder share the rest pose in Riff.blend. Keep changes to one new head or outfit in its own file. Its armature is included for editing weights and testing poses. All clips live on Riff. When an artist edits an existing file, export it directly. The exporter uses the lowercase file stem as the shipping ID. For example, this command updates the fox.

```powershell
blender -b art/riff/fox.blend --python-exit-code 1 --python tools/riff/export.py -- "$PWD"
```

| File | Contents | Fitting notes |
| --- | --- | --- |
| [fox](fox.blend) | Copper eyes, cheek fans, tall ears, swept crest, brush | Check the tip of the nose in profile during a wink. |
| [wolf](wolf.blend) | Layered ruff, sharply tipped ears, glacier eyes, silver tail | Review tail reach in Sidebeat from behind. |
| [dog](dog.blend) | Retriever snout, folded ears, open jaw, feathered tail | Check the ear roots with headphones and hats. |
| [shark](shark.blend) | Fins, gills, teeth, articulated jaw and caudal fin | The dorsal fin gives way to headwear. |
| [turtle](turtle.blend) | Patterned head, beak, shell and short tail | A back item temporarily replaces the shell. |
| [monkey](monkey.blend) | Forelock, ears, cheek mask and curled tail | Headphones cover the ears. |
| [dinner](dinner.blend) | Dinner jacket, pleated trousers and Oxfords | Straighten turns the bow as the paw reaches the knot. |
| [knight](knight.blend) | Armor, greaves, sabatons and circlet | Inspect the overlapping plates while crouching. |
| [orbit](orbit.blend) | Suit, flight pants, moon boots and jetpack | The harness flexes. The cylinders stay rigid. |
| [tech](tech.blend) | Neon Ronin, Cyberpunk, Retro Racer and Superhero | Check the kasa braid edge in profile, the lens across all eight heads and the cape during a turn. |
| [luxe](luxe.blend) | Secret Agent, Old Money, Heavy Metal and Beach Club | Check the Agent pocket lining, wristwatch, knit edges, hanging chain and slides on bent feet. |

To make a new module, use the following workflow.

1. Copy the closest source scene. Preserve the armature name, joint order and rest transforms. Parent the meshes directly to Riff. Use a unique prefix for each new animal’s head, Smile, LidsL, LidsR and Tail. Keep the existing names of expression and training shape keys. [construction.py](../../tools/riff/construction.py) supplies mesh, layer and garment tools. [eyes.py](../../tools/riff/eyes.py) supplies adjustable sockets, lids, markings and jaw seams.
2. Alternatively, add a pattern module next to [atelier.py](../../tools/riff/atelier.py) and register its stem there. Reconstruct in a temporary directory. The script opens the base file, uses its armature, then removes all base meshes and actions from the in-memory copy before export. Rebuilding over an edited source discards hand edits. Work in a separate output directory.
3. Add the animal profile or a map of costume items to [characters.js](../../client/src/characters.js). Match the GLB node names. For an animal set the coat colors in Cocoa, Espresso, Coal and Sand order, plus framing and idle timing. Only heads stored in the base file use `builtIn: true`. For clothes, set coverage and attach the relevant correctives in [riff.js](../../client/src/riff.js). An outfit remains a list of IDs, so purchasable colors and saved sets can mix files.
4. Use the dev server to preview the scratch GLB. The following example rebuilds the fox and inspects a power build from six angles. The second command takes a species, comma-separated IDs, output path, model folder, move, framing and build. Missing files use the installed models.

```powershell
blender -b art/riff/Riff.blend --python-exit-code 1 --python tools/riff/atelier.py -- fox data/atelier
node tools/riff/inspect.mjs fox dinner,pleats,oxford data/fit.png data/atelier tie torso power
```

5. Save the approved source here and its GLB under `client/public/models`. For a costume, register the individual pieces and the set in [closet.js](../../client/src/closet.js) and add swatches in [palette.js](../../client/src/palette.js). Append new sets to `collections` so existing numbered thumbnails stay paired with their outfits.
6. Restart `npm run dev` after changing the shared catalog. The browser refreshes automatically, but the server reads the available animals, items and prices at startup. Run the thumbnail and validation tools below. Wear the new look, reload the app and confirm the saved pal appears on Home. Add the source and export together to Git.

[skins.js](../../client/src/skins.js) loads the base and only the extra files needed by a look. It compares joint names and inverse bind matrices before attaching any extra skin. The renderer reuses the active skeleton and creates separate pose weights and colors for each visible pal. Switching animal during a download ignores the stale request. Missing assets show a species portrait and a retry button. The browser caches requested files until reload. Installed native bundles contain the full collection.

The three signature gestures build on the existing timeline. Sharp finish and Royal bow combine the authored Nod with chest-relative hand placement. Moon spin uses the jump solver with a longer flight, a full turn and wider arms. These variations live in the app, so check the combined result in the motion studio. Their training dates and wardrobe links live in [closet.js](../../client/src/closet.js).

## Art and rig conventions

Panel 02 informed the faceted cheek line, high angular ears, forward bill, cropped technical jacket, striped tail and oversized soles. The first silhouette looked crouched. Shortening the knee reach, dropping the hip to one side and changing the elbow pole gave the character a more relaxed stance. The front and side views also revealed floating pupils and a cap emblem. The final eyes sit on recessed sockets. Garment details follow the same weights as their underlying panels.

- Keep one armature, one bind space and stable node names. L and R describe the screen sides in the front bind pose. Leave the bone axes and origins intact. The arm and leg lengths and rest offsets in [stance.js](../../client/src/stance.js) and [riff.js](../../client/src/riff.js) assume this rest skeleton.
- Riff uses Head, Smile, LidsL, LidsR, Fringe and Plume. For the tuxedo cat, hide those and show Tux, Grin, FelineLidsL, FelineLidsR and Brush. Both species use the same lid, gaze, ear and tail joints.
- Wear Windbreaker with Sleeves or Hood with Sleeves. Shirt has short sleeves. Cargos supply the base trousers and Pockets add storage. Runners replace Paws. Peak follows Visor. Flight uses WingL and WingR parented to Chest. Headset and its optional Band follow Skull. Snap, Knit, Club, Bloom, Ranch, Sunband and Sunwear follow Skull. The halo, board and handheld props still use the Three.js attachment points.
- The named materials Shell, Fold, Sun, Shoe, Twill and Flap are recolored per instance. The Shade vertex color layer adds soft shadow across folds without changing the saved dye. Maintain the active color layer through export. For future patterns, add UVs to the garment and a separate print material. Store a validated design identifier in the wardrobe. No generated textures or arbitrary texture URLs are accepted today.
- In the Action Editor select Scout, Nod or Sidebeat. Actions begin at frame zero at 30 fps. The runtime samples local rotation curves on the chest, skull, ears and tail. Add new movement channels explicitly in [pal-motion.js](../../client/src/pal-motion.js) and bind the chosen joints in [riff.js](../../client/src/riff.js). Upper and lower limbs are solved after sampling so a shoe can meet a tilted deck and the paw can meet the moving brim. Root motion, scale keys and arbitrary new action tracks do not play automatically.
- Shared geometry is immutable after load. Each visible companion has its own skin pose and materials. The asset includes inactive variant meshes. A standalone GLB viewer will show overlapping garments and both heads until the visibility selection is applied. The other six species and five clothing packs have their own exports.

## Expressions and clothing

The openings in Head and Tux connect directly to the recessed eye rims. Keep the outside edge of each lid on that rim through all shape keys. The iris, highlights and lids sit on parallel planes. If you change the socket angle, update the gaze depth compensation in `expressionRig` and check the skinned vertices in [rig.test.js](../../tests/rig.test.js). Inspect a sideways glance, a full blink and the salute in profile.

The lids slide over a rigid iris and catchlights. In Blender, use Blink from 0 to 1 to close one lid. At full closure, add Joy to raise the cheek side of the lash line. Widen opens the neutral shape further. The app combines the two eyes independently and keeps the off-side eye open for the salute. The mouth has Open, Smirk and Purse shapes. Cheek and Chin on the head follow their motion. Inspect the tongue and the center seam under the nose from the side.

Each exported material receives its own morph weights. Keep the key names stable on the full mesh and export the Basis pose with sliders at zero. The timing in `expressionRig` is sampled from the shared action clock, including interruptions. Slow motion and seeking use the same poses as the app.

ElbowL/R and KneeL/R support the bend loops. The solver rotates the middle loop through half the joint angle and carries that orientation down the limb. This limits twisting as a paw crosses shoulder height. Use ReachL and ReachR on a top to inspect the shoulder and side seam lift. Gather compresses the lower front when seated. The bottom of the shirt is weighted toward Pelvis and the collar toward Chest. CordL/R on the hoodie and ZipTieL/R on the shell are secondary joint motion driven by the current move. Their swing is deterministic. Cloth contact is approximated by the weights and corrective shapes.

When adding a stripe or logo in the generator, use `embroidery` before `tailor`. This projects stitches onto the bind mesh and interpolates the skin weights and shape displacements from the supporting triangles. After hand editing the blend, inspect the trim with both arms lifted and a side bend. Adjust each affected shape key alongside the Basis.

The Stack cargos and their Trail olive and Pit crew colors share the Pockets mesh. The panel and flap wrap around the outer thigh, with the snap rim and reflective tab extending into the cloth. Weight all these parts to the same Thigh joint. Check clearance under the vest at the deepest crouch and when the knee comes forward.

[Pocket openings](../../tools/riff/pockets.py) use folded lips over a dark lining on the Apex shell, Sun hoodie, Letter jacket and Summit vest. The thumb stays outside, while three fingertips tuck behind the surface. Keep PocketL and PocketR synchronized between Body and the worn top. On release the wrist slides out along the opening before the arm can swing. Run the fingertip ray tests in [rig.test.js](../../tests/rig.test.js) after changing a jacket, wrist position or hand shape.

![Pocket openings on the Apex shell, Summit vest and Letter jacket](../../docs/pocket-fit.webp)

## Training shapes

[physique.py](../../tools/riff/physique.py) builds Power, Stride and Flex correctives in the same rest space as the clothing. Power changes shoulders, biceps, chest and cut of the top. Stride shapes the lower body. Flex adds a short contraction to a curl. Preserve all three channels when editing a garment. Keep the elbow and wrist narrower than the upper arm. Preview combined values and inspect both the shoulders and the waist when the torso bends.

The [training model](../../client/src/physique.js) computes three independent strengths from the credited dates. Each uses `0.44d/(d+11) + 0.56d/(d+143)` for d days. The two rates give visible early feedback and a long taper toward the modeled endpoint. Every additional date changes the mathematical weight. Day-to-day changes can be smaller than a pixel, especially late on. The labels only summarize which discipline leads. The server derives these weights from the existing log on read, with no decay on days off. Avoid persisting shape weights or using the eight-day mood window to drive them.

The six regional controls in [contours.js](../../client/src/contours.js) follow the bind-space loops in the authored Body and Arms. The renderer prepares these additional shape targets from the existing geometry at load. Keep the abdomen bands, upper arm centers and collar height in sync with any edits to [physique.py](../../tools/riff/physique.py). The shared clothing shapes use a blend of upper-body and lower-body controls. Check the uncovered body, sleeveless jersey, a bulky jacket and pocket release with an asymmetric training history. [Focus tests](../../tests/focus.test.js) compare the timeline and future preview against real log replay.

## Athletic motion

Jump lasts 1.68 seconds, with 0.478 seconds in flight. Inspect the load at 0.42 s, takeoff at 0.60 s, apex at 0.84 s and landing compression at 1.24 s. Spin has its own flight interval. Both reserve space for headwear and the board at rest and hold their apex for reduced motion.

Quick feet and Jump guide both arm segments relative to the rotating chest. Adjust their swing and lateral clearance in `skaterArm` before changing bone weights. The run has a short flight phase between steps. The planted sole stays fixed during each contact. With a board equipped, the skating push uses a separate foot path. Check a front view and a side view at half speed, then check Play & care at phone size. The canvas can pass a silhouette check while the interface still covers a hat.

[Choreography](../../client/src/choreography.js) adds shoulder-relative hand targets, chest, hips, expression and prop channels to the shared pose clock. [Identity](../../client/src/identity.js) links each movement to a pal, a top or a dated unlock. Use [the motion studio](http://127.0.0.1:5173/lab.html?pal=wolf&look=Neon+Ronin&view=Angles) to check the start, hold and release, plus an interruption. The telescoping [training rails](../../client/src/apparatus.js) track both palms and the dribble and seat appear on the same timeline. The rails are a stylized prop. Poses are demonstrations by the companion and do not simulate exercise technique.

## Street wardrobe

![Three mixed-material looks in the game](../../docs/wardrobe.webp)

See [wardrobe.py](../../tools/riff/wardrobe.py) for the patterns and [closet.js](../../client/src/closet.js) for the wearable combinations. The assets use the existing 38-bone rig. To edit a set, start with Body and one head. Toggle the corresponding mesh groups in Blender. Hide the original Windbreaker, Sleeves, Cargos, Pockets, Runners and Peak where replaced.

| Set | Torso and arms | Legs and shoes | Extras |
| --- | --- | --- | --- |
| Full court | Jersey, Forearms | Shorts, Courts | Sweatbands |
| Trail mix | Gilet, Thermal | Cargos, Pockets, Hikers | Bucket, Daypack |
| Campus | Varsity, VarsityArms | Wide, Runners | Readers |

Show Forearms with a bare torso, Shirt or Jersey. Long sleeves replace that surface to prevent fur breaking through deep bends. The paws remain part of Body. Keep the lower edges of the shoe soles at zero in the bind pose. The runtime samples the active shoe to plant it on the ground or deck.

Daypack uses the torso's Reach and Gather keys and a separate Cinched key to take up slack over lighter layers. Sweatbands use Cuffed to fit over sleeves. Check these at both ends of the sliders and in combination with the Power build. The number on the back of Jersey and the jacket stripes use the reverse projection in embroidery. Check the lowest snap in profile during jump anticipation. The front fold can push shallow hardware off the placket.

[footwear.py](../../tools/riff/footwear.py) defines separate soles, welt, uppers and lacing paths for the three shoe cuts, plus bare paws. The Wide roll key lifts the hem for higher collars. Taper has a shaped knee and snug ankle. The deck solver lowers the lead foot before the pushing foot leaves. Check the transition at 0.375 s and 3.375 s in Quick feet. [Footwear tests](../../tests/footwear.test.js) measure ground and deck contact, ankle continuity and the cuff response.

The 8.02 MB base GLB includes Riff, the cat and the shared streetwear. Each additional animal adds roughly 0.37–0.48 MB. The dinner, knight and orbit packs add 1.24–1.70 MB each on first use. The two larger collections add 5.04 MB for tech and 5.09 MB for luxe when first worn. Each contains thirteen separately wearable pieces. Both can be active in the same outfit. Complicated outfits can still intersect in extreme poses. The cuffs and fingers use authored deformations and joint constraints, with no cloth simulation.

## Add a color or design

1. For a new cut, register one physical item in [closet.js](../../client/src/closet.js), attach its named nodes in [riff.js](../../client/src/riff.js) and add a framing rule to [pack-pals.mjs](../../tools/pack-pals.mjs) if needed. Inspect idle and moving poses on every head.
2. Add its original color and swatches in [palette.js](../../client/src/palette.js). Use stable IDs such as `hikers_rose`. Per-color prices are the full price of wearing that variant. A milestone on the parent applies to all of its new swatches. Keep old purchase IDs and their individual unlocks intact.
3. Map each swatch to the named material slots on that piece only. A shared fabric name like Shell may occur on a jacket, a hat and a headset at the same time. The previous Pine, Orchid and Cobalt dyes expand to per-piece swatches when a look is edited.
4. Regenerate portraits, inspect the item at shop size and run [palette tests](../../tests/palette.test.js). Confirm color choices survive a character change, reset, save and reload.

For a collection like [tech](../../client/src/tech.js) or [luxe](../../client/src/luxe.js), use the [catalog adapter](../../client/src/fashion.js). It maps IDs to a pack, mesh names, wardrobe slot, per-piece material names, colors and full sets. Keep the order of existing variants stable. The server and client consume the same catalog. [Tech tailoring](../../tools/riff/tech_tailor.py) and [luxe patterns](../../tools/riff/luxe_patterns.py) build the initial panels. Save subsequent edits in the corresponding blend. Use the same export command as for fox, substituting the pack name.

## Validate a change

Open the studio with the dev server running. Select Outfits, Pals, Angles, Finishes or Progress. [Compare the first three canines](http://127.0.0.1:5173/lab.html?pal=fox&look=Black+Tie&view=Pals) in Black Tie. Pals shows the selected animal and the next two in the roster. Choose a movement from Everyday, Personalities, Training tricks or Outfit gestures. Loop keeps it playing at the selected speed. Copy the studio URL to share a movement, loop setting, animal, set, view, inspected piece and swatch. Under Progress, choose a discipline and optionally an exercise, then compare 0, 30 and 365 dates. Try [a shoulder press comparison](http://127.0.0.1:5173/lab.html?pal=raccoon&look=Switchback&view=Progress&practice=Shoulder+press&fit=body&motion=flex&loop=1) or [a Jade wrap in three views](http://127.0.0.1:5173/lab.html?pal=wolf&look=Neon+Ronin&view=Angles&piece=ronin&swatch=ronin_v2&motion=bow&loop=1). Drag for a synchronized turn. Pause and scrub the timeline to review the contact and release frames. Choose Face, Torso, Legs or Shoes for a tracking close-up and use 0.5× or 0.25× playback to inspect the transition. Full resets the camera. Repeat at a narrow viewport on the home screen and in the closet.

In a second terminal, with the Playwright browsers installed, run the commands below. Set `$env:CHROME='1'` for local Chrome. The optional preview recorder needs ffmpeg on PATH for video. Append `--still` to capture a PNG alone.

```powershell
node tools/pack-pals.mjs
# Limit a thumbnail pass to individual animals, packs and set IDs
node tools/pack-pals.mjs fox wolf dog shark turtle monkey dinner knight orbit set15 set16 set17
node tools/pack-pals.mjs tech luxe set18 set19 set20 set21 set22 set23 set24 set25
node tools/pack-rooms.mjs
node tools/check-pal-motion.mjs --showcase --kind=wolf
node tools/check-pal-motion.mjs --costumes --kind=fox
node tools/check-pal-motion.mjs --costumes --kind=turtle --webkit
node tools/check-pal-motion.mjs --street
node tools/check-pal-motion.mjs --cat
node tools/check-pal-motion.mjs --street --webkit
node tools/check-pal-motion.mjs --cat --webkit
node tools/check-pal-motion.mjs --pieces
node tools/check-pal-motion.mjs --pieces --cat
node tools/check-pal-motion.mjs --wardrobe
node tools/check-pal-motion.mjs --wardrobe --cat
node tools/check-pal-motion.mjs --wardrobe --webkit
node tools/check-pal-motion.mjs --wardrobe --cat --webkit
node tools/riff/reel.mjs "$env:TEMP/pepstep-preview"
node tools/riff/reel.mjs "$env:TEMP/pepstep-preview" --wardrobe
node tools/riff/reel.mjs "$env:TEMP/pepstep-preview" --mix
node tools/riff/reel.mjs "$env:TEMP/pepstep-preview" --costumes
node tools/riff/reel.mjs "$env:TEMP/pepstep-preview" --cast
node tools/riff/reel.mjs "$env:TEMP/pepstep-preview" --showcase
npm test
```

The original street scan renders twelve actions in five outfits spanning four builds, with ninety samples per action (5,400 frames). The wardrobe scan runs those actions with the three new outfits and seven mixes (10,800 frames per character per browser). The per-piece scan reads every wearable design from the shop and tests 20 samples of each action, cycling between starter, specialized and mixed builds and adding the signature of each matching top. The costume scan checks three sets and three mixed outfits at 20 phases in 13 actions per outfit (1,560 frames per animal). Use `--kind=` with the lowercase species ID. These checks cover finite joint transforms, edge contact, missing frames, detached opaque components and GL errors. The scanner checks intentional gaps against the projected geometry of the halo, basketball, training rails and seat. On failure, inspect the first affected frame for each issue in `test-results/pal-motion/`. The scanner saves the original pixel data alongside the pose information in the console. A connected silhouette can still hide intersections. Review wrists inside pockets, raised elbows, tail clearance, hat seams, sole contact and layered accessories visually.

The showcase scan checks eight complete outfits and two mixes under fourteen actions at twenty phases for each pal. It samples 22,400 frames over eight species. The showcase recorder captures four sheets with the app’s actual room and character renderers. It also records a 35.6-second video of the sets, personality gestures, sample training builds and unlocks. The recordings use illustrative training dates and a fixed animation clock. Always test actual controls and performance on the Home, Play, Friends and Shop screens as well.

The home view was profiled in desktop Chrome with a 390 × 844 touch viewport on Intel UHD graphics. The browser canvas is rendered above CSS resolution. Phone GPU cost, battery use and long sessions on physical iOS and Android hardware still require device testing.
