// SPDX-License-Identifier: AGPL-3.0-or-later
// Rainbow Hero: the game engine. The whole game is one small "state" object that can be saved and
// loaded. view(state) returns a screen:
//   { title, text, choices: [{ label, go }], input: { label, go(text) }, sound, back, run }
// go() changes the state and returns the next screen. A screen with run: true is a Rainbow Run: the
// app calls runTick(state, seconds) ten times a second and runKey(state, key) for the keys.
// Both return { msgs: [{ text, urgent, sound }], finished, status }.
// Copyright (C) 2026 Carol and Josh (jhdrummer3).
"use strict";

var CLOCK = { now: function () { return Date.now(); } };   // tests put their own clock here
function makeRng(seed) {
  var s = seed >>> 0;
  return function () { s = (s + 0x6d2b79f5) >>> 0; var t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function rand(st) { st.seed = (st.seed + 0x9e3779b9) >>> 0; return makeRng(st.seed)(); }
function choice(label, go) { return { label: label, go: go }; }
function dayOf(ms) { var d = new Date(ms), p = function (n) { return (n < 10 ? "0" : "") + n; }; return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()); }
function today() { return dayOf(CLOCK.now()); }
function yesterday() { var d = new Date(CLOCK.now()); d.setHours(12); d.setDate(d.getDate() - 1); return dayOf(d.getTime()); }
// 1234567 is "1,234,567", and very big numbers are "1.23 billion".
function num(n) {
  n = Math.floor(n + 1e-6);
  var big = [[1e18, "quintillion"], [1e15, "quadrillion"], [1e12, "trillion"], [1e9, "billion"]];
  for (var i = 0; i < big.length; i++) if (n >= big[i][0]) return (Math.floor(n / big[i][0] * 100) / 100).toLocaleString("en-US") + " " + big[i][1];
  return n.toLocaleString("en-US");
}
function money(n) { return "$" + num(n); }
function many(n, one) { return num(n) + " " + one + (Math.floor(n + 1e-6) === 1 ? "" : "s"); }
function find(list, id) { return list.filter(function (x) { return x.id === id; })[0]; }

// ---- The state ------------------------------------------------------------------------------------
function newState(seed, player) {
  return { v: 1, seed: seed >>> 0, player: player || "", name: "", kind: "", dev: false, page: "name", money: 0, gold: 0, hearts: 0, shamrocks: 0,
    lands: [1, 0, 0, 0, 0, 0, 0], skills: {}, ride: 0, wear: {}, owned: [], band: 0, level: 0, stars: 0, earned: 0, last: CLOCK.now(),
    speed: "easy", run: null, result: "", notes: [], badges: [], day: "", goals: {}, goalsDone: [], gift: "", giftRow: 0,
    stats: { runs: 0, caught: 0, bestStreak: 0, perfect: 0, hearts: 0, shamrocks: 0, rainbows: 0, bands: 0, grands: 0, bestGift: 0, money: 0, gold: 0 } };
}
function fixState(s) {
  if (!s || typeof s !== "object" || s.v !== 1) return null;
  var d = newState(1);
  for (var k in d) if (s[k] === undefined || s[k] === null && k !== "run") s[k] = d[k];
  for (var j in d.stats) if (typeof s.stats[j] !== "number") s.stats[j] = 0;
  while (s.lands.length < LANDS.length) s.lands.push(0);
  return s;
}
function isDeveloper(name) { return DEVELOPERS.indexOf(String(name || "").trim().split(/\s+/)[0].toLowerCase()) >= 0; }
function rankOf(st) { var r = RANKS[0][1]; RANKS.forEach(function (x) { if (st.stats.rainbows >= x[0]) r = x[1]; }); return r; }
function kindOf(st) { return find(KINDS, st.kind) || KINDS[0]; }
function skill(st, id) { return st.skills[id] || 0; }

// ---- Numbers --------------------------------------------------------------------------------------
function power(st) { return (1 + 0.25 * skill(st, "wings")) * (1 + 0.05 * st.stars); }
function landRate(st, i, lvl) {
  var l = LANDS[i], n = lvl === undefined ? st.lands[i] : lvl; if (!n) return 0;
  var own = (st.kind === "heart" && l.kind === "hearts") || (st.kind === "clover" && l.kind === "shamrocks") ? 1.1 : 1;
  return l.rate * n * Math.pow(2, Math.floor(n / LAND_DOUBLE)) * (1 + 0.1 * skill(st, "boots")) * RIDES[st.ride].mult * power(st) * own;
}
function rates(st) { var r = { hearts: 0, shamrocks: 0 }; LANDS.forEach(function (l, i) { r[l.kind] += landRate(st, i); }); return r; }
function landCost(st, i, lvl) { return Math.round(LANDS[i].cost * Math.pow(LAND_GROWTH, lvl === undefined ? st.lands[i] : lvl)); }
function skillCost(st, k) { return Math.round(k.cost * Math.pow(k.grow, skill(st, k.id))); }
function price(st) { return PRICE * (1 + 0.1 * skill(st, "smile")); }
function awayHours(st) { return 4 + 2 * skill(st, "lantern"); }
function bandNeed(st) { return Math.ceil(40 * Math.pow(1.5, st.level) * (st.kind === "painter" ? 0.9 : 1)); }
function potGold(st) { return Math.round(500 * Math.min(40, st.level + 1) * (1 + 0.2 * skill(st, "goldheart"))); }
function starsReady(st) { return Math.floor(Math.cbrt(st.earned / 1000000) + 1e-9); }
function catchSize(st) { var r = rates(st); return Math.max(10, 3 * (r.hearts + r.shamrocks)) * (1 + 0.2 * skill(st, "basket")) * power(st); }
function goldSize(st) { return Math.round(50 * (1 + 0.1 * skill(st, "crown")) * find(SPEEDS, st.speed).mult); }

function earn(st, m, g) { st.money += m; st.earned += m; st.stats.money += m; if (g) { st.gold += g; st.stats.gold += g; } }
function addItems(st, h, s) { st.hearts += h; st.shamrocks += s; st.stats.hearts += h; st.stats.shamrocks += s; }
// The lands gather by the clock, also while the game is closed.
function settle(st) {
  var now = CLOCK.now(), sec = (now - st.last) / 1000; st.last = now;
  if (!(sec > 0) || !st.name) return;
  var used = Math.min(sec, awayHours(st) * 3600), r = rates(st);
  addItems(st, r.hearts * used, r.shamrocks * used);
  if (sec > 120) st.notes.push("While you were away, your lands gathered " + many(r.hearts * used, "heart") + " and " + many(r.shamrocks * used, "shamrock") + ".");
}
function newDay(st) { if (st.day !== today()) { st.day = today(); st.goals = {}; st.goalsDone = []; } }
function goal(st, id, n) {
  newDay(st); st.goals[id] = (st.goals[id] || 0) + n;
  GOALS.forEach(function (g) {
    if (g.id !== id || st.goals[id] < g.n || st.goalsDone.indexOf(id) >= 0) return;
    st.goalsDone.push(id); earn(st, GOAL_MONEY, GOAL_GOLD);
    st.notes.push("Daily goal done: " + g.text + ". You earned " + money(GOAL_MONEY) + " and " + num(GOAL_GOLD) + " gold.");
    if (st.goalsDone.length === GOALS.length) { earn(st, 0, ALL_GOALS_GOLD); st.notes.push("All goals done for today! You earned " + num(ALL_GOALS_GOLD) + " more gold."); }
  });
}
function checkBadges(st) {
  BADGES.forEach(function (b) {
    if (st.badges.indexOf(b[0]) >= 0 || !b[3](st)) return;
    st.badges.push(b[0]); earn(st, 0, 500); st.notes.push("You earned the badge " + b[1] + ", and 500 gold.");
  });
}
function pay(st, kind, cost) { settle(st); if (st[kind] < cost) return false; st[kind] -= cost; return true; }
function purse(st) { return "You have " + money(st.money) + " and " + num(st.gold) + " gold."; }
function pockets(st) { return many(st.hearts, "heart") + " and " + many(st.shamrocks, "shamrock"); }

// ---- Screens ---------------------------------------------------------------------------------------
var PAGES = {};
// say: something to say first on the next screen. sound: the sound for it.
function goTo(st, page, say, sound) { st.page = page; if (say) st.notes.unshift(say); var s = view(st); if (sound) s.sound = sound; return s; }
function view(st) {
  settle(st); newDay(st); if (st.name && st.kind) checkBadges(st);
  if (!PAGES[st.page]) st.page = "hub";
  if (st.page === "run" && (!st.run || st.run.paused)) st.page = st.run ? "runmenu" : "hub";
  var s = PAGES[st.page](st);
  if (st.page === "run") return s;   // the news waits until the run is over
  var n = st.notes; st.notes = [];
  if (n.length) s.text = n.join(" ") + "\n\n" + s.text;
  s.choices = s.choices || [];
  return s;
}
function toHub(st) { return function () { return goTo(st, "hub"); }; }

PAGES.name = function (st) {
  return { title: "Name your hero", text: "Welcome to Rainbow Hero! Hearts and shamrocks grow in the seven rainbow lands. Gather them, paint rainbows, and find the pots of gold. First, type your hero's name.",
    input: { label: "Your hero's name", go: function (t) {
      t = String(t).replace(/[\x00-\x1f<>]/g, "").replace(/\s+/g, " ").trim().slice(0, 30);
      if (!t) return goTo(st, "name", "Please type a name.", "wrong");
      st.name = t; st.dev = isDeveloper(t) || isDeveloper(st.player);
      var start = st.dev ? DEVELOPER_START : PLAYER_START; st.money = start.money; st.gold = start.gold; st.last = CLOCK.now();
      return goTo(st, "kind", (st.dev ? "Hello, " + t + "! You are a developer of this game, so you start with " : "Hello, " + t + "! You start with ") + money(st.money) + " and " + num(st.gold) + " gold.", "cash");
    } } };
};
PAGES.kind = function (st) {
  return { title: "Choose your hero", text: "What kind of hero is " + st.name + "?", choices: KINDS.map(function (k) { return choice(k.name + ": " + k.text, function () { st.kind = k.id; return goTo(st, "hub", st.name + " the " + k.name + " is ready! Try a Rainbow Run first.", "hello"); }); }) };
};
PAGES.hub = function (st) {
  var r = rates(st), need = bandNeed(st), giftReady = st.gift !== today(), can = st.hearts >= need && st.shamrocks >= need, sr = starsReady(st);
  return { title: "Rainbow Home", text: purse(st) + " You have " + pockets(st) + ". Your lands gather " + many(r.hearts, "heart") + " and " + many(r.shamrocks, "shamrock") + " a second.",
    choices: [
      choice("Rainbow Run", function () { return goTo(st, "speed"); }),
      choice("Paint the rainbow. Next color: " + COLORS[st.band] + (can ? ", ready to paint" : ""), function () { return goTo(st, "paint"); }),
      choice("Rainbow lands", function () { return goTo(st, "lands"); }),
      choice("Sell hearts and shamrocks", function () { return goTo(st, "sell"); }),
      choice("Upgrade my hero", function () { return goTo(st, "upgrade"); }),
      choice("Daily gift and goals" + (giftReady ? ", a gift is waiting" : ""), function () { return goTo(st, "daily"); }),
      choice("Grand Rainbow" + (sr ? ", " + many(sr, "star") + " ready" : ""), function () { return goTo(st, "grand"); }),
      choice("Describe my hero", function () { return goTo(st, "hero"); }),
      choice("Count again", toHub(st))
    ] };
};
PAGES.sell = function (st) {
  var p = price(st), sell = function (h, s) { return function () {
    settle(st); var a = h ? Math.floor(st.hearts) : 0, b = s ? Math.floor(st.shamrocks) : 0;
    if (!a && !b) return goTo(st, "sell", "There is nothing to sell yet.", "wrong");
    var m = Math.round((a + b) * p); st.hearts -= a; st.shamrocks -= b; earn(st, m, 0);
    return goTo(st, "sell", "Sold for " + money(m) + "!", "cash");
  }; };
  return { title: "Market", text: "You have " + pockets(st) + ". Each one sells for $" + p.toFixed(2) + ". Painting the rainbow pays about twice as much. " + purse(st),
    choices: [choice("Sell everything for " + money(Math.round((Math.floor(st.hearts) + Math.floor(st.shamrocks)) * p)), sell(1, 1)), choice("Sell only the hearts", sell(1, 0)), choice("Sell only the shamrocks", sell(0, 1)), choice("Back home", toHub(st))], back: toHub(st) };
};
// Paint one color. Returns what happened, or "" when there is not enough.
function paintOne(st) {
  var need = bandNeed(st); if (st.hearts < need || st.shamrocks < need) return "";
  st.hearts -= need; st.shamrocks -= need;
  var m = Math.round(need * 4 * price(st)), c = COLORS[st.band], t = "You painted the " + c + " stripe and earned " + money(m) + ".";
  earn(st, m, 0); st.band++; st.stats.bands++;
  if (st.band >= COLORS.length) {
    var g = potGold(st), bonus = m * 3; earn(st, bonus, g); st.band = 0; st.level++; st.stats.rainbows++;
    t += " The rainbow is finished! At its end is a pot of gold: " + num(g) + " gold and " + money(bonus) + ". That is rainbow number " + num(st.stats.rainbows) + ".";
  }
  goal(st, "bands", 1);
  return t;
}
PAGES.paint = function (st) {
  var need = bandNeed(st);
  var short = function () { return goTo(st, "paint", "You need " + many(Math.max(0, Math.ceil(need - st.hearts)), "more heart") + " and " + many(Math.max(0, Math.ceil(need - st.shamrocks)), "more shamrock") + ". Try a Rainbow Run, or wait for your lands.", "wrong"); };
  return { title: "Paint the rainbow", text: (st.band ? "Painted so far: " + COLORS.slice(0, st.band).join(", ") + ". " : "This rainbow is new. ") + "Next color: " + COLORS[st.band] + ". It needs " + many(need, "heart") + " and " + many(need, "shamrock") + ". You have " + pockets(st) + ". The pot at the end holds " + num(potGold(st)) + " gold.",
    choices: [
      choice("Paint the " + COLORS[st.band] + " stripe", function () { settle(st); var b = st.band, t = paintOne(st); return t ? goTo(st, "paint", t, b === 6 ? "pot" : "paint" + (b + 1)) : short(); }),
      choice("Paint as many as I can", function () {
        settle(st); var n = 0, before = st.stats.rainbows, m0 = st.money, g0 = st.gold, t = "", x;
        while (n < 700 && (x = paintOne(st))) { n++; t = x; }
        if (!n) return short();
        var done = st.stats.rainbows - before;
        if (n > 1) t = "You painted " + many(n, "stripe") + (done ? " and finished " + many(done, "rainbow") : "") + ". You earned " + money(st.money - m0) + (st.gold > g0 ? " and " + num(st.gold - g0) + " gold" : "") + ".";
        return goTo(st, "paint", t, done ? "pot" : "paint" + st.band);
      }),
      choice("Back home", toHub(st))], back: toHub(st) };
};
PAGES.lands = function (st) {
  return { title: "Rainbow lands", text: "Your seven lands gather hearts and shamrocks by themselves. " + purse(st) + " Choose a land.",
    choices: LANDS.map(function (l, i) { return choice(l.name + (st.lands[i] ? ", level " + st.lands[i] + ", " + many(landRate(st, i), l.kind.slice(0, -1)) + " a second" : ", not open yet, " + money(landCost(st, i))), function () { st.land = i; return goTo(st, "land"); }); }).concat([choice("Back home", toHub(st))]), back: toHub(st) };
};
PAGES.land = function (st) {
  var i = st.land || 0, l = LANDS[i], lv = st.lands[i], one = l.kind.slice(0, -1), back = function () { return goTo(st, "lands"); };
  var buy = function (most) { return function () {
    settle(st); var n = 0, spent = 0;
    while (n < most && st.lands[i] < LAND_MAX) { var c = landCost(st, i); if (st.money < c) break; st.money -= c; spent += c; st.lands[i]++; n++; }
    if (!n) return goTo(st, "land", "That costs more money than you have. You need " + money(landCost(st, i) - st.money) + " more.", "wrong");
    goal(st, "bought", n);
    return goTo(st, "land", (lv ? l.name + " grew by " + many(n, "level") : l.name + " is open") + "! You paid " + money(spent) + ".", "grow");
  }; };
  var text = lv ? l.name + " is at level " + lv + ". It gathers " + many(landRate(st, i), one) + " a second. " : l.name + " is not open yet. It gathers " + l.kind + ". ";
  if (lv >= LAND_MAX) return { title: l.name, text: text + "It is at its top level!", choices: [choice("Back to the lands", back)], back: back };
  text += (lv ? "The next level costs " : "It costs ") + money(landCost(st, i)) + " and " + (lv ? "makes that " : "gathers ") + many(landRate(st, i, lv + 1), one) + " a second. " + (lv ? "It gathers twice as much at level " + (Math.floor(lv / LAND_DOUBLE) + 1) * LAND_DOUBLE + ". " : "") + purse(st);
  return { title: l.name, text: text, choices: [choice((lv ? "Grow it 1 level for " : "Open it for ") + money(landCost(st, i)), buy(1)), choice("Grow it up to 10 levels", buy(10)), choice("Grow it as much as I can", buy(LAND_MAX)), choice("Back to the lands", back)], back: back };
};
PAGES.upgrade = function (st) {
  return { title: "Upgrade my hero", text: purse(st) + " What would you like?", choices: [
    choice("Hero upgrades for money", function () { return goTo(st, "skillsMoney"); }), choice("Hero upgrades for gold", function () { return goTo(st, "skillsGold"); }),
    choice("Rides. Now: " + RIDES[st.ride].name, function () { return goTo(st, "rides"); }), choice("Outfits, hats, sparkle trails and friends", function () { return goTo(st, "looks"); }), choice("Back home", toHub(st))], back: toHub(st) };
};
function skillsPage(kind, title) {
  return function (st) {
    var back = function () { return goTo(st, "upgrade"); }, page = st.page, cost = function (n) { return kind === "money" ? money(n) : num(n) + " gold"; };
    return { title: title, text: purse(st) + " Choose an upgrade to buy its next level.", choices: SKILLS.filter(function (k) { return k.pay === kind; }).map(function (k) {
      var lv = skill(st, k.id), c = skillCost(st, k);
      return choice(k.name + ", level " + lv + " of " + k.max + ". " + (lv >= k.max ? "Top level" : k.text + ". Costs " + cost(c)), function () {
        if (skill(st, k.id) >= k.max) return goTo(st, page, k.name + " is already at its top level.", "wrong");
        if (!pay(st, kind, c)) return goTo(st, page, "You need " + cost(Math.ceil(c - st[kind])) + " more for that.", "wrong");
        st.skills[k.id] = lv + 1; goal(st, "bought", 1);
        return goTo(st, page, k.name + " is now level " + (lv + 1) + "!", "upgrade");
      });
    }).concat([choice("Back", back)]), back: back };
  };
}
PAGES.skillsMoney = skillsPage("money", "Hero upgrades for money");
PAGES.skillsGold = skillsPage("gold", "Hero upgrades for gold");
PAGES.rides = function (st) {
  var back = function () { return goTo(st, "upgrade"); };
  return { title: "Rides", text: "A ride makes all your lands gather faster. You travel by " + RIDES[st.ride].name + ". " + purse(st), choices: RIDES.slice(1).map(function (r, j) {
    var i = j + 1;
    return choice(r.name + ", lands gather " + r.mult + " times as much. " + (st.ride >= i ? (st.ride === i ? "You ride this now" : "You have a better one") : "Costs " + money(r.cost)), function () {
      if (st.ride >= i) return goTo(st, "rides", "You do not need that one.", "wrong");
      if (!pay(st, "money", r.cost)) return goTo(st, "rides", "You need " + money(Math.ceil(r.cost - st.money)) + " more for the " + r.name + ".", "wrong");
      st.ride = i; goal(st, "bought", 1);
      return goTo(st, "rides", "The " + r.name + " is yours! Up you go!", "ride");
    });
  }).concat([choice("Back", back)]), back: back };
};
PAGES.looks = function (st) {
  var back = function () { return goTo(st, "upgrade"); };
  return { title: "Looks", text: "Looks are just for fun, and cost gold. " + purse(st), choices: LOOKS.map(function (l) { return choice(l.title + (st.wear[l.slot] ? ". Now: " + st.wear[l.slot] : ""), function () { st.slot = l.slot; return goTo(st, "slot"); }); }).concat([choice("Back", back)]), back: back };
};
PAGES.slot = function (st) {
  var l = LOOKS.filter(function (x) { return x.slot === st.slot; })[0] || LOOKS[0], back = function () { return goTo(st, "looks"); };
  return { title: l.title, text: purse(st) + " Choose one.", choices: l.items.map(function (it) {
    var own = st.owned.indexOf(it[0]) >= 0, on = st.wear[l.slot] === it[0];
    return choice(it[0].charAt(0).toUpperCase() + it[0].slice(1) + ": " + it[1] + ". " + (on ? "You have it on" : own ? "Yours" : num(it[2]) + " gold"), function () {
      if (!own) { if (!pay(st, "gold", it[2])) return goTo(st, "slot", "You need " + num(Math.ceil(it[2] - st.gold)) + " more gold for that.", "wrong"); st.owned.push(it[0]); goal(st, "bought", 1); }
      st.wear[l.slot] = it[0];
      return goTo(st, "slot", "Lovely! Now " + it[1] + ".", own ? "page" : "upgrade");
    });
  }).concat([choice(l.slot === "friend" ? "Go without a friend" : "Take it off", function () { delete st.wear[l.slot]; return goTo(st, "slot", "Done.", "page"); }), choice("Back", back)]), back: back };
};
PAGES.hero = function (st) {
  var w = [];
  LOOKS.forEach(function (l) { l.items.forEach(function (it) { if (st.wear[l.slot] === it[0]) w.push((l.slot === "outfit" || l.slot === "hat" ? st.name + " wears " : "") + it[1]); }); });
  w = w.map(function (t) { return t.charAt(0).toUpperCase() + t.slice(1).replace(/ (behind|beside) you/, " $1 " + st.name).replace("your shoulder", st.name + "'s shoulder").replace("follows you", "follows " + st.name) + "."; });
  return { title: "My hero", text: st.name + " is a " + kindOf(st).name + ". Rank: " + rankOf(st) + ". " + (w.length ? w.join(" ") : "No special clothes yet. You can buy some with gold.") + (st.ride ? " " + st.name + " rides the " + RIDES[st.ride].name + "." : " " + st.name + " walks.") + "\n\nUpgrades: " + SKILLS.map(function (k) { return k.name + " " + skill(st, k.id); }).join(", ") + ".",
    choices: [choice("Upgrade my hero", function () { return goTo(st, "upgrade"); }), choice("Back home", toHub(st))], back: toHub(st) };
};
PAGES.daily = function (st) {
  var ready = st.gift < today(), next = st.gift === yesterday() ? st.giftRow + 1 : 1, size = Math.min(7, next);
  var goals = GOALS.map(function (g) { return g.text + ": " + (st.goalsDone.indexOf(g.id) >= 0 ? "done" : num(Math.min(g.n, st.goals[g.id] || 0)) + " of " + g.n); }).join(". ");
  var c = [choice("Back home", toHub(st))];
  if (ready) c.unshift(choice("Open today's gift", function () {
    if (!(st.gift < today())) return goTo(st, "daily");
    var m = GIFT_MONEY * size, g = GIFT_GOLD * size; earn(st, m, g); st.gift = today(); st.giftRow = next; st.stats.bestGift = Math.max(st.stats.bestGift, next);
    return goTo(st, "daily", "Your gift is " + money(m) + " and " + num(g) + " gold! That is day " + next + " in a row.", "gift");
  }));
  return { title: "Daily gift and goals", text: (ready ? "A gift is waiting for you! " : "You opened today's gift. Come back tomorrow for the next one. ") + "It gets bigger each day in a row, up to 7 days.\n\nToday's goals. " + goals + ". Each goal pays " + money(GOAL_MONEY) + " and " + num(GOAL_GOLD) + " gold.", choices: c, back: toHub(st) };
};
PAGES.grand = function (st) {
  var n = starsReady(st), c = [choice("Back home", toHub(st))];
  if (n) c.push(choice("Make a Grand Rainbow for " + many(n, "star"), function () { return goTo(st, "grandsure"); }));
  return { title: "Grand Rainbow", text: "A Grand Rainbow starts your lands and your rainbow again, and gives you rainbow stars. Each star makes lands and catches 5 percent bigger forever. You have " + many(st.stars, "star") + ". " + (n ? "You can get " + many(n, "star") + " now. " : "") + "The next star comes when you have earned " + money(Math.pow(n + 1, 3) * 1000000 - st.earned) + " more in the game.", choices: c, back: toHub(st) };
};
PAGES.grandsure = function (st) {
  var no = function () { return goTo(st, "grand"); }, n = starsReady(st);
  return { title: "Are you sure?", text: "Your lands go back to level 1 of the Red Heart Meadow. Your hearts, shamrocks and unfinished rainbow go too. You keep your money, gold, upgrades, ride, looks and badges, and you get " + many(n, "star") + ".",
    choices: [choice("No, not yet", no), choice("Yes, make the Grand Rainbow", function () {
      n = starsReady(st); if (!n) return no();
      st.stars += n; st.earned = 0; st.lands = LANDS.map(function (l, i) { return i ? 0 : 1; }); st.hearts = st.shamrocks = 0; st.band = st.level = 0; st.stats.grands++;
      return goTo(st, "hub", "A Grand Rainbow fills the whole sky! You now have " + many(st.stars, "star") + ".", "grand");
    })], back: no };
};

// ---- The Rainbow Run ---------------------------------------------------------------------------------
PAGES.speed = function (st) {
  return { title: "Rainbow Run", text: "Things fall on the left, in the middle or on the right. Go there to catch them. Stay away from storms. Left arrow is left, Up arrow is the middle, Right arrow is right. How fast?",
    choices: SPEEDS.map(function (s) { return choice(s.name + ", " + s.text + (s.mult > 1 ? ", pays " + s.mult + " times as much" : ""), function () { return startRun(st, s.id); }); }).concat([choice("Back home", toHub(st))]), back: toHub(st) };
};
function startRun(st, id) {
  st.speed = id;
  st.run = { time: 0, len: RUN_SECONDS + 5 * skill(st, "hourglass"), lane: 1, item: null, wait: 2.5, streak: 0, best: 0, hearts: 0, shamrocks: 0, gold: 0, money: 0, caught: 0, missed: 0, hits: 0, shields: skill(st, "umbrella"), triple: 0, paused: false, lastLane: 1, size: catchSize(st) * find(SPEEDS, id).mult };
  return goTo(st, "run");
}
PAGES.run = function (st) { return { title: "Rainbow Run", text: "Get ready! You are in the middle.", choices: [], run: true, sound: "go", back: function () { st.run.paused = true; return goTo(st, "runmenu", "", "pause"); } }; };
PAGES.runmenu = function (st) {
  if (!st.run) { st.page = "hub"; return PAGES.hub(st); }
  st.run.paused = true;
  var on = function () { st.run.paused = false; st.run.item = null; st.run.wait = 1.5; return goTo(st, "run"); };
  return { title: "Run menu", text: "The run is paused. " + runTally(st.run) + " " + timeLeft(st.run), choices: [choice("Keep going", on), choice("End the run now and keep what I caught", function () { return endRun(st); })], back: on };
};
function timeLeft(r) { return many(Math.max(0, Math.ceil(r.len - r.time)), "second") + " left."; }
function runTally(r) { return "You caught " + many(r.hearts, "heart") + ", " + many(r.shamrocks, "shamrock") + " and " + num(r.gold) + " gold."; }
function bonusOf(streak) { return Math.min(3, 1 + 0.5 * Math.floor(streak / 10)); }
function runStatus(r) { return "You are " + where(r.lane) + ". " + (r.item ? FALLING[r.item.type].name + " " + where(r.item.lane) + ". " : "") + r.streak + " in a row. " + timeLeft(r); }
function where(l) { return l === 1 ? "in the middle" : "on the " + LANES[l]; }
function pan(name, lane) { return name + ["_l", "", "_r"][lane]; }

function runKey(st, k) {
  var r = st.run, out = { msgs: [], finished: false, status: "" }; if (!r || st.page !== "run") return out;
  var lane = { left: 0, middle: 1, right: 2 }[k];
  if (lane !== undefined && !r.paused) { if (lane !== r.lane) { r.lane = lane; out.msgs.push({ sound: pan("move", lane) }); } }
  else if (k === "time") out.msgs.push({ text: timeLeft(r), urgent: true });
  else if (k === "count") out.msgs.push({ text: runTally(r) + " " + r.streak + " in a row.", urgent: true });
  else if (k === "where") out.msgs.push({ text: runStatus(r), urgent: true });
  else if (k === "pause") { r.paused = !r.paused; if (!r.paused) { r.item = null; r.wait = 1; } out.msgs.push({ text: r.paused ? "Paused. Press P to go on." : "Go!", urgent: true, sound: "pause" }); }
  out.status = runStatus(r);
  return out;
}
function dropOne(st, r) {
  var x = rand(st), gold = 0.08 + 0.01 * skill(st, "crown"), type = x < gold ? "gold" : x < gold + 0.05 ? "rainbow" : x < gold + 0.19 ? "storm" : rand(st) < 0.5 ? "heart" : "shamrock";
  // Storms fall where the hero is, so there is a reason to move. Other things mostly fall somewhere new.
  var lane = type === "storm" ? r.lane : Math.floor(rand(st) * 3); if (type !== "storm" && lane === r.lastLane) lane = Math.floor(rand(st) * 3);
  r.lastLane = lane; r.item = { type: type, lane: lane, left: find(SPEEDS, st.speed).fall };
}
function land(st, r, msgs) {
  var it = r.item, here = it.lane === r.lane, snd = function (n) { msgs.push({ sound: pan(n, it.lane) }); }; r.item = null; r.wait = 0.6;
  if (it.type === "storm") {
    if (!here) { snd("dodge"); return; }
    if (r.shields > 0) { r.shields--; msgs.push({ text: "Your umbrella blocked it.", sound: "umbrella" }); r.wait = 1.6; return; }
    r.hits++; r.streak = 0; r.triple = 0; msgs.push({ text: "The storm got you wet!", sound: "thunder" }); r.wait = 1.8; return;
  }
  var saved = false;
  if (!here && rand(st) < 0.06 * skill(st, "gloves")) here = saved = true;
  if (!here) { r.missed++; r.streak = 0; snd("miss"); return; }
  r.caught++; r.streak++; r.best = Math.max(r.best, r.streak);
  var mult = bonusOf(r.streak) * (r.triple > 0 ? 3 : 1); if (r.triple > 0) r.triple--;
  if (it.type === "heart") r.hearts += Math.round(r.size * mult);
  else if (it.type === "shamrock") r.shamrocks += Math.round(r.size * mult);
  else if (it.type === "gold") r.gold += Math.round(goldSize(st) * mult);
  else r.triple = 5;
  r.money += Math.round(100 * mult * find(SPEEDS, st.speed).mult);
  snd(it.type === "gold" ? "coins" : "catch");
  if (saved) { msgs.push({ text: "Your gloves saved it!" }); r.wait = 1.4; }
  else if (it.type === "rainbow") { msgs.push({ text: "Next five are triple!", sound: "right" }); r.wait = 1.8; }
  else if (r.streak % 10 === 0) { msgs.push({ text: r.streak + " in a row!", sound: "streak" }); r.wait = 1.6; }
}
function runTick(st, dt) {
  var r = st.run, out = { msgs: [], finished: false, status: "" }; if (!r || r.paused || st.page !== "run") return out;
  r.time += dt;
  if (r.item) { r.item.left -= dt; if (r.item.left <= 0) land(st, r, out.msgs); }
  else if (r.time >= r.len) { endRun(st, true); out.finished = true; return out; }
  else { r.wait -= dt; if (r.wait <= 0) { dropOne(st, r); out.msgs.push({ text: FALLING[r.item.type].name + ", " + LANES[r.item.lane] + (r.item.type === "storm" ? "!" : "."), urgent: true, sound: pan(FALLING[r.item.type].sound, r.item.lane) }); } }
  out.status = runStatus(r);
  return out;
}
function endRun(st, whole) {
  var r = st.run; st.run = null; if (!r) return goTo(st, "hub");
  addItems(st, r.hearts, r.shamrocks); earn(st, r.money, r.gold);
  var t = runTally(r) + " You also earned " + money(r.money) + ". Your best streak was " + r.best + " in a row. " + (r.missed ? "You missed " + r.missed + ". " : "You missed nothing! ") + (r.hits ? "Storms got you " + (r.hits === 1 ? "once" : r.hits + " times") + "." : "No storm got you.");
  st.stats.caught += r.caught; st.stats.bestStreak = Math.max(st.stats.bestStreak, r.best);
  if (whole) { st.stats.runs++; if (!r.missed && !r.hits && r.caught >= 5) st.stats.perfect++; }
  goal(st, "caught", r.caught); st.result = (whole ? "The run is over! " : "You ended the run. ") + t; st.page = "result";
  return whole ? null : view(st);
}
PAGES.result = function (st) {
  return { title: "Run finished", text: st.result, sound: "cheer", choices: [choice("Run again", function () { return startRun(st, st.speed); }), choice("Paint the rainbow", function () { return goTo(st, "paint"); }), choice("Change the speed", function () { return goTo(st, "speed"); }), choice("Back home", toHub(st))], back: toHub(st) };
};
// For tests: the key a perfect player would press now, or "".
function robotStep(st) { var r = st.run; if (!r || !r.item) return ""; var to = r.item.type === "storm" ? (r.item.lane === r.lane ? (r.lane + 1) % 3 : r.lane) : r.item.lane; return to === r.lane ? "" : LANES[to]; }

// ---- Records ---------------------------------------------------------------------------------------------
function journal(st) {
  var s = st.stats;
  return st.name + " the " + kindOf(st).name + ". Rank: " + rankOf(st) + (st.dev ? ". Developer of the game" : "") + ".\n" + purse(st) + "\nRainbow stars: " + num(st.stars) + ".\nRainbows finished: " + num(s.rainbows) + ". Stripes painted: " + num(s.bands) + ".\nRainbow Runs: " + num(s.runs) + ". Things caught: " + num(s.caught) + ". Best streak: " + num(s.bestStreak) + ".\nHearts gathered: " + num(s.hearts) + ". Shamrocks gathered: " + num(s.shamrocks) + ".\nMoney earned: " + money(s.money) + ". Gold earned: " + num(s.gold) + ".\nGrand Rainbows: " + num(s.grands) + ".\n\nBadges: " + st.badges.length + " of " + BADGES.length + ".\n" +
    BADGES.map(function (b) { return b[1] + ": " + b[2] + ". " + (st.badges.indexOf(b[0]) >= 0 ? "Earned." : "Not yet."); }).join("\n");
}
