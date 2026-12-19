# Art direction

The waterfront is a cold, reflected skyline behind a lantern-lit street. The carriage catches amber light through wet glass. On the far shore a black sun burns through rust-colored mist. These are fictional places inspired by Shenzhen Bay.

The built-in ImageGen tool produced thirteen source images from the prompts below. The local WebP versions live in [assets/textures](assets/textures). The reference photographs and mood boards are excluded from this repository.

## Inside the game

[Mei](src/mei.js) is modeled with articulated rings and separate limbs, hair and clothing. The front and back of the costume sheet are projected onto those surfaces. The [district](src/district.js) uses separate geometry for buildings, signs, branches, lanterns, carriages and the objects Mei handles. Two illustrated panoramas form the distant horizon. The [lighting pass](src/light.js) computes planar reflections, glow, color grading and distortion as you move.

The [quest album](src/archive.js) uses three narrative stills. A fourth still appears when the story ends. [Gameplay screenshots](docs) show frames from the browser.

## Source images and prompts

### [Mei’s costume and face](assets/textures/mei.webp)

<details><summary>ImageGen prompt</summary>

```text
Use case: stylized-concept. A full-body photographic character reference sheet for texture projection onto a rigged third-person 3D player, exactly TWO technical orthographic full-length portraits side by side. An original Chinese heroine MEI LIN aged 27 in a contemporary retro-futurist industrial winter suit on a near-future Shenzhen night. Match the attached photograph's fashion silhouette, type of material and red hair styling, NOT facial identity. Unmistakable warm COPPER RED HAIR, the top half pulled tightly into a small high messy samurai bun on the crown, rest flows loose in a blunt mid-neck-length red tail behind her, ears visible. Two strands near cheekbones. Beautiful serious distinctive adult Chinese face. The sharply designed extra wide almost architectural OVERSIZED SHOULDERS and the huge dropped layered storm yoke of the reference are the most important thing, 1980s sci-fi power silhouette, high stiff collar, very dark oxblood-burgundy heavy weatherproof matte leather winter bomber with realistic wrinkled leather sleeves, deep wine tone, dark drape over the shoulders extending beyond upper arms, flat dark harness straps, muted dark bronze miniature clasps, discreet small amber lit horizontal power bar at center upper back. No backpack. Black ribbed high neck zip fleece, glove-covered hands, high waist utility belt, high-waist graphite charcoal fitted but practical heavy duty tailored trousers with very subtle seams and strapped thigh pockets, knee-high chunky black distressed industrial combat boots with lacing, athletic slim adult proportions, clothed for winter. No goggles, no goggles anywhere, no hood, no steampunk decoration or armor plates, no weapons. Photoreal like a detailed AAA game model or actual actor under neutral diffuse softbox lighting, soft cool blue highlights from one side and muted warm from the other, readable rich blacks, intricate textile textures.
FORMAT is crucial: landscape square 1:1 or slightly tall. A front view CENTERED in the LEFT half and perfect 180 degree BACK view CENTERED in the RIGHT half. Both are standing upright in the exact same TALL NEUTRAL SLIGHT A-POSE, arms straight angled out 23 degrees at sides, elbows straight and hands open next to thighs hanging down in loose fists, clearly separated from body by background at the waist. Feet slightly apart, parallel. Entire silhouette, head to toe, EXACT SAME HEIGHT in both body images. Orthographic camera with NO perspective or rotation. Leave small clear margins head and feet, no overlapping bodies or framing. Both figures isolated against TRANSPARENT background, for projection. NO ground, no cast shadows, no other elements, no text, no logo, no watermark, no frame lines.
```

</details>

### [Shenzhen Bay at night](assets/textures/bay.webp)

<details><summary>ImageGen prompt</summary>

```text
Use case: stylized-concept. One uninterrupted ultra-wide high-resolution cinematic panorama 3:1 aspect ratio of the haunting wintry Shenzhen Bay skyline at Christmas Eve by night, for the distant sky in a real 3D game. Use the top left and middle left shots of the attached moodboard for the magnificent misty atmosphere, sumptuous and evocative art direction and extraordinarily cinematic lighting of this original Chinese dreamcore science fiction setting. A film still from a 65mm anamorphic camera capturing deep saturated navy-indigo blue shadows with cool TEAL / AQUAMARINE light diffusing in huge banks of volumetric mist over Shenzhen Bay, an incandescent block of white gold and cyan-lit cloud over the vanishing point, charcoal-black clusters of colossal habitable skyscrapers receding into the fog like islands, staggeringly detailed pearl lights, a handful of small crimson antenna beacons on the buildings. Shenzhen's signature tall China Resources Headquarters rounded bamboo shoot skyscraper at x=62% rising to 18% down from top, and Ping An needle far to left, mist hanging between the towers. In the clouds upper left a barely perceptible ghostly enormous ethereal swimming vermilion Chinese koi, a mysterious fish lit like a lantern out of myth, nearly transparent and disappearing into the clouds. Preserve realism and the dark silhouette of the buildings. Make this a fantastic atmospheric dystopian sci-fi skyline, shot from far across water. The distant bay waterline is horizontal approximately 72% down, cold dark teal empty open water in the bottom 28%, delicate streaks of long white cyan and sparse amber city reflections on the water. A few barely visible red lights far off. Nothing nearby. This is just distant sky and city for the far back layer around a playable world. No land in foreground, no trees, no floor, no characters, no props, no people, no screen text, no overlay letters, no frame. Single wide shot, photorealistic, anamorphic optical halation and gentle volumetric atmosphere, no purple, no video game UI.
```

</details>

### [The other shore](assets/textures/ruin.webp)

<details><summary>ImageGen prompt</summary>

```text
Use case: stylized-concept. One uninterrupted panoramic 3:1 EXTRA WIDE 3D game skyline backdrop photograph. Use reference 1 for magnificent apocalyptic sunset lighting in hot burnt orange similar to the burnt sienna shot at bottom right and rich terrifying orange-black flare at row 3 left, and reference 2 for the geography, ruined towers and eclipse in our game ShenZhen Bay. Paint a far distant vista from ACROSS open water, just the city, huge sky and water, no ground or objects nearby. Photoreal cinema, meditative Chinese dreamcore sci fi after the end of the world. The mangled skyline, with a graceful tapered bamboo shoot glass tower reduced to a skeletal shell at around x=62%, rises from suffocating orange fog. Giant, uncanny, barely visible human-shaped colossus LOOMING STILL IN THE HAZE far to right at x=76%, mostly swallowed by the thick glowing dust. A dark sun with a soft white-hot thin corona piercing the sky between the buildings at x=41% y=30%, orange light catching the edges of the bruised black clouds, layered gossamer curtains of fog and smoke. Waterline clean horizontal at 72 percent down the image, dark water beneath full of long amber reflections. Extremely detailed visceral realism, film grain, small airborne pieces of debris far out, distant aircraft beacon lights. Massive pillowy banks of fog. RESTRICTION no foreground, no trees, no cables, no viaduct, no telephone, no nearby people, no interface no watermark NO UI or writing. Only distant skyline and bay stretching full width. A single 3:1 widescreen matte painting, not a collage.
```

</details>

### [Nanshan storefronts](assets/textures/shops.webp)

<details><summary>ImageGen prompt</summary>

```text
Use case: stylized-concept. Asset type: flat rectangular building facade texture atlas for a photoreal 3D game. 2:1 horizontal landscape. Straight-on dead frontal elevation photograph of 4 side-by-side late-night storefronts in a run-down Shenzhen urban village at Christmas, in a moody contemporary sci-fi dystopia. EXACTLY FOUR distinct shopfronts each an equal-width vertical rectangle, aspect width:height of each shop 1:2, edge-to-edge seamless, no margin or gutters. Entire width 2:1. Viewpoint perfectly centered flat straight-on, NO perspective, no seeing side walls. Each column includes a ground floor store across lower 65 percent and an upper floor of gritty tiled apartments and AC units, wires, cages over windows and dimensional character across the top 35 percent. Four different businesses, with tasteful weathered authentic simplified Chinese signs. 1: Ivory fluorescent rectangular sign with dark red Chinese characters 南山百货 above deep honey amber-lit cluttered convenience store with shelves and red lanterns. 2: Broken cool jade-lit electronics repair store with aged CRT monitors on display, aluminum frames, green sign 维修. 3: Nearly dark closed worn corrugated rollup garage gate, weathered rust, worn cream subway tiles, small vintage Chinese paper posters along one side. 4: Golden orange glowing late-night noodle shop with warm mist on inside of very large windows and red canopy, little festive golden Christmas lights. Inspired by the teal and smoky sodium amber contrasts of ref, tactile film set realism, neon reflected on greasy tiles. Each facade extends from one border to the next, building fills the image, no blank parts. Directly front-facing, flat textures. No street, no ground, no roof or sky. Unobstructed. No people, vehicles, pavement, poles, snow in air, borders, no Latin letters, no watermark. Max intricate photographic material texture detail and varied soft window light.
```

</details>

### [Bay Line rolling stock](assets/textures/car.webp)

<details><summary>ImageGen prompt</summary>

```text
Use case: stylized-concept. Asset type: 3D retro train material atlas. A single 2:1 image EXACTLY DIVIDED IN 4 EQUAL QUADRANTS with NO BORDERS. Each quadrant is a straight orthographic photograph that fills the quadrant edge-to-edge. Reference is color mood only, a contrast of teal-blue and tungsten amber. The outside and interior walls of the same 1990s Shenzhen vintage dark jade turquoise enamel metro train at night, realistic cinematic industrial science fiction, battered textured and riveted, dirty frost, very high resolution. No camera perspective, no visible ceiling, no visible floors or sidewalls. TOP LEFT quadrant is full FRONTAL orthographic exterior elevation texture of a train side wall section, with a row of two amber glowing rectangular rounded steel-framed windows, warm amber seats inside, dark oxidized deep green paint, copper trim and cream stripe, a bit of thin snow on lip, beam across the bottom edge. TOP RIGHT quadrant is centered closed double sliding doors of this same train, viewed straight on from outside, two windows with split metal doors, scratched enamel, warm smoky orange light behind frosted glass. BOTTOM LEFT quadrant is inside the train a view of the worn jade painted sheet metal riveted industrial panels with copper molding, solid full frame no windows or doors, behind a few small worn old Chinese subway posters and a vintage route map placard and brass intercom on left. BOTTOM RIGHT quadrant is an uninterrupted texture of worn, oxidized greenish dark teal metal wall panels of the train with intermittent vertical metal trim, bolts, micro detail layered patina and horizontal stripes, no signs, no windows, no doors. Surfaces extend right to all edges, no blank space, no perspective, identical exposure, no people, no frame, no Latin text or watermarks. Beautiful authentic Shenzhen atmosphere, eerie warm interior glow, gritty cinematic realism.
```

</details>

### [Snow-covered spruce bough](assets/textures/pine.webp)

<details><summary>ImageGen prompt</summary>

```text
Use case: stylized-concept. Asset type: TRANSPARENT PNG isolated row of spruce branches for 3D tree construction. Vivid photorealistic outdoor flora. Cut out one single broad dense magnificent nordmann fir tree BOUGH, hanging in 3D with far tiny sprigs. It extends horizontally across the frame, the bare thicker base stem is at the far LEFT EDGE and the lively upcurved snowy tip is at the far RIGHT. The silhouette is roughly wide triangular like a wing, thicker on the left, asymmetrical layered intricate secondary branches and realistic detailed tiny deep green dark needles with mounds of WHITE SNOW accumulated in irregular clumps over the tops of the layers. Camera looking at the branch side from slightly above. Very organic, long and wide, fills a wide horizontal 2:1 canvas. A single thick and bushy cut snowy tree branch, not a whole tree. Isolate on transparent background. No light strings, no decor, no ornaments, no text, no other objects, no shadows outside the bough. Diffuse soft winter light, naturally textured. Reference for cool shadow tonality only.
```

</details>

### [Wet paving](assets/textures/slabs.webp)

<details><summary>ImageGen prompt</summary>

```text
Use case: stylized-concept. Technical asset for photoreal 3D interactive environment. Create a perfectly seamlessly TILEABLE square diffuse/albedo material texture of an apocalyptic winter wet dark blue charcoal granite pavement at midnight, shot straight down from directly overhead, perfectly flat orthographic scan. Large horizontal rectangular rough Chinese paving slabs in a running bond, width 1m, height .5 m, thin hairline grout recessed joints. Entire sample 4m by 4m, four stones horizontally and eight rows vertically. Rich fine bumps, tiny chips, scuffs, rain water darkened patches of stone, sparse pale rock salt and a few faintly snowy slushy footprints, bright gritty frosting thin traces of snow and white ice accumulated alongside some joints, old and weathered, very realistic at high resolution. Mostly wet dark pavement. No scenery or scene lighting in texture, no hard shadows no directionality, no artificial lines, no perspective, fills whole canvas. Whole image wraps continuously from top to bottom and left to right. Cool neutral tones in keeping with ref.
```

</details>

### [Apartment windows](assets/textures/tower.webp)

<details><summary>ImageGen prompt</summary>

```text
Use case: stylized-concept. Photoreal texture for a nighttime building facade in a 3D game. SQUARE 1:1 seamless repeatable whole image. Flat front orthographic elevation photograph of a single section of a very dense old futurist decaying high rise Shenzhen Chinese apartment building at night. Traditional concrete tiled charcoal grimy walls, different sizes of window cages, delicate edges and balconies, industrial air conditioning units, dark steel industrial vents, cables, rust streaks, signs of life. About 13 floors high by 11 apartments across. A few amber and pale ivory tungsten lit windows isolated among the misty petrol dark teal and cool cyan darker windows. Black window, metal balcony details, weatherworn decals. 80 percent windows are dark. No adjacent buildings or ground or sky or borders, wall fills entire image to repeat perfectly on top, bottom, left and right. Ultrarealistic photographic detail of an authentic Shenzhen skyscraper in shadow, not graphic lines. See reference for distant science fiction color palette and contrast only. No framing, no text overlay, no people, no signage, orthographic straight flat.
```

</details>

### [A promise](assets/textures/note.webp)

<details><summary>ImageGen prompt</summary>

```text
Create one wide cinematic 2.2:1 still for an original prestige sci-fi mystery game set on a snowbound Christmas Eve in Shenzhen. First image is the exact design of our original heroine Mei (adult Chinese woman, strong natural face, copper red hair half up in small high knot and hair flowing to the shoulder, oxblood worn leather structured suit with enormous angular shoulder cape, straps, dark gloves). Second is lighting and shoulder styling reference, last is color and mood only. Photographic 35mm anamorphic lens, painterly pools of tungsten against deep dirty petrol-blue, lush heavy air, dramatic silhouette, strong directional haze, natural grain and black levels, photoreal art direction with delicate tactile detail. One original shot only, edge to edge, no type, no black bars, no watermark, no UI. At 23:59 in a cramped Nanshan urban village electronics repair shop, an intimate near-profile close-up of Mei on the right side of the frame with amber rimlight on the strands of her red hair as she studies ONE tiny exquisite ivory origami paper crane in her open gloved hand, cool cyan ghost light from a stack of flickering CRT screens behind her, soft blurred garland of miniature golden Christmas lights and a red paper 福 on a rain-slick window. An expression of private sorrow and disbelief.
```

</details>

### [Last train](assets/textures/ride.webp)

<details><summary>ImageGen prompt</summary>

```text
Create one wide cinematic 2.2:1 still for an original prestige sci-fi mystery game set on a snowbound Christmas Eve in Shenzhen. First image is the exact design of our original heroine Mei (adult Chinese woman, strong natural face, copper red hair half up in small high knot and hair flowing to the shoulder, oxblood worn leather structured suit with enormous angular shoulder cape, straps, dark gloves). Second is lighting and shoulder styling reference, last is color and mood only. Photographic 35mm anamorphic lens, painterly pools of tungsten against deep dirty petrol-blue, lush heavy air, dramatic silhouette, strong directional haze, natural grain and black levels, photoreal art direction with delicate tactile detail. One original shot only, edge to edge, no type, no black bars, no watermark, no UI. Inside an old, empty Chinese commuter train. A medium portrait from behind the redheaded girl Mei, looking through the huge rain-streaked window. A hot amber shaft of light cuts across her oversized leather shoulder. Outside in a blue-black snowstorm an impossibly huge dimly luminous ghost koi floats above the lights of the Shenzhen Bay skyline. Worn jade enamel train trim, cream hanging straps, a passenger's forgotten tiny wrapped Christmas gift on the seat, dark windblown snow. Quiet, lonely and uncanny.
```

</details>

### [The phone call](assets/textures/call.webp)

<details><summary>ImageGen prompt</summary>

```text
Create one wide cinematic 2.2:1 still for an original prestige sci-fi mystery game set on a snowbound Christmas Eve in Shenzhen. First image is the exact design of our original heroine Mei (adult Chinese woman, strong natural face, copper red hair half up in small high knot and hair flowing to the shoulder, oxblood worn leather structured suit with enormous angular shoulder cape, straps, dark gloves). Second is lighting and shoulder styling reference, last is color and mood only. Photographic 35mm anamorphic lens, painterly pools of tungsten against deep dirty petrol-blue, lush heavy air, dramatic silhouette, strong directional haze, natural grain and black levels, photoreal art direction with delicate tactile detail. One original shot only, edge to edge, no type, no black bars, no watermark, no UI. On a broken Shenzhen waterfront viaduct at the end of the world an isolated vermilion public payphone booth blazes white through sheets of fine rain. Mei stands in 3/4 rear profile on the left, reaching for the handset in the booth. Deep amber mist, flooded dystopian skyline of Shenzhen Bay and distant needle tower in the haze, an ominous eclipsed black sun above the skyline in the right third of the frame. Dark reflective water, twisted rebar and dangling Christmas lights, oppressive and mythic.
```

</details>

### [Ticket and payphone hardware](assets/textures/panels.webp)

<details><summary>ImageGen prompt</summary>

```text
A seamless realistic PBR photographic TEXTURE ATLAS for a videogame. Exactly 2:1 canvas, divided at EXACT horizontal midpoint into two equally wide square tiles with no margin or gutters. Both images fully front-facing, 90 degree rectified flat straight-on elevations, fully fill each square, no perspective. LEFT SQUARE: detailed macro frontal closeup of a ticket vending machine front panel inside an old Shenzhen elevated train station. Weathered faded vermilion 1980s painted steel, subtle chipped edges, water marks, thin gold trim, recessed pale mint glowing CRT route schematic and fare readout, a keypad of actual physical ivory plastic buttons on the right below the glass, thin horizontal black ticket output slot at bottom. RIGHT SQUARE: closeup of a very old vermilion enamel public telephone front panel, no handset or dangling cord, payphone has rows of square brass number buttons inset lower right, a tiny amber glowing digital fare display, coin slot, tiny Chinese symbol stickers above, blank dark recessed cradle area on leftmost third for a separate receiver. Both images are flush against all edges of their squares, retro-futurist Chinese utilitarian objects, old hardware from 1980s Hong Kong, scratched lacquer and worn, fine realistic texture, amber punctual highlights and cool cyan shadows. No people or walls, no borders, no labels that say ticket or phone, no frame, just two machine panels directly adjacent, every pixel covered with useful panel texture.
```

</details>

### [Homecoming](assets/textures/reunion.webp)

<details><summary>ImageGen prompt</summary>

```text
A single original, photorealistic, cinematic anamorphic 2.2:1 closing frame of a haunting live action science fiction mystery in Shenzhen. A very human reunion at midnight in the snow. Use the first and second attached images for the exact design of Mei, a grown Chinese courier with copper-red hair half up in a small knot and falling down to the shoulder, weathered oxblood huge structured shoulder cape jacket, gloves, and tiny amber lamp on the back of her leather jacket. The third is color reference. COMPOSITION: the women are in CLOSE UP at the LEFT THIRD, embracing at the open door of an antique weathered deep jade Chinese commuter train. We see the BACK of Mei on the left. Her slightly younger adult Chinese sister Yun has a black bob, cream wool coat, closed eyes, relieved tears, a tiny folded white origami crane tucked behind her ear. Yun is hugging Mei with her arms around her shoulders, head against her cheek. Tungsten backlight on red hair. Their faces and heads confined to the LEFT 40 percent. Rest of frame on RIGHT is out of focus snowy teal Shenzhen night skyline glimmers and soft bokeh of distant red paper lanterns and warm Christmas lights, expansive dark negative space. Beautiful practical volumetric golden light coming through the snow, cinematography with deep petrol blue and copper palette, poetic stillness, soft lens halation and film grain. One uninterrupted photograph filling the frame. No visible text, no typography, no black bars, no UI.
```

</details>
