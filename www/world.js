// SPDX-License-Identifier: AGPL-3.0-or-later
// Rainbow Hero: the lists the game is made of. Lands, upgrades, rides, looks, badges and help.
// Copyright (C) 2026 Carol and Josh (jhdrummer3).
"use strict";
var VERSION = "1.0.0", APP_NAME = "Rainbow Hero";

// Starting money and gold. The developers of the game get the bigger start. They are known by the
// first name of the hero or of the profile, the same way as in Open World.
var DEVELOPERS = ["josh", "joshua", "carol", "chase", "kevin", "jhdrummer3"];
var DEVELOPER_START = { money: 800000000, gold: 200000000 };
var PLAYER_START = { money: 80000, gold: 20000 };

var KINDS = [
  { id: "heart", name: "Heart Keeper", text: "gathers 10 percent more hearts" },
  { id: "clover", name: "Shamrock Scout", text: "gathers 10 percent more shamrocks" },
  { id: "painter", name: "Rainbow Painter", text: "paints rainbows with 10 percent fewer hearts and shamrocks" }
];

// rate: how many a second at level 1. Every 25 levels the land gathers twice as much.
var LANDS = [
  { id: "red", name: "Red Heart Meadow", kind: "hearts", rate: 1, cost: 2000 },
  { id: "orange", name: "Orange Shamrock Hill", kind: "shamrocks", rate: 3, cost: 20000 },
  { id: "yellow", name: "Yellow Heart Garden", kind: "hearts", rate: 10, cost: 200000 },
  { id: "green", name: "Green Shamrock Glen", kind: "shamrocks", rate: 30, cost: 2000000 },
  { id: "blue", name: "Blue Heart Bay", kind: "hearts", rate: 100, cost: 20000000 },
  { id: "indigo", name: "Indigo Shamrock Forest", kind: "shamrocks", rate: 300, cost: 200000000 },
  { id: "violet", name: "Violet Heart Castle", kind: "hearts", rate: 1000, cost: 2000000000 }
];
var LAND_GROWTH = 1.22, LAND_DOUBLE = 25, LAND_MAX = 200;
var COLORS = ["red", "orange", "yellow", "green", "blue", "indigo", "violet"];
var PRICE = 5;   // dollars for one heart or shamrock

var SKILLS = [
  { id: "basket", pay: "money", name: "Heart Basket", text: "Each catch in a Rainbow Run is 20 percent bigger", cost: 10000, grow: 2.4, max: 25 },
  { id: "boots", pay: "money", name: "Shamrock Boots", text: "Your lands gather 10 percent more", cost: 15000, grow: 3, max: 25 },
  { id: "smile", pay: "money", name: "Market Smile", text: "Hearts and shamrocks sell for 10 percent more", cost: 12000, grow: 3, max: 25 },
  { id: "gloves", pay: "money", name: "Rainbow Gloves", text: "6 percent more chance to save something you missed", cost: 20000, grow: 2.2, max: 10 },
  { id: "umbrella", pay: "money", name: "Storm Umbrella", text: "Blocks one more storm in every run", cost: 25000, grow: 3, max: 5 },
  { id: "lantern", pay: "money", name: "Moonlight Lantern", text: "Your lands keep gathering 2 more hours while you are away", cost: 30000, grow: 2.2, max: 10 },
  { id: "wings", pay: "gold", name: "Golden Wings", text: "Lands and catches are 25 percent bigger", cost: 4000, grow: 2.1, max: 20 },
  { id: "crown", pay: "gold", name: "Lucky Shamrock Crown", text: "More gold falls in Rainbow Runs, and each piece is worth 10 percent more", cost: 2500, grow: 2, max: 12 },
  { id: "goldheart", pay: "gold", name: "Heart of Gold", text: "20 percent more gold in every pot of gold", cost: 3000, grow: 2, max: 15 },
  { id: "hourglass", pay: "gold", name: "Rainbow Hourglass", text: "Rainbow Runs last 5 seconds longer", cost: 3000, grow: 2.2, max: 6 }
];

var RIDES = [
  { id: "feet", name: "your own two feet", cost: 0, mult: 1 },
  { id: "scooter", name: "Rainbow Scooter", cost: 25000, mult: 1.2 },
  { id: "boat", name: "Cloud Boat", cost: 1000000, mult: 1.5 },
  { id: "carriage", name: "Butterfly Carriage", cost: 30000000, mult: 2 },
  { id: "dragon", name: "Friendly Dragon", cost: 600000000, mult: 3 },
  { id: "unicorn", name: "Shamrock Unicorn", cost: 20000000000, mult: 5 },
  { id: "star", name: "Shooting Star", cost: 1000000000000, mult: 8 }
];

var LOOKS = [
  { slot: "outfit", title: "Outfits", items: [["green vest", "a green vest with a shamrock button", 500], ["heart cape", "a red velvet cape covered in little hearts", 2500], ["rainbow coat", "a long coat with all seven colors of the rainbow", 10000], ["golden armor", "shining golden armor with a heart on the chest", 50000]] },
  { slot: "hat", title: "Hats", items: [["shamrock cap", "a soft cap with a shamrock on top", 400], ["heart bow", "a big pink bow shaped like a heart", 1500], ["rainbow top hat", "a tall top hat with a rainbow band", 8000], ["star tiara", "a silver tiara with tiny stars", 30000]] },
  { slot: "trail", title: "Sparkle trails", items: [["heart trail", "little hearts float behind you", 1000], ["shamrock trail", "green shamrocks spin behind you", 1000], ["rainbow trail", "a rainbow ribbon follows you", 12000], ["gold dust", "gold dust glitters behind you", 40000]] },
  { slot: "friend", title: "Friends", items: [["ladybug", "a ladybug named Dot rides on your shoulder", 800], ["lamb", "a woolly lamb named Clover trots beside you", 3000], ["fox", "a red fox named Ember runs beside you", 9000], ["baby dragon", "a baby dragon named Sprinkle flies beside you", 60000]] }
];

var SPEEDS = [
  { id: "relaxed", name: "Relaxed", fall: 5, mult: 1, text: "5 seconds to move" },
  { id: "easy", name: "Easy", fall: 3.5, mult: 1.25, text: "3 and a half seconds to move" },
  { id: "medium", name: "Medium", fall: 2.4, mult: 1.6, text: "about 2 and a half seconds to move" },
  { id: "fast", name: "Fast", fall: 1.6, mult: 2.2, text: "about 1 and a half seconds to move" }
];
var RUN_SECONDS = 60;
var LANES = ["left", "middle", "right"];
var FALLING = {
  heart: { name: "Heart", sound: "heart" }, shamrock: { name: "Shamrock", sound: "shamrock" }, gold: { name: "Gold", sound: "gold" },
  storm: { name: "Storm", sound: "storm" }, rainbow: { name: "Rainbow", sound: "rainbow" }
};

var RANKS = [[0, "Rainbow Beginner"], [1, "Shamrock Friend"], [3, "Heart Helper"], [7, "Color Keeper"], [15, "Lucky Star"], [30, "Rainbow Champion"], [60, "Grand Rainbow Hero"]];

var GOALS = [
  { id: "caught", n: 30, text: "Catch 30 things in Rainbow Runs" },
  { id: "bands", n: 3, text: "Paint 3 colors on a rainbow" },
  { id: "bought", n: 3, text: "Buy 3 upgrades of any kind" }
];
var GOAL_MONEY = 25000, GOAL_GOLD = 250, ALL_GOALS_GOLD = 1000, GIFT_MONEY = 10000, GIFT_GOLD = 500;

var BADGES = [
  ["run1", "First Run", "finish a Rainbow Run", function (s) { return s.stats.runs >= 1; }],
  ["run25", "Rainbow Runner", "finish 25 Rainbow Runs", function (s) { return s.stats.runs >= 25; }],
  ["streak10", "Ten in a Row", "catch 10 in a row", function (s) { return s.stats.bestStreak >= 10; }],
  ["streak25", "Golden Hands", "catch 25 in a row", function (s) { return s.stats.bestStreak >= 25; }],
  ["perfect", "Not One Missed", "finish a run with no misses and no storms", function (s) { return s.stats.perfect >= 1; }],
  ["hearts", "Big Heart", "gather 10,000 hearts in all", function (s) { return s.stats.hearts >= 10000; }],
  ["shamrocks", "Luck of the Glen", "gather 10,000 shamrocks in all", function (s) { return s.stats.shamrocks >= 10000; }],
  ["rainbow1", "Pot of Gold", "finish your first rainbow", function (s) { return s.stats.rainbows >= 1; }],
  ["rainbow10", "Sky Full of Color", "finish 10 rainbows", function (s) { return s.stats.rainbows >= 10; }],
  ["lands", "All Seven Lands", "open all seven rainbow lands", function (s) { return s.lands.every(function (l) { return l > 0; }); }],
  ["ride", "What a Ride", "buy your first ride", function (s) { return s.ride > 0; }],
  ["look", "Dressed for Luck", "wear something in all four looks", function (s) { return LOOKS.every(function (l) { return s.wear[l.slot]; }); }],
  ["maxed", "Best It Can Be", "bring one hero upgrade to its top level", function (s) { return SKILLS.some(function (k) { return s.skills[k.id] >= k.max; }); }],
  ["gift7", "Seven Days of Luck", "open the daily gift 7 days in a row", function (s) { return s.stats.bestGift >= 7; }],
  ["grand", "Grand Rainbow", "make a Grand Rainbow", function (s) { return s.stats.grands >= 1; }]
];

var HELP_TEXT = [
  "Rainbow Hero, version " + VERSION + ".",
  "You are a rainbow hero. You gather hearts and shamrocks, paint rainbows with them, and find the pot of gold at the end of each one. Use your money and gold to make your hero better and better.",
  "Rainbow Run: hearts, shamrocks, gold, rainbows and storms fall on the left, in the middle or on the right. The voice says what falls and where, and the sound comes from that side. Headphones help. Left arrow takes you to the left. Right arrow takes you to the right. Up or Down arrow takes you to the middle. You can also press A, S and D, or the buttons on the screen.",
  "Catch everything except storms. Every 10 catches in a row makes the next catches bigger. A rainbow makes your next 5 catches three times as big. If a storm falls where you are, move away.",
  "In a run, T tells the time left, C tells what you caught, W tells where you are, and P pauses. Escape opens the run menu. You can never lose what you caught.",
  "Four speeds: Relaxed, Easy, Medium and Fast. Faster runs pay more.",
  "Rainbow lands: seven lands gather hearts and shamrocks all by themselves, also while the game is closed. At first they gather for 4 hours while you are away. Every 25 levels a land gathers twice as much.",
  "Paint the rainbow: each of the seven colors needs hearts and shamrocks, and pays about twice what selling them pays. The seventh color finishes the rainbow and opens the pot of gold.",
  "Upgrade my hero: some upgrades cost money and some cost gold. Rides make all your lands faster. Outfits, hats, sparkle trails and friends are for fun.",
  "Grand Rainbow: when you have earned enough, you can start your lands again for rainbow stars. Every star makes lands and catches 5 percent bigger forever. You keep your money, gold, upgrades, ride and looks.",
  "Every game starts with $80,000 and 20,000 gold. The developers of the game start with $800,000,000 and 200,000,000 gold. All the money and gold is pretend. Nothing in the game costs real money.",
  "Keys: number keys choose. R reads the screen again. Escape goes back. F1 is help. F2 turns the voice on or off. F3 turns the sounds on or off. F5 says the last thing again. Control and 1 to 5 open the tabs in the Linux and Windows apps.",
  "Your game saves by itself after every choice, on this device only.",
  "Copyright (C) 2026 Carol and Josh (jhdrummer3). Free software under the GNU Affero General Public License, version 3 or later."
].join("\n\n");
