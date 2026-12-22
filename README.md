# Hard Ground

A cozy 3D mining game that runs in the browser. You have a pick and no money. There is a village that could use some help, and a hill full of rocks that won't mind.

![The miner on a forest road, with morning light coming through the trees](docs/screenshot.jpg)

Mining is how you get ahead. The rest is there because a person can't dig all day: fishing, a homestead with chickens, houses to visit, benches to sit on, and a kid named Zoe who collects skulls.

## Play it

There is nothing to install or build.

- **On your computer:** download the folder and open `index.html`.
- **On the web, with GitHub Pages:** in the repository, go to **Settings > Pages**. Under **Build and deployment**, choose **Deploy from a branch**, then `main` and `/ (root)`, and save. After a minute or two the game is at `https://YOUR-NAME.github.io/YOUR-REPOSITORY/`.

It needs a browser with WebGL 2, which is any recent one. If it runs slowly, press Esc and set Picture to Medium or Low.

## Controls

| Key | What it does |
| --- | --- |
| W A S D | Walk |
| Drag, scroll | Look around, zoom |
| E, Space or click | Mine, talk, sit down. Press again when the mark is in the gold for a true strike |
| 1 to 5 | Abilities |
| F | Work nearby veins by yourself |
| H | Go home to the fire |
| I, J, L, M | Pack, journal, fishing log, map |
| P | Hide everything on screen |
| Esc | Menu, settings and saved games |

It works on a phone, too. The left thumb walks and the right thumb looks.

## Saving

The game saves by itself as you go. Press **Esc** for three more slots you can save to, load from and throw out.

Saves are kept in your browser. They stay on that device, and clearing the browser's site data erases them.

## What's in here

| File | What it holds |
| --- | --- |
| `index.html` | The page, the styles and everything on screen that isn't 3D |
| `js/balance.js` | Prices, ores, upgrades and the numbers behind them |
| `js/core.js`, `js/world.js`, `js/town.js` | Shape-building tools, the land, the buildings |
| `js/fx.js` | Sky, light, water sparkle, particles, light through the trees |
| `js/actors.js`, `js/extras.js` | Villagers, crew, animals, Zoe |
| `js/story.js` | Quests and most of what people say |
| `js/fishing.js`, `js/rooms.js`, `js/places.js` | Fishing, house interiors, the homestead and other places |
| `js/audio.js` | All the music and sound, made as it plays |
| `js/game.js`, `js/saves.js`, `js/ui.js`, `js/main.js` | The rules, save slots, menus, and starting up |

Every model, texture and sound is made by the code when the game starts, so there are no art files.

A few lines look for `window.claude`. They let saves follow your account when the game runs as a Claude artifact. Anywhere else they do nothing.

## Credits

- [three.js](https://threejs.org) r160, MIT License. A copy is in `lib/`.
- The fonts Grenze, Grenze Gotisch and Alegreya Sans, SIL Open Font License. Copies are in `fonts/`.
- Made with Claude.
