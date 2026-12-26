// SPDX-License-Identifier: AGPL-3.0-or-later
// Rainbow Heroes: the lists the game is made of. Helpers, lands, upgrades, rides, looks, badges and help.
// Copyright (C) 2026 Carol and Josh (jhdrummer3).
"use strict";
var VERSION = "1.19.0", APP_NAME = "Rainbow Heroes";

// Starting money and gold. The developers of the game get the bigger start. They are known by the
// first name of the hero or of the profile, the same way as in Open World.
var DEVELOPERS = ["josh", "joshua", "carol", "chase", "kevin", "jhdrummer3"];
var DEVELOPER_START = { money: 800000000, gold: 200000000 };
var PLAYER_START = { money: 80000, gold: 20000 };

var KINDS = [
  { id: "heart", name: "Heart Keeper", text: "gathers 10 percent more hearts" },
  { id: "clover", name: "Shamrock Scout", text: "gathers 10 percent more shamrocks" },
  { id: "painter", name: "Rainbow Painter", text: "paints rainbows with 10 percent fewer hearts and shamrocks" },
  { id: "knight", name: "Shamrock Knight", text: "earns 10 percent more for every delivery" },
  { id: "racer", name: "Rainbow Racer", text: "catches 15 percent more of everything in Rainbow Runs" },
  { id: "captain", name: "Treasure Captain", text: "finds treasures 20 percent faster" }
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
var RACE_THINGS = [["a low cloud shaped like a heart", 0], ["a sleepy lamb in a patch of shamrocks", 0], ["a little pot of gold in the road", 0], ["a low branch full of golden shamrocks", 1], ["a rainbow ribbon tied high between two clouds", 1], ["a string of paper hearts over the road", 1], ["a wide gap in the rainbow", 2], ["a deep valley of shamrocks with no bridge", 2], ["a wide river of floating hearts", 2]];
// Cheer up with the bears: who is sad, the kindest thing, and two things that do not help.
var CHEER = [["A little boy lost his lucky shamrock in the snow.", "Help him look for it", "Tell him it was his own fault", "Walk past quietly"], ["A grandmother got no valentine this year.", "Make her a paper heart", "Tell her about yours", "Hide her mailbox"], ["A girl dropped her rainbow ice cream.", "Share yours with her", "Laugh at the mess", "Tell her to hurry up"],
  ["A new boy at school sits alone under a paper rainbow.", "Ask him to play", "Point at him", "Take the rainbow down"], ["A baker burned the heart shaped birthday cake.", "Help bake a new one", "Say it smells bad", "Go to another baker"], ["A puppy is afraid of the storm before the rainbow.", "Sit close and talk softly", "Bang on a drum", "Leave it outside"],
  ["A sailor misses his sweetheart at home.", "Help write a letter with a heart on it", "Tell him to stop it", "Hide his boat"], ["A girl is nervous. She sings the rainbow song tonight.", "Tell her you are proud of her", "Count her mistakes", "Turn off the lights"], ["A shamrock farmer is sick in bed.", "Bring warm soup and a kind word", "Ring the bell and run away", "Pick all the shamrocks"]];
// The characters and what they say. Each phrase is also a recording: www/voices/<id>_<1 to 3>.wav, made by
// art/build_voices.py. After changing a phrase, make its recording again. The first twenty are the helpers, in order.
var CHARACTERS = [
  ["rabbit", "Rabbit Runner", "animal", ["Hop along with me! You make my nose wiggle!", "I ran so fast, I dropped a heart! Oh, it was my own!", "Small hops lead to big rainbows. Keep going!"]],
  ["little", "Little Leprechaun", "leprechaun", ["Top of the morning to you, my lucky friend!", "I counted my gold twice. Then I got the giggles and lost count!", "You do not need luck, you know. You have a good heart!"]],
  ["baby", "Baby Cupid", "cupid", ["I love you this much! And my arms are still growing!", "Oopsie! I shot an arrow at a shamrock. Now it loves me!", "You make my little wings go flutter, flutter!"]],
  ["pony", "Pony with a Cart", "animal", ["Clip, clop, hearts on top! I believe in you!", "I braided shamrocks into my mane. Do I look fancy?", "We can carry every heart when we pull together."]],
  ["scooter", "Leprechaun on a Scooter", "leprechaun", ["Beep, beep! Make way for the lucky shamrocks!", "I lost my green hat on the last corner. It is chasing a rainbow now!", "Go at your own speed. Your pot of gold will wait!"]],
  ["swan", "Swan Boat", "animal", ["You are as graceful as a swan, dear heart.", "I tried to whistle at a rainbow. I sounded like a goose!", "Glide along gently. A calm heart goes a long way."]],
  ["cloud", "Cupid on a Cloud", "cupid", ["This cloud is soft, but your heart is softer.", "I took a nap up here and slid down a rainbow!", "Even cloudy days can bring a rainbow."]],
  ["deer", "Running Deer Team", "animal", ["Oh my deer, you have a wonderful heart!", "We hid in the shamrocks, but our antlers gave us away!", "Leap over the rainbow today. We will catch you!"]],
  ["train", "Leprechaun Train Crew", "leprechaun", ["Come along on the rainbow train!", "Choo, choo! Sorry, a shamrock tickled my nose!", "You are right on track to the pot of gold, my friend."]],
  ["archer", "Cupid Archer", "cupid", ["A perfect shot! You found the middle of my heart!", "I aimed at the moon and hit a rainbow. Close enough!", "Aim for the heart, and you will never miss."]],
  ["dolphin", "Dolphin Ferry", "animal", ["Splish, splash, a rainbow splash!", "I gave the sea a shamrock, and it waved at me!", "When big waves come, we ride them heart to heart."]],
  ["balloonist", "Leprechaun Balloonist", "leprechaun", ["Up, up, and over the rainbow!", "I packed a hundred shamrocks and forgot the map!", "Your big heart lifts me higher than hot air ever could!"]],
  ["chariot", "Cupid Chariot", "cupid", ["Your chariot of love is here, my dear!", "We stopped twice, to give a frog a heart. He was very polite!", "Hold your head high. You have a heart of gold."]],
  ["dragon", "Friendly Dragon", "animal", ["Roar! That means my heart likes you!", "I sneezed, and out came a rainbow. You are welcome!", "You have the bravest heart I know."]],
  ["wizard", "Leprechaun Wizard", "leprechaun", ["Hocus pocus! Your heart is already magic!", "I turned my broom into a giant shamrock. Now it sweeps up luck!", "The best spell of all is a kind heart."]],
  ["shamrock", "Shamrock Unicorn", "animal", ["Every shamrock I step on makes a wish for you.", "My horn got stuck in a rainbow. Best day ever!", "Believe in your rainbow, the way I believe in you."]],
  ["moonlight", "Moonlight Cupid", "cupid", ["The moon asked about your heart. I said it is lovely.", "Quiet, please. The rainbows are sleeping, and one of them snores!", "Rest when you need to. Love will wait for you."]],
  ["king", "Leprechaun King", "leprechaun", ["By my golden crown, you are a treasure!", "My pot of gold is so big, I gave it its own chair!", "A true hero has a gentle heart. That is you."]],
  ["queen", "Queen of the Cupids", "cupid", ["Come here, darling, and let me tell you how big your heart is.", "I have ninety nine cupids, and not one can find my heart slippers!", "Love yourself today. That is a royal order!"]],
  ["phoenix", "Rainbow Phoenix", "animal", ["You shine brighter than all my rainbow feathers!", "I am a hundred years old, and I still chase rainbows!", "After the rain, we rise again with the rainbow."]],
  ["bunny", "The Easter Bunny", "bunny", ["Here is an egg for you, and a great big hug!", "I hid the eggs so well that now I cannot find them!", "You are the sweetest egg in my whole basket."]],
  ["dewdrop", "Dewdrop", "fairy", ["Hee hee! I sprinkled a little rainbow on your nose!", "I flew into a rainbow bubble, and now I live there!", "Tiny wings can carry big hearts, and so can you!"]],
  ["thistledown", "Thistledown", "fairy", ["When you smile, all the shamrocks start to dance!", "A bee asked me for directions. I said, left at the rainbow!", "Be soft and strong, like a little shamrock."]],
  ["moonpetal", "Moonpetal", "fairy", ["A heart is blooming, just for you.", "I tried on a shamrock for a hat. It suits me, don't you think?", "Take a deep breath. Your heart is doing beautifully."]],
  ["fernlight", "Fernlight", "fairy", ["I left a rainbow light on for you, my friend.", "I tripped over a golden shamrock. We both said sorry!", "Even one small heart can light up the dark."]],
  ["silvermane", "Silvermane", "unicorn", ["Ride with me, brave heart. The rainbow is ours.", "I sneezed rainbow glitter. It will be here until spring!", "You were born to shine, like a rainbow."]],
  ["bluebell", "Bluebell", "unicorn", ["Hello there! I like your face. It makes my heart happy!", "I ate a rainbow, and now I hiccup in colors!", "One hoof in front of the other. That is how we cross a rainbow!"]],
  ["comet", "Comet", "unicorn", ["Zoom! I raced over the rainbow, cheering for you!", "I raced a rainbow, and the rainbow asked for a rest!", "Your heart is faster than your worries."]],
  ["snowdrift", "Snowdrift", "unicorn", ["You make my snowy heart feel warm.", "I made a snow shamrock. It is the coolest luck in town!", "Every heart is special, like a snowflake, and so is yours."]],
  ["honeypatch", "Honeypatch", "bear", ["Bear hug! Squeeze! Now our hearts match.", "I painted a rainbow with honey. Then I ate it!", "You are loved, just the way you are."]],
  ["brambles", "Brambles", "bear", ["I saved you a shamrock. I only sat on it a little!", "My tummy growled, and I scared the rainbow!", "It is all right to have a rainy day. Rainbows need rain."]],
  ["mittens", "Mittens", "bear", ["May I hold your hand? My heart is warm, and so are my paws.", "I put a shamrock on each ear. Now I hear lucky things!", "You can do it! I have my paws crossed for you!"]],
  ["maple", "Old Maple", "bear", ["Come sit by me, little one. You did well today.", "I have been dreaming of rainbows since lunch!", "Kindness grows like shamrocks. I have seen it."]],
  ["gray", "Little Gray", "cloud", ["I only wanted to see the rainbow up close.", "I did not mean to break it. I am so sorry.", "Do you really want to be my friend, even when it rains?"]],
  // The babies of the Rainbow Nursery.
  ["peanut", "Peanut", "babybear", ["I am a little bear, but I have a big, big heart!", "I ate all the honey. My nose is stuck to a rainbow!", "Please give me a hug. Then I will hug you back!"]],
  ["dumpling", "Dumpling", "babybear", ["You are so soft and warm. I love you!", "I tried to count the rainbow. One, two, seven!", "I fell down, and I got up again. You can too!"]],
  ["pip", "Pip", "babyfairy", ["My wings are new. Look, look, I can flutter!", "I hid under a shamrock, and I fell asleep!", "You are my favorite big person in the whole rainbow!"]],
  ["twinkle", "Twinkle", "babyfairy", ["Look, I made a sparkle! It is for you!", "I sneezed, and now the cat is a rainbow!", "When it is dark, I will be your little light."]],
  ["cuddles", "Cuddles", "babycupid", ["I have a kiss for you, and one for everybody!", "I put my bow on my head. Now it is a hat!", "My heart goes boom, boom, when I see you!"]],
  ["dimple", "Dimple", "babycupid", ["Pick me up! I want to see the rainbow!", "I shot an arrow at my toe. Now I love my toe!", "You are good at love. I can tell."]],
  ["nibbles", "Nibbles", "babybunny", ["Look at me! I am learning to hop!", "I painted an egg, and I painted my ears too!", "My basket has one egg left. It is for you!"]],
  ["puff", "Puff", "babybunny", ["My tail is a little cloud. Do you want to feel it?", "I hid in the basket, and they counted me as an egg!", "Little hops are still hops. Good job!"]],
  ["sprinkle", "Sprinkle", "babyunicorn", ["My horn is very small, but my wish is very big!", "I tried to jump over a rainbow. I sat on it!", "Run with me! We can be slow together."]],
  ["marshmallow", "Marshmallow", "babyunicorn", ["Will you brush my hair? It is a rainbow today!", "I burped, and a tiny rainbow came out!", "I am not afraid when you are here."]],
  ["daisy", "Daisy", "babylamb", ["I am a little lamb, and I love you!", "I ate a shamrock. Now I am a lucky lamb!", "Stay close to me. I will keep your heart warm."]],
  ["waddle", "Waddle", "babyduckling", ["Quack, quack! That means I love you!", "I followed a rainbow, and I forgot my socks!", "I love to splash in the puddles. The rain makes rainbows!"]],
  ["buttons", "Buttons", "babykitten", ["I am purring. My heart has a motor!", "I caught my tail! Then it caught me!", "Rest your hand here. I will purr for you."]],
  ["biscuit", "Biscuit", "babypuppy", ["Woof! You are home! You are home!", "I hid a heart in the garden, and now I cannot find it!", "You are my best friend in the whole wide world!"]],
  ["tad", "Tad", "babyleprechaun", ["This hat is too big. Hello? Who turned off the rainbow?", "I have one gold coin. I gave it a name!", "You can have my lucky shamrock. I want you to have it."]],
  ["rosie", "Rosie", "babyleprechaun", ["Watch me dance! One foot, two foot, oops!", "I was looking for gold, and I found my belly button!", "You do not need luck. You have me!"]]
].concat([   // The Adventure Club.
  ["zip", "Zip the Racer", "adventure", ["Vroom, vroom! Start your engine, and follow your heart!", "I painted my car like a rainbow. Now the bees race me!", "You do not have to be first. Just keep going. Go, rainbow team!"]],
  ["barnacle", "Captain Barnacle", "adventure", ["Ahoy, my friend! Your heart is the best treasure on the seven seas!", "My parrot knows only one word, and it is rainbow. He says it all night!", "Every storm ends, sailor. Look for the rainbow, and steer for it!"]],
  ["stomper", "Stomper the Baby T Rex", "adventure", ["Roar! That means I like you with my whole heart!", "My arms are too short to hug a rainbow, but I keep trying!", "Take big steps, brave heart. You can do it!"]],
  ["bolt", "Bolt the Robot", "adventure", ["Beep, beep! My heart lights up when I see you!", "I counted the colors of the rainbow. The answer is wow!", "Mistakes are fine. Change one step, and try again with all your heart."]],
  ["lucky", "Sir Lucky the Knight", "adventure", ["I guard your heart with my shamrock shield!", "My armor squeaks, so the rainbow always hears me coming!", "A true knight has a kind heart. You have one, my friend."]]
]).map(function (c) { return { id: c[0], name: c[1], group: c[2], lines: c[3] }; });
// The Adventure Club, for girls and boys: five games. Each has a name for the list, the character who speaks at the end, and a picture.
var CLUB = [
  { id: "race", name: "Rainbow Grand Prix: race a fast car", who: "zip", pic: "racecar" }, { id: "pirate", name: "Pirate ship: fire the rainbow paint cannon", who: "barnacle", pic: "ship" },
  { id: "dino", name: "Dinosaur dig: find the bones", who: "stomper", pic: "dinosaur" }, { id: "robot", name: "Robot lab: program Bolt the Robot", who: "bolt", pic: "robot" }, { id: "knight", name: "Dragon training: be a knight with a shield", who: "lucky", pic: "knight" }];
var RACE_ROADS = ["You roar out of the Red Heart Meadow", "You race up the Orange Shamrock Hill", "You zoom through the Yellow Heart Garden", "You fly around the Blue Heart Bay", "The last corner! You can see the Violet Heart Castle"];
var CANNON_FAR = 7, CANNON_SHOTS = 3, ROBOT_TRIES = 3, ROBOT_STEPS = 12;
// The dinosaurs: name, the clue in the bones, and something true about them.
var DINOS = [
  ["Tyrannosaurus Rex", "a giant skull, teeth as long as bananas, and two tiny arms", "Its bite was one of the strongest of any land animal ever."], ["Triceratops", "three horns on the head and a big bony frill around the neck", "Its name means three horned face."],
  ["Stegosaurus", "tall bony plates along the back and four spikes on the tail", "It was as heavy as an elephant, but its brain was tiny."], ["Brachiosaurus", "a very long neck, and front legs longer than the back legs", "It could eat leaves from the tops of tall trees, like a giraffe."],
  ["Ankylosaurus", "armor all over the back and a heavy club on the end of the tail", "It could swing its tail club hard enough to break bones."], ["Velociraptor", "a small, light hunter with one big curved claw on each foot", "It was only about as big as a turkey, and it had feathers."],
  ["Spinosaurus", "a tall sail of long spines on the back, and jaws like a crocodile", "It ate fish, and it spent much of its time near water."], ["Parasaurolophus", "a long, hollow, curved crest on the back of the head", "Scientists think it blew air through its crest to make deep sounds, like a horn."],
  ["Pachycephalosaurus", "a round dome of very thick bone on top of the head", "The bone on its head could be about nine inches thick."], ["Diplodocus", "a very long, thin tail like a whip, and a long, low neck", "From nose to tail it was longer than two school buses."],
  ["Iguanodon", "a sharp spike where the thumb should be", "It was one of the very first dinosaurs that people gave a name."], ["Therizinosaurus", "enormous claws on the hands, longer than your arm", "It looked scary, but it most likely ate plants."]];
// Word Hunt: the word, the picture shown when it is found, and three clues, each spoken by one character. The recordings are
// www/voices/w_<word>_<1 to 3>.wav, made by art/build_voices.py. After changing a clue, make its recording again.
var WORD_COUNT = 5, WORD_MONEY = 2000, WORD_GOLD = 40, WORDS_PAID = 3;
var WORDS = [
  ["rainbow", "rainbow", [["comet", "When the rain stops, I run right across it."], ["moonpetal", "It has seven colors, and nobody can touch it."], ["king", "They say my pot of gold is at the end of it."]]],
  ["heart", "heart", [["archer", "My arrows always aim for it."], ["bolt", "Mine lights up. Yours goes thump, thump."], ["honeypatch", "You draw a red one on a valentine card."]]],
  ["shamrock", "shamrock", [["little", "It is green, and it grows low in the grass."], ["lucky", "There is a big one painted on my shield."], ["brambles", "It has three little leaves, and it brings luck."]]],
  ["egg", "egg", [["bunny", "I paint it, and hide it in the grass."], ["phoenix", "Every baby bird starts out inside one."], ["dumpling", "You can eat it for breakfast. Crack!"]]],
  ["unicorn", "unicorn", [["snowdrift", "I am one, and so are my friends in the stable."], ["puff", "It looks like a white horse."], ["dragon", "It has one long horn on its head."]]],
  ["dragon", "dragon", [["lucky", "I train with one, and he roars."], ["pip", "It has big wings, and a long, long tail!"], ["wizard", "It can breathe fire."]]],
  ["castle", "violet", [["queen", "Kings and queens live in it."], ["lucky", "It has tall towers and thick stone walls."], ["dolphin", "Children build one out of sand on the beach."]]],
  ["crown", "gift", [["king", "I wear it on my head every day."], ["queen", "It is made of gold and jewels."], ["little", "Only a king or a queen may wear one."]]],
  ["ship", "ship", [["barnacle", "I am the captain of one."], ["dolphin", "It sails past me on the wide blue sea."], ["waddle", "It is a very, very big boat!"]]],
  ["treasure", "pot", [["barnacle", "A big X on my map shows where it is."], ["lucky", "It is often locked up in a wooden chest."], ["king", "It is a big pile of gold, silver and jewels."]]],
  ["pirate", "ship", [["barnacle", "I am one, but I am a kind one."], ["dolphin", "He may have a parrot, and a patch over one eye."], ["zip", "He sails around and looks for gold."]]],
  ["robot", "robot", [["wizard", "It is made of metal, and not of magic."], ["stomper", "He says beep, beep, and does what you tell him."], ["train", "It is a machine that can move like a person."]]],
  ["dinosaur", "dinosaur", [["stomper", "I am one, and I love to stomp!"], ["wizard", "They lived many millions of years ago."], ["bolt", "People dig up their giant bones."]]],
  ["balloon", "gift", [["biscuit", "I hold it by a string, so it cannot fly away."], ["dimple", "You see them at a birthday party!"], ["scooter", "Fill it with air, and never poke it. Pop!"]]],
  ["cloud", "storm", [["moonlight", "Sometimes it hides the moon from me."], ["swan", "It floats in the sky, and it can bring rain."], ["buttons", "It is white and fluffy, like a sheep up in the sky."]]],
  ["honey", "bear", [["maple", "It is my favorite thing to eat."], ["brambles", "It is golden, sweet and very sticky."], ["bluebell", "Busy bees make it."]]],
  ["wings", "cupid", [["fernlight", "Mine are tiny, and they shimmer."], ["swan", "I spread them wide when I fly."], ["archer", "Birds, bees and fairies all have them."]]],
  ["butterfly", "gift", [["thistledown", "She dances from flower to flower."], ["fernlight", "She used to be a caterpillar."], ["daisy", "She has big wings with pretty colors."]]],
  ["flower", "red", [["thistledown", "It opens in the spring, and it smells sweet."], ["shamrock", "It grows in a garden, and bees come to visit."], ["rosie", "A rose is one, and so is a tulip."]]],
  ["star", "night", [["moonlight", "It twinkles high up in the night sky."], ["twinkle", "When you see it fall, you can make a wish."], ["comet", "It has five points when you draw it."]]],
  ["moon", "night", [["fernlight", "It shines at night, and sometimes you see only half of it."], ["wizard", "People once walked on it, in big white suits."], ["deer", "It is round and bright when it is full."]]],
  ["carrot", "rabbit", [["rabbit", "It is orange, and I love to crunch it."], ["bunny", "It grows under the ground, with green leaves on top."], ["pony", "A snowman has one for a nose."]]],
  ["rocket", "robot", [["bolt", "It can fly all the way to the moon."], ["zip", "It is even faster than my car."], ["dragon", "Fire comes out at the bottom. Three, two, one, lift off!"]]],
  ["umbrella", "storm", [["cloud", "You open it when the rain begins."], ["scooter", "You hold it up over your head."], ["swan", "It keeps you nice and dry."]]],
  ["horse", "pony", [["chariot", "Four of them pull my chariot."], ["silvermane", "It runs like me, but it has no horn."], ["lucky", "A knight rides on its back."]]],
  ["kitten", "kitten", [["mittens", "It is small and soft, and it says meow."], ["marshmallow", "It likes to play with a ball of yarn."], ["maple", "One day it will grow up to be a cat."]]],
  ["cookie", "gift", [["peanut", "It is round and sweet, and I want one now!"], ["queen", "You bake it in the oven."], ["mittens", "It tastes good with a glass of milk."]]],
  ["snowman", "night", [["snowdrift", "You build him outside in the winter."], ["deer", "He wears a hat and a scarf, but he is always cold."], ["phoenix", "He melts when the sun comes out."]]],
  ["music", "leprechaun", [["train", "It makes my feet want to dance."], ["bluebell", "You can sing it, or play it on a harp."], ["chariot", "You hear it with your ears, and feel it in your heart."]]],
  ["friend", "bear", [["honeypatch", "It is someone who likes you just the way you are."], ["cuddles", "You play with them, and laugh with them."], ["silvermane", "You can tell them your secrets."]]]
].map(function (w) { return { id: w[0], pic: w[1], who: w[2].map(function (c) { return c[0]; }), lines: w[2].map(function (c) { return c[1]; }) }; });
// The story: The Heart of the Rainbow. st.tale: { ch, part, base, told, picks, read, reply }. Each chapter has scenes, then a quest that is
// done by playing (stat: what st.stats must grow by), then an ending. ask: three things to say, always in the order brave, gentle, funny.
// {name} is the hero. say: a character who speaks first. An original story. Copyright (C) 2026 Carol and Josh (jhdrummer3).
var STORY_NAME = "The Heart of the Rainbow", STORY_MONEY = 10000, STORY_GOLD = 200, STORY_END_GOLD = 5000;
var STORY = [
  { title: "The Night the Rainbow Went Quiet", pic: "night", scenes: [
    { text: "Far beyond the last hill on any map lies Everbow, the land under the rainbow. In Everbow, shamrocks hum when the wind is kind. Rivers run uphill on Tuesdays, just to see the view. When somebody is loved, a new red heart opens in the grass, soft as a rose. And over it all, day and night, stands the Great Rainbow. It never fades, and if you hold your breath, you can hear it sing." },
    { text: "Deep inside the Great Rainbow lives its Heart, a shining stone no bigger than an egg. The Heart keeps the seven colors together, and it keeps every wish that anybody in Everbow ever made. Nobody has ever touched it. Nobody has ever needed to." },
    { snd: "thunder", text: "Then comes a night with no stars. You wake in your cottage, {name}, because of a sound you have never heard before. It is silence. The song has stopped. Far above, something goes crack, like thin ice. Seven sparks fall out of the sky, each in another direction, and the Great Rainbow turns as pale as milk." },
    { say: "maple", text: "There is a slow, soft knock. Old Maple, the oldest of the Kindness Bears, stands at your door with a lantern. \"The Heart of the Rainbow has broken,\" the bear says. \"Seven pieces fell into the seven lands. Without them the colors will be gone by spring, and the wishes with them. The pieces will come only to somebody who gives more than they take. Everbow has asked for you, {name}.\" What do you say?", ask: [["I am ready. Show me the way!", "You pull on your boots before Old Maple can finish nodding."], ["Were you frightened, walking here in the dark?", "Old Maple blinks. \"A little,\" the bear says. \"Nobody ever asks me that.\" And the lantern burns brighter."], ["Only if there is breakfast first.", "Old Maple laughs until the lantern shakes. \"A hero after my own tummy,\" the bear says, and pulls a honey bun out of a pocket."]] },
    { text: "Old Maple gives you a small box of silver, lined with velvet, with seven empty places inside. On the doorstep, where the bear stood, there is something odd. It is a puddle, very small and very round, and yet it has not rained. In it you see a bit of gray, like a shadow that hurries away." }],
    end: "You put the silver box in your pocket, close to your heart. Down in Red Heart Meadow, something begins to glow." },
  { title: "Red: The Meadow That Forgot", pic: "red", scenes: [
    { say: "rabbit", text: "Rabbit Runner is waiting for you in Red Heart Meadow, and for once the rabbit stands still. All the red hearts in the grass have closed up tight, like flowers at night. \"They forgot what they are for,\" Rabbit Runner whispers. \"I told them jokes. I told them my best one, about the carrot. Nothing!\"" },
    { text: "You kneel down and lay your ear on the ground. Under the roots there is a tiny red light, and it beats very slowly. Bump. And then, after a long time, bump. The first piece is here, but the earth holds it fast. A heart remembers what it is for when it goes to somebody who needs it.", ask: [["Then let us carry some love to somebody, right now!", "Rabbit Runner salutes with both ears."], ["Rest, little hearts. I will show you.", "One small heart opens, just a crack, to watch you."], ["Tell me the one about the carrot.", "Rabbit Runner tells it. It is terrible. Somewhere in the grass, a heart giggles."]] }],
    quest: { stat: "deliveries", n: 1, text: "Make a delivery, so that the hearts remember what they are for.", go: "Make a delivery", page: "sell" },
    end: "As your delivery arrives, the whole meadow feels it. One heart opens, then ten, and then a thousand, all the way to the hills, with a sound like soft applause. The earth lets go, and the red piece of the Heart rises into your hand. It is warm like a cup of cocoa. Far above, one red stripe wakes up. In the grass beside you is another small, round puddle, and this time you hear something. It sounds like a sniffle." },
  { title: "Orange: The Hill of a Hundred Winds", pic: "orange", scenes: [
    { text: "On Orange Shamrock Hill, the shamrocks are the color of candle flames, and a hundred winds live among them. The winds are brothers and sisters, and they argue about everything. Tonight they are throwing something back and forth across the sky. It glitters. It is the orange piece of the Heart, and they think it is a ball." },
    { say: "balloonist", text: "The Leprechaun Balloonist hangs upside down from a tree, tangled up in ropes. \"I asked them for it politely,\" says the Balloonist. \"Then I asked them less politely. That is how I came to be up here. They only give things to somebody who can play!\"", ask: [["Hey, winds! I bet I can catch anything you throw!", "The winds stop arguing at once. All hundred of them turn to look at you."], ["Hold still. I will untie you first.", "You untie eleven knots. The winds go quiet. They like how careful your fingers are."], ["You look like a very fancy piece of fruit.", "The tree shakes with laughter. So do three of the winds, and that is how the game begins."]] }],
    quest: { stat: "caught", n: 20, text: "Play with the hundred winds. Catch 20 things in Rainbow Runs.", go: "Start a Rainbow Run", page: "speed" },
    end: "You catch, and catch, and catch, until the smallest wind claps its hands. \"Again tomorrow!\" they all shout, and they drop the orange piece into your basket, as gently as a feather. Then the smallest wind blows close to your ear. \"There was a cloud here,\" it says. \"A little gray one. It asked if it could play. We said that clouds are too wet.\" The wind sounds ashamed. \"It went away crying.\"" },
  { title: "Yellow: The Garden of Questions", pic: "yellow", scenes: [
    { text: "Yellow Heart Garden is full of sunflowers as tall as houses, and every one of them is a scholar. They wear little spectacles made of dew. They turn their heads to follow whoever is thinking the hardest. At the moment nobody is thinking at all, because the yellow piece has fallen into the Well of Questions, and all the answers have gone dark." },
    { say: "wizard", text: "The Leprechaun Wizard sits on the edge of the well with a fishing rod. \"I have caught four boots and a philosopher,\" says the Wizard, \"but no answers. The well gives light only to somebody who is not afraid to be wrong first.\"", ask: [["I have been wrong many times. I am an expert!", "The sunflowers nod so hard that pollen falls like gold dust."], ["Let us find out together. Wondering is nicer with a friend.", "The Wizard moves over and makes room for you, and hums."], ["What did the philosopher say?", "\"He said, How do you know I am wet?\" says the Wizard. \"So I threw him back.\""]] }],
    quest: { stat: "puzzles", n: 2, text: "Bring light to the Well of Questions. Solve 2 puzzles.", go: "Play a puzzle game", page: "games" },
    end: "With the last answer, light pours up out of the well like honey running the wrong way. On top of it floats the yellow piece. The oldest sunflower bends down to you. \"A little cloud came here with a question,\" she says. \"It asked, Why does nobody want the rain? We were so proud of our sunshine that we did not answer.\" She is quiet for a while. \"It was the best question anybody has asked in a hundred years.\"" },
  { title: "Green: The Glen of Lost Things", pic: "green", scenes: [
    { text: "Everything that was ever lost in Everbow ends up in Green Shamrock Glen. There are single socks here, asleep in heaps. There are lost keys that jingle to each other, and names that somebody had on the tip of their tongue. The shamrocks grow over all of it, soft and deep, and keep it safe until it is wanted." },
    { say: "king", text: "The Leprechaun King sits on a throne of lost umbrellas, and his crown is crooked. \"The green piece was here,\" he says, \"and then it was not. I am the King of Finding Things, and I have lost it. Please do not tell anybody.\" He leans closer. \"The glen left you a riddle. It always does, when it likes somebody.\"", ask: [["Hand me the riddle, Your Majesty!", "He gives it to you with both hands, as if it were a crown."], ["Your secret is safe with me.", "The King straightens his crown. His eyes are shiny. \"You are a good egg,\" he says."], ["Did you look in your pocket?", "He looks. He finds a sandwich from last spring, and he is very happy about it."]] }],
    quest: { stat: "trails", n: 1, text: "Follow the riddle of the glen. Finish a riddle trail.", go: "Follow a riddle trail", page: "trailstart" },
    end: "At the end of the trail the green piece lies in a nest of moss, and somebody has covered it with a leaf, so that it would not be cold. Beside it is a wet little note. The letters have run, but you can still read it. It says, I am sorry. I did not know it would break. The Leprechaun King takes off his crown and holds it to his chest. \"Well,\" he says softly. \"That is not a thief. That is a child.\"" },
  { title: "Blue: The Bay Where the Moon Sleeps", pic: "blue", scenes: [
    { text: "By day the moon has to sleep somewhere, and it sleeps at the bottom of Blue Heart Bay. The water glows with it, and the waves are as slow as breathing. Tonight, however, the moon has not come up. The blue piece fell into its bed, and now the moon lies awake and worries about everybody." },
    { say: "dolphin", text: "The Dolphin Ferry carries you out over the shining water. \"When the moon cannot rest, the babies cannot either,\" says the dolphin. From the shore you hear them, all the babies of the Rainbow Nursery, fussing in the dark. \"Help the little ones,\" says the dolphin, \"and the big one will calm down too.\"", ask: [["No baby cries on my watch!", "The dolphin leaps so high that you both touch a star."], ["I know how it feels to lie awake.", "The dolphin swims a little slower and closer. Being understood is a kind of blanket."], ["Can the moon have a glass of warm milk?", "\"The size of the glass is the problem,\" says the dolphin, very seriously."]] }],
    quest: { stat: "care", n: 3, text: "Help the babies to rest, so that the moon can rest too. Care for the babies 3 times.", go: "Go to the Rainbow Nursery", page: "nursery" },
    end: "One by one the babies grow quiet. Under the water the moon sighs, and all the boats in the bay rock a little. Then it rises, round and rested, with the blue piece balanced on its nose. \"I see everything from up there,\" says the moon to you. \"I see a small gray cloud that sleeps behind the mountains, all by itself. It has no one to say good night to. I do shine on it. But it is not the same as a friend.\"" },
  { title: "Indigo: The Forest of Whispers", pic: "indigo", scenes: [
    { text: "In Indigo Shamrock Forest it is always the hour just after sunset. The trees talk only in whispers, and they never forget a thing. If you ever said something kind and thought that nobody noticed, a tree in this forest wrote it down in its rings." },
    { say: "fernlight", text: "Fernlight, the fairy of small lights, flies ahead of you. \"The trees will give you the indigo piece,\" she says, \"but they want to know if you can see what others walk past. This forest is full of treasure that nobody looks at. Find some of it, and they will trust you.\"", ask: [["Lead on! I can spot a treasure in the dark.", "Fernlight turns up her light, and the shadows step back politely."], ["What do people walk past the most?", "\"Each other,\" whispers a tree, before Fernlight can answer."], ["I once found a sock. It was my own.", "The trees write that down. It is a slow evening."]] }],
    quest: { stat: "finds", n: 3, text: "Show the trees that you can see what others walk past. Find 3 treasures.", go: "Go on a treasure hunt", page: "hunt" },
    end: "The branches open, and the indigo piece sinks down like a falling star that has all the time in the world. Then the whole forest whispers together, so softly that you feel it more than you hear it. \"On the night with no stars, a little cloud climbed up to the Great Rainbow. It wanted to see one thing up close that everybody loves. It hugged the Heart. It hugged it too hard, because it had never hugged anything before.\"" },
  { title: "Violet: The Castle at the End of the Sky", pic: "violet", scenes: [
    { text: "Violet Heart Castle stands where the sky comes down to touch the ground. Its towers are made of evening, and its stairs are made of music, so you have to climb them in the right order. At the very top, the Queen of the Cupids is waiting at a window that looks out on everything." },
    { say: "queen", text: "\"I have the last piece, darling,\" says the Queen, and opens her hand. The violet piece shines there like a ripe plum. \"But look at the sky.\" The rainbow is still so pale that you can see through it. \"The pieces know where they belong, but the sky has forgotten how to hold color. Somebody has to teach it again.\"", ask: [["Give me a brush, and stand back!", "The Queen gives you a brush as long as a broom. She stands back. She has met painters before."], ["Will you paint the first line with me?", "The Queen has not been asked that in ninety nine years. She takes off her gloves."], ["I should warn you that I paint outside the lines.", "\"Good,\" says the Queen. \"That is where most of the sky is.\""]] }],
    quest: { stat: "bands", n: 3, text: "Teach the sky how to hold color. Paint 3 stripes of a rainbow.", go: "Paint the rainbow", page: "paint" },
    end: "The sky drinks in the color and holds it. The Queen lays the violet piece into your silver box, and now all seven places are full. They glow, and they hum, each on its own note. But they do not grow together. The Queen looks out of her window for a long time, to where one small gray spot sits all alone behind the mountains. \"There is one more heart to mend,\" she says, \"and it is not in your box.\"" },
  { title: "The Smallest Cloud in the World", pic: "storm", scenes: [
    { snd: "wings", text: "Silvermane the unicorn carries you up, past the last tree and the last bird, to the cold place behind the mountains. There, on a ledge of rock, sits a cloud no bigger than a pillow. He is gray all over. He is holding his own two corners, the way you hold hands with yourself when nobody else is there. When he sees the silver box, he begins to rain." },
    { say: "gray", snd: "storm", text: "\"I am Little Gray,\" says the cloud. \"The winds said I was too wet. The sunflowers looked away. When I come, people run into their houses and close the doors. And everybody runs outside to see the rainbow.\" He sniffles, and a tiny flash of lightning comes out. \"I thought, if I hold it just once, maybe I will know what it is like.\"" },
    { say: "gray", text: "\"And then it broke,\" says Little Gray, \"and I ran after the pieces, to put them back. I was always too late. You were so kind to everybody, and I watched you from behind the hills. And I was too ashamed to come out.\" He holds very still. He is waiting for you to be angry. What do you do?", ask: [["Sit down beside him and say: You were brave to tell me the truth.", "Little Gray looks up. Nobody has ever called him brave. He grows a little, right there, at the edges."], ["Open your arms, and show him how to hug softly.", "He comes slowly. He is cool and damp, like a morning. You show him: like this, not too tight. He learns it at once."], ["Say: I once broke a teapot and blamed the cat.", "There is a surprised little rumble. It is thunder, but it is laughing. \"What did the cat say?\" asks Little Gray."]] },
    { say: "gray", text: "\"Now I will tell you a secret,\" you say to him, \"and it is the oldest one in Everbow. Do you know what a rainbow is made of?\" Little Gray shakes himself. \"Sunshine,\" he says sadly. \"Sunshine and rain,\" you say. \"There has never been a rainbow without a cloud. Not once, not in the whole world. It was never only theirs. It was always yours too.\"" },
    { snd: "rainbow", text: "Little Gray does not say anything. But he begins to rain again, and this is another kind of rain. It is warm and light, the kind that smells of gardens. The sun leans over the mountain to see what is going on. And in your hands, the silver box springs open." }],
    end: "" },
  { title: "Everbow Sings Again", pic: "rainbow", scenes: [
    { snd: "grand", text: "Red, orange, yellow, green, blue, indigo and violet, the seven pieces rise up through the rain. Where they touch, they do not click together like a broken cup. They grow together, like a family that finds itself in a crowd. The Heart of the Rainbow is whole. There is one thin line of silver on it now, where it was broken, and everybody agrees later that it is the prettiest part." },
    { snd: "cheer", text: "The song comes back. It rolls over the seven lands, and the whole of Everbow comes running, out of the houses this time, and into the rain. The hundred winds ask Little Gray to play. The sunflowers beg his pardon, all together, and he waters them until they squeak. The Leprechaun King gives him the best umbrella from his throne. \"It is not to keep you off,\" the King explains. \"It is so that you have somebody to stand under you.\"" },
    { say: "honeypatch", text: "That night there is a feast at your cottage, {name}, and nobody can say how so many people fit inside. The babies fall asleep on the dragon. Rabbit Runner tells the joke about the carrot, and this time everybody laughs. {remember} And Little Gray floats above the chimney, not alone, and says good night to every single one, by name. It takes him until midnight. He does not mind at all." },
    { text: "When the last guest is gone, you find something on your doorstep. It is a puddle, very small and very round. And in it, as clear as in a mirror, stands the whole Great Rainbow. There are still hearts to deliver, and there is always somebody who needs a bit of luck. Storms will still come, for even a good cloud has a bad day. But now, when you hear thunder in Everbow, listen closely. Sometimes it is only somebody small, who is laughing." }],
    end: "" }
];
// How the friends remember the hero, by what was said most often: brave, gentle or funny.
var STORY_REMEMBER = ["They tell each other how you never once turned back, and they call you {name} the Brave.", "They tell each other how you always asked how somebody felt, and they call you {name} the Gentle.", "They tell each other all the funny things you said, and they call you {name} the Merry."];
// The cottage gets prettier with every few rainbows: rainbows finished, and what there is to see.
var COTTAGE = [[0, "a heart shaped window and a small green door"], [1, "a little garden of shamrocks beside the path"], [5, "a weather vane shaped like a unicorn"], [15, "a rainbow painted over the door"], [40, "a pond with a tiny bridge, where the ducklings swim"], [100, "a stained glass window in all seven colors"], [250, "a chimney that puffs out pink heart shaped smoke"], [600, "a golden roof that shines all the way to the rainbow"]];
var BOOK_PAGES = 40, BOOK_SHOWN = 8;
// The Rainbow Nursery. Caring for a baby gives it love: 1, or 2 when it is just what the baby wants. At each step of
// BABY_STEPS it learns something: to giggle, to walk (then it comes along on tiny deliveries), and to help the helpers.
var BABIES = [
  { id: "peanut", name: "Peanut", kind: "bear", what: "baby Kindness Bear", food: "warm milk with honey", game: "roll a big red heart back and forth" },
  { id: "dumpling", name: "Dumpling", kind: "bear", what: "baby Kindness Bear", food: "a bowl of heart shaped porridge", game: "peekaboo behind a shamrock" },
  { id: "pip", name: "Pip", kind: "fairy", what: "baby fairy", food: "a drop of dew from a shamrock", game: "chase a tiny bubble rainbow" },
  { id: "twinkle", name: "Twinkle", kind: "fairy", what: "baby fairy", food: "a spoonful of rose jam", game: "sprinkle fairy dust on paper hearts" },
  { id: "cuddles", name: "Cuddles", kind: "cupid", what: "baby cupid", food: "strawberry hearts, cut very small", game: "catch floating feathers" },
  { id: "dimple", name: "Dimple", kind: "cupid", what: "baby cupid", food: "warm milk in a heart cup", game: "ride on a soft pink cloud" },
  { id: "nibbles", name: "Nibbles", kind: "bunny", what: "baby Easter bunny", food: "a tiny carrot", game: "roll painted eggs down a hill" },
  { id: "puff", name: "Puff", kind: "bunny", what: "baby Easter bunny", food: "a soft green shamrock leaf", game: "hide in the egg basket" },
  { id: "sprinkle", name: "Sprinkle", kind: "unicorn", what: "baby unicorn", food: "sweet oats with rainbow sugar", game: "gallop around the rainbow" },
  { id: "marshmallow", name: "Marshmallow", kind: "unicorn", what: "baby unicorn", food: "warm milk from a golden bucket", game: "jump over little clouds" },
  { id: "daisy", name: "Daisy", kind: "lamb", what: "baby lamb", food: "a bottle of warm milk", game: "skip through the shamrocks" },
  { id: "waddle", name: "Waddle", kind: "duckling", what: "baby duckling", food: "tiny seeds from a heart shaped dish", game: "splash in a rainbow puddle" },
  { id: "buttons", name: "Buttons", kind: "kitten", what: "baby kitten", food: "a saucer of cream", game: "chase a ball of rainbow yarn" },
  { id: "biscuit", name: "Biscuit", kind: "puppy", what: "baby puppy", food: "a cookie shaped like a heart", game: "fetch a soft red heart" },
  { id: "tad", name: "Tad", kind: "leprechaun", what: "baby leprechaun", food: "potato soup in a tiny pot of gold", game: "stack golden coins, and knock them down" },
  { id: "rosie", name: "Rosie", kind: "leprechaun", what: "baby leprechaun", food: "apple sauce with a shamrock on top", game: "dance a tiny jig" }
];
var BABY_GROUPS = [["bear", "Baby Kindness Bears"], ["fairy", "Baby fairies"], ["cupid", "Baby cupids"], ["bunny", "Baby Easter bunnies"], ["unicorn", "Baby unicorns"], ["leprechaun", "Baby leprechauns"], ["animal", "Baby animals"]];
var BABY_STEPS = [2, 6, 12], BABY_HELP = 0.02, BABY_TIP = 0.02, BABY_MONEY = 1000, BABY_GOLD = 10, BABY_STEP_GOLD = [50, 100, 250];
var PEOPLE = ["Grandma Fig at Heart Lighthouse", "the shamrock cookie bakers of Willow Creek", "a class of first graders who draw rainbows", "the kind hearted night nurses", "Mr. Pennywhistle at the Rainbow Toy Shop", "two sweethearts on the Rainbow Bridge", "the Lonely Hill library, which needs some love", "a shamrock farmer with a new baby lamb",
  "the Heart and Harmony choir", "a sailor who followed a rainbow home", "the lucky twins on Clover Lane", "the big hearted firefighters of Station Nine", "a new neighbor who needs a friendly heart", "the ladies of the rainbow quilting club", "a valentine carrier with tired feet", "the whole town of Clover Bay"];
// The pictures, and what each one shows. Key V says it.
var PICTURES = {
  rainbow: "A rainbow comes down from gray clouds onto a field of green corn.", rabbit: "A brown wild rabbit sits up in sunny grass with its ears high.", pony: "A dark pony with a long, wavy, cream colored mane stands in a green field.",
  swan: "Wild swans fly in a line over a pine forest under a gray sky.", deer: "A young brown deer trots along the edge of a wood.", dolphin: "A dolphin leaps high out of a deep blue sea, with mountains behind.",
  dragon: "A bright green iguana with a spiky back, like a small friendly dragon, looks out from the leaves.", unicorn: "A white unicorn with a long, twisted, pearly horn gallops toward you out of the mist.", phoenix: "A golden pheasant with a bright gold crest, a striped orange neck and a red chest, like a phoenix.",
  leprechaun: "A leprechaun's tall green felt hat with a black band and a gold buckle sits on a wooden table, with shamrocks and stacks of gold coins around it.", cupid: "Cupid's white feather wings spread out around a shining red heart. In front lie a golden bow and a golden arrow with a heart for a tip.",
  fairy: "Four shimmering fairy wings, clear as glass with fine veins, stand over a wooden table. A golden wand with a star leans beside them, and tiny golden lights float all around.",
  bear: "A fluffy, honey brown teddy bear with round ears and shiny black eyes sits on a wooden table and holds a big red heart.",
  cottage: "A storybook cottage with a round, thatched roof, tall brick chimneys and a little wooden gate stands behind green hedges.", lamb: "A white baby lamb walks across a bright green meadow.", duckling: "Two fluffy dark ducklings with touches of yellow sit close together on a stone path.", kitten: "A tiny striped kitten sits in the grass behind a row of white daisies.", puppy: "A white puppy with floppy ears lies on a wooden step and looks right at you.",
  babybunny: "A small, young brown rabbit with its ears up sits in bright green grass.", babyunicorn: "A dark brown baby unicorn with a little pearly horn rests in the grass beside a pond.",
  heart: "A big, shiny, ruby red heart stands over a wooden table, with small pink and red hearts around it.", shamrock: "A green clover with three round leaves holds a drop of dew.", pot: "A black iron pot is heaped with gold coins. More coins lie in stacks on the wooden table.",
  egg: "Painted Easter eggs in pink, blue, yellow, green and purple, with stripes and dots, lie in a nest of golden straw on a wooden table.",
  gift: "A red gift box with a gold ribbon and a big gold bow. A shamrock and a small red heart lie beside it.", storm: "Lightning lights up a dark purple sky over a black hill.", night: "The Milky Way glows across a black sky full of stars.",
  red: "Deep pink bleeding heart flowers, each one shaped like a heart, hang in a row.", orange: "Orange poppies cover a sunny hillside.", yellow: "A field of sunflowers glows in the light of the setting sun.", green: "Deep green mountains fold around a misty valley.",
  blue: "A wide, calm, blue bay curves along green cliffs and a sandy beach.", indigo: "Tall indigo lavender flowers sway in a green garden.", violet: "A fairy tale castle with tall towers stands on a hill at sunset.",
  racecar: "A low race car, bright orange and yellow with big black wheels, waits on a dirt track.", ship: "A wooden sailing ship with three masts, wide white sails and a row of cannon doors crosses a dark blue sea.",
  dinosaur: "The huge dark skeleton of a Tyrannosaurus Rex strides through a museum hall with its jaws wide open. Visitors stand below it.", robot: "A robot with a shiny golden helmet and strong white arms holds out one hand, in front of a deep blue curtain.",
  knight: "Two knights in shining steel armor hold up their long swords, face to face, in a stone hall lit by lamps. One has a blue feather on the helmet."
};
var HELPER_PICTURES = ["rabbit", "leprechaun", "cupid", "pony", "leprechaun", "swan", "cupid", "deer", "leprechaun", "cupid", "dolphin", "leprechaun", "cupid", "dragon", "leprechaun", "unicorn", "cupid", "leprechaun", "cupid", "phoenix"];
var PAGE_PICTURES = { name: "cottage", kind: "cottage", hub: "rainbow", shift: "shamrock", paint: "rainbow", speed: "rainbow", runmenu: "rainbow", result: "heart", extras: "gift", surprises: "egg", friends: "fairy", playfairy: "fairy", playunicorn: "unicorn", playbear: "bear", club: "racecar", museum: "dinosaur", playrace: "racecar", playpirate: "ship", playdino: "dinosaur", playrobot: "robot", playknight: "knight", newkind: "cottage", wordstart: "rainbow", wordhunt: "rainbow", worddone: "pot", wordbook: "gift", daily: "gift", errands: "heart", sounds: "shamrock", upgrade: "leprechaun", skillsMoney: "leprechaun", skillsGold: "pot", shop: "pot", crew: "leprechaun", goodbye: "leprechaun", looks: "gift", slot: "gift", hero: "cupid", grand: "night", talents: "night", talk: "heart", survey: "heart", surveydone: "heart", puzzle: "rainbow", puzzledone: "pot", brain: "rainbow", withstory: "cottage", tale: "rainbow", chapters: "rainbow", cottage: "cottage", workshop: "cottage", nownow: "cottage", speeds: "cottage", chances: "cottage", magicbook: "cottage", rename: "cottage", nursery: "lamb", babygroup: "lamb", baby: "lamb", finds: "pot", hunt: "rainbow", huntdone: "pot", games: "rainbow", roundplay: "rainbow", rounddone: "pot", quiz: "shamrock", hints: "rainbow", trailstart: "rainbow", traildone: "gift", achievements: "pot", badges: "pot", grandsure: "night", helpers: "rabbit" };
// Surprises: one for every 1,000 hearts, shamrocks and eggs that are caught or delivered.
var SURPRISE_EVERY = 1000, EGG_SHARE = 0.1;   // helpers find one egg for every ten other things
var TREASURES = [["chocolate bunny", "a chocolate bunny that holds a pink sugar heart"], ["singing egg", "an egg with rainbow stripes that hums a lullaby when you hold it"], ["lucky button", "a shiny green button from a leprechaun's coat"], ["cupid's feather", "a soft white feather that always floats up"],
  ["tiny teapot", "a tiny teapot with shamrocks on it, still warm"], ["rainbow marble", "a glass marble with seven colors inside"], ["wooden duckling", "a wooden duckling that is painted in all seven colors of the rainbow"], ["silver bell", "a silver bell shaped like a heart that rings when a friend is near"],
  ["daisy crown", "a crown of shamrocks that never fades"], ["jelly bean jar", "a jar of rainbow jelly beans that is never empty"], ["heart locket", "a gold locket shaped like a heart"], ["paper kite", "a paper kite shaped like a heart, with a long rainbow tail"],
  ["snow globe", "a snow globe with a tiny rainbow and a pot of gold inside"], ["knitted chick", "a fluffy knitted chick in a shamrock scarf"], ["horseshoe", "a lucky horseshoe from the Shamrock Unicorn"], ["star lantern", "a paper lantern that shines in rainbow colors"],
  ["seashell horn", "a pink seashell with a heart inside that sounds like the sea"], ["velvet slippers", "red velvet heart slippers that know how to dance"], ["golden key", "a golden key shaped like a shamrock, and nobody knows what it opens"], ["crystal egg", "a crystal egg with a tiny rainbow inside"]];
var LOVE_NOTES = 0.1, LUCKY_GOLD = 60;
var HELPER_COST = 500, HELPER_STEP = 9, HELPER_RATE = 0.2, HELPER_SPEED = 3.8, HELPER_GROWTH = 1.15, GOLDEN_AT = 25;

// Every land you open makes all helpers twice as fast. The first land is open from the start.
var LANDS = [["Red Heart Meadow", 0], ["Orange Shamrock Hill", 60000], ["Yellow Heart Garden", 4000000], ["Green Shamrock Glen", 300000000], ["Blue Heart Bay", 25000000000], ["Indigo Shamrock Forest", 2500000000000], ["Violet Heart Castle", 300000000000000]];
var COLORS = ["red", "orange", "yellow", "green", "blue", "indigo", "violet"];
var PRICE = 5;   // dollars for one heart or shamrock

var SKILLS = [
  { id: "basket", pay: "money", name: "Heart Basket", text: "Each catch in a Rainbow Run is 20 percent bigger", cost: 10000, grow: 2.4, max: 25 },
  { id: "boots", pay: "money", name: "Shamrock Boots", text: "Your helpers gather 10 percent more", cost: 15000, grow: 3, max: 25 },
  { id: "smile", pay: "money", name: "Heart Smile", text: "Deliveries pay 10 percent more", cost: 12000, grow: 3, max: 25 },
  { id: "gloves", pay: "money", name: "Rainbow Gloves", text: "6 percent more chance to save something you missed", cost: 20000, grow: 2.2, max: 10 },
  { id: "bargain", pay: "money", name: "Lucky Bargain", text: "Helpers cost 3 percent less", cost: 20000, grow: 3, max: 15 },
  { id: "umbrella", pay: "money", name: "Rainbow Umbrella", text: "Blocks one more storm in every run", cost: 25000, grow: 3, max: 5 },
  { id: "lantern", pay: "money", name: "Rainbow Lantern", text: "Adds a longer shift to choose from", cost: 30000, grow: 6, max: 6 },
  { id: "wings", pay: "gold", name: "Golden Heart Wings", text: "Helpers and catches are 25 percent bigger", cost: 4000, grow: 2.1, max: 20 },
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
var CREW_NAMES = ["Marigold", "Finn", "Rosie", "Clover", "Iris", "Goldie", "Scarlet", "Sunny", "Hazel", "Valentine", "Fern", "Indigo", "Saffron", "Lucky", "Opal", "Skye"];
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
  { slot: "outfit", title: "Outfits", items: [["green vest", "a green vest with a shamrock button", 500], ["heart cape", "a red velvet cape covered in little hearts", 2500], ["rainbow coat", "a long coat with all seven colors of the rainbow", 10000], ["golden armor", "shining golden armor with a heart on the chest", 50000], ["pirate coat", "a blue pirate coat with heart shaped gold buttons", 3000], ["race suit", "a red race suit with a rainbow stripe down each arm", 6000], ["space suit", "a silver space suit with a big shamrock patch", 20000]] },
  { slot: "hat", title: "Hats", items: [["shamrock cap", "a soft cap with a shamrock on top", 400], ["heart bow", "a big pink bow shaped like a heart", 1500], ["rainbow top hat", "a tall top hat with a rainbow band", 8000], ["star tiara", "a silver tiara with tiny hearts and stars", 30000], ["pirate hat", "a black pirate hat with a heart and a long feather", 2000], ["racing helmet", "a shiny green racing helmet with a shamrock on each side", 5000], ["knight helmet", "a silver knight helmet with a rainbow plume", 15000]] },
  { slot: "trail", title: "Sparkle trails", items: [["heart trail", "little hearts float behind you", 1000], ["shamrock trail", "green shamrocks spin behind you", 1000], ["rainbow trail", "a rainbow ribbon follows you", 12000], ["gold dust", "gold dust glitters behind you", 40000], ["race smoke", "rainbow smoke swirls behind you", 2000], ["lightning", "little rainbow lightning flashes crackle behind you", 6000], ["rocket flames", "rocket flames in all seven colors roar behind you", 20000]] },
  { slot: "friend", title: "Friends", items: [["ladybug", "a ladybug named Dot, with tiny hearts for spots, rides on your shoulder", 800], ["lamb", "a woolly lamb named Clover trots beside you", 3000], ["fox", "a red fox named Ember, with a heart on her chest, runs beside you", 9000], ["baby dragon", "a rainbow colored baby dragon named Sprinkle flies beside you", 60000], ["robot", "a small robot named Gizmo, with a heart that lights up, rolls beside you", 5000], ["wolf pup", "a gray wolf pup named Ranger, with a heart shaped spot on his back, runs beside you", 7000], ["baby dinosaur", "a baby triceratops named Tops, with a shamrock on each horn, stomps beside you", 20000]] }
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

// Daily goals. The first three are there every day, and three of the others take turns.
var GOALS = [
  { id: "shift", n: 1, text: "Finish a shift", page: "shift" }, { id: "deliver", n: 1, text: "Make a delivery", page: "sell" }, { id: "caught", n: 30, text: "Catch 30 things in Rainbow Runs", page: "speed" },
  { id: "bands", n: 3, text: "Paint 3 colors on a rainbow", page: "paint" }, { id: "bought", n: 3, text: "Buy 3 helpers or upgrades", page: "helpers" }, { id: "puzzle", n: 2, text: "Solve 2 puzzles", page: "brain" }, { id: "trivia", n: 3, text: "Answer 3 trivia questions right", page: "brain" },
  { id: "play", n: 1, text: "Play a game with the fairies, unicorns or bears", page: "friends" }, { id: "club", n: 1, text: "Play a game in the Adventure Club", page: "club" }, { id: "word", n: 3, text: "Find 3 words in the Word Hunt", page: "wordstart" }, { id: "talk", n: 3, text: "Talk with 3 characters", page: "talk" }, { id: "survey", n: 1, text: "Fill in the questionnaire after a shift", page: "shift" }, { id: "clover", n: 2, text: "Collect 2 golden shamrocks", page: "shift" }, { id: "gift", n: 1, text: "Open your daily gift", page: "daily" }, { id: "trail", n: 1, text: "Finish a riddle trail", page: "trailstart" }, { id: "find", n: 3, text: "Find 3 treasures", page: "hunt" }, { id: "care", n: 3, text: "Care for the babies 3 times", page: "nursery" }
];
var GOALS_FIXED = 3, GOALS_TURN = 3;
// Achievements: seventeen paths with five levels each. The number is what st.stats holds.
var LEVEL_NAMES = ["Pink Heart", "Green Shamrock", "Painted Egg", "Bright Rainbow", "Pot of Gold"], LEVEL_GOLD = [200, 500, 1000, 2500, 5000];
var ACHIEVEMENTS = [
  { stat: "shifts", name: "Busy Heart", text: "shifts finished", steps: [1, 10, 50, 150, 365] }, { stat: "deliveries", name: "Heart Carrier", text: "deliveries made", steps: [1, 25, 100, 500, 2000] },
  { stat: "hearts", name: "Big Heart", text: "hearts gathered", steps: [1000, 1e5, 1e7, 1e10, 1e14] }, { stat: "shamrocks", name: "Lucky Friend", text: "shamrocks gathered", steps: [1000, 1e5, 1e7, 1e10, 1e14] }, { stat: "eggs", name: "Egg Finder", text: "Easter eggs gathered", steps: [100, 1e4, 1e6, 1e9, 1e13] },
  { stat: "caught", name: "Rainbow Catcher", text: "things caught in Rainbow Runs", steps: [25, 250, 1000, 5000, 20000] }, { stat: "bands", name: "Rainbow Painter", text: "rainbow stripes painted", steps: [7, 70, 350, 1400, 7000] }, { stat: "puzzles", name: "Clever Clover", text: "puzzles solved", steps: [1, 10, 50, 150, 500] },
  { stat: "trivia", name: "Rainbow Scholar", text: "trivia questions answered right", steps: [5, 25, 100, 300, 1000] }, { stat: "surveys", name: "Open Heart", text: "questionnaires filled in", steps: [1, 10, 50, 150, 365] }, { stat: "plays", name: "Magic Playmate", text: "games played with the magic friends", steps: [1, 15, 60, 200, 600] }, { stat: "goalDays", name: "Lucky Day Maker", text: "days with every goal done", steps: [1, 7, 30, 100, 365] }, { stat: "trails", name: "Riddle Finder", text: "riddle trails finished", steps: [1, 10, 40, 120, 300] }, { stat: "finds", name: "Treasure Hunter", text: "treasures found", steps: [1, 50, 500, 5000, 50000] }, { stat: "care", name: "Baby Cuddler", text: "times you cared for a baby", steps: [1, 25, 100, 500, 2000] }, { stat: "club", name: "Brave Adventurer", text: "games finished in the Adventure Club", steps: [1, 15, 60, 200, 600] }, { stat: "words", name: "Word Finder", text: "words found in the Word Hunt", steps: [1, 25, 100, 400, 1000] }
];
// Riddles. Each answer is a place to go or a thing to do: riddle, answer, two wrong answers, page.
var RIDDLES = [
  ["Three friends tell you about me, but nobody says my name. Then you type me. What am I?", "A hidden word", "A storm", "A horseshoe", "wordstart"],
  ["I do just what you tell me, one step after the other, until I reach the heart. Who am I?", "Bolt the Robot", "The Easter Bunny", "A rain cloud", "club"], ["We slept in the ground for millions of years, and you brush the sand off us at the foot of the rainbow. What are we?", "Dinosaur bones", "Heart slippers", "Jelly beans", "club"],
  ["I have seven colors. You fill me with hearts and shamrocks, and there is gold at my end. What am I?", "The rainbow you paint", "The gold shop", "The daily gift", "paint"], ["Things fall from my sky, on the left, in the middle and on the right. What am I?", "A Rainbow Run", "A shift", "The crew", "speed"],
  ["I work while you sleep. Start me, close the game, and I still bring you coins. What am I?", "A shift", "A Rainbow Run", "A new hat", "shift"], ["I come wrapped in paper, once a day, and I grow if you come back tomorrow. What am I?", "The daily gift", "A golden shamrock", "A star", "daily"],
  ["Open one of us, and all your helpers run twice as fast. What are we?", "The rainbow lands", "The Easter eggs", "The outfits", "lands"], ["I giggle, but you cannot see me. Listen left, listen right. Which game is it?", "Fairy hide and seek", "The unicorn race", "Paint the rainbow", "friends"],
  ["We carry hearts to people who need love, and come home with money. What are we doing?", "Making deliveries", "Buying hats", "Sleeping", "sell"], ["Buy me once, and I gather hearts and shamrocks in every shift. Who am I?", "A helper", "A riddle", "A storm", "helpers"],
  ["I cost gold, and I make your helpers sparkle or jump through time. What shop am I?", "The gold shop", "The rainbow lands", "The meadow", "shop"], ["I am a heart cape, a rainbow hat, or a lamb named Clover beside you. I am only for fun. What am I?", "A look for your hero", "A shift", "A thundercloud", "looks"],
  ["All 55 of us have a voice and something kind to say. How do you hear us?", "Talk with the characters", "Open a new land", "Wait for a storm", "talk"], ["You reach a thousand, and I go pop! Then you look inside. What am I?", "A surprise", "A storm", "A stripe", "surprises"],
  ["I start everything again, but I give you stars that last forever. What am I?", "A Grand Rainbow", "A golden egg", "The Rabbit Runner", "grand"], ["Gloves, boots, a basket and an umbrella. They make me stronger. Who am I?", "Your hero", "The Easter Bunny", "A cloud", "upgrade"],
  ["A sad person needs a kind friend. Who helps you to cheer them up?", "The Kindness Bears", "The storms", "The golden shamrocks", "friends"], ["I tell you what every little noise means. Where do you find me?", "Learn the sounds", "The rainbow lands", "The crew", "sounds"]
];
// Riddle trails: first find where something hides, then find out who needs it.
// Where: place, what hides there, riddle, clue.
var HIDING = [
  ["Red Heart Meadow", "heart", "I am the first land you ever saw. My grass is soft, and my color is the color of love.", "It is the first color of the rainbow."],
  ["Orange Shamrock Hill", "shamrock", "Climb up, up, up! I am as bright as a pumpkin, and lucky leaves grow on my top.", "You have to walk uphill, and it is the second color of the rainbow."],
  ["Yellow Heart Garden", "heart", "I am the color of sunshine. Someone planted love in neat little rows here.", "Flowers grow in a place like this. Think of the sun."],
  ["Green Shamrock Glen", "shamrock", "I am a quiet valley. My color and my lucky leaves match so well that you may walk right past them.", "Grass and leaves have this color."],
  ["Blue Heart Bay", "heart", "Waves tickle my sand, and love floats in with the tide.", "You need a boat here, and it is the color of the sea."],
  ["Indigo Shamrock Forest", "shamrock", "My trees are the color of the evening sky. Lucky leaves whisper under them.", "Look for many trees, and a color between blue and violet."],
  ["Violet Heart Castle", "heart", "I have towers and a gate, and I wear the very last color of the rainbow.", "A king or a queen would live here."],
  ["The end of the rainbow", "shamrock", "Everybody chases me, and gold sleeps beside me. Lucky leaves grow around my pot.", "Follow all seven colors until they stop."],
  ["The Easter Bunny's basket", "egg", "I hop along on someone's arm. I am full of painted shells and straw.", "Its owner has long ears."],
  ["The unicorns' stable", "egg", "Horns hang by the door here, and hooves sleep in the hay. Something painted rolled into the straw.", "Silvermane and Bluebell sleep here."],
  ["The leprechaun's hat", "shamrock", "I am tall and green, and I sit on a small, lucky head.", "You wear it, and it has a gold buckle."],
  ["Cupid's cloud", "heart", "I am white and soft, and someone with a bow takes naps on me. Love falls out of my pillow.", "Look up at the sky. Someone with little wings lives there."],
  ["The Kindness Bears' honey tree", "egg", "Sweet and sticky, that is me. Furry paws hug my trunk, and something painted hides in my roots.", "Honeypatch goes there for a snack."]
];
// Who needs it: a riddle and a clue for each of the PEOPLE, in the same order.
var WHO_NEEDS = [
  ["My light turns round and round for ships, and I bake for all my grandchildren.", "She lives by the sea, in something tall."], ["We get up before the sun. We roll, we cut lucky leaves out of dough, and everything smells sweet.", "Look for flour on their aprons."], ["We are small, our crayons are smaller, and we need all seven colors.", "They sit in a classroom."], ["When you sleep, we are awake. We carry soft shoes, warm blankets and a kind heart.", "They work in a hospital."],
  ["Wind up my little trains and dolls! My shop window has seven colors.", "He sells things to play with."], ["There are two of us. We hold hands over the water, under seven colors.", "They are in love, and they stand on a bridge."], ["I am full of stories, but nobody has come to read them lately.", "You must be quiet there, and you can borrow books."], ["I grow lucky leaves, and somebody new and woolly says baa.", "He works in a green field."],
  ["We stand in rows and open our mouths, and out comes something beautiful.", "They sing together."], ["I sailed so far away. Then I saw seven colors over my own house.", "He has a boat."], ["Look at me, and then look at me again. Which one am I? Aren't we lucky!", "There are two of them, and they look the same."], ["We slide down a pole, we ride a red truck, and we are never too busy to help.", "They put out fires."],
  ["My boxes are still packed, and I do not know anybody on this street yet.", "Somebody just moved in next door."], ["We sew small pieces into something big and warm, in every color there is.", "They work with needles and thread."], ["I walk all day with a bag full of love letters. Oh, my poor feet!", "He brings the mail, most of all in February."], ["I am not one person. I am every house, every street and every hello, all by the water.", "Think of all the people together."]
];
var TRAILS_PAID = 5, TRAIL_SECONDS = 600, TRAIL_GOLD = 150;   // a find is worth 10 minutes of gathering
var ODD_ONES = [["a storm", ["a heart", "a shamrock", "an egg"], "You catch the others in a Rainbow Run. You move away from a storm."], ["a pot of gold", ["a heart cape", "a rainbow top hat", "a shamrock trail"], "The others are looks for your hero. The pot waits at the end of the rainbow."], ["pink", ["red", "indigo", "violet"], "The others are the colors you paint on a rainbow."],
  ["a storm cloud", ["a leprechaun", "a cupid", "a rabbit"], "The others are helpers."], ["Blue Heart Bay", ["Honeypatch", "Brambles", "Mittens"], "The others are Kindness Bears. Blue Heart Bay is a land."], ["the rainbow sparkle", ["the fairies", "the unicorns", "the Easter Bunny"], "The others make deliveries."]];
// Number puzzles, told with things from the game. # is where the numbers go.
var COUNTING = [["A leprechaun plants shamrocks in rows: #. How many go in the next row?", "shamrocks"], ["Baby Cupid shoots hearts each day: #. How many will it be tomorrow?", "hearts"], ["The Easter Bunny fills baskets with eggs: #. How many go in the next basket?", "eggs"], ["Coins drop into the pot of gold: #. How many drop next?", "coins"], ["A unicorn jumps over clouds on the rainbow: #. How many come next?", "clouds"]];
// Treasures. Every treasure is one look, one stuff, one thing, one mark and one story, so there are 10 x 12 x 50 x 20 x 20 = 2,400,000
// different ones. treasureAt in hero.js gives every player their own order, and no treasure comes twice.
var FIND_LOOKS = ["tiny", "shining", "sparkling", "smooth", "very old", "polished", "glowing", "heavy", "delicate", "twinkling"];
var FIND_STUFF = ["gold", "silver", "copper", "bronze", "crystal", "pearl", "ruby", "emerald", "sapphire", "amber", "rose gold", "moonstone"];
var FIND_THINGS = ["crown", "ring", "necklace", "bracelet", "brooch", "locket", "bell", "key", "coin", "goblet", "teacup", "teapot", "spoon", "plate", "bowl", "candlestick", "lantern", "music box", "jewelry box", "mirror", "comb", "hairpin", "button", "thimble", "whistle", "flute", "harp", "drum", "horn", "horseshoe", "compass", "hourglass", "pocket watch", "sundial", "medal", "scepter", "wand", "shield", "helmet", "anchor", "toy boat", "rocking horse", "carousel", "bookmark", "chess king", "marble", "acorn", "earring", "belt buckle", "birdcage"];
var FIND_MARKS = ["with a heart on it", "with a shamrock on it", "with a rainbow around it", "with seven stripes, one for each color", "with a heart in the middle", "with a ring of tiny shamrocks", "with a painted egg on top", "with a little pot of gold on it", "with a cupid's arrow across it", "with two hearts side by side", "with a unicorn on it", "with a fairy on it", "with a smiling bear on it", "with a rabbit on it", "with a leprechaun's hat on it", "with a cloud and a rainbow on it", "with a border of hearts and shamrocks", "with a four leaf clover on it", "with a butterfly on a heart", "with the words, You are loved"];
var FIND_STORIES = ["It once belonged to the Leprechaun King.", "Baby Cupid lost it on his very first flight.", "The Easter Bunny hid it, and forgot where.", "A fairy slept beside it for a hundred years.", "A unicorn wore it in a parade over the rainbow.", "A Kindness Bear gave it away, to make somebody smile.", "It was made on the day of the very first rainbow.", "A dragon guarded it, and then left it for a friend.", "It lay at the bottom of the Wishing Well.", "Two sweethearts buried it under the Rainbow Bridge.", "A leprechaun won it in a dancing contest.", "It fell out of a pot of gold.", "It was a birthday present for the Queen of Hearts.", "It rolled down the rainbow, all the way from red to violet.", "A lamb found it in a field of shamrocks.", "It was a thank you gift from the whole village.", "A grandmother kept it in her apron pocket for luck.", "It was carried across the sea in a tiny boat.", "The wind blew it here in a big storm.", "It hums softly when somebody kind holds it."];
var FIND_COUNT = FIND_LOOKS.length * FIND_STUFF.length * FIND_THINGS.length * FIND_MARKS.length * FIND_STORIES.length;
var FIND_RARE = [{ name: "a sweet little treasure", many: "sweet little", gold: 5, share: 700 }, { name: "a rare treasure", many: "rare", gold: 25, share: 220 }, { name: "a very rare treasure", many: "very rare", gold: 100, share: 70 }, { name: "a legendary treasure", many: "legendary", gold: 1000, share: 10 }];   // share: of 1,000
// How much treasure hunting luck each thing brings. About 100 is one treasure.
var FIND_LUCK = { caught: 4, minute: 4.4, delivery: 34, stripe: 5, puzzle: 20, trail: 100, play: 50 }, FIND_MOST = 50, HUNT_DIGS = 3;
// The puzzle and trivia games: rounds of ROUND_LENGTH. The first ROUNDS_PAID finished rounds each day pay.
var ROUND_LENGTH = 5, ROUNDS_PAID = 5, ROUND_MONEY = 1500, ROUND_GOLD = 30, ROUND_PERFECT = 100;
var ROUND_GAMES = [
  { id: "mix", name: "Rainbow mix", text: "a little of everything" }, { id: "riddle", name: "Riddles", text: "what am I?" }, { id: "odd", name: "The odd one out", text: "which one does not belong?" },
  { id: "count", name: "Counting", text: "what number comes next?" }, { id: "color", name: "Rainbow colors", text: "the seven colors in order" }, { id: "memory", name: "Remember the basket", text: "listen, then remember" },
  { id: "trivia", name: "Trivia", text: "questions about the game" }, { id: "truth", name: "True or false", text: "is it right or wrong?" }
];
var BASKET = ["a pink heart", "a green shamrock", "a painted egg", "a gold coin", "a red ribbon", "a tiny rainbow", "a cupid's arrow", "a leprechaun's hat", "a silver bell", "a chocolate bunny", "a unicorn's horseshoe", "a jar of fairy dust"];
// What the progress tracker counts each day: the name in st.stats, one of it, and the words before it.
var TRACKED = [["money"], ["gold"], ["hearts", "heart", "gathered"], ["shamrocks", "shamrock", "gathered"], ["eggs", "Easter egg", "gathered"], ["shifts", "shift", "finished"], ["deliveries", "delivery", "made"], ["caught", "thing", "caught"], ["bands", "rainbow stripe", "painted"], ["puzzles", "puzzle", "solved"], ["trivia", "trivia question", "answered right:"], ["trails", "riddle trail", "finished"], ["finds", "treasure", "found"], ["club", "Adventure Club game", "played"], ["words", "hidden word", "found"], ["care", "time", "cared for the babies"]];
var TRACK_DAYS = 30, TRACK_SHOWN = 7;
// Trivia about the game: question, right answer, two wrong answers, and a little more to know.
var TRIVIA = [
  ["What does the pirate cannon shoot in the Adventure Club?", "Rainbow paint", "Cold soup", "Easter eggs", "Every gray ship you hit shines in seven colors."], ["In dragon training, what do you do when the dragon swings his tail?", "Jump over it", "Hold up the shield", "Take a nap", "The shield is for the rainbow fire."],
  ["How many colors does each rainbow in the game have?", "Seven", "Five", "Ten", "Red, orange, yellow, green, blue, indigo and violet."], ["Which color do you paint first?", "Red", "Blue", "Violet", "Violet comes last, and then the pot of gold opens."], ["What is at the end of every finished rainbow?", "A pot of gold", "A storm", "A heart balloon", "The pot holds more gold with each rainbow you finish."],
  ["How many rainbow lands are there?", "Seven", "Three", "Twelve", "Every land makes your helpers twice as fast."], ["What is the first land called?", "Red Heart Meadow", "Blue Heart Bay", "Violet Heart Castle", "It is open from the very start."], ["What is the last land called?", "Violet Heart Castle", "Green Shamrock Glen", "Red Heart Meadow", "It costs 300 trillion dollars."],
  ["Which helper do you start with?", "The Rabbit Runner", "The Friendly Dragon", "The Leprechaun King", "Five of them come along on your first day."], ["What does a helper kind become when you have 25 of them?", "You can turn it golden", "It turns into a heart", "It turns into a storm", "Golden helpers gather three times as much, forever."], ["Which helpers carry mostly shamrocks?", "The leprechauns", "The cupids", "The bears", "They also bring back some gold from deliveries."],
  ["Which helpers carry mostly hearts?", "The cupids", "The leprechauns", "The dragons", "Their love notes make a delivery pay 10 percent more."], ["What do the fairies leave behind on a big delivery?", "Fairy dust", "A rain cloud", "A golden egg", "It gives five minutes of rainbow sparkle."], ["What do the unicorns do on a big delivery?", "Paint a stripe for free", "Eat the shamrocks", "Hide the hearts", "And you still get paid for the stripe."],
  ["How many bear hugs bring a thank you party?", "Five", "Fifty", "Two", "The party has 750 gold for you."], ["Which key collects golden shamrocks?", "G", "Z", "Q", "G is for golden."], ["Which key tells you how things are going?", "S", "X", "K", "S is for status."], ["Which key tells you what the picture shows?", "V", "O", "B", "V is for view."],
  ["What brings a surprise?", "Every 1,000 things you catch or deliver", "Every storm", "Every rainbow hat", "Hearts, shamrocks and eggs all count together."], ["Whose eggs count twice toward a surprise?", "The Easter Bunny's", "The dragon's", "The swan's", "The bunny delivers only the eggs."], ["How many treasures can you find in surprises?", "Twenty", "Four", "One hundred", "My surprises lists the ones you have."],
  ["What should you do when a storm falls where you are?", "Move away", "Stand still", "Look for a shamrock", "A rainbow umbrella can block some of them."], ["What does catching a rainbow do in a Rainbow Run?", "Your next five catches are triple", "The run ends", "A storm comes", "Bells and a harp tell you when it starts."], ["How many catches in a row make your catches bigger?", "Ten", "Two", "Ninety", "It grows again at twenty, thirty and forty."],
  ["What happens to your shift when you close the game?", "It keeps running", "It stops", "It starts again", "You also earn coins and gold while you are away."], ["How much gold does a shift earn each minute?", "2 gold", "50 gold", "None", "That is 120 gold an hour."], ["What does rainbow sparkle do?", "Makes helpers three times as fast", "Turns hearts green", "Turns eggs into gold", "It helps during a shift."],
  ["What do you get for a Grand Rainbow?", "Stars for talents", "A bigger umbrella", "A golden unicorn", "Talents last forever."], ["Who joins after two Grand Rainbows?", "A crew", "A storm", "A family of eggs", "Crew members get better the longer they work."], ["Which bear says: come sit by me, little one?", "Old Maple", "Honeypatch", "Brambles", "Old Maple has been dreaming of rainbows since lunch."],
  ["What came out when the Friendly Dragon sneezed?", "A rainbow", "A storm", "A pot of gold", "You are welcome, said the dragon."], ["What can the Queen of the Cupids not find?", "Her heart slippers", "Her crown", "Her castle", "Ninety nine cupids are looking for them."], ["What does the time jump give you?", "2 hours of gathering at once", "A longer rainbow", "A new helper", "You can buy it in the gold shop."]
];
// The questionnaire after a shift. The answers stay in the game. The first question is always how it went.
var MOODS = [["Wonderful", "Hooray! That fills every heart here."], ["Good", "Lovely. Good days add up, like the colors of a rainbow."], ["A little hard", "Thank you for telling us. You did well, and you can rest now."], ["I was away or resting", "Resting is good for the heart. Your helpers were glad to gather for you."]];
var SURVEY = [["What did you like best?", ["The hearts", "The shamrocks", "The Easter eggs", "The coins and gold"]], ["Who worked the hardest?", ["The animals", "The leprechauns", "The cupids", "Everybody together"]], ["What makes you smile the most?", ["The fairies", "The unicorns", "The Kindness Bears", "The Easter Bunny"]], ["What would you like more of?", ["Puzzles", "Rainbow Runs", "Quiet time in Red Heart Meadow", "Funny phrases"]], ["Which color of the rainbow fits your day?", ["Sunny yellow, like gold", "Shamrock green", "Warm red, like a heart", "The whole rainbow"]]];
var SURVEY_MONEY = 5000, SURVEY_GOLD = 100, PUZZLE_MONEY = 5000, PUZZLE_GOLD = 150, TRIVIA_MONEY = 2000, TRIVIA_GOLD = 50, TRIVIA_PAID = 10, TRIVIA_WAIT = 5;
var PUZZLE_FIRST = 150, PUZZLE_LEAST = 240, PUZZLE_MORE = 300;   // seconds of open time until a puzzle pops up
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
  ["treasures", "Treasure Box", "collect all 20 keepsakes", function (s) { return s.treasures.length >= TREASURES.length; }],
  ["fairy", "Fairy Friend", "have the fairies sprinkle fairy dust", function (s) { return s.stats.dust >= 1; }],
  ["unicorn", "Unicorn Painter", "have the unicorns paint a stripe", function (s) { return s.stats.freeBands >= 1; }],
  ["bear", "Bear Hug Party", "have a thank you party with the Kindness Bears", function (s) { return s.stats.parties >= 1; }],
  ["playall", "Playtime", "finish a game with the fairies, the unicorns and the Kindness Bears", function (s) { return s.played.fairy && s.played.unicorn && s.played.bear; }],
  ["club", "Club Hero", "finish all five games in the Adventure Club", function (s) { return CLUB.every(function (g) { return s.played[g.id]; }); }],
  ["words", "Word Wizard", "find all " + WORDS.length + " words of the Word Hunt", function (s) { return s.wordBook.length >= WORDS.length; }],
  ["dinos", "Dinosaur Expert", "find all twelve dinosaurs", function (s) { return s.dinos.length >= DINOS.length; }],
  ["trail1", "Trail Blazer", "finish a riddle trail", function (s) { return s.stats.trails >= 1; }],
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
  ["grand", "Grand Rainbow", "make a Grand Rainbow", function (s) { return s.stats.grands >= 1; }],
  ["story", "Heart of the Rainbow", "finish the story", function (s) { return !!s.tale && s.tale.ch >= STORY.length; }]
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
  "Word Hunt: " + WORDS.length + " words are hidden in the rainbow lands. Press W to look for them. In each hunt there are " + WORD_COUNT + " words, and for each word up to three characters give you a clue in their own voices. Type the word and press Enter. A small spelling mistake in a long word is fine. If it is hard, ask for another clue, ask for a letter, or let the game show you four words to choose from. A word is worth the most when you find it with one clue. The first " + WORDS_PAID + " hunts each day pay money and gold. The words you find go into your word book.",
  "Adventure Club: five games for everyone who loves adventure. Press A to go there. Rainbow Grand Prix: listen where the car ahead of you goes, and steer the same way. Pirate ship: find out how far away the gray ships are, and paint them with the rainbow cannon. After each shot you hear if it was too short or too far. Dinosaur dig: work out from the bones which dinosaur it was, and fill your museum with " + DINOS.length + " dinosaurs. All the facts are true. Robot lab: give Bolt the Robot a list of steps that takes him to the heart. Dragon training: when the dragon roars, hold your shield on the side you hear him. When his tail swishes, jump. The first game of each kind every day pays money and gold.",
  "Kinds of heroes: " + KINDS.map(function (k) { return "the " + k.name + " " + k.text; }).join(", ") + ". You can change your kind whenever you like: open the cottage, and choose Change my hero.",
  "Character voices: all " + CHARACTERS.length + " characters have their own voice and little phrases. They speak when they join you, make a delivery, start a shift, cheer after a Rainbow Run, or finish a game with you. A character speaks first, and then the screen is read. Press any key to go on sooner. To hear anyone you like, choose Play, gifts, goals, puzzles and more, then Play with the fairies, unicorns and Kindness Bears, then Talk with the characters. You can turn the voices off in Settings.",
  "Daily goals: there are six every day. Three stay the same, and three change. Each goal pays money and gold, and finishing all six pays more. The daily page has a button that takes you to each one.",
  "Achievements: there are " + ACHIEVEMENTS.length + " paths with five levels each: " + LEVEL_NAMES.join(", ") + ". There are also " + "badges for special moments. Find them under Play, gifts, goals and more.",
  "Questionnaire: after each shift, the home page first asks you three short questions: how it went, something about you, and one trivia question. It pays money and gold. You can always skip it. Your answers stay in your game and are never sent anywhere.",
  "Puzzles: while the game is open, a puzzle pops up now and then. The game tells you, and nothing moves until you press P to open it. Each solved puzzle pays money and gold, and gives a hint: a place to go or a thing to do, with a button to go there. You can turn this off in Settings, and play puzzles whenever you like under Puzzles and trivia.",
  "Treasures: there are " + FIND_COUNT.toLocaleString("en-US") + " different treasures to find. Your helpers find them during shifts, also while the game is closed. You find them in Rainbow Runs, on deliveries, when you paint, on riddle trails, and when you solve puzzles. When you hear, Treasure!, the game tells you what it is, its story, how rare it is and what it is worth. No treasure comes twice. Press X to hear all that you have found, and to go on a treasure hunt.",
  "Treasure hunt: a treasure is buried under one of the seven colors of the rainbow. You have " + HUNT_DIGS + " digs. After each wrong dig you hear if it is closer to red or closer to violet.",
  "Rainbow Nursery: sixteen babies live here: baby Kindness Bears, fairies, cupids, Easter bunnies, unicorns, leprechauns and animals. Press B to visit them. You can feed each baby, play with it and sing to it once a day. If you do what the baby wants most, it gets twice as much love. With love the babies learn to giggle, then to walk, and then to help. Babies that can walk come along on deliveries, and people pay a little more because they are so sweet. Babies that help make all your helpers a little faster, forever.",
  "Puzzles and Trivia tab: play a surprise game of five random puzzles and questions, or choose one of eight games: Rainbow mix, Riddles, The odd one out, Counting, Rainbow colors, Remember the basket, Trivia, and True or false. The first " + ROUNDS_PAID + " games you finish each day pay money and gold, with extra gold if everything is right. Your best score in each game is kept.",
  "Story tab: The Heart of the Rainbow, a story in " + STORY.length + " chapters about the magical land of Everbow. You read, choose what to say, and do quests by playing the game. The game tells you when a quest is done. Press O to open the story. You can read earlier chapters again as often as you like. Every player can choose to play with the story or without it. The game asks at the start, and you can change it at any time in Settings. Without the story, everything else in the game stays the same.",
  "Cottage tab: everything starts here, in your own cottage at the foot of the rainbow, where the magic begins. When you sign in, you are in your cottage. The first choice takes you outside to the rainbow lands, to play. Your profile is here: your hero, your name and password, and signing out. Your stats are here too: your progress and all your records. In the Magic Workshop you see what goes on behind the scenes: what is happening right now, how fast your helpers are and why, how the chances work, and the magic book, which writes down what happened lately. Press C in the game to come home to your cottage. It gets prettier when you finish rainbows.",
  "My progress, in the cottage: see what you did today and on the days before, what your shift earned while the game was closed, your best day, and how close you are to the next things. Press T in the game to hear today's progress.",
  "Sign in: when the game opens, make a profile with your name, and a password if you want one. Your game and your progress are saved for you after every choice, and they are there when you sign in again. Guests' games are not saved.",
  "Riddle trails: a riddle tells you where hearts, shamrocks or eggs are hiding. Solve it to find them. Then a second riddle tells you who needs them. Solve that one, and they are delivered for double pay. Ask for a clue as often as you like. Press F to find a trail, or look under Puzzles and trivia. The first " + TRAILS_PAID + " trails each day pay. After that they are just for fun.",
  "Trivia: questions about this game. While the game is closed, questions gather and wait for you, up to " + TRIVIA_WAIT + ".",
  "Hints: press H to hear a good thing to do next.",
  "Easter eggs: your helpers find painted eggs during a shift, and eggs fall in Rainbow Runs too. The animals deliver them with everything else, or you can send the Easter Bunny with just the eggs. Eggs from the Easter Bunny count twice toward your next surprise.",
  "Surprises: every 1,000 hearts, shamrocks and eggs that you catch or deliver bring a surprise. Every surprise holds money. The best ones also hold gold, rainbow sparkle, a golden shamrock or a keepsake. There are 20 keepsakes to collect. When helpers deliver by themselves, the surprises come at the end of the shift.",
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
  "Keys: number keys choose. R reads the screen again. Escape goes back. F1 is help. F2 turns the voice on or off. F3 turns the sounds on or off. F5 says the last thing again. In the game, G collects golden shamrocks S says how things are going, V says what the picture shows, H gives a hint, F finds a riddle trail, and P opens a puzzle that popped up. Control and 1 to 5 open the tabs in the Linux and Windows apps.",
  "Your game saves by itself after every choice, on this device only.",
  "Copyright (C) 2026 Carol and Josh (jhdrummer3). Free software under the GNU Affero General Public License, version 3 or later."
].join("\n\n");
