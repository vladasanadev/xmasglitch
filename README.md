# XMAS GLITCH

On Christmas Eve, Shenzhen stops at 23:59. Mei’s sister Yun has vanished on the last train. Three folded cranes are the only clues she left behind.

![Mei facing the Christmas tree above Shenzhen Bay](docs/bay.jpg)

## Play

[Download the offline game](https://github.com/vladasanadev/xmasglitch/raw/refs/heads/main/play/Xmas-Glitch.html) and open the HTML file in a browser with WebGL 2 enabled. It includes the artwork, fonts, code and audio. The first keypress or tap starts the sound.

The opening quest takes you from the snowy waterfront to Platform 9, through a moving train and onto the other shore. Try shifting reality wherever the trail goes cold. Select the location at the top of the screen to visit another chapter.

| Action | Keyboard | Mouse or touch |
| --- | --- | --- |
| Walk | WASD or arrows | Click or tap the ground |
| Look around | J and L | Drag |
| Zoom | V resets the camera | Scroll |
| Interact | E or Space nearby | Select an object to walk to it |
| Follow the next clue | Move toward the edge arrow | Select the objective or the edge arrow |
| Shift reality | Q | Select the dial |
| Route power | 1, 2 and 3 | Select a dial to rotate it |
| Switch chapters | C | Select the current location |
| Open memories | R | Select the photo icon |
| Sound | M | Select the speaker |
| Pause | Escape or P | Select pause |

![The last train waiting at Platform 9](docs/platform.jpg)

![Overhead lights in the carriage](docs/train.jpg)

![A payphone on the flooded other shore](docs/shore.jpg)

## Run from source

The checked-in build runs without a network connection. To rebuild, use Node.js and npm. This project was tested with Node.js 22.

```sh
npm ci
npm run build
npm start
```

Open [the local server](http://127.0.0.1:4173/). Set `PORT` to change its port. The build creates the browser bundle in `dist/game.js` and the standalone edition in [play/Xmas-Glitch.html](play/Xmas-Glitch.html). Rebuild after changing game code or art.

## Test

`npm test` uses Playwright with local Chrome to play the entire offline quest on desktop and in a touch viewport. It exercises movement, the camera, both realities, memory recovery, the relay, the train, the phone call, the ending and a restart. Use `npm test -- --desktop` or `npm test -- --touch` to run one pass. Set `GAME_URL` to test a served build and `SCREENSHOTS` to save captures.

## Project notes

The game uses Three.js, browser shaders and a procedural Web Audio score. Its walkable areas are four compact 3D sets. Panoramas supply the distant skyline. Progress lasts for the current session, and all chapters are accessible from the start.

See [art direction and image prompts](ART.md), the [Three.js license](assets/THREE-LICENSE.txt) and the font licenses for [Anton](assets/fonts/ANTON-LICENSE.txt), [Manrope](assets/fonts/MANROPE-LICENSE.txt) and [IBM Plex](assets/fonts/PLEX-LICENSE.txt).
