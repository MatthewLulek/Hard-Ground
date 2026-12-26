# Hard Ground

A cozy 3D mining game that runs in the browser. You have a pick and no money. There is a village that could use some help, and a hill full of rocks that won't mind.

![The miner on a forest road, with morning light coming through the trees](docs/screenshot.jpg)

You make your own miner first. Then you mine. What you dig up can go to the shop as rocks, or you can work the bellows at the smelter and sell bars, or you can leave it in a pile there and come back when you feel like it. Pump when it hits the gold and three times as much comes out. Marta can build you a bigger crucible. Later on there is a mule named Turnip. You load her bags, and she runs them to town and comes back.

Everything has one price, and it stays that price. The farther you have to go for it, the more it's worth. There's a list at Wen's stall.

Mining is how you get ahead. The rest is there because a person can't dig all day: fishing in six different waters (one of them is murky, and one of them glows), a homestead with four hens who have names, houses to visit, homework to do, benches to sit on, and a kid named Zoe who collects skulls, and has more cats than she lets on. An old lady named Pell will give you a camera, if you go and say hello. There are birds she'd like to see again. A man named Abner will teach you how to do nothing. He's been at it for fifty-one years, and there are thirty-nine kinds of fish in the valley, and he'd like to hear that somebody caught all of them.

People leave notes on the notice board. One of them would like a letter. One of them lost a sheep. One of them has never seen snow up close. There are three at a time, and once those are done there won't be any more until you've opened up somewhere new. None of it is rocks. They pay you in things you can't buy, and there's a shelf in your house for that.

You keep a field book. Your quests, your pack, your journal, your pictures, your fish and a map are all in it, in your own handwriting. Everybody else has their own paper. Wen writes receipts, Marta draws everything before she makes it, and the smelter gets whatever was wrapped around the bricks.

There's music. The band on the title card is mostly rocks, and a man named Oswin is building a trombone.

Now and then the sky does something. There are thunderstorms, thick fogs, falling stars, northern lights, and nights when somebody left all of the stars on. Each of those comes about one day in twenty, and they all have songs of their own. In the fog's song you can't see who's playing, and neither can they. There's nothing you can do to hurry one up.

## Play it

There is nothing to install or build.

- **On your computer:** download the whole folder and open `index.html`. The songs are in `music/`, so keep that next to it.
- **On the web, with GitHub Pages:** in the repository, go to **Settings > Pages**. Under **Build and deployment**, choose **Deploy from a branch**, then `main` and `/ (root)`, and save. After a minute or two the game is at `https://YOUR-NAME.github.io/YOUR-REPOSITORY/`.

It needs a browser with WebGL 2, which is any recent one. If it runs slowly, it notices. It gives up a little sharpness first, and then some of the grass. You can also press Esc and set Graphics to Medium, Low or Ultra Low yourself.

## Controls

| Key | What it does |
| --- | --- |
| W A S D | Walk |
| Drag, scroll | Look around, zoom |
| E, Space or click | Mine, talk, sit down. Press again when the mark is in the gold for a true strike |
| E, by the water | Throw a line in, once you have a rod. Leave it alone until the bobber goes under, and then press E or click. You get about a second |
| 1 to 5 | Abilities |
| F | Work nearby veins by yourself |
| Space, away from a rock | Jump. Rocks, crates, fences and anything else that low will hold you |
| H | Go home: the village fire, or your own house once you have one. It takes ten minutes to work again |
| Hold T | Wave, cheer, dance, bow, salute, sit, wink, or lean on something that isn't there |
| C | Look through the camera, once you have one. E or click takes the picture, scroll zooms, the arrow keys aim, C puts it away |
| Q, I, J, L, M | Open the field book to Quests, Pack, Journal, Fish or Map. The other pages are on the bookmarks |
| Arrow keys, in the book | Turn pages, and go up and down a list |
| Click the slip under the map | Read the whole quest. Press Track on any quest to follow that one. The yellow tab folds the slip away |
| P | Hide everything on screen |
| At your own place | You collect everything by hand. Drag the eggs to the basket (some hens have to be asked to get up), pull the vegetables until they let go, pick the apples off the branch, and smoke the bees before you scrape the comb. E does the next one for you, and Esc leaves with what you've got |
| Esc | Menu, settings and saved games |

It works on a phone, too. The left thumb walks, the right thumb looks, and a tap jumps. At the hen house, the garden, the apple trees and the hives, you do it all with one finger. The field book shows one page at a time there. Swipe to turn it.

## Saving

The game saves by itself as you go. Press **Esc** for three more slots you can save to, load from and throw out.

Saves and pictures are kept in your browser. They stay on that device, and clearing the browser's site data erases them.

## What's in here

| File | What it holds |
| --- | --- |
| `index.html` | The page, the styles and everything on screen that isn't 3D |
| `js/balance.js` | Prices, ores, upgrades and the numbers behind them |
| `js/core.js`, `js/world.js`, `js/town.js` | Shape-building tools, the land, the buildings |
| `js/hollow.js`, `js/garden.js` | The Hollow: the fence, the gate and the watchtower, and what's behind it |
| `js/climb.js` | What you can stand on, and how high it is |
| `js/fx.js` | Sky, light, water sparkle, particles, light through the trees |
| `js/quick.js` | Drawing all of it without wearing out the computer: everything handed over in one batch, nothing drawn that isn't in the picture, and plainer shapes far off on the lower settings |
| `js/actors.js`, `js/extras.js` | Villagers, crew, small animals, Zoe |
| `js/bones.js` | Skulls, one sort for each part of the valley |
| `js/emote.js` | The emotes and the wheel you pick them from |
| `js/maker.js` | The screen where you make your miner, and the hair |
| `js/smelt.js` | The smelter, and smelting |
| `js/turnip.js` | What Turnip carries, and the way she takes |
| `js/beasts.js` | Turnip the mule and the deer, and how they walk |
| `js/nature.js` | Wind, fireflies, and the rare weather |
| `js/birds.js` | The birds: what they look like, where they sit, and the pelican |
| `js/camera.js`, `js/pell.js` | The camera and where its pictures are kept; Pell and her bird feeder |
| `js/story.js` | Quests and most of what people say |
| `js/quest.js` | The slip that says what to do next |
| `js/book.js`, `js/pages.js` | The field book: how it opens and turns, and what's on every page |
| `js/papers.js` | Everybody else's paper: Wen's receipts, Marta's blueprints, Odile's register, the notice board, the smelter, and the plan of your lot |
| `js/atlas.js` | The map, drawn in ink and watercolor from the real shape of the land |
| `js/jobs.js`, `js/favors.js` | The odd jobs on the notice board: how a favor works, and the twelve people who want one |
| `js/cobb.js` | Cobb and the three things he wants: the traps, the trees, and the lattice fence |
| `js/oswin.js` | Oswin, his trombone, and how he holds it |
| `js/fishing.js`, `js/rooms.js`, `js/places.js` | Fishing, house interiors, the homestead and other places |
| `js/harvest.js` | Eggs, vegetables, apples and honey, up close: the hens, the basket, the branch, the comb, and what your hands do |
| `js/little.js` | Small things to find: a sheet of homework, a sweater, a lamp, and a dog who likes fish |
| `js/bog.js` | The murky pond in Pinescar, its frogs, and the ice along the river on Highshelf |
| `music/` | The songs, as MP3s |
| `js/songs.js` | Which song plays when, and keeping your pick on the beat during the Work song |
| `js/audio.js` | Every other sound, made as it plays |
| `js/game.js`, `js/saves.js`, `js/ui.js`, `js/main.js` | The rules, save slots, menus, and starting up |

Every model, texture and sound effect is made by the code when the game starts, so there are no art files. The songs are the only recordings. If the `music` folder goes missing, the game plays some older songs that it knows by heart.

A few lines look for `window.claude`. They let saves and pictures follow your account when the game runs as a Claude artifact. Anywhere else they do nothing.

## Credits

- [three.js](https://threejs.org) r160, MIT License. A copy is in `lib/`.
- The fonts are Alegreya, Kalam and Archivo Narrow, all under the SIL Open Font License. Copies are in `fonts/`.
- Most of the instruments in the songs are from [VSCO 2 Community Edition](https://github.com/sgossner/VSCO-2-CE) and the [Versilian Community Sample Library](https://github.com/sgossner/VCSL) by Versilian Studios, recorded by Sam Gossner and Simon Dalzell and given away under CC0.
- The songs for the northern lights, the storm and the stars also use the [Sonatina Symphonic Orchestra](https://github.com/peastman/sso) by Mattias Westlund and the [G-Town Church Sampling Project](https://github.com/sfzinstruments/GTownChurchSamplingProject) by Tobias Marberger. Both are under [Creative Commons Sampling Plus 1.0](https://creativecommons.org/licenses/sampling+/1.0/), which asks for this line, so please leave it in.
- Everybody else who lent a note, and what they played, is in `music/credits.txt`.
- Made with Claude.
