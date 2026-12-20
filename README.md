# XMAS GLITCH

[Play on GitHub Pages](https://vladasanadev.github.io/xmasglitch/)

![Mei above Shenzhen Bay](xmas-glitch/public/shenzhen/cover.webp)

Shenzhen Bay, Christmas Eve, 23:59. The last train took Mei’s sister Yun out of the city’s memory. When a disconnected phone rings with Yun’s secret knock, Mei has one minute that keeps repeating.

Follow the small gold glint to the red phone near the tree. The glint points sideways when a destination is out of view. Press Q for detailed guidance. Use the watch to see who is sitting on the empty bench. From there you can visit the clock shop and the post office in either order, cross the rooftops and catch the train. The full story has five chapters, three endings and a playable epilogue. Three folded cranes mark optional letters that can change the ending. Find them before you board the Night Express.

## Controls

| Action | Keyboard and mouse |
| --- | --- |
| Walk or run | WASD or hold Shift while moving |
| Look around | Drag or use the arrow keys |
| Turn the camera forward / zoom | R / scroll |
| Jump / slide | Space / C |
| Interact or talk | F |
| Pick a reply | 1, 2 or 3 |
| Shift between worlds | E |
| Call the guiding bird / open journal | Q / J |
| Toggle Story assist | B |
| Photo mode / pause / sound | P / Esc / M |

The game also supports a standard gamepad and touch controls. Story assist, graphics, audio, text size and reduced motion are under Settings. Checkpoints and discovered endings are stored locally in your browser when available.

## Running locally

Use a WebGL 2 browser and Node 22.12 or later for development.

```sh
npm ci
npm start
npm test
npm run build
npm run offline
```

The source for the current game lives in [xmas-glitch](xmas-glitch/). The production build writes the root HTML and the Shenzhen script and stylesheet, plus four losslessly compressed character packs in the dist folder. GitHub Pages serves those files together with the game’s public assets. Opening the menu loads the poster and interface first. The city starts loading when you begin or resume a story. The offline command also generates a self-contained local file at `play/Xmas-Glitch-3D.html`. It works without a server. The [original four-chapter version](play/Xmas-Glitch.html) remains available separately.

[Asset credits](xmas-glitch/ASSETS.md) · [Original art notes](ART.md)

