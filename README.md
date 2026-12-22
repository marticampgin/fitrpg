# Pepstep

A mobile-first training journal with an interactive workout companion. Log workouts, explore your training history, teach your pal new moves and combine outfits, places and effects. Choose from eight animals and dress your pal in anything from a tailored suit to a racing kit. Your workouts shape your pal’s build and teach new moves. Visit friends, take photos together and earn trophies for your room.

![Eight pals wearing the new collections in their 3D rooms](docs/collections.webp)

[Design, research and progression](docs/pepstep.md) · [Wardrobe preview](docs/wardrobe.webp) · [Strength progression](docs/training.webp) · [Training tricks](docs/tricks.webp) · [Group photo](docs/together.webp)

## Local development

Use Node 24.14 or newer and npm. No API credentials are required.

```sh
npm ci
npm run dev
```

Open [Pepstep](http://127.0.0.1:5173). The server binds to loopback by default. Change `PORT` or `HOST` in the server environment as needed. Run `npm run build` then `npm start` to serve the compiled client and API together. A static file server alone cannot run the game.

- **Explore** with Riff in a seeded demo. The profile button opens account creation and sign-in. Demo training and purchases stay in the demo.
- **Meet your pal** by tapping or dragging the character. Tap the name for Growth or choose Play & care to feed, rest and practice moves. Under Customize → Pal, pick a character, the Pixel arcade, Comic ink or Low-poly 3D finish, and a fixed or training-driven build.
- **Start a workout** from Home or Training. Choose Train now for a live session or Log workout to record a completed session.
- **Find a workout** under Training → History. Choose All time and search by exercise or workout name. Opening a workout and going back keeps the search. Records shows all-time bests. Overview and Muscles follow the selected dates.
- **Save a look** in Customize or Shop. Turn on Owned to browse your items, choose one of three slots under Save, then tap Wear look. Find saved looks at the top of Sets.
- **See your progress** by tapping Pal growth on Home or opening Play & care → Growth. Scrub previous training days, preview a training discipline or use Show build to compare proportions in shorts. Strength, endurance and agility each shape your pal over time.
- **Practice a trick** under Play & care. Try logging “3 pull ups” with a fresh pal, play First pull-up on the workout receipt, then choose the move as a favorite under Customize → Pal. Growth → Training preview lets you choose an exercise and preview additional practice days.
- **Open My room** using the armchair on Home. Try Dribble at the basketball court or Meditate in Kyoto. Choose Together to pose with up to three friends. Save a PNG locally. Visits and badge sharing start turned off. Friends can opt into a seven-day challenge from each other’s profiles.
- **Explore the eight collections** under Shop → Sets. Try Neon Ronin, Cyberpunk, Retro Racer, Superhero, Secret Agent, Old Money, Heavy Metal and Beach Club. Mix the 26 pieces and change one color at a time. Each top has a gesture you can replay from the preview.
- **Try a costume** in Shop → Sets. Choose Black Tie, Round Table or Orbit and press the green move button to replay a gesture. Switch animals in Pal and mix the pieces in Outfits, Extras and Colors. Each discipline earns a second signature on seven distinct dates and a special finish on 21.
- **Make a character** with the [Blender and animation guide](art/riff/README.md). Each species and clothing pack has an editable source, an on-demand download and a shared skeleton.
- **Compare movement** in the [development motion studio](http://127.0.0.1:5173/lab.html). Inspect an item and color, compare 0, 30 and 365 training days under Progress, or use Shoes and Angles to check the fit during a jump.
- **Try logging** with “Four sets of pull-ups: 20, 15, 12 and 10 repetitions. Three sets of dips with 20 repetitions each, followed by a three-kilometer easy run.” Verify the proposed entries. Add total minutes when time is unknown. Use Manual to add a custom movement. Save a named routine to reuse its entries. Select a history row to repeat, change or remove a workout.
- **Open Friends** to see your pals on the rooftop. Tap Weekly relay to replay crew moves, see the next rooftop upgrade or compare previous weeks. Switch the lineup and take a photo. Try the badge editor in the demo or as a club founder.
- **Try a group** in two separate browser profiles with two registered accounts. Use Friends → Add friend, send a request by username and accept it under the bell. Create a club and invite a friend from their profile, or share the private code. Activity is private unless you enable sharing for a workout. Club totals still count private training days.
- **Try equipment** in Shop. Preview sets or combine individual items. Each wearable has a palette button. Pick a swatch under Colors to see its price, unlock condition or ownership. Select a place and an optional sky, then layer multiple effects. Check the coin total before buying.

## Waybound Classic

Profile → Switch to Waybound Classic opens the earlier mode. The modes share workouts, coins, friends and clubs. Each has a separate wardrobe. The following camp, adventure and companion instructions describe Classic.

### Meet your character

Drag across the adventurer, use the gold arrows or focus the character and press the left and right arrow keys. The Knight and Ranger each use a 16-frame sprite atlas. Five illustrated directions plus mirrored views give eight angles. Tap to interact, or open Character for Wave, Rest and Cheer. Reduced motion keeps voluntary poses and turns while stopping idle loops and ambient animation.

Select Strength, Endurance or Agility to see which training contributed. Each trait earns at most one point per training day. At 3 and 12 distinct days, a trait unlocks a cosmetic effect. Choose one under Perks. History traces level changes, firsts and unlocks back to individual days. Editing or removing sessions recalculates those milestones.

Tap the campfire to preview the lighting and choose a signature move. Auto follows the device clock, with morning at 06:00, sunset at 16:00 and night at 21:00. Earn a Strength, Endurance or Agility point to learn Sunblade, Sky leap or Lotus veil respectively. Tap the heart to perform your chosen move.

Tap Pip, the little dragon in camp. Visit **Look** to give your companion a name and choose scales. Pet the dragon or send it to sleep. New tricks and milestones arrive after 1, 4, 10, 20 and 50 distinct training days. **Memories** lets you revisit training and pick a favorite workout.

## Evolve through training

Open **Character → Path**. Select a trait to see your progress, then tap a milestone to preview it on the rotating Knight or Ranger. **Wear this look** pins an earned stage. **Original outfit** hides path gear. **Automatic** follows the highest lifetime trait and wears its latest stage. If two traits tie, Strength comes first, then Endurance and Agility. Regular gear and dyes stay equipped underneath. The heart follows your active look until you explicitly equip a move. Select **Follow outfit** at the campfire to restore that behavior.

| Training path | 1 day | 5 days | 15 days | 30 days |
| --- | --- | --- | --- | --- |
| Strength · Vanguard | Ruby clasp | Flameguard and Phoenix | Phoenix wings | Solar wings |
| Endurance · Pathfinder | Sky clasp | Galeguard and Frost falcon | Falcon wings | Storm wings |
| Agility · Winddancer | Lotus clasp | Dawnguard and Lotus bloom | Petal wings | Moon wings |

At five days in a trait, its spirit joins the matching signature move. Day 30 adds glowing wings and a burst of light. Training dates can be nonconsecutive. A mixed session can advance several paths. Changes to past logs recalculate the eligible stages. Tap **Train** on a path to start from a recent exercise or an editable starter set. The live view tells you which point and milestone you can earn before you save.

**By the fire** draws on your latest workout, pinned memory, earlier bests and first session. Use **Tell me more** to cycle through available stories and tap the date to check the source. These lines come from local templates and workout measurements. They never quote private notes. Personality and Pip’s favorite trick follow the leading trait across the last eight distinct training days. A tie gives a versatile personality. Taking a break costs no progress.

A dragon starts as a Hatchling, gains a scarf and a longer tail as a Fledgling after 10 total training days, and becomes a Guardian at 30. Open **Bond** to play the current trick. Use **Look** to preview or keep an earlier form, or select **Auto grow** to follow your training history. Save your choice. The same form follows you into the training yard, workout review celebration and reports.

## Adventures with your companion

Open **Adventures** in Camp or the companion's Bond tab. Each trail has three stops, unlocked on the first, third and seventh distinct dates of a discipline. Existing workouts count. A day with multiple disciplines can advance several trails.

| Trail | Training | Change to camp |
| --- | --- | --- |
| Emberwatch | Strength | An autumn beacon and drifting maple leaves |
| Skyfalls | Endurance | A floating windmill and sky crystals |
| Moonwell | Agility | A lakeside portal and cherry petals |

Set out with your dragon, pick a route at the second stop and reach the destination at the third. The choice is saved and shapes the ending and exchanges at camp. Tap a visited stop to reread it, then tap the exercise to inspect the training day behind it. Finish the story to select its camp view. Switch back to the glade from Adventures. The campfire lighting preference is separate.

Correcting your history can move the dates or relock stops. Trail access is recalculated from your current workouts. Story choices and camp views are private to the account. Replay a celebration from the workout result without resubmitting the workout. With reduced motion enabled, the characters hold a pose and skip automatic exchanges.

## Train live

1. Open **Training → Train now** or **Log workout → Start live workout**. Start from an exercise, a routine or a prior session.
2. Check the last performance, edit reps and weight, or time a movement. Mark a set complete to start the rest timer. Extend or skip rest, swap movements and add sets as needed. The limit is 60 sets.
3. **Pause** freezes the workout, rest and exercise clocks. **Minimize** leaves the clock in its current state. Return to the session from the live workout button. Elapsed time includes rest and excludes pauses.
4. **Finish workout** opens a review of completed sets. Consecutive sets at the same weight in one exercise are grouped together. Check the minutes, optionally rate effort from 1 to 10 and add a private note. Effort and notes stay private even if you share the workout. Save to update progress, records and rewards.

Live sessions and their reviews are stored in the current browser's local storage under your player ID. After a reload, sign back into the same account if necessary and choose **Return to live workout**. You need a connection to load the app and save. If saving fails, reconnect and retry. Clearing browser data loses an unsaved session. On a shared device, save or discard before leaving.

## Read the training digest

- **Compare periods** with Week, Month or Year. A partial period compares through the same weekday or calendar date, capped at the shorter month. Completed periods use their full calendars. The legend shows the actual dates included. Tap the date heading to return to the present.
- **Explore volume** by time, workout count, distance, repetitions, weight lifted or sets. Select a chart point by touch, drag or arrow keys to inspect both periods and open the underlying workouts. The weight metric sums the entered weight times the reps for each set.
- **Filter history** by tapping a discipline. For mixed sessions, minutes without a reliable discipline stay unassigned. With no timed sessions the breakdown counts exercise entries instead. Untimed sessions still count toward workouts, goals and RPG progress.
- **Track an exercise** in Records. Compare the first and latest entries, the all-time record and up to 24 recent measured sessions. Pace uses matched time and distance for the same exercise. A total workout time can stand in only for a single exercise. Each new record shown after saving compares against prior logs.
- **Review consistency** over 12 calendar weeks ending with the selected period. Select a day to inspect it. The goal rate compares full weeks with your current goal. Muscles shows estimated exposure from exercise tags, with each primary group weighted 1 and secondary group weighted ½.

### Training report

Open **Training report** from Home or Training → Overview. The report opens on the selected week, month or year. You can also choose a rolling 30, 90 or 365 days. Training replay keeps the report period. The cumulative chart compares equal spans. Select a point to see the running total and the workouts in that interval. Check the date labels and coverage before interpreting a change.

- **Effort load** adds up minutes multiplied by your own effort rating for each workout with both entries. A 40-minute session rated 6 contributes 240 points. Unrated workouts are omitted from this estimate.
- **Bests** shows improvements over earlier measured performances. The first entry sets a baseline. Select a record to review the workout.
- **Compare** suggests a session with similar exercises. Choose either session manually or switch sides. Differences use B as the baseline. Compare totals first, then check the individual movements.
- **Training → Muscles** shows front and back views. Choose a region to see the contributing exercises and prior period. Each distinct exercise counts once per workout, even when weight changes between sets.

## Checks

```sh
npm run lint
npm test
npx playwright install chromium
npm run e2e
```

Set `CHROME=1` in the shell to use an installed Google Chrome instead of downloading Chromium. Playwright builds the client and starts its own server on port 5182 with a temporary in-memory database. Tests cover two accounts, selective sharing, a private clan, login and persistent gear, manual and interpreted workouts, duplicate detection, records, companion development, live timers, failed-save recovery, chart interactions, reduced motion and responsive layouts. The unit suite includes a loopback fake AI provider and reopens a temporary SQLite file.

## Architecture and data

React and Vite serve a single touch-first UI. Capacitor keeps the artwork, motion, controls and interaction logic shared with iOS. A separate SwiftUI implementation would duplicate the visual system. A web-only app would leave less room for native health and wearable adapters. The [Classic art direction and Imagegen prompts](docs/art-direction.md) document how the artwork was made. Runtime illustrations are local WebP assets in [client/public](client/public). Sprites use aligned masks for hair, skin, armor and cape. The campfire runs a six-frame loop. The app respects reduced motion.

Express exposes one JSON endpoint, `POST /api/game`. [The store](store.mjs) owns authorization, validation and SQLite transactions. The server stores salted scrypt password hashes and hashes of random session tokens. HTTP-only cookies expire after 30 days. The local database defaults to `data/waybound.sqlite` and can be changed with `DATABASE`. Keep it and its WAL files private. The database and generated builds are ignored by Git. Protect backups as sensitive data.

The client refreshes on focus and every 20 seconds outside open sheets. Workout edits use revision checks. Ordinary log drafts use session storage in the current tab. Live sessions use local storage as described above. A working connection is needed to load state and save. This version has no background offline queue. For real deployments use HTTPS, set `SECURE_COOKIES=1`, preserve the Host header and run the compiled server behind an appropriate reverse proxy.

The single-process backend uses SQLite WAL and one JSON document per player or clan. The store is intended for small-group trials. For larger communities split histories and contributions into indexed rows, add paginated reads, shared rate limits, monitoring, retention and deletion workflows, account recovery and tested backup restoration. No hosted deployment is included.

## Progression and trust

[Shared rules](client/src/game.js) run on the server against validated records. Only saved training changes progression. Client requests cannot choose reward amounts. A permanent submission ID prevents network retries from paying twice, including after deletion. Identical sessions on the same day require confirmation. Purchases debit the server catalog price once. Deleting training recalculates eligible unlocks and spendable coins. Purchased items stay owned and further earnings first cover any shortfall.

| Activity | Reward |
| --- | --- |
| First workout on a local date | 140 XP, 20 coins and up to one attribute point per discipline |
| First day ever | Glacier plate, Trailblazer and access to the Sunken Gate |
| Fourth distinct day in a Monday week | 100 XP, 30 coins and Flamekeeper |
| Fifth distinct day ever | 200 XP, 60 coins, Vale wisp and Riftwalker |
| Ten member-days in a clan week | 100 XP, 50 coins and a crown for participants |
| Twelfth distinct day in a calendar quarter | 80 coins and the chapter title |

Activity dates use the account time zone captured during registration. Clan progress is computed from current members and their eligible logs, so leaving or deleting a record can change past outcomes. The hall levels every five member-days. A fox, a wisp and a victory owl appear as it evolves. Strength, endurance and agility describe participation. Muscle exposure gives a full count to each distinct exercise’s primary group and a half to its secondary group per workout.

All sessions are self-reported, including historical logs. This supports private cooperation only. No prize competition or device verification is implemented. A future health adapter should import stable external identifiers with source metadata and retain this confirmation step. Separate corroborated event eligibility from the ordinary journal.

## Optional AI and voice

The built-in English parser runs locally. It handles common sets, time, distance and weight patterns and can miss unrecognized activities or ambiguous phrasing. Compare the transcript with the proposed entries before saving. Voice uses the browser speech recognition API where available. Browser or OS dictation may send audio to its own provider. Keyboard dictation and manual entry remain available.

For an optional local or hosted chat-completions-compatible provider, set the following **server environment variables** before starting Node.

| Variable | Value |
| --- | --- |
| `AI_ENDPOINT` | Full trusted endpoint URL, including its chat completions path |
| `AI_MODEL` | Model identifier understood by that endpoint |
| `AI_TOKEN` | Optional bearer token, kept on the server |

With a provider enabled, users can opt in to interpretation for one workout or enter an embroidery theme in Backpack → Dye. Only the submitted text and a task-specific schema go to the provider. The response is constrained to draft measurements or a dye hue and a nine-by-nine stitch pattern. The accepted cosmetic is saved once and redrawn on the garment. Invalid output falls back to local parsing or manual dye selection. The adapter limits time and output tokens. Review provider data handling and usage costs before enabling it. Full image regeneration and live provider quality were not tested.

## iOS

The [native project](ios/App) includes app artwork, microphone usage strings and a Capacitor HTTP client. Use a Mac with Xcode, Node and a reachable HTTPS instance of the server. Export `VITE_API_URL` as its HTTPS origin before building the web bundle. This is a public address, never a secret.

```sh
npm ci
npm run ios
npx cap open ios
```

Choose the signing team and bundle identifier, then run on an iPhone 17 simulator and device. Check safe areas, dictation permission, cookie persistence on relaunch and reconnect behavior. On the Windows development host the web build and `npx cap copy ios` succeeded. The Swift package link step requires symlink support and the Xcode build remains unverified. HealthKit and Apple Watch are future integrations.

## Field Notes

The optional essays link to [parkrun’s history](https://magazine.parkrun.com/twenty-years-and-just-getting-started/) and [the Journal of Olympic History on Tokyo’s shared high-jump gold](https://library.olympics.com/digitalCollection/DigitalCollectionAttachmentDownloadHandler.ashx?documentId=3156837&parentDocumentId=1447375&skipCopyright=true&skipWatermark=true#page=2). Each labels its editorial reflection separately.
