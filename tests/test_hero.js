// SPDX-License-Identifier: AGPL-3.0-or-later
// Plays Rainbow Hero without a screen: node tests/test_hero.js
// Copyright (C) 2026 Carol and Josh (jhdrummer3).
const fs = require("fs"), path = require("path"), assert = require("assert");
const src = ["sounds.js", "world.js", "hero.js"].map(f => fs.readFileSync(path.join(__dirname, "..", "www", f), "utf8")).join("\n;\n");
const G = (0, eval)(src + "\n;({ SK, CLOCK, LANDS, SKILLS, RIDES, LOOKS, BADGES, SPEEDS, HELP_TEXT, KINDS, PAGES, newState, fixState, view, journal, rankOf, runTick, runKey, robotStep, landCost, skillCost, bandNeed, starsReady, num, isDeveloper })");
let clock = new Date(2026, 11, 25, 12).getTime(); G.CLOCK.now = () => clock;
const lower = s => s.toLowerCase();
function press(s, scr, start) { const c = scr.choices.find(c => lower(c.label).startsWith(lower(start))); assert(c, "no choice " + start + " on " + scr.title + ": " + scr.choices.map(c => c.label).join(" | ")); return check(s, c.go()); }
function check(s, scr) {
  assert(scr && scr.title && scr.text, "a screen"); assert(scr.run || scr.input || scr.choices.length, "choices on " + scr.title); assert(scr.choices.length <= 10, "at most 10 choices");
  const all = scr.text + scr.choices.map(c => c.label).join(" "); assert(!/undefined|NaN|null|Infinity|\[object/.test(all), "bad text: " + all);
  assert(!/\b1 (hearts|shamrocks|stars|levels|stripes|rainbows|seconds)\b/.test(all), "one of many: " + all);
  if (scr.sound) assert(G.SK.SOUND_NAMES.includes(scr.sound), "sound " + scr.sound);
  for (const k of ["money", "gold", "hearts", "shamrocks"]) assert(s[k] >= -1e-6 && isFinite(s[k]), k + " is " + s[k]);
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
// Lands gather while away, up to 4 hours, and a clock set back does no harm.
{ const [s] = start("Casey"); const h0 = s.hearts; clock += 10 * 3600e3; const scr = check(s, G.view(s)); assert(Math.abs(s.hearts - h0 - 4 * 3600 * 1.1) < 1, "4 hours: " + (s.hearts - h0)); assert(/While you were away/.test(scr.text)); const b = s.hearts; clock -= 5 * 3600e3; G.view(s); assert(s.hearts === b); }
// The daily gift, once a day, and day in a row.
{ let [s, h] = start("Casey"); let scr = press(s, press(s, h, "Daily gift"), "Open"); assert(!scr.choices.some(c => /Open/.test(c.label))); clock += 86400e3; scr = press(s, press(s, press(s, G.view(s), "Back"), "Daily"), "Open"); assert(s.giftRow === 2); }
// Every way through the menus, at random, for players and developers.
for (let n = 0; n < 60; n++) {
  let [s, scr] = start(n % 2 ? "Carol" : "Casey", "", n % 3), r = n * 7919 + 1;
  for (let i = 0; i < 400; i++) { r = (r * 1103515245 + 12345) % 2147483648; clock += r % 90000; if (scr.run) { G.runTick(s, 0.1); scr = check(s, scr.back()); } const o = scr.choices.slice(); if (scr.back) o.push({ go: scr.back }); scr = check(s, o[Math.floor(r / 65536) % o.length].go()); if (!scr.run) assert(scr.choices.length); }
  assert(G.fixState(JSON.parse(JSON.stringify(s))));
}
// A steady player: 2 runs, then paint, then buy whatever is cheapest, for a while each day.
{ let [s, scr] = start("Casey"); const log = [];
  for (let d = 1; d <= 30; d++) {
    clock += 20 * 3600e3; s.page = "hub"; scr = check(s, G.view(s)); scr = press(s, press(s, scr, "Daily"), s.gift < "9" && scr.choices[5].label.includes("waiting") ? "Open" : "Back");
    for (let i = 0; i < 4; i++) {
      s.page = "hub"; scr = run(s, press(s, G.view(s), "Rainbow Run"), "Medium", true); scr = press(s, scr, "Paint"); scr = press(s, scr, "Paint as many");
      s.page = "hub"; press(s, press(s, G.view(s), "Sell"), "Sell everything");
      for (let g = 0; g < 80; g++) {
        const o = G.LANDS.map((l, i) => [G.landCost(s, i) / (s.lands[i] ? 1 : 2), "land", i]).concat(G.SKILLS.filter(k => k.pay === "money" && (s.skills[k.id] || 0) < k.max).map(k => [G.skillCost(s, k), "skill", k]), s.ride < 6 ? [[G.RIDES[s.ride + 1].cost / 2, "ride", 0]] : []).sort((a, b) => a[0] - b[0])[0];
        const m0 = s.money;
        if (o[1] === "land") { s.page = "land"; s.land = o[2]; check(s, G.view(s).choices[0].go()); } else if (o[1] === "skill") { s.page = "skillsMoney"; press(s, G.view(s), o[2].name); } else { s.page = "rides"; press(s, G.view(s), G.RIDES[s.ride + 1].name); }
        if (s.money >= m0) break;
      }
      for (const k of G.SKILLS.filter(k => k.pay === "gold")) { s.page = "skillsGold"; press(s, G.view(s), k.name); }
    }
    if ([1, 2, 3, 5, 7, 14, 30].includes(d)) log.push("day " + d + ": lands " + s.lands.join(" ") + ", ride " + s.ride + ", rainbows " + s.stats.rainbows + ", earned $" + G.num(s.stats.money) + ", stars ready " + G.starsReady(s) + ", badges " + s.badges.length);
  }
  console.log(log.join("\n")); s.page = "hub"; scr = press(s, press(s, press(s, G.view(s), "Grand"), "Make"), "Yes"); assert(s.stars > 0 && s.lands[6] === 0); assert(!/undefined|NaN/.test(G.journal(s))); }
// Every sound makes a sound, is 24-bit 48 kHz stereo, and the sides are on the right side.
const loud = a => Math.sqrt(a.reduce((t, x) => t + x * x, 0));
for (const n of G.SK.SOUND_NAMES) { const b = G.SK.makeSound(n), w = Buffer.from(G.SK.wavBytes(b)); assert(loud(b.l) + loud(b.r) > 0.5, "quiet " + n); assert(w.readUInt16LE(22) === 2 && w.readUInt32LE(24) === 48000 && w.readUInt16LE(34) === 24, n);
  if (/_l$/.test(n)) assert(loud(b.l) > 5 * loud(b.r), n); if (/_r$/.test(n)) assert(loud(b.r) > 5 * loud(b.l), n); assert(G.SK.SOUND_GUIDE[n.replace(/_[lr]$/, "").replace(/^paint\d$/, "paint1")], "guide " + n); }
console.log("OK: " + G.SK.SOUND_NAMES.length + " sounds, " + G.BADGES.length + " badges, 24,000 random choices");
