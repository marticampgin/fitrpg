# Pepstep / Low-Poly Street

![Three looks rendered by the game](../../docs/street.webp)

## Source of truth

Open [Riff.blend](Riff.blend) in Blender 5.2. The neutral stance is the bind pose. Use the Outliner to inspect garment boundaries or switch expression meshes. The [runtime](../../client/src/riff.js) applies the relaxed pocket stance, weight shift, foot contacts and look direction. The default 3D viewport uses material colors. See the [studio](http://127.0.0.1:5173/lab.html) for the lit result.

The previous turntable imported a frozen Three.js pose. It was useful for inspecting silhouettes, but changes to that file could never affect the character in the app. The new source contains editable polygons, vertex groups, material slots, a 30-bone armature and keyed actions. The Blender Python construction script created the initial topology. The checked-in blend can now evolve independently.

Save mesh, weight and action edits in Blender. From the repository root, with Blender on PATH, run the following in PowerShell.

```powershell
blender -b art/riff/Riff.blend --python-exit-code 1 --python tools/riff/export.py -- "$PWD"
npm run dev
```

The exporter unhides all variants in the background process and writes [riff.glb](../../client/public/models/riff.glb). It leaves the source file unchanged. Reload the development page after replacing the GLB to clear the in-memory model cache. Commit the blend and the export together.

**Reconstruction only.** `blender -b --factory-startup --python-exit-code 1 --python tools/riff/author.py -- "$PWD"` overwrites the blend with the initial design. Use it in a separate clean checkout to inspect how the mesh was built. It discards subsequent hand edits. The script describes points with X right, Y up, Z forward, converted to Blender space on insertion.

## Art and rig conventions

Panel 02 informed the faceted cheek line, high angular ears, forward bill, cropped technical jacket, striped tail and oversized soles. The first silhouette looked crouched. Shortening the knee reach, dropping the hip to one side and changing the elbow pole gave the character a more relaxed stance. The front and side views also revealed floating pupils and a cap emblem. The final eyes sit on recessed sockets. Garment details follow the same weights as their underlying panels.

- Keep one armature, one bind space and stable node names. L and R describe the screen sides in the front bind pose. Leave the bone axes and origins intact. The arm and leg lengths and rest offsets in [stance.js](../../client/src/stance.js) and [riff.js](../../client/src/riff.js) assume this rest skeleton.
- Riff uses Head, Smile, Wink, Laugh, Fringe and Plume. For the tuxedo cat, hide those and show Tux, Grin and Brush. Squint and Purr are the cat's closed eyes and open mouth. Both species use the same lid, gaze, ear and tail joints. The separate profiles test whether clothes and a motion library can carry across silhouettes.
- Wear Windbreaker with Sleeves or Hood with Sleeves. Shirt has short sleeves. Cargos supply the base trousers and Pockets add storage. Runners replace Paws. Peak follows Visor. Flight uses WingL and WingR parented to Chest. Headset and its optional Band follow Skull. Some legacy hats, eyewear, the halo, the board and handheld props still use the Three.js attachment points.
- The named materials Shell, Fold, Sun, Shoe, Twill and Flap are recolored per instance. The Shade vertex color layer adds soft shadow across folds without changing the saved dye. Maintain the active color layer through export. For future patterns, add UVs to the garment and a separate print material. Store a validated design identifier in the wardrobe. No generated textures or arbitrary texture URLs are accepted today.
- In the Action Editor select Scout, Nod or Sidebeat. Actions begin at frame zero at 30 fps. The runtime samples local rotation curves on the chest, skull, ears and tail. Add new movement channels explicitly in [pal-motion.js](../../client/src/pal-motion.js) and bind the chosen joints in [riff.js](../../client/src/riff.js). Upper and lower limbs are solved after sampling so a shoe can meet a tilted deck and the paw can meet the moving brim. Root motion, scale keys and arbitrary new action tracks do not play automatically.
- Shared geometry is immutable after load. Each visible companion has its own skin pose and materials. The asset includes inactive variant meshes. A standalone GLB viewer will show overlapping garments and both heads until the visibility selection is applied. For a substantially larger roster, split the species into separate lazy exports and keep the same bone contract.

## Validate a change

Open the studio with the dev server running. Select Outfits, Angles or Finishes. Drag for a synchronized turn. Pause and scrub the timeline to review the contact and release frames. Use Face to inspect the profile during a blink or greeting. Repeat at a narrow viewport on the home screen and in the closet.

In a second terminal, with the Playwright browsers installed, run the commands below. Set `$env:CHROME='1'` for local Chrome. The optional preview recorder needs ffmpeg on PATH for video. Append `--still` to capture a PNG alone.

```powershell
node tools/pack-pals.mjs
node tools/check-pal-motion.mjs --street
node tools/check-pal-motion.mjs --cat
node tools/check-pal-motion.mjs --street --webkit
node tools/check-pal-motion.mjs --cat --webkit
node tools/riff/reel.mjs "$env:TEMP/pepstep-preview"
npm test
```

Each character scan renders twelve actions across four builds and ninety samples per action. It checks edge contact, missing frames, detached opaque components and GL errors. The hardware on a trouser pocket and a crease near the knee both failed earlier versions of this check. A connected silhouette can still hide intersections. Review wrists inside pockets, raised elbows, tail clearance, hat seams, sole contact and layered accessories visually.

The home view was profiled in desktop Chrome with a 390 × 844 touch viewport on Intel UHD graphics. The browser canvas is rendered above CSS resolution. Phone GPU cost, battery use and long sessions on physical iOS and Android hardware still require device testing.
