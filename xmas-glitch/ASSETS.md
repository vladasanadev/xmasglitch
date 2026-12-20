# XMAS GLITCH · Shenzhen edition

This edition adapts the supplied Christmas 404 project, its rigged characters, adventure, sets and audio. The source register below describes that project. The distant Alps are replaced with the two original XMAS GLITCH bay textures, an illuminated skyline and new district geometry. Mei wears a plain black reflective mask, a fur-lined red hood and a layered leather jacket. The trim, gathered cowl and three-strand copper braid are 3D geometry. Snow collects on the shoulders and hood, with finer crystals following the jacket as it moves. The opening cover is a lossless WebP of the supplied eclipse poster. The Bellwether is a separate transparent ImageGen layer based on the earlier poster. The alternate cover is the existing Glitch city painting. The poster’s original lettering stays in the artwork. Shenzhen Midnight is an original display alphabet drawn from those letterforms for headings, buttons and narrow screens. Manrope and the other bundled typefaces carry their licenses in public/type. Lines whose spoken names changed are presented as text.

# Source register

The game uses selected scanned materials from [Poly Haven](https://polyhaven.com/license) under CC0. Sources are 1k JPEG diffuse, OpenGL normal and ARM maps. The game loads two locally packed atlases. [Packing script](tools/materials.cjs) reads the files from the directory given on the command line. Rename the Brick Wall 001 diffuse file's `diffuse` suffix to `diff` before packing.

Layers 0, 1 and 7 also use the 1k displacement PNGs from the same scans. Run `node tools/relief.cjs <directory>` to generate the two lossless height streams. Each file holds three consecutive, delta-coded 8-bit fields compressed with gzip. The browser unpacks them into the unused channel of the corresponding normal map before generating mip levels. Close to the camera the fields deform the pavement mesh and determine where water settles.

| Layer | Surface | Source |
| --- | --- | --- |
| 0 | Snow and compacted tracks | [snow 02](https://polyhaven.com/a/snow_02) |
| 1 | Old town paving | [cobblestone floor 08](https://polyhaven.com/a/cobblestone_floor_08) |
| 2 | Factory brickwork | [brick wall 001](https://polyhaven.com/a/brick_wall_001) |
| 3 | Timber and boards | [weathered brown planks](https://polyhaven.com/a/weathered_brown_planks) |
| 4 | Chalet render | [plastered wall 03](https://polyhaven.com/a/plastered_wall_03) |
| 5 | Roof shingles | [roof tiles 14](https://polyhaven.com/a/roof_tiles_14) |
| 6 | Piers and tower blocks | [concrete wall 007](https://polyhaven.com/a/concrete_wall_007) |
| 7 | Rain-dark streets | [asphalt 02](https://polyhaven.com/a/asphalt_02) |
| 8 | Corroded iron | [rusty metal 04](https://polyhaven.com/a/rusty_metal_04) |
| 9 | Industrial walkways | [metal plate](https://polyhaven.com/a/metal_plate) |
| 10 | Tartan weave | [wool boucle](https://polyhaven.com/a/wool_boucle) |
| 11 | Booth upholstery | [brown leather](https://polyhaven.com/a/brown_leather) |
| 12 | Café tiles | [old mosaic floor](https://polyhaven.com/a/old_mosaic_floor) |
| 13 | Polished boards | [old wooden floor 03](https://polyhaven.com/a/old_wooden_floor_03) |
| 14 | Masonry | [rustic stone wall 02](https://polyhaven.com/a/rustic_stone_wall_02) |
| 15 | Bare street trees | [Jolcham oak bark 01](https://polyhaven.com/a/jolcham_oak_bark_01) |
| 16 | Service courts | [factory brick](https://polyhaven.com/a/factory_brick) |
| 17 | Repaired masonry | [damaged plaster](https://polyhaven.com/a/damaged_plaster) |
| 18 | Enamel and fire doors | [green metal rust](https://polyhaven.com/a/green_metal_rust) |
| 19 | Rolling steel | [painted metal shutter](https://polyhaven.com/a/painted_metal_shutter) |
| 20 | Road salt | [asphalt snow](https://polyhaven.com/a/asphalt_snow) |

`tools/materials.cjs` builds the first strip of texture maps. Pass `--patina` to build the second. Both commands take a folder of source maps as their first argument and support `--compact` for smaller screens.

## Alpine landscape

SRTM data courtesy of the U.S. Geological Survey. Starfall sits in a scaled and modified model of the Bernese Oberland. The [USGS elevation data](https://doi.org/10.5066/F7PR7TFT) came from the [Mapzen open terrain archive](https://registry.opendata.aws/terrain-tiles/) in [Skadi format](https://github.com/tilezen/joerd/blob/master/docs/formats.md). [Source acknowledgements](https://github.com/tilezen/joerd/blob/master/docs/attribution.md) identify NASA, NGA and USGS. To rebuild the relief, put [N46E007](https://s3.amazonaws.com/elevation-tiles-prod/skadi/N46/N46E007.hgt.gz) and [N46E008](https://s3.amazonaws.com/elevation-tiles-prod/skadi/N46/N46E008.hgt.gz) in the scratch directory with the original .hgt.gz filenames and run `node tools/alps.mjs` with `GAME_SCRATCH` set. Only height and lighting data for the local scene ship in the game.

## Cast and production

The Vesper and hunter models were generated for this project with Meshy. Personal photographs stay outside the repository. Vesper wears a fitted facial mesh with separately moving eyes, lids, mouth and eyebrows. The photo-derived material on that mesh comes from the approved studio reference. The registered texture and skin geometry approximate her features. The shaders in `src/player/visage.js` and `src/render/character.js` blend that pigmentation with the body material and scene lighting.

The title and dialogue close-ups use two shadow projections fitted to the actors. The lamp behind Vesper can catch a loose strand while her bun shadows the hair below it. The lens in `src/render/iris.js` projects a nine-blade aperture using the distance to the near eye. It filters airborne light with the visible street behind the actor and keeps the focused layer separate. All of these views are rendered from the running scene.

On the title screen Vesper looks up at the lens, follows movement on the street and turns back. `src/player/acting.js` times the head, eyelids and gaze together. Corneal reflections move independently of the iris. Separate upper and lower teeth and a tongue follow her speech. The crown and bun have individual windblown hairs. `src/render/fringe.js` draws those strands and nearby three-dimensional precipitation against scene depth before the final color grade.

The architecture, evergreen branches, streets, sky, choir, astronomical mechanisms, train and holiday decorations use geometry and shaders authored for the project. `tools/field.mjs` calculates indirect light from the game sets. `tools/score.py` makes the two synchronized arrangements of the original score. Barlow Condensed, Space Grotesk and IBM Plex Mono license texts accompany the font files.

The speaking cast combines the Meshy courier’s winter wardrobe with fitted head meshes, eyelashes, hair and metal trim. The heads adapt the [MakeHuman base and shape keys](https://static.makehumancommunity.org/about/license.html), core materials from the [system asset pack](https://static.makehumancommunity.org/assets/assetpacks/makehuman_system_assets.html), Toigo’s Ginger 2 and OnlyTheGhosts’ Old Eurasian Female skin from [Skins 01](https://static.makehumancommunity.org/assets/assetpacks/skins01.html). These are CC0 assets. [The head converter](tools/heads.mjs) packages only the face and mouth regions. [The hand converter](tools/hands.mjs) uses the same CC0 base topology, digit pivots and a vertex colour sample from the sister’s material. It bakes three hand poses and a subdivided glove seam. The 3D watch, its brasswork and the glove embroidery are original.

The postal van, cabs and hovering relays are built section by section in `src/sets/coachwork.js`, `motors.js`, `coach.js` and `relay.js`. Frost follows the arc of each blade on the windscreen. The headlamp and salt shaders sample the glass curvature and the surface library. Vehicle placement also locates the tyre impressions in snow and the compressor wash in the rain. The lighting solver uses closed volumes for the swept panels and wheels.

The tiny railway under the tree uses the cast type, wood and metal from the square. The scene in `src/sets/souvenir.js` has its own moving shadow map and curved glass refraction. The original tune [Two Window Seats](public/sound/two-seats.mp3) uses the opening of the street score, the watch chime, a vibrating metal comb and a resonant wooden box. Run `python3 tools/cylinder.py` with NumPy, SciPy and FFmpeg to recreate the arrangement.

The footstep and environmental library in [foley.mp3](public/sound/foley.mp3) is original layered sound design using CC0 samples. The sources are Kenney’s [Impact Sounds](https://kenney.nl/assets/impact-sounds) and [RPG Audio](https://kenney.nl/assets/rpg-audio) plus [Water Splash Slime SFX](https://cc0-sounds.exi.software/download/40-cc0-water-splash-slime-sfx/). The [Impact](https://cc0-sounds.exi.software/download/kenney_impactsounds/) and [RPG](https://cc0-sounds.exi.software/download/kenney_rpgaudio/) Ogg files are also available through CC0 Sounds. The square's stereo wingbeats use a filtered excerpt of [Pigeons flying by mcmikai](https://freesound.org/people/mcmikai/sounds/532180/) under CC0. Save its high-quality MP3 as `loft.mp3` next to the other recordings. Put the original Ogg files under `$GAME_SCRATCH/steps` and run [the audio packer](tools/foley.py) with Python, SoundFile, NumPy, SciPy and FFmpeg. It measures the decoded takes, including peak overshoot, and writes the associated timing table.

Six original synthetic voices were directed with [Qwen3 VoiceDesign](https://huggingface.co/mlx-community/Qwen3-TTS-12Hz-1.7B-VoiceDesign-8bit) on the local machine. No voice samples of the player or reference performers were used. The offline tools enumerate lines through the game’s own conversation code, generate takes, check them by transcription and encode the selected dialogue. The client calculates lip movement from speech in the buffer being played.

The No. 7 and its Glitch counterpart are modelled directly in [postline.js](src/sets/postline.js), including the glazed cabin, route plates, trucks, doors, suspension, fans and overhead power. [The sound of the tram](src/posthorn.js) combines synthesised motors with the metal impacts above. The conductor’s announcement and Nell’s reply use the same synthetic voices as the original cast.

[Cinzel](https://fonts.google.com/specimen/Cinzel) is used to cast the lettering over the shop entrances. A copy of its SIL Open Font License is in [public/type](public/type/cinzel.txt).

## Street objects

The following 3D models and their material maps are distributed by [Poly Haven under CC0](https://polyhaven.com/license). The offline pipeline in `tools/forms.mjs` merges and simplifies selected parts, packs the material channels and compresses the meshes for in-game rendering.

| Model | Artist |
| --- | --- |
| [Book Encyclopedia Set 01](https://polyhaven.com/a/book_encyclopedia_set_01) | John Malcolm |
| [Industrial Caged Sconce](https://polyhaven.com/a/industrial_caged_sconce) | Ulan Cabanilla |
| [Industrial Wall Lamp](https://polyhaven.com/a/industrial_wall_lamp) | Kuutti Siitonen |
| [Korean Public Payphone 01](https://polyhaven.com/a/korean_public_payphone_01) | UM JOORIN |
| [Lantern Chandelier 01](https://polyhaven.com/a/lantern_chandelier_01) | Kirill Sannikov |
| [Mantel Clock 01](https://polyhaven.com/a/mantel_clock_01) | Yann Kervran, Rico Cilliers |
| [Metal Trash Can](https://polyhaven.com/a/metal_trash_can) | GurJas Studios |
| [Modular Factory Facade](https://polyhaven.com/a/modular_factory_facade) | James Ray Cock |
| [Modular Industrial Pipes 01](https://polyhaven.com/a/modular_industrial_pipes_01) | Jorge Camacho |
| [Modular Urban Apartments Facade](https://polyhaven.com/a/modular_urban_apartments_facade) | James Ray Cock |
| [Painted Wooden Bench](https://polyhaven.com/a/painted_wooden_bench) | Kirill Sannikov |
| [Power Box 01](https://polyhaven.com/a/power_box_01) | Rico Cilliers, Yann Kervran |
| [Security Camera 01](https://polyhaven.com/a/security_camera_01) | Alexander Otterbeck, Yann Kervran |
| [Street Lamp 01](https://polyhaven.com/a/street_lamp_01) | Josh Dean |
| [Tea Set 01](https://polyhaven.com/a/tea_set_01) | James Ray Cock, Rico Cilliers, Jurita Burger |
| [Utility Box 02](https://polyhaven.com/a/utility_box_02) | James Ray Cock |
| [Vintage Grandfather Clock 01](https://polyhaven.com/a/vintage_grandfather_clock_01) | Yann Kervran, James Ray Cock |
| [Vintage Oil Lamp](https://polyhaven.com/a/vintage_oil_lamp) | Monsta3D |
| [Vintage Pocket Watch](https://polyhaven.com/a/vintage_pocket_watch) | Tal Swicegood |
| [Vintage Radio Transceiver](https://polyhaven.com/a/vintage_radio_transceiver) | Mateusz Sadek |
| [Vintage Suitcase](https://polyhaven.com/a/vintage_suitcase) | Maximilian Schuster |
| [Vintage Telephone Wall Clock](https://polyhaven.com/a/vintage_telephone_wall_clock) | Adrian C |
| [Wine Barrel 01](https://polyhaven.com/a/wine_barrel_01) | James Ray Cock |
| [Wooden Bookshelf Worn](https://polyhaven.com/a/wooden_bookshelf_worn) | Ulan Cabanilla |
| [Wooden Crate 01](https://polyhaven.com/a/wooden_crate_01) | James Ray Cock |
