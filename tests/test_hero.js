// SPDX-License-Identifier: AGPL-3.0-or-later
// Plays Rainbow Heroes without a screen: node tests/test_hero.js
// Copyright (C) 2026 Carol and Josh (jhdrummer3).
const fs = require("fs"), path = require("path"), assert = require("assert");
const src = ["sounds.js", "world.js", "hero.js"].map(f => fs.readFileSync(path.join(__dirname, "..", "www", f), "utf8")).join("\n;\n");
const G = (0, eval)(src + "\n;({ CHARACTERS, RACE_THINGS, SK, CLOCK, LANDS, HELPERS, PICTURES, HELPER_PICTURES, PAGE_PICTURES, itemPicture, TALENTS, SKILLS, LOOKS, BADGES, SPEEDS, HELP_TEXT, KINDS, PAGES, newState, fixState, view, journal, rankOf, runTick, runKey, robotStep, helperCost, skillCost, rateAll, rates, idleNews, statusLine, collectClovers, heroLevel, bandNeed, starsReady, num, isDeveloper })");
let clock = new Date(2026, 11, 25, 12).getTime(); G.CLOCK.now = () => clock;
const heard = new Set();
const lower = s => s.toLowerCase();
function press(s, scr, start) { const c = scr.choices.find(c => lower(c.label).startsWith(lower(start))); assert(c, "no choice " + start + " on " + scr.title + ": " + scr.choices.map(c => c.label).join(" | ")); return check(s, c.go()); }
function check(s, scr) {
  assert(scr && scr.title && scr.text, "a screen"); assert(scr.run || scr.input || scr.choices.length, "choices on " + scr.title); assert(scr.choices.length <= 10, "at most 10 choices");
  const all = scr.text + scr.choices.map(c => c.label).join(" "); assert(!/undefined|NaN|null|Infinity|\[object/.test(all), "bad text: " + all);
  assert(!/\b1 (more hugs|hearts|shamrocks|eggs|surprises|stars|levels|helpers|golden shamrocks|stripes|rainbows|seconds)\b/.test(all), "one of many: " + all);
  if (!scr.run) assert(G.PICTURES[scr.pic], "a picture on " + scr.title + ": " + scr.pic);
  if (scr.voice) { const [id, n] = scr.voice.split("_"), c = G.CHARACTERS.find(c => c.id === id); assert(scr.text.startsWith(c.name + ' says: "' + c.lines[n - 1] + '"\n\n') && scr.plain.startsWith("That was ") && !scr.plain.includes(c.lines[n - 1])); heard.add(scr.voice); assert(!s.speaker); }
  if (scr.sound) assert(G.SK.SOUND_NAMES.includes(scr.sound), "sound " + scr.sound);
  for (const k of ["money", "gold", "hearts", "shamrocks", "eggs"]) assert(s[k] >= -1e-6 && isFinite(s[k]), k + " is " + s[k]);
  assert.deepStrictEqual(Object.keys(JSON.parse(JSON.stringify(s))).sort(), Object.keys(s).filter(k => s[k] !== undefined).sort()); return scr;
}
function start(name, player, kind) { const s = G.newState(7, player); let scr = check(s, G.view(s)); scr = check(s, scr.input.go(name)); scr = press(s, scr, G.KINDS[kind || 0].name); return [s, scr]; }
function run(s, scr, speed, robot) {
  scr = press(s, scr, speed); assert(scr.run && s.page === "run"); let t = 0;
  while (s.page === "run") {
    const k = robot ? G.robotStep(s) : ""; if (k) G.runKey(s, k);
    const out = G.runTick(s, 0.1); clock += 100; t += 0.1; assert(t < 200, "the run ends");
    for (const m of out.msgs) { if (m.sound) assert(G.SK.SOUND_NAMES.includes(m.sound), "sound " + m.sound); if (m.text) assert(!/undefined|NaN/.test(m.text)); }
  }
  return check(s, G.view(s));
}

// Starting money and gold.
for (const [name, player, m, g] of [["Casey", "", 80000, 20000], ["Carol", "", 8e8, 2e8], ["josh the brave", "", 8e8, 2e8], ["Star", "Carol", 8e8, 2e8], ["Caroline", "Sam", 80000, 20000]]) { const [s] = start(name, player); assert.strictEqual(s.money, m, name); assert.strictEqual(s.gold, g, name); }
{ const s = G.newState(1); const scr = G.view(s).input.go("  <> "); assert(scr.input, "an empty name is asked again"); }

// A perfect run, and a run where nobody moves.
{ const [s, h] = start("Casey"); const scr = run(s, press(s, h, "Rainbow Run"), "Easy", true); assert(/You missed nothing/.test(scr.text) && /No storm/.test(scr.text), scr.text); assert(s.stats.perfect === 1 && s.stats.caught >= 8); console.log("Perfect Easy run: " + scr.text.slice(-260)); }
{ const [s, h] = start("Casey"); run(s, press(s, h, "Rainbow Run"), "Fast", false); assert(s.stats.perfect === 0 && s.stats.runs === 1); }
// Pause, leave, come back, end early.
{ let [s, h] = start("Casey"); press(s, press(s, h, "Rainbow Run"), "Relaxed"); for (let i = 0; i < 150; i++) { const k = G.robotStep(s); if (k) G.runKey(s, k); G.runTick(s, 0.1); }
  s.run.paused = true; s = G.fixState(JSON.parse(JSON.stringify(s))); let scr = check(s, G.view(s)); assert(s.page === "runmenu"); const c = s.run.caught; assert(c > 0); scr = press(s, scr, "Keep going"); assert(scr.run); scr = check(s, scr.back()); scr = press(s, scr, "End the run"); assert(s.stats.caught === c && s.page === "result" && s.stats.runs === 0); }
// A shift runs while the game is closed, stops on time, and a clock set back does no harm.
{ let [s, scr] = start("Casey"); const r = G.rates(s); scr = press(s, press(s, scr, "Start a shift"), "2 hours"); assert(s.shift && /1 hour and|2 hours/.test(scr.choices[0].label)); clock += 5 * 3600e3; const h0 = r.hearts * 7200; scr = check(s, G.view(s));
  assert(!s.shift && Math.abs(s.hearts - h0) < 1, "2 hours only: " + s.hearts + " " + h0); assert(/shift is finished/.test(scr.text) && s.clovers === 5 && s.stats.shifts === 1); const b = s.hearts; clock += 3600e3; G.view(s); assert(s.hearts === b, "nothing without a shift");
  scr = check(s, G.collectClovers(s)); assert(/You collected 5 golden/.test(scr.text) && s.clovers === 0, scr.text); press(s, press(s, scr, "Start a shift"), "30 minutes"); clock -= 9 * 3600e3; G.view(s); assert(s.shift.end - clock <= 30 * 60000); assert(!/NaN/.test(G.statusLine(s))); }
{ const [s, h] = start("Casey"); assert(!/gather 0 /.test(h.text), "a new hero's helpers gather something: " + h.text); }
// Coins and gold come in during a shift while the game is closed, in one long step or many small ones, and stop with the shift.
{ const res = []; for (const steps of [1, 700]) { let [s, h] = start("Casey"); press(s, press(s, h, "Start a shift"), "4 hours"); const m = s.money, g = s.gold; s.shift.goldPart = 0;
    s = G.fixState(JSON.parse(JSON.stringify(s))); for (let i = 0; i < steps; i++) { clock += 2 * 3600e3 / steps; if (steps > 1) G.idleNews(s); }
    const scr = check(s, G.view(s)); if (steps === 1) { assert(/While you were away, your shift earned \$[\d,]+ in coins and 240 gold\./.test(scr.text), scr.text); console.log(scr.text.split("\n\n").slice(0, 2).join(" ")); } else assert(!/away/.test(scr.text));
    assert(Math.abs(s.gold - g - 240) <= 1, "gold " + (s.gold - g)); { const c = s.money - m; assert(c >= 3599 && c <= 3600 * 1.03, "coins " + c); }   /* a new level on the way adds up to 2 percent */; clock += 9 * 3600e3; const end = check(s, G.view(s)); assert(/also earned .* in coins and 480 gold/.test(end.text) && !/away/.test(end.text), end.text); if (steps === 1) console.log(end.text.split("\n\n").slice(0, 2).join(" "));
    assert(s.stats.deliveries === 0); const m2 = s.money, g2 = s.gold; clock += 9 * 3600e3; G.view(s); assert(s.money === m2 && s.gold === g2, "nothing without a shift"); res.push(m2); } assert(Math.abs(res[0] - res[1]) < 300, res.join(" ")); }
// Sparkle makes three times as much, only while it lasts.
{ const [s, h] = start("Casey"); s.sparkle = clock + 600e3; press(s, press(s, h, "Start a shift"), "30 minutes"); const r = G.rates(s).hearts; clock += 1800e3; G.view(s); assert(Math.abs(s.hearts - r * (1800 + 1200)) < 1); }
// Deliveries: each team, what it takes and what it brings.
{ const [s, h] = start("Casey"); s.goalsDone = ["deliver"]; s.toward = -5000; let scr = press(s, h, "Make deliveries"); scr = press(s, scr, "Send the cupids"); assert(/no cupids yet/.test(scr.text)); scr = press(s, scr, "Send the animals"); assert(/nothing for the animals/.test(scr.text));
  s.helpers[1] = s.helpers[2] = 1; s.hearts = s.shamrocks = 1000; let m = s.money; scr = press(s, scr, "Send the cupids"); assert(s.hearts === 0 && s.shamrocks === 1000 && s.money === m + 5500, scr.text); console.log(scr.text.split("\n\n").slice(0, 2).join(" "));
  s.gold = 0; m = s.money; scr = press(s, scr, "Send the leprechauns"); assert(s.shamrocks === 0 && s.money >= m + 5000 && s.gold > 0 && /brought back/.test(scr.text), scr.text); console.log(scr.text.split("\n\n").slice(0, 2).join(" "));
  s.hearts = s.shamrocks = 10; scr = press(s, scr, "Send the animals"); assert(s.hearts === 0 && s.shamrocks === 0 && s.stats.deliveries === 3); console.log(scr.text.split("\n\n").slice(0, 2).join(" "));
  press(s, scr, "Helpers deliver by themselves"); assert(s.auto); s.page = "hub"; press(s, press(s, G.view(s), "Start a shift"), "30 minutes"); m = s.money; const r = G.rates(s); clock += 1800e3; scr = check(s, G.view(s)); assert(s.hearts < 1e-6 && s.money >= m + (r.hearts + r.shamrocks + r.eggs) * 1800 * 5 - 1 && /own deliveries earned/.test(scr.text), scr.text); }
// A surprise for every 1,000 caught or delivered, whoever delivers, and only then.
{ const [s, h] = start("Casey"); s.goalsDone = ["deliver"]; s.stats.deliveries = 1; let scr = press(s, h, "Make deliveries"); s.hearts = 600; s.shamrocks = 300; s.eggs = 99; scr = press(s, scr, "Send the animals"); assert(!/Surprise!/.test(scr.text) && s.toward === 999 && s.eggs === 0, scr.text); assert(/after 1 more/.test(scr.text));
  s.eggs = 1; scr = press(s, scr, "Send the Easter Bunny"); assert(/Surprise! You reached 1,000\./.test(scr.text) && s.toward === 1 && s.stats.surprises === 1, scr.text); console.log(scr.text.split("\n\n").slice(0, 2).join(" "));
  s.hearts = 5e12; s.shamrocks = 0; scr = press(s, scr, "Send the animals"); assert(s.stats.surprises === 5e9 + 1 && s.treasures.length <= 4 && /5 billion times/.test(scr.text), scr.text);
  s.toward = 990; s.page = "hub"; const before = s.stats.surprises; scr = run(s, press(s, G.view(s), "Rainbow Run"), "Easy", true); assert(s.stats.surprises > before && /Surprise!/.test(scr.text) && /eggs? and/.test(scr.text), "catching counts too"); 
  for (let i = 0; i < 400; i++) { s.page = "sell"; s.hearts = 1000; press(s, G.view(s), "Send the animals"); } assert(s.treasures.length === 20 && s.badges.includes("treasures")); s.page = "surprises"; assert(/20 of 20/.test(check(s, G.view(s)).text));
  s.auto = true; s.toward = 0; s.page = "hub"; press(s, press(s, G.view(s), "Start a shift"), "4 hours"); clock += 60e3; const x = s.stats.surprises; G.idleNews(s); assert(s.stats.surprises === x, "no chatter during a shift"); clock += 5 * 3600e3; assert(/Surprise!/.test(G.idleNews(s))); }
// The magic friends: every special job on a big delivery, not on a small one, and the three games.
{ const [s, h] = start("Casey"); s.goalsDone = ["deliver"]; s.toward = -1e6; s.stats.deliveries = 1; s.badges = ["deliver1", "fairy", "unicorn", "bear", "playall"]; let scr = press(s, h, "Make deliveries"); assert(scr.choices.length === 10); scr = press(s, scr, "Send the fairies"); assert(/nothing for the fairies/.test(scr.text));
  const load = (a, b, c) => { s.hearts = a; s.shamrocks = b; s.eggs = c; }, line = () => console.log(scr.text.split("\n\n").slice(0, 2).join(" "));
  load(10, 0, 2); scr = press(s, scr, "Send the fairies"); assert(s.hearts === 0 && s.eggs === 0 && s.sparkle === 0 && /10 hearts and 2 eggs/.test(scr.text) && /at least 1,200/.test(scr.text), scr.text);
  load(700, 600, 0); let m = s.money; scr = press(s, scr, "Send the fairies"); assert(s.sparkle === clock + 300e3 && s.money === m + 6500 && scr.pic === "fairy" && scr.sound === "fairy", scr.text); line();
  load(40, 39, 0); scr = press(s, scr, "Send the unicorns"); assert(s.band === 0); load(40, 40, 0); m = s.money; scr = press(s, scr, "Send the unicorns"); assert(s.band === 1 && s.money === m + 400 + 800 && s.stats.freeBands === 1, scr.text); line();
  s.band = 6; const g0 = s.gold; load(5000, 0, 0); scr = press(s, scr, "Send the unicorns"); assert(s.band === 0 && s.stats.rainbows === 1 && s.gold > g0 && s.hearts === 0);
  for (let i = 1; i <= 5; i++) { load(1200, 0, 0); m = s.gold; scr = press(s, scr, "Send the Kindness Bears"); if (i < 5) assert(s.hugs === i && s.gold === m && /until the thank you party/.test(scr.text)); if (i === 1) line(); } assert(s.hugs === 0 && s.gold === m + 750 && s.clovers === 1 && scr.sound === "cheer", scr.text); line();
  for (const [name, game, n] of [["Fairy hide", "fairy", 3], ["Unicorn race", "unicorn", 5], ["Cheer someone", "bear", 3]]) for (const good of [true, false]) {
    s.page = "friends"; scr = press(s, check(s, G.view(s)), name); m = s.money; let i = 0;
    while (s.play) { const k = s.play.order[s.play.round], want = game === "fairy" ? k : game === "unicorn" ? G.RACE_THINGS[k][1] : (3 - s.play.turn) % 3; if (game === "fairy") { assert(scr.sound === "giggle" + ["_l", "", "_r"][k]); scr = press(s, scr, "Give me a hint"); assert(new RegExp("golden light .*" + ["left", "middle", "right"][k]).test(scr.text)); }
      const back = check(s, G.view(G.fixState(JSON.parse(JSON.stringify(s))))); assert(back.title === scr.title); scr = check(s, scr.choices[good ? want : (want + 1) % 3].go()); assert(++i <= n); }
    assert(i === n && s.page === "friends" && s.money === m + (good ? 10000 : 0) && new RegExp(good ? n + " of " + n + "|first!" : "0 of " + n).test(scr.text), scr.text); line(); }
  assert(s.stats.plays === 6); }
// The characters talk: each phrase in turn, on the talking page and when things happen.
{ const [s, h] = start("Casey"); let scr = press(s, press(s, h, "Play, gifts"), "Talk with"); for (const g of ["Animals", "Leprechauns", "Cupids", "Fairies", "Unicorns", "Kindness Bears"]) { scr = press(s, scr, g); for (const c of scr.choices.slice(0, -1)) for (let i = 0; i < 4; i++) scr = press(s, scr, c.label); scr = press(s, scr, "Back"); }
  for (let i = 0; i < 3; i++) scr = press(s, scr, "The Easter Bunny"); assert.strictEqual(heard.size, G.CHARACTERS.length * 3); assert(!G.view(s).voice, "only once");
  s.page = "hub"; s.helpers[2] = 1; scr = press(s, press(s, G.view(s), "Start a shift"), "30 minutes"); assert(/^(rabbit|baby)_/.test(scr.voice)); s.hearts = 50; s.page = "sell"; scr = press(s, G.view(s), "Send the cupids"); assert(/^baby_/.test(scr.voice)); s.helper = 3; s.page = "helper"; scr = press(s, G.view(s), "Buy 1"); assert(scr.voice ? /^pony_/.test(scr.voice) : s.money < 4e5);
  s.page = "hub"; scr = run(s, press(s, G.view(s), "Rainbow Run"), "Easy", true); assert(scr.voice, "a cheer after a run"); }
// News while the screen is open.
{ const [s, h] = start("Casey"); press(s, press(s, h, "Start a shift"), "30 minutes"); assert.strictEqual(G.idleNews(s), "You earned the badge First Run".slice(0, 0)); clock += 11 * 60000; assert(/golden shamrock is waiting/.test(G.idleNews(s))); assert.strictEqual(G.idleNews(s), ""); }
// The daily gift, once a day, and day in a row.
{ let [s, h] = start("Casey"); let scr = press(s, press(s, press(s, h, "Play, gifts"), "Daily"), "Open"); assert(!scr.choices.some(c => /Open/.test(c.label))); clock += 86400e3; scr = press(s, press(s, press(s, G.view(s), "Back"), "Daily"), "Open"); assert(s.giftRow === 2); }
// Every way through the menus, at random, for players and developers.
for (let n = 0; n < 60; n++) {
  let [s, scr] = start(n % 2 ? "Carol" : "Casey", "", n % 3), r = n * 7919 + 1; if (n % 4 > 1) { s.stats.grands = 3; s.stars = 500; s.earned = 1e12; s.money = 1e12; s.lands = 4; s.helpers[3] = 30; }
  for (let i = 0; i < 400; i++) { r = (r * 1103515245 + 12345) % 2147483648; clock += r % 90000; if (scr.run) { G.runTick(s, 0.1); scr = check(s, scr.back()); } const o = scr.choices.slice(); if (scr.back) o.push({ go: scr.back }); scr = check(s, o[Math.floor(r / 65536) % o.length].go()); if (!scr.run) assert(scr.choices.length); }
  assert(G.fixState(JSON.parse(JSON.stringify(s))));
}
// A steady player: three visits a day. Each visit: collect, paint, sell, buy what pays best, one run, start the longest shift.
{ let [s, scr] = start("Casey"); const log = [], at = p => { s.page = p; return check(s, G.view(s)); };
  const act = (p, i) => { const m = s.money, g = s.gold, t = s.stars; at(p).choices[i].go(); return s.money < m || s.gold < g || s.stars < t; };
  for (let d = 1; d <= 30; d++) {
    for (let v = 0; v < 3; v++) {
      clock += 8 * 3600e3; at("hub"); if (s.clovers) G.collectClovers(s); if (v === 0) press(s, at("daily"), at("daily").choices[0].label);
      run(s, at("speed"), "Easy", true); press(s, at("paint"), "Paint as many"); press(s, at("sell"), "Send the animals");
      if (d > 2 && G.starsReady(s) >= Math.max(5, s.stats.grands * 15)) { at("grand"); press(s, at("grandsure"), "Yes"); log.push("  day " + d + ": Grand Rainbow " + s.stats.grands + ", stars " + s.stars); let t = 0; while (t++ < 200 && [0, 5, 4].some(k => act("talents", k))); }
      for (let g = 0, go = true; g < 400 && go; g++) { go = act("lands", 0);
        const o = G.HELPERS.map((_h, i) => [G.helperCost(s, i) / Math.pow(3.8, i), i]).filter(x => G.helperCost(s, x[1]) <= s.money).sort((a, b) => a[0] - b[0])[0];
        if (o) { s.helper = o[1]; go = act("helper", 0) || go; }
        for (let k = 0; k < 7; k++) if (G.SKILLS.filter(x => x.pay === "money")[k] && G.skillCost(s, G.SKILLS.filter(x => x.pay === "money")[k]) < s.money / 4) act("skillsMoney", k); }
      for (let k = 0; k < 4; k++) act("skillsGold", k);
      const c = at("shift").choices; assert(!s.shift); c[Math.min(c.length - 2, 4)].go(); assert(s.shift);
    }
    if ([1, 2, 3, 5, 7, 10, 14, 21, 30].includes(d)) log.push("day " + d + ": helpers " + s.helpers.filter(n => n).join(" ") + ", lands " + s.lands + ", level " + G.heroLevel(s) + ", rainbows " + s.stats.rainbows + ", earned $" + G.num(s.stats.money) + ", stars ready " + G.starsReady(s) + ", gold " + G.num(s.gold) + ", badges " + s.badges.length);
  }
  console.log(log.join("\n")); assert(!/undefined|NaN/.test(G.journal(s))); }
// Every sound makes a sound, is 24-bit 48 kHz stereo, and the sides are on the right side.
const loud = a => Math.sqrt(a.reduce((t, x) => t + x * x, 0));
for (const n of G.SK.SOUND_NAMES) { const b = G.SK.makeSound(n), w = Buffer.from(G.SK.wavBytes(b)); assert(loud(b.l) + loud(b.r) > 0.5, "quiet " + n); assert(w.readUInt16LE(22) === 2 && w.readUInt32LE(24) === 48000 && w.readUInt16LE(34) === 24, n);
  if (/_l$/.test(n)) assert(loud(b.l) > 5 * loud(b.r), n); if (/_r$/.test(n)) assert(loud(b.r) > 5 * loud(b.l), n); assert(G.SK.SOUND_GUIDE[n.replace(/_[lr]$/, "").replace(/^paint\d$/, "paint1")], "guide " + n); }
// The real recordings and the pictures are all there.
const www = path.join(__dirname, "..", "www");
for (const n of G.SK.SOUND_NAMES) { const w = fs.readFileSync(path.join(www, "sfx", n + ".wav")); const f = w.indexOf("fmt "); assert(w.readUInt16LE(f + 10) === 2 && w.readUInt32LE(f + 12) === 48000 && w.readUInt16LE(f + 22) === 24, "24-bit 48 kHz stereo " + n); }
for (const c of G.CHARACTERS) { assert(c.lines.length === 3); for (let i = 1; i <= 3; i++) { const w = fs.readFileSync(path.join(www, "voices", c.id + "_" + i + ".wav")), f = w.indexOf("fmt "); assert(w.readUInt16LE(f + 10) === 2 && w.readUInt32LE(f + 12) === 48000 && w.readUInt16LE(f + 22) === 24 && w.length > 150000 && w.length < 288000 * 7.5, c.id + i); } }
assert(G.CHARACTERS.slice(0, 20).every((c, i) => c.name === G.HELPERS[i]) && G.CHARACTERS.length === 33);
for (const n in G.PICTURES) assert(fs.statSync(path.join(www, "img", n + ".jpg")).size > 9000 && G.PICTURES[n].length > 20, n);
assert(G.HELPER_PICTURES.length === G.HELPERS.length && G.HELPER_PICTURES.concat(Object.values(G.PAGE_PICTURES)).every(n => G.PICTURES[n]));
console.log("OK: " + G.SK.SOUND_NAMES.length + " sounds, " + G.BADGES.length + " badges, " + G.CHARACTERS.length * 3 + " phrases, 24,000 random choices");
