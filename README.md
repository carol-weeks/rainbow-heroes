# Rainbow Hero

A game of hearts, shamrocks and rainbows for blind and sighted players. It works with screen readers and with its own voice.

Copyright (C) 2026 Carol and Josh (jhdrummer3).

## How to play

- **Rainbow Run**: hearts, shamrocks, gold, rainbows and storms fall on the left, in the middle or on the right. The voice says what falls and where, and the sound comes from that side. Go there to catch it, and stay away from storms. There are four speeds.
- **Rainbow lands**: seven lands gather hearts and shamrocks by themselves, also while the game is closed.
- **Paint the rainbow**: use hearts and shamrocks to paint seven colors. A pot of gold waits at the end of each rainbow.
- **Upgrade your hero**: ten upgrades, six rides, and outfits, hats, sparkle trails and friends, for money or gold.
- **Every day**: a daily gift and three goals. There are 15 badges.
- **Grand Rainbow**: start the lands again for stars that make everything bigger forever.

Every game starts with $80,000 and 20,000 gold. The developers of the game start with $800,000,000 and 200,000,000 gold. They are known by the first name of the hero or the profile. All money and gold is pretend.

## Keys

- Left arrow or A: left. Up or Down arrow or S: middle. Right arrow or D: right.
- In a run: T time left, C what you caught, W where you are, P pause, Escape run menu.
- Number keys choose. R reads the screen again. Escape goes back.
- F1 help, F2 voice on or off, F3 sounds on or off, F5 say the last thing again.

## Sounds

The app makes all of its own sounds. On Linux they are 24-bit, 48,000 Hz, stereo WAV files.

## Get it

- Linux: `bash scripts/build-linux.sh`, or `nix-build` on NixOS and Sona.
- Android: `cd mobile/android && nix-shell sdk.nix --run ./build.sh`
- Windows: `nix-shell -p curl unzip zip nsis librsvg imagemagick python3 --run windows/build.sh`
- Any web browser: open `www/index.html`.

## Tests

- `node tests/test_hero.js` plays the game without a screen.
- `electron tests/web_smoke.js` tests the web app.
- `RAINBOW_HERO_SELFTEST=1 rainbow-hero` tests the Linux app. Use a hidden display.

## Privacy

Your game is kept on your own device. Nothing is sent anywhere.

## License

GNU Affero General Public License, version 3 or later. See LICENSE. Copyright (C) 2026 Carol and Josh (jhdrummer3).
