// SPDX-License-Identifier: AGPL-3.0-or-later
// Rainbow Heroes: the lists the game is made of. Helpers, lands, upgrades, rides, looks, badges and help.
// Copyright (C) 2026 Carol and Josh (jhdrummer3).
"use strict";
var VERSION = "1.7.0", APP_NAME = "Rainbow Heroes";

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

// Helpers gather hearts and shamrocks during a shift. Each new kind is much faster than the last one.
// Helper number i costs 500 times 9 to the power of i, and gathers 0.2 times 3.8 to the power of i a second.
// Animals carry both, leprechauns mostly shamrocks, and cupids mostly hearts.
var HELPER_LIST = [["Rabbit Runner", "animal"], ["Little Leprechaun", "leprechaun"], ["Baby Cupid", "cupid"], ["Pony with a Cart", "animal"], ["Leprechaun on a Scooter", "leprechaun"], ["Swan Boat", "animal"], ["Cupid on a Cloud", "cupid"],
  ["Running Deer Team", "animal"], ["Leprechaun Train Crew", "leprechaun"], ["Cupid Archer", "cupid"], ["Dolphin Ferry", "animal"], ["Leprechaun Balloonist", "leprechaun"], ["Cupid Chariot", "cupid"], ["Friendly Dragon", "animal"],
  ["Leprechaun Wizard", "leprechaun"], ["Shamrock Unicorn", "animal"], ["Moonlight Cupid", "cupid"], ["Leprechaun King", "leprechaun"], ["Queen of the Cupids", "cupid"], ["Rainbow Phoenix", "animal"]];
var HELPERS = HELPER_LIST.map(function (h) { return h[0]; });
var TEAMS = {
  animal: { many: "animals", hearts: 0.5, sound: "hooves", text: "carries hearts and shamrocks" },
  leprechaun: { many: "leprechauns", hearts: 0.25, sound: "jig", text: "carries mostly shamrocks" },
  cupid: { many: "cupids", hearts: 0.75, sound: "wings", text: "carries mostly hearts" }
};
// The magic friends are always there, like the Easter Bunny. Each group carries everything and has its own
// special job, which it does on a big delivery: at least BIG_LOAD seconds of what the helpers gather.
var BIG_LOAD = 1200, DUST_MINUTES = 5, HUGS_FOR_PARTY = 5, PARTY_GOLD = 750, PLAY_MONEY = 10000, PLAY_GOLD = 250;
var FRIENDS = {
  fairy: { many: "fairies", title: "fairies", job: "fairy dust", sound: "fairy", names: ["Dewdrop", "Thistledown", "Moonpetal", "Fernlight"] },
  unicorn: { many: "unicorns", title: "unicorns", job: "paint a stripe", sound: "neigh", names: ["Silvermane", "Bluebell", "Comet", "Snowdrift"] },
  bear: { many: "Kindness Bears", title: "Kindness Bears", job: "hugs", sound: "hug", names: ["Honeypatch", "Brambles", "Mittens", "Old Maple"] }
};
// The unicorn race: what is ahead, and the right thing to do.
var RACE_MOVES = ["Jump over it", "Duck under it", "Fly across it"];
var RACE_THINGS = [["a low, fluffy cloud on the ground", 0], ["a sleeping sheep made of mist", 0], ["a little puddle of moonlight", 0], ["a low branch full of stars", 1], ["a rainbow ribbon tied high between two clouds", 1], ["a big soap bubble floating over the road", 1], ["a wide gap in the rainbow", 2], ["a deep blue valley with no bridge", 2], ["a wide river of stars", 2]];
// Cheer up with the bears: who is sad, the kindest thing, and two things that do not help.
var CHEER = [["A little boy lost his mitten in the snow.", "Help him look for it", "Tell him it was his own fault", "Walk past quietly"], ["A grandmother eats lunch all alone.", "Sit down and eat with her", "Turn up the music", "Take her chair away"], ["A girl dropped her ice cream.", "Share yours with her", "Laugh at the mess", "Tell her to hurry up"],
  ["A new boy at school knows nobody.", "Ask him to play", "Point at him", "Pretend he is not there"], ["A baker burned the birthday cake.", "Help bake a new one", "Say it smells bad", "Go to another baker"], ["A puppy is afraid of the thunder.", "Sit close and talk softly", "Bang on a drum", "Leave it outside"],
  ["A sailor misses home.", "Help write a letter home", "Tell him to stop it", "Hide his boat"], ["A girl is nervous about her piano show.", "Tell her you are proud of her", "Count her mistakes", "Close the piano"], ["A neighbor is sick in bed.", "Bring warm soup", "Ring the bell and run away", "Ask for the tools back"]];
// The characters and what they say. Each phrase is also a recording: www/voices/<id>_<1 to 3>.wav, made by
// art/build_voices.py. After changing a phrase, make its recording again. The first twenty are the helpers, in order.
var CHARACTERS = [
  ["rabbit", "Rabbit Runner", "animal", ["Hop along with me! You make my nose wiggle!", "I ran so fast, my ears are still catching up!", "Small hops make big journeys. Keep going!"]],
  ["little", "Little Leprechaun", "leprechaun", ["Top of the morning to you, my lucky friend!", "I counted my gold twice. Then I got the giggles and lost count!", "You do not need luck, you know. You have a good heart!"]],
  ["baby", "Baby Cupid", "cupid", ["I love you this much! And my arms are still growing!", "Oopsie! I shot an arrow at a sandwich. Now I love sandwiches!", "You make my little wings go flutter, flutter!"]],
  ["pony", "Pony with a Cart", "animal", ["Clip, clop, I never stop, because I believe in you!", "I brushed my mane for you. Do I look fancy?", "We can carry anything when we pull together."]],
  ["scooter", "Leprechaun on a Scooter", "leprechaun", ["Beep, beep! Make way for my favorite hero!", "I lost my hat on the last corner. It is having its own adventure now!", "Go at your own speed. You are doing great!"]],
  ["swan", "Swan Boat", "animal", ["You are as graceful as a swan, dear friend.", "I tried to whistle once. I sounded like a goose!", "Glide along gently. A calm heart goes a long way."]],
  ["cloud", "Cupid on a Cloud", "cupid", ["This cloud is soft, but your heart is softer.", "I took a nap up here and drifted into Tuesday!", "Even cloudy days have you in them. Lucky days!"]],
  ["deer", "Running Deer Team", "animal", ["Oh my deer, you are wonderful!", "We tried to play hide and seek, but our antlers gave us away!", "Leap a little higher today. We will catch you!"]],
  ["train", "Leprechaun Train Crew", "leprechaun", ["All aboard the happy train!", "Choo, choo! Sorry, that was only me sneezing!", "You are right on track, my friend."]],
  ["archer", "Cupid Archer", "cupid", ["A perfect shot! You found the middle of my heart!", "I aimed at the moon and hit a cheese shop. Close enough!", "Aim for kindness. You will never miss."]],
  ["dolphin", "Dolphin Ferry", "animal", ["Splish, splash, you are a smash!", "I told the sea a joke, and it waved at me!", "When waves come, we ride them together."]],
  ["balloonist", "Leprechaun Balloonist", "leprechaun", ["Up, up, and hip hip hooray!", "I packed a hundred sandwiches and forgot the map!", "You lift me up more than hot air ever could!"]],
  ["chariot", "Cupid Chariot", "cupid", ["Your chariot of love is here, my dear!", "We stopped twice, to kiss a frog. He was very polite!", "Hold your head high. You are precious."]],
  ["dragon", "Friendly Dragon", "animal", ["Roar! That means I like you!", "I sneezed and toasted all the marshmallows. You are welcome!", "You are braver than any dragon I know."]],
  ["wizard", "Leprechaun Wizard", "leprechaun", ["Hocus pocus! You are already magic!", "I turned my broom into a noodle. Dinner is served!", "The best spell of all is a kind word."]],
  ["shamrock", "Shamrock Unicorn", "animal", ["Every shamrock I step on makes a wish for you.", "My horn got stuck in a doughnut. Best day ever!", "Believe in yourself, the way I believe in you."]],
  ["moonlight", "Moonlight Cupid", "cupid", ["The moon asked about you. I said you are lovely.", "Quiet, please. The stars are sleeping, and one of them snores!", "Rest when you need to. Love will wait for you."]],
  ["king", "Leprechaun King", "leprechaun", ["By my golden crown, you are a treasure!", "My crown is so heavy, I have to nod at everybody!", "A true hero is gentle. That is you."]],
  ["queen", "Queen of the Cupids", "cupid", ["Come here, darling, and let me tell you how special you are.", "I have ninety nine cupids, and not one can find my slippers!", "Love yourself today. That is a royal order!"]],
  ["phoenix", "Rainbow Phoenix", "animal", ["You shine brighter than all my feathers!", "I am a hundred years old, and I still cannot fold a map!", "If today was hard, we rise again tomorrow."]],
  ["bunny", "The Easter Bunny", "bunny", ["Here is an egg for you, and a great big hug!", "I hid the eggs so well that now I cannot find them!", "You are the sweetest treat in my whole basket."]],
  ["dewdrop", "Dewdrop", "fairy", ["Tee hee! I sprinkled a little joy on your nose!", "I flew into a bubble, and now I live in a bubble!", "Tiny wings can do big things, and so can you!"]],
  ["thistledown", "Thistledown", "fairy", ["When you smile, all the flowers start to dance!", "A bee asked me for directions. I said, buzz left!", "Be soft and strong, like a dandelion."]],
  ["moonpetal", "Moonpetal", "fairy", ["Good things are blooming, just for you.", "I tried on a tulip for a hat. It suits me, don't you think?", "Take a deep breath. You are doing beautifully."]],
  ["fernlight", "Fernlight", "fairy", ["I left a light on for you, my friend.", "I tripped over a ladybug. We both said sorry!", "Even one small light makes the dark go away."]],
  ["silvermane", "Silvermane", "unicorn", ["Ride with me, brave one. The sky is ours.", "I sneezed glitter. It will be here until spring!", "You were born to shine."]],
  ["bluebell", "Bluebell", "unicorn", ["Hello there! I like your face. It is a very good face!", "I ate a rainbow, and now I hiccup in colors!", "One hoof in front of the other. That is how we do it!"]],
  ["comet", "Comet", "unicorn", ["Zoom! Did you see me? I was cheering for you!", "I raced the wind, and the wind asked for a rest!", "You are faster than your worries."]],
  ["snowdrift", "Snowdrift", "unicorn", ["You make my snowy heart feel warm.", "I made a snow horse. He will not talk to me!", "Every snowflake is special, and so are you."]],
  ["honeypatch", "Honeypatch", "bear", ["Bear hug! Squeeze! There, all better.", "I only had one spoon of honey. It was a very big spoon!", "You are loved, just the way you are."]],
  ["brambles", "Brambles", "bear", ["I saved you a berry. Well, half a berry!", "My tummy growled, and I scared myself!", "It is all right to have a grumpy day. I will sit with you."]],
  ["mittens", "Mittens", "bear", ["May I hold your hand? My paws are warm.", "I put my socks on my ears. Now I hear in stripes!", "You can do it! I have my paws crossed for you!"]],
  ["maple", "Old Maple", "bear", ["Come sit by me, little one. You did well today.", "I have been hibernating since lunch!", "Kindness is never wasted. I have seen it grow."]]
].map(function (c) { return { id: c[0], name: c[1], group: c[2], lines: c[3] }; });
var PEOPLE = ["Grandma Fig at the lighthouse", "the bakers of Willow Creek", "a class of first graders", "the night nurses at the hospital", "Mr. Pennywhistle at the toy shop", "two sweethearts on the bridge", "the Lonely Hill library", "a farmer with a new baby lamb",
  "the choir at the old stone church", "a sailor who just came home", "the twins on Maple Lane", "the firefighters of Station Nine", "a new neighbor who misses home", "the ladies of the quilting club", "a mail carrier with tired feet", "the whole town of Clover Bay"];
// The pictures, and what each one shows. Key V says it.
var PICTURES = {
  rainbow: "A rainbow comes down from gray clouds onto a field of green corn.", rabbit: "A brown wild rabbit sits up in sunny grass with its ears high.", pony: "A dark pony with a long, wavy, cream colored mane stands in a green field.",
  swan: "Wild swans fly in a line over a pine forest under a gray sky.", deer: "A young brown deer trots along the edge of a wood.", dolphin: "A dolphin leaps high out of a deep blue sea, with mountains behind.",
  dragon: "A bright green iguana with a spiky back, like a small friendly dragon, looks out from the leaves.", unicorn: "A white unicorn with a long, twisted, pearly horn gallops toward you out of the mist.", phoenix: "A golden pheasant with a bright gold crest, a striped orange neck and a red chest, like a phoenix.",
  leprechaun: "A leprechaun's tall green felt hat with a black band and a gold buckle sits on a wooden table, with shamrocks and stacks of gold coins around it.", cupid: "Cupid's white feather wings spread out around a shining red heart. In front lie a golden bow and a golden arrow with a heart for a tip.",
  fairy: "Four shimmering fairy wings, clear as glass with fine veins, stand over a wooden table. A golden wand with a star leans beside them, and tiny golden lights float all around.",
  bear: "A fluffy, honey brown teddy bear with round ears and shiny black eyes sits on a wooden table and holds a big red heart.",
  heart: "A big, shiny, ruby red heart stands over a wooden table, with small pink and red hearts around it.", shamrock: "A green clover with three round leaves holds a drop of dew.", pot: "A black iron pot is heaped with gold coins. More coins lie in stacks on the wooden table.",
  egg: "Painted Easter eggs in pink, blue, yellow, green and purple, with stripes and dots, lie in a nest of golden straw on a wooden table.",
  gift: "A red gift box with a gold ribbon and a big gold bow. A shamrock and a small red heart lie beside it.", storm: "Lightning lights up a dark purple sky over a black hill.", night: "The Milky Way glows across a black sky full of stars.",
  red: "Deep pink bleeding heart flowers, each one shaped like a heart, hang in a row.", orange: "Orange poppies cover a sunny hillside.", yellow: "A field of sunflowers glows in the light of the setting sun.", green: "Deep green mountains fold around a misty valley.",
  blue: "A wide, calm, blue bay curves along green cliffs and a sandy beach.", indigo: "Tall indigo lavender flowers sway in a green garden.", violet: "A fairy tale castle with tall towers stands on a hill at sunset."
};
var HELPER_PICTURES = ["rabbit", "leprechaun", "cupid", "pony", "leprechaun", "swan", "cupid", "deer", "leprechaun", "cupid", "dolphin", "leprechaun", "cupid", "dragon", "leprechaun", "unicorn", "cupid", "leprechaun", "cupid", "phoenix"];
var PAGE_PICTURES = { name: "rainbow", kind: "heart", hub: "rainbow", shift: "shamrock", paint: "rainbow", speed: "rainbow", runmenu: "rainbow", result: "heart", extras: "gift", surprises: "egg", friends: "fairy", playfairy: "fairy", playunicorn: "unicorn", playbear: "bear", daily: "gift", errands: "heart", sounds: "shamrock", upgrade: "leprechaun", skillsMoney: "leprechaun", skillsGold: "pot", shop: "pot", crew: "leprechaun", goodbye: "leprechaun", looks: "gift", slot: "gift", hero: "cupid", grand: "night", talents: "night", talk: "heart", grandsure: "night", helpers: "rabbit" };
// Surprises: one for every 1,000 hearts, shamrocks and eggs that are caught or delivered.
var SURPRISE_EVERY = 1000, EGG_SHARE = 0.1;   // helpers find one egg for every ten other things
var TREASURES = [["chocolate bunny", "a chocolate bunny with a yellow ribbon"], ["singing egg", "a blue egg that hums a lullaby when you hold it"], ["lucky button", "a shiny green button from a leprechaun's coat"], ["cupid's feather", "a soft white feather that always floats up"],
  ["tiny teapot", "a teapot the size of a thimble, still warm"], ["rainbow marble", "a glass marble with seven colors inside"], ["wooden duckling", "a yellow wooden duckling on red wheels"], ["silver bell", "a silver bell that rings when a friend is near"],
  ["daisy crown", "a crown of daisies that never fades"], ["jelly bean jar", "a jar of jelly beans that is never empty"], ["heart locket", "a gold locket shaped like a heart"], ["paper kite", "a paper kite with a long tail of ribbons"],
  ["snow globe", "a snow globe with a little lighthouse inside"], ["knitted chick", "a fluffy knitted chick in a blue scarf"], ["horseshoe", "a lucky horseshoe from the Shamrock Unicorn"], ["star lantern", "a paper lantern shaped like a star"],
  ["seashell horn", "a pink seashell that sounds like the sea"], ["velvet slippers", "red velvet slippers that know how to dance"], ["golden key", "a golden key, and nobody knows what it opens"], ["crystal egg", "a crystal egg with a tiny rainbow inside"]];
var LOVE_NOTES = 0.1, LUCKY_GOLD = 60;
var HELPER_COST = 500, HELPER_STEP = 9, HELPER_RATE = 0.2, HELPER_SPEED = 3.8, HELPER_GROWTH = 1.15, GOLDEN_AT = 25;

// Every land you open makes all helpers twice as fast. The first land is open from the start.
var LANDS = [["Red Heart Meadow", 0], ["Orange Shamrock Hill", 60000], ["Yellow Heart Garden", 4000000], ["Green Shamrock Glen", 300000000], ["Blue Heart Bay", 25000000000], ["Indigo Shamrock Forest", 2500000000000], ["Violet Heart Castle", 300000000000000]];
var COLORS = ["red", "orange", "yellow", "green", "blue", "indigo", "violet"];
var PRICE = 5;   // dollars for one heart or shamrock

var SKILLS = [
  { id: "basket", pay: "money", name: "Heart Basket", text: "Each catch in a Rainbow Run is 20 percent bigger", cost: 10000, grow: 2.4, max: 25 },
  { id: "boots", pay: "money", name: "Shamrock Boots", text: "Your helpers gather 10 percent more", cost: 15000, grow: 3, max: 25 },
  { id: "smile", pay: "money", name: "Market Smile", text: "Deliveries pay 10 percent more", cost: 12000, grow: 3, max: 25 },
  { id: "gloves", pay: "money", name: "Rainbow Gloves", text: "6 percent more chance to save something you missed", cost: 20000, grow: 2.2, max: 10 },
  { id: "bargain", pay: "money", name: "Friendly Bargain", text: "Helpers cost 3 percent less", cost: 20000, grow: 3, max: 15 },
  { id: "umbrella", pay: "money", name: "Storm Umbrella", text: "Blocks one more storm in every run", cost: 25000, grow: 3, max: 5 },
  { id: "lantern", pay: "money", name: "Moonlight Lantern", text: "Adds a longer shift to choose from", cost: 30000, grow: 6, max: 6 },
  { id: "wings", pay: "gold", name: "Golden Wings", text: "Helpers and catches are 25 percent bigger", cost: 4000, grow: 2.1, max: 20 },
  { id: "crown", pay: "gold", name: "Lucky Shamrock Crown", text: "More gold falls in Rainbow Runs, and each piece is worth 10 percent more", cost: 2500, grow: 2, max: 12 },
  { id: "goldheart", pay: "gold", name: "Heart of Gold", text: "20 percent more gold in every pot of gold", cost: 3000, grow: 2, max: 15 },
  { id: "hourglass", pay: "gold", name: "Rainbow Hourglass", text: "Rainbow Runs last 5 seconds longer", cost: 3000, grow: 2.2, max: 6 }
];

// Shifts, in minutes. The lantern adds the later ones.
// Every shift also pays coins and gold by the clock, open or closed: a tenth of what the gathered things are worth, and gold each minute.
var SHIFT_COINS = 0.1, SHIFT_GOLD = 2, AWAY_MINUTES = 10;
var SHIFTS = [30, 120, 240, 360, 480, 600, 720, 960, 1440];

// Stars from a Grand Rainbow buy talents. Level n costs n times the first price.
var TALENTS = [
  { id: "swift", branch: "Speed", name: "Swift Feet", text: "helpers and catches are 10 percent bigger", cost: 1, max: 500 },
  { id: "lucky", branch: "Speed", name: "Lucky Touch", text: "golden shamrocks are lucky 3 percent more often", cost: 2, max: 10 },
  { id: "fields", branch: "Rest", name: "Golden Fields", text: "golden shamrocks come 5 percent sooner", cost: 2, max: 10 },
  { id: "pockets", branch: "Rest", name: "Big Pockets", text: "one more golden shamrock can wait for you", cost: 2, max: 10 },
  { id: "early", branch: "New start", name: "Early Friends", text: "begin each new rainbow with 5 more Rabbit Runners and 2 more Little Leprechauns", cost: 1, max: 10 },
  { id: "thrift", branch: "New start", name: "Thrifty Heart", text: "helpers cost 2 percent less", cost: 2, max: 15 },
  { id: "glow", branch: "New start", name: "Star Glow", text: "5 percent more stars from the next Grand Rainbow", cost: 3, max: 20 }
];

// The crew joins after two Grand Rainbows. They learn by the hours they work.
var CREW_NAMES = ["Marigold", "Finn", "Posy", "Tully", "Juniper", "Bram", "Wren", "Pip", "Hazel", "Otis", "Fern", "Milo", "Saffron", "Rufus", "Opal", "Dex"];
var TRAITS = [
  { id: "fast", text: "helpers gather", step: 8, end: "percent more" }, { id: "price", text: "deliveries pay", step: 6, end: "percent more" },
  { id: "cheap", text: "helpers cost", step: 3, end: "percent less" }, { id: "gold", text: "golden shamrocks and pots hold", step: 8, end: "percent more gold" }
];
var RARITY = ["common", "uncommon", "rare", "epic"], CREW_HOURS = [20, 60, 140, 300], CREW_AFTER = 2, THIRD_PLACE = 5000;

// Special errands run beside your shifts. need: hours of shift time.
var ERRANDS = [
  { id: "hospital", name: "Hearts for the Children's Hospital", need: 4 }, { id: "bridge", name: "A Rainbow Bridge for Willow Creek", need: 8 }, { id: "parade", name: "Shamrocks for the Spring Parade", need: 6 },
  { id: "letters", name: "Love Letters for Lonely Hill", need: 5 }, { id: "garden", name: "A Lucky Garden for the Old Mill", need: 10 }, { id: "wedding", name: "Hearts for a Lighthouse Wedding", need: 12 }
];

var SPARKLE_GOLD = 1500, SPARKLE_MINUTES = 30, JUMP_GOLD = 4000, JUMP_HOURS = 2, JUMP_WAIT = 4;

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
  egg: { name: "Egg", sound: "egg" },
  storm: { name: "Storm", sound: "storm" }, rainbow: { name: "Rainbow", sound: "rainbow" }
};

var RANKS = [[0, "Rainbow Beginner"], [1, "Shamrock Friend"], [3, "Heart Helper"], [7, "Color Keeper"], [15, "Lucky Star"], [30, "Rainbow Champion"], [60, "Grand Rainbow Hero"]];

var GOALS = [
  { id: "caught", n: 30, text: "Catch 30 things in Rainbow Runs" },
  { id: "deliver", n: 1, text: "Make a delivery" },
  { id: "bands", n: 3, text: "Paint 3 colors on a rainbow" },
  { id: "bought", n: 3, text: "Buy 3 helpers or upgrades" }
];
GOALS.push({ id: "shift", n: 1, text: "Finish a shift" });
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
  ["lands", "All Seven Lands", "open all seven rainbow lands", function (s) { return s.lands >= 7; }],
  ["shift1", "First Shift", "finish a shift", function (s) { return s.stats.shifts >= 1; }],
  ["surprise1", "Surprise!", "open your first surprise", function (s) { return s.stats.surprises >= 1; }],
  ["eggs", "Egg Hunter", "gather 1,000 Easter eggs", function (s) { return s.stats.eggs >= 1000; }],
  ["treasures", "Treasure Box", "find all 20 treasures", function (s) { return s.treasures.length >= TREASURES.length; }],
  ["fairy", "Fairy Friend", "have the fairies sprinkle fairy dust", function (s) { return s.stats.dust >= 1; }],
  ["unicorn", "Unicorn Painter", "have the unicorns paint a stripe", function (s) { return s.stats.freeBands >= 1; }],
  ["bear", "Bear Hug Party", "have a thank you party with the Kindness Bears", function (s) { return s.stats.parties >= 1; }],
  ["playall", "Playtime", "finish a game with the fairies, the unicorns and the Kindness Bears", function (s) { return s.played.fairy && s.played.unicorn && s.played.bear; }],
  ["deliver1", "Special Delivery", "make a delivery", function (s) { return s.stats.deliveries >= 1; }],
  ["deliver100", "Everybody's Hero", "make 100 deliveries", function (s) { return s.stats.deliveries >= 100; }],
  ["shift50", "Hard Worker", "finish 50 shifts", function (s) { return s.stats.shifts >= 50; }],
  ["helpers100", "A Hundred Friends", "have 100 helpers", function (s) { return s.helpers.reduce(function (a, b) { return a + b; }, 0) >= 100; }],
  ["golden", "Golden Helper", "turn one kind of helper golden", function (s) { return s.golden.length > 0; }],
  ["clover25", "Golden Shamrocks", "collect 25 golden shamrocks", function (s) { return s.stats.goldens >= 25; }],
  ["errand", "Kind Heart", "finish a special errand", function (s) { return s.stats.errands >= 1; }],
  ["look", "Dressed for Luck", "wear something in all four looks", function (s) { return LOOKS.every(function (l) { return s.wear[l.slot]; }); }],
  ["maxed", "Best It Can Be", "bring one hero upgrade to its top level", function (s) { return SKILLS.some(function (k) { return s.skills[k.id] >= k.max; }); }],
  ["gift7", "Seven Days of Luck", "open the daily gift 7 days in a row", function (s) { return s.stats.bestGift >= 7; }],
  ["grand", "Grand Rainbow", "make a Grand Rainbow", function (s) { return s.stats.grands >= 1; }]
];

var HELP_TEXT = [
  "Rainbow Heroes, version " + VERSION + ".",
  "You are a rainbow hero. Your animals, leprechauns and cupids gather hearts and shamrocks during a shift. Have them delivered to people who need some love or luck, or paint rainbows with them and find the pot of gold at the end of each one. Buy more helpers, open new lands, and make your hero better and better.",
  "Shifts: choose Start a shift and pick how long. Your helpers work until the shift is over, also while the game is closed. When you come back, the game tells you what they brought. Buy helpers first, then start the shift, to get the most from it. What you buy during a shift helps right away too.",
  "Coins and gold while you are away: every shift earns coins and " + SHIFT_GOLD + " gold a minute, also while the game is closed. You do not need to do anything. When you open the game again, it tells you what you earned. When the shift is over, the earning stops, so start a new one.",
  "Helpers: there are twenty kinds, from the Rabbit Runner to the Rainbow Phoenix. Animals carry hearts and shamrocks, leprechauns carry mostly shamrocks, and cupids carry mostly hearts. Each new kind is much faster. Every helper you buy makes the next one of that kind cost more. When you have 25 of a kind, you can turn that kind golden, and it gathers three times as much forever.",
  "Deliveries: choose who goes. Animals take everything, and one time in four a happy customer pays a quarter more. Leprechauns deliver shamrocks and bring back some gold. Cupids deliver hearts and get love notes worth 10 percent more money. You can also let your helpers deliver by themselves during a shift. Then the money comes in as they go, and nothing is kept for painting.",
  "Magic friends: fairies, unicorns and Kindness Bears can deliver everything you have, and they are always ready. On a big delivery, each group also does its special job. The fairies sprinkle fairy dust, which gives " + DUST_MINUTES + " minutes of rainbow sparkle. The unicorns paint the next stripe of your rainbow for free. The Kindness Bears give a hug, and every " + HUGS_FOR_PARTY + " hugs bring a thank you party with gold. A big delivery is at least what your helpers gather in " + BIG_LOAD / 60 + " minutes. For the unicorns, it is as much as one stripe needs.",
  "Play with the magic friends: find the giggling fairy by ear, race a unicorn over the rainbow, or cheer people up with the Kindness Bears. The first game of each kind every day pays money and gold. After that, play as much as you like, just for fun.",
  "Character voices: all " + CHARACTERS.length + " characters have their own voice and little phrases. They speak when they join you, make a delivery, start a shift, cheer after a Rainbow Run, or finish a game with you. A character speaks first, and then the screen is read. Press any key to go on sooner. To hear anyone you like, choose Talk with the characters. You can turn the voices off in Settings.",
  "Easter eggs: your helpers find painted eggs during a shift, and eggs fall in Rainbow Runs too. The animals deliver them with everything else, or you can send the Easter Bunny with just the eggs. Eggs from the Easter Bunny count twice toward your next surprise.",
  "Surprises: every 1,000 hearts, shamrocks and eggs that you catch or deliver bring a surprise. Every surprise holds money. The best ones also hold gold, rainbow sparkle, a golden shamrock or a treasure to keep. There are 20 treasures to find. When helpers deliver by themselves, the surprises come at the end of the shift.",
  "Lands: there are seven. Every land you open makes all your helpers twice as fast.",
  "Golden shamrocks appear during a shift. Press G to collect them. They hold money and gold, and sometimes rainbow sparkle. A lucky one holds five times as much.",
  "Rainbow sparkle makes your helpers three times as fast while it lasts. A time jump gives you 2 hours of gathering at once. Both are in the gold shop.",
  "Rainbow Run: hearts, shamrocks, Easter eggs, gold, rainbows and storms fall on the left, in the middle or on the right. The voice says what falls and where, and the sound comes from that side. Headphones help. Left arrow takes you to the left. Right arrow takes you to the right. Up or Down arrow takes you to the middle. You can also press A, S and D, or the buttons on the screen.",
  "Catch everything except storms. Every 10 catches in a row makes the next catches bigger. A rainbow makes your next 5 catches three times as big. If a storm falls where you are, move away.",
  "In a run, T tells the time left, C tells what you caught, W tells where you are, and P pauses. Escape opens the run menu. You can never lose what you caught.",
  "Four speeds: Relaxed, Easy, Medium and Fast. Faster runs pay more.",
  "Paint the rainbow: each of the seven colors needs hearts and shamrocks, and pays about twice what a delivery pays. The seventh color finishes the rainbow and opens the pot of gold.",
  "Upgrade my hero: some upgrades cost money and some cost gold. Outfits, hats, sparkle trails and friends are for fun. You keep all of these forever.",
  "Grand Rainbow: when you have earned enough, you can start again for rainbow stars. Your money, helpers and lands go back to the start. Your gold, hero upgrades, golden helpers, looks and crew stay. Stars buy talents that last forever.",
  "Crew: after two Grand Rainbows you can hire a crew. New people ask for work every week. They get better the longer they work.",
  "Special errands: after your first Grand Rainbow you can take one errand at a time. It moves along while your shifts run, and pays at 25, 50 and 100 percent. An express errand pays double, but must be done in 24 hours.",
  "Your hero level goes up when you work shifts, run, paint and buy. Every level makes helpers and catches 2 percent better.",
  "Every game starts with $80,000 and 20,000 gold. The developers of the game start with $800,000,000 and 200,000,000 gold. All the money and gold is pretend. Nothing in the game costs real money.",
  "Keys: number keys choose. R reads the screen again. Escape goes back. F1 is help. F2 turns the voice on or off. F3 turns the sounds on or off. F5 says the last thing again. In the game, G collects golden shamrocks S says how things are going, and V says what the picture shows. Control and 1 to 5 open the tabs in the Linux and Windows apps.",
  "Your game saves by itself after every choice, on this device only.",
  "Copyright (C) 2026 Carol and Josh (jhdrummer3). Free software under the GNU Affero General Public License, version 3 or later."
].join("\n\n");
