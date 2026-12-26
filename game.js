const STORAGE_KEY = "alchemia_pwa_v2_save";

const CROPS = {
  moonleaf: { id: "moonleaf", name: "月影草", cost: 15, days: 1, yield: 2, color: "#5ef2d6" },
  stardew:  { id: "stardew",  name: "星露花", cost: 28, days: 2, yield: 2, color: "#a48bff" },
  sunroot:  { id: "sunroot",  name: "陽炎根", cost: 45, days: 2, yield: 2, color: "#ffbe55" },
  frostfern:{ id: "frostfern",name: "氷晶羊歯",cost: 65, days: 3, yield: 2, color: "#7be0ff" },
  voidrose: { id: "voidrose", name: "虚空薔薇",cost: 95, days: 3, yield: 2, color: "#ff7aa2" }
};

const RECIPES = [
  { id: "heal_potion", name: "治癒の秘薬", ings: ["moonleaf","moonleaf","stardew"], kind: "heal", desc: "回復薬+1（HP+75）" },
  { id: "nova_bomb",   name: "星屑炸裂瓶", ings: ["stardew","sunroot","moonleaf"], kind: "bomb", desc: "即+55G＆秘奥チャージ" },
  { id: "aegis_elixir",name: "白銀の霊薬", ings: ["sunroot","sunroot","frostfern"], kind: "elixir", desc: "最大HP+18/MP+10" },
  { id: "cryo_shard",  name: "氷晶の触媒", ings: ["frostfern","moonleaf","stardew"], kind: "break", desc: "敵ブレイク値+45＆+40G" },
  { id: "abyss_nectar",name: "深淵の蜜",   ings: ["voidrose","sunroot","frostfern"], kind: "nectar", desc: "全回復＆最大HP+25" },
  { id: "midas_drop",  name: "黄金の雫",   ings: ["sunroot","stardew","stardew"], kind: "gold", desc: "即+130G" },
  { id: "ether_flask", name: "魔導エーテル", ings: ["frostfern","frostfern","moonleaf"], kind: "mp", desc: "最大MP+18＆回復薬+1" },
  { id: "astral_core", name: "星辰の核",   ings: ["voidrose","voidrose","stardew"], kind: "core", desc: "全ステータス大幅強化" }
];

const STAGES = [
  { id: 0, name: "苔の門",   enemy: "森の精霊ゴーレム", hp: 160, atk: 20, gold: 55,  exp: 40, drop: "moonleaf", theme: "forest" },
  { id: 1, name: "水晶廊",   enemy: "魔導ガーディアン",   hp: 260, atk: 29, gold: 85,  exp: 60, drop: "stardew",  theme: "ruins" },
  { id: 2, name: "陽炎橋",   enemy: "灼熱のイフリート",   hp: 380, atk: 37, gold: 120, exp: 80, drop: "sunroot",  theme: "fire" },
  { id: 3, name: "氷結庫",   enemy: "霜牙のワイバーン",   hp: 520, atk: 46, gold: 165, exp: 105,drop: "frostfern",theme: "ice" },
  { id: 4, name: "虚空殿",   enemy: "深淵の竜騎士",     hp: 700, atk: 56, gold: 230, exp: 135,drop: "voidrose", theme: "abyss" },
  { id: 5, name: "無限深層", enemy: "星喰らいの古神",   hp: 950, atk: 68, gold: 320, exp: 180,drop: "voidrose", theme: "void" }
];

const QUESTS = [
  { id: "q1", title: "農園の開拓者", goal: 8,  stat: "harvests", reward: 100, desc: "スワイプ収穫8回" },
  { id: "q2", title: "2段共鳴の匠", goal: 6,  stat: "brews",    reward: 140, desc: "調合成功6回" },
  { id: "q3", title: "S級純度マスター",goal: 3, stat: "sBrews",   reward: 200, desc: "2段共鳴S級成功3回" },
  { id: "q4", title: "見切りの剣士", goal: 5,  stat: "parries",  reward: 180, desc: "パリィ成功5回" },
  { id: "q5", title: "ブレイク職人", goal: 4,  stat: "breaks",   reward: 210, desc: "敵ブレイク達成4回" },
  { id: "q6", title: "遺跡の踏破者", goal: 5,  stat: "wins",     reward: 240, desc: "討伐5勝" },
  { id: "q7", title: "深層への挑戦", goal: 12, stat: "wins",     reward: 350, desc: "討伐12勝" },
  { id: "q8", title: "大錬金術師",   goal: 15, stat: "brews",    reward: 420, desc: "調合成功15回" }
];

const ACHIEVEMENTS = [
  "初収穫", "初調合", "初パリィ", "初ブレイク", "Lv.5到達", "装備Lv.4達成", "図鑑5種発見"
];

const defaultState = () => ({
  lv: 1, exp: 0, hp: 120, maxHp: 120, mp: 60, maxMp: 60,
  gold: 180, day: 1, potions: 3,
  selectedSeed: "moonleaf", selectedRecipe: "heal_potion",
  plots: Array.from({ length: 9 }, () => ({ crop: null, days: 0, watered: false })),
  inv: { moonleaf: 4, stardew: 3, sunroot: 2, frostfern: 1, voidrose: 1 },
  gear: { swordLv: 1, furnaceLv: 1, charmLv: 1, mantleLv: 1 },
  stageIdx: 0,
  stats: { harvests: 0, brews: 0, sBrews: 0, parries: 0, breaks: 0, wins: 0, comboMax: 0 },
  claimedQuests: [], codex: [], achievements: []
});

let state = loadState();
let currentTab = "garden";
let guildSub = "forge";
let soundEnabled = true;
let audioCtx = null, bgmAudio = null;

// 2-phase alchemy resonance
let brew = { phase: 0, progress: 0, dir: 1, target: 0.7, win: 0.16, p1Ok: false };

// Battle state
let battle = {
  enemyHp: STAGES[0].hp, enemyMaxHp: STAGES[0].hp,
  breakGauge: 0, brokenTimer: 0,
  telegraph: 0, shield: 0, combo: 0,
  playerAnim: 0, enemyAnim: 0, flash: 0,
  log: ["6ステージ＋無限深層へ挑め！赤枠65%〜100%でパリィ反撃。"]
};

function loadState() {
  try {
    const r = localStorage.getItem(STORAGE_KEY);
    return r ? { ...defaultState(), ...JSON.parse(r) } : defaultState();
  } catch { return defaultState(); }
}
function saveState() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {} }

function unlockAudio() {
  if (!soundEnabled) return;
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) audioCtx = new AC();
  }
  if (audioCtx && audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
  if (!bgmAudio) { bgmAudio = new Audio("./audio/ambient.wav"); bgmAudio.loop = true; bgmAudio.volume = 0.22; }
  bgmAudio.play().catch(() => {});
}

function playSfx(freq = 520, dur = 0.12, type = "triangle") {
  if (!soundEnabled || !audioCtx) return;
  const o = audioCtx.createOscillator(), g = audioCtx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, audioCtx.currentTime);
  g.gain.setValueAtTime(0.08, audioCtx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
  o.connect(g); g.connect(audioCtx.destination); o.start(); o.stop(audioCtx.currentTime + dur);
}

function rankName() {
  if (state.lv >= 10) return "賢者";
  if (state.lv >= 6) return "熟練";
  if (state.lv >= 3) return "職工";
  return "見習い";
}

function unlockAch(name) {
  if (!state.achievements.includes(name)) state.achievements.push(name);
}
function unlockCodex(name) {
  if (!state.codex.includes(name)) state.codex.push(name);
  if (state.codex.length >= 5) unlockAch("図鑑5種発見");
}

function renderAvatar() {
  document.getElementById("hudAvatar").innerHTML = `<svg viewBox="0 0 80 80" width="40" height="40">
    <defs><linearGradient id="g1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#3a255e"/><stop offset="100%" stop-color="#173852"/></linearGradient></defs>
    <rect width="80" height="80" fill="url(#g1)"/>
    <path d="M16 74 C18 52,62 52,64 74 Z" fill="#6d50e8"/>
    <circle cx="40" cy="36" r="17" fill="#ffe2d1"/>
    <path d="M22 33 C23 14,57 14,58 33 C52 24,28 24,22 33 Z" fill="#3a2552"/>
    <circle cx="34" cy="37" r="2.6" fill="#211430"/><circle cx="46" cy="37" r="2.6" fill="#211430"/>
    <polygon points="40,7 43,14 50,14 44,18 46,25 40,21 34,25 36,18 30,14 37,14" fill="#f5cc72"/>
  </svg>`;
}

function updateHud() {
  document.getElementById("hudLv").textContent = `Lv.${state.lv}`;
  document.getElementById("hudRank").textContent = rankName();
  document.getElementById("hudHpBar").style.width = `${Math.max(0,(state.hp/state.maxHp)*100)}%`;
  document.getElementById("hudMpBar").style.width = `${Math.max(0,(state.mp/state.maxMp)*100)}%`;
  document.getElementById("hudHpText").textContent = `HP ${state.hp}/${state.maxHp}`;
  document.getElementById("hudMpText").textContent = `MP ${state.mp}/${state.maxMp}`;
  document.getElementById("hudGold").textContent = state.gold;
  document.getElementById("hudDay").textContent = state.day;
  if (state.lv >= 5) unlockAch("Lv.5到達");
}

function gainExp(amt) {
  state.exp += amt;
  while (state.exp >= state.lv * 75) {
    state.exp -= state.lv * 75;
    state.lv += 1;
    state.maxHp += 18; state.maxMp += 10;
    state.hp = state.maxHp; state.mp = state.maxMp;
    playSfx(900, 0.25, "sine");
    pushBattleLog(`🎉 レベルアップ！Lv.${state.lv}（${rankName()}）`);
  }
  saveState(); updateHud();
}

document.querySelectorAll(".nav-btn").forEach((b) => {
  b.addEventListener("click", () => {
    unlockAudio();
    currentTab = b.dataset.tab;
    document.querySelectorAll(".nav-btn").forEach((x) => x.classList.toggle("active", x === b));
    document.querySelectorAll(".panel").forEach((p) => p.classList.toggle("active", p.id === `tab-${currentTab}`));
    renderActiveTab();
  });
});

// GARDEN
function renderGarden() {
  const seedBar = document.getElementById("seedBar");
  seedBar.innerHTML = "";
  Object.values(CROPS).forEach((c) => {
    const b = document.createElement("button");
    b.className = `seed-chip ${state.selectedSeed === c.id ? "active" : ""}`;
    b.textContent = `${c.name} ${c.cost}G/${c.days}d`;
    b.onclick = () => { unlockAudio(); state.selectedSeed = c.id; saveState(); renderGarden(); };
    seedBar.appendChild(b);
  });

  const invStrip = document.getElementById("invStrip");
  invStrip.innerHTML = Object.values(CROPS).map((c) => `<span class="inv-chip">${c.name}:${state.inv[c.id]||0}</span>`).join("") + `<span class="inv-chip">回復薬:${state.potions}</span>`;

  const grid = document.getElementById("gardenGrid");
  grid.innerHTML = "";
  state.plots.forEach((plot, idx) => {
    const div = document.createElement("div");
    const crop = plot.crop ? CROPS[plot.crop] : null;
    const ready = crop && plot.days >= crop.days;
    div.className = `plot ${ready ? "ready" : ""}`;
    let label = crop ? crop.name : `区画${idx+1}`;
    let sub = !crop ? "植える" : ready ? "スワイプ収穫！" : `${plot.watered?"💧済":"水やり"} ${plot.days.toFixed(1)}/${crop.days}d`;
    let svg = !crop
      ? `<svg viewBox="0 0 64 40" width="54" height="34"><ellipse cx="32" cy="26" rx="22" ry="9" fill="#523322"/></svg>`
      : ready
      ? `<svg viewBox="0 0 64 42" width="56" height="36"><path d="M32 38 Q24 18 14 10 Q30 16 32 38 Z" fill="${crop.color}"/><path d="M32 38 Q40 16 50 10 Q36 18 32 38 Z" fill="#fff39e"/></svg>`
      : `<svg viewBox="0 0 64 42" width="56" height="36"><path d="M32 38 L32 19" stroke="#57d68d" stroke-width="3.5" stroke-linecap="round"/><circle cx="32" cy="17" r="6" fill="${crop.color}" opacity="0.8"/></svg>`;
    div.innerHTML = `<div class="plot-label">${label}</div>${svg}<div class="plot-stage">${sub}</div>`;

    let sx=0, sy=0;
    div.addEventListener("pointerdown", (e) => { sx=e.clientX; sy=e.clientY; unlockAudio(); });
    div.addEventListener("pointerup", (e) => {
      const dist = Math.hypot(e.clientX-sx, e.clientY-sy);
      if (ready && dist > 14) {
        const gain = crop.yield + (plot.watered ? 1 : 0);
        state.inv[crop.id] = (state.inv[crop.id]||0) + gain;
        state.plots[idx] = { crop: null, days: 0, watered: false };
        state.stats.harvests += 1;
        unlockCodex(crop.name); unlockAch("初収穫");
        playSfx(760, 0.14, "triangle");
        document.getElementById("gardenCaption").textContent = `✨ ${crop.name}を${gain}個スワイプ収穫！`;
        saveState(); renderGarden(); return;
      }
      if (!plot.crop) {
        const seed = CROPS[state.selectedSeed];
        if (state.gold < seed.cost) { document.getElementById("gardenCaption").textContent = "🪙 ゴールド不足！"; return; }
        state.gold -= seed.cost;
        state.plots[idx] = { crop: seed.id, days: 0, watered: false };
        playSfx(440, 0.08, "sine");
        saveState(); updateHud(); renderGarden();
      } else if (!ready && !plot.watered) {
        plot.watered = true; plot.days += 0.5;
        playSfx(620, 0.08, "sine");
        document.getElementById("gardenCaption").textContent = `💧 ${crop.name}に水やり完了！`;
        saveState(); renderGarden();
      } else if (ready) {
        document.getElementById("gardenCaption").textContent = "👆 横にスワイプして収穫しよう！";
      }
    });
    grid.appendChild(div);
  });
}

document.getElementById("btnNextDay").onclick = () => {
  unlockAudio();
  state.day += 1;
  state.plots.forEach((p) => { if (p.crop) { p.days += p.watered ? 1.0 : 0.5; p.watered = false; } });
  state.hp = Math.min(state.maxHp, state.hp + 25);
  state.mp = Math.min(state.maxMp, state.mp + 15);
  playSfx(587, 0.18, "triangle");
  saveState(); updateHud(); renderGarden();
};

// ALCHEMY (2-phase)
function renderAlchemy() {
  const picker = document.getElementById("recipePicker");
  picker.innerHTML = "";
  RECIPES.forEach((r) => {
    const b = document.createElement("button");
    b.className = `recipe-chip ${state.selectedRecipe === r.id ? "active" : ""}`;
    b.textContent = r.name;
    b.onclick = () => { state.selectedRecipe = r.id; saveState(); renderAlchemy(); };
    picker.appendChild(b);
  });
  const r = RECIPES.find((x) => x.id === state.selectedRecipe) || RECIPES[0];
  document.getElementById("selectedSlots").innerHTML = r.ings.map((k) => {
    const have = state.inv[k]||0;
    return `<div class="slot-box" style="border-color:${have>=1?"var(--mint)":"var(--rose)"}">${CROPS[k].name} (x${have})</div>`;
  }).join("");
  document.getElementById("brewPhaseLabel").textContent = r.desc;
}

document.getElementById("btnBrewStart").onclick = () => {
  unlockAudio();
  const r = RECIPES.find((x) => x.id === state.selectedRecipe) || RECIPES[0];
  const need = {};
  r.ings.forEach((k) => need[k] = (need[k]||0)+1);
  for (const [k, v] of Object.entries(need)) {
    if ((state.inv[k]||0) < v) { document.getElementById("alchemyResult").textContent = `素材不足：${CROPS[k].name}`; return; }
  }
  for (const [k, v] of Object.entries(need)) state.inv[k] -= v;
  brew = { phase: 1, progress: 0.05, dir: 1, target: 0.68, win: 0.15 + state.gear.furnaceLv * 0.02, p1Ok: false };
  document.getElementById("btnBrewPulse").classList.remove("hidden");
  document.getElementById("alchemyResult").textContent = "第1共鳴：黄金ゾーンで「共鳴！」を押そう！";
  renderAlchemy();
};

document.getElementById("btnBrewPulse").onclick = () => {
  if (brew.phase === 0) return;
  const hit = Math.abs(brew.progress - brew.target) <= brew.win;
  if (brew.phase === 1) {
    brew.p1Ok = hit;
    brew.phase = 2;
    brew.progress = 0.92; brew.dir = -1; brew.target = 0.32;
    playSfx(hit ? 740 : 310, 0.12, "triangle");
    document.getElementById("alchemyResult").textContent = hit ? "第1共鳴OK！続けて第2共鳴を決めよう！" : "第1共鳴ズレ…第2共鳴で巻き返せ！";
    return;
  }
  const r = RECIPES.find((x) => x.id === state.selectedRecipe) || RECIPES[0];
  brew.phase = 0;
  document.getElementById("btnBrewPulse").classList.add("hidden");
  const rank = (brew.p1Ok && hit) ? "S" : (brew.p1Ok || hit) ? "A" : "C";
  if (rank !== "C") {
    state.stats.brews += 1;
    if (rank === "S") state.stats.sBrews += 1;
    unlockCodex(r.name); unlockAch("初調合");
    const mult = rank === "S" ? 1.5 : 1.0;
    if (r.kind === "heal") state.potions += rank === "S" ? 2 : 1;
    if (r.kind === "bomb") { state.gold += Math.round(55*mult); state.mp = Math.min(state.maxMp, state.mp+20); }
    if (r.kind === "elixir") { state.maxHp += Math.round(18*mult); state.hp += Math.round(18*mult); state.maxMp += 10; }
    if (r.kind === "break") { battle.breakGauge = Math.min(100, battle.breakGauge+45); state.gold += Math.round(40*mult); }
    if (r.kind === "nectar") { state.hp = state.maxHp; state.mp = state.maxMp; state.maxHp += Math.round(25*mult); }
    if (r.kind === "gold") state.gold += Math.round(130*mult);
    if (r.kind === "mp") { state.maxMp += Math.round(18*mult); state.potions += 1; }
    if (r.kind === "core") { state.maxHp += 20; state.maxMp += 12; state.gold += 100; }
    gainExp(rank === "S" ? 45 : 28);
    playSfx(rank === "S" ? 1046 : 784, 0.24, "triangle");
    document.getElementById("alchemyResult").textContent = `✨ [${rank}級]「${r.name}」完成！`;
  } else {
    state.inv[r.ings[0]] = (state.inv[r.ings[0]]||0) + 1;
    playSfx(200, 0.2, "sawtooth");
    document.getElementById("alchemyResult").textContent = `💫 共鳴失敗…${CROPS[r.ings[0]].name}を1つ回収。`;
  }
  saveState(); updateHud(); renderAlchemy();
};

// BATTLE
function renderBattleStageSelect() {
  const w = document.getElementById("stageSelect"); w.innerHTML = "";
  STAGES.forEach((s, i) => {
    const b = document.createElement("button");
    b.className = `stage-pill ${state.stageIdx===i?"active":""}`;
    b.textContent = s.name;
    b.onclick = () => {
      state.stageIdx = i;
      battle.enemyMaxHp = battle.enemyHp = s.hp;
      battle.breakGauge = 0; battle.telegraph = 0;
      pushBattleLog(`「${s.name}」：${s.enemy}出現！`);
      saveState(); renderBattleStageSelect();
    };
    w.appendChild(b);
  });
}
function pushBattleLog(m) {
  battle.log.unshift(m); battle.log = battle.log.slice(0, 7);
  document.getElementById("battleLog").innerHTML = battle.log.map((x)=>`<div>${x}</div>`).join("");
}
function atkPower() {
  const brk = battle.brokenTimer > 0 ? 1.65 : 1.0;
  return Math.round((20 + state.gear.swordLv * 9 + battle.combo * 3) * brk);
}
function addBreak(v) {
  battle.breakGauge += v;
  if (battle.breakGauge >= 100 && battle.brokenTimer <= 0) {
    battle.breakGauge = 0; battle.brokenTimer = 4.5; battle.telegraph = 0;
    state.stats.breaks += 1; unlockAch("初ブレイク");
    playSfx(920, 0.25, "triangle");
    pushBattleLog("💥 BREAK！敵が体勢を崩し、与ダメージ1.65倍！");
  }
}

document.getElementById("btnAtk").onclick = () => {
  unlockAudio();
  const d = atkPower();
  battle.enemyHp = Math.max(0, battle.enemyHp - d);
  battle.combo += 1; state.stats.comboMax = Math.max(state.stats.comboMax, battle.combo);
  battle.playerAnim = 1; battle.flash = 0.4;
  addBreak(18);
  playSfx(520 + battle.combo*30, 0.1, "square");
  pushBattleLog(`🗡️ 連撃 ${d}（${battle.combo}combo）`);
  checkDown();
};
document.getElementById("btnDodge").onclick = () => {
  unlockAudio(); battle.playerAnim = -1;
  if (battle.telegraph >= 0.65) {
    const c = atkPower() + 28;
    battle.enemyHp = Math.max(0, battle.enemyHp - c);
    battle.telegraph = 0; battle.combo += 2;
    state.stats.parries += 1; unlockAch("初パリィ");
    state.mp = Math.min(state.maxMp, state.mp + 12);
    addBreak(32);
    playSfx(1046, 0.2, "triangle");
    pushBattleLog(`⚡ パリィ反撃 ${c}＆MP+12！`);
    checkDown();
  } else {
    battle.shield = 0.65;
    pushBattleLog("🌀 ガード体勢");
  }
};
document.getElementById("btnSkill").onclick = () => {
  unlockAudio();
  if (state.mp < 20) { pushBattleLog("MP不足(20)"); return; }
  state.mp -= 20;
  const d = Math.round(atkPower() * 2.1) + state.gear.charmLv * 14;
  battle.enemyHp = Math.max(0, battle.enemyHp - d);
  battle.enemyAnim = 1; addBreak(35);
  playSfx(820, 0.24, "triangle");
  pushBattleLog(`✨ 調合秘奥 ${d}！`);
  updateHud(); checkDown();
};
document.getElementById("btnHeal").onclick = () => {
  unlockAudio();
  if (state.potions <= 0) { pushBattleLog("回復薬なし（調合で作成）"); return; }
  state.potions -= 1;
  state.hp = Math.min(state.maxHp, state.hp + 75 + state.gear.mantleLv * 8);
  playSfx(660, 0.16, "sine");
  pushBattleLog(`🧪 HP回復（残${state.potions}）`);
  updateHud();
};
function checkDown() {
  if (battle.enemyHp > 0) return;
  const s = STAGES[state.stageIdx];
  state.gold += s.gold;
  state.inv[s.drop] = (state.inv[s.drop]||0) + 1;
  state.stats.wins += 1;
  unlockCodex(s.enemy);
  pushBattleLog(`🏆 ${s.enemy}撃破！+${s.gold}G / ${CROPS[s.drop].name}`);
  gainExp(s.exp);
  battle.enemyHp = battle.enemyMaxHp = s.hp;
  battle.breakGauge = 0; battle.brokenTimer = 0; battle.combo = 0;
  saveState(); updateHud();
}

// GUILD
document.querySelectorAll(".sub-tab").forEach((t) => {
  t.onclick = () => { guildSub = t.dataset.sub; document.querySelectorAll(".sub-tab").forEach((x)=>x.classList.toggle("active",x===t)); renderGuild(); };
});
function renderGuild() {
  const box = document.getElementById("guildContent");
  document.getElementById("guildSummary").textContent = `実績:${state.achievements.length}/${ACHIEVEMENTS.length}`;
  if (guildSub === "forge") {
    const items = [
      { k: "swordLv", name: "錬金剣", d: "連撃＆パリィ火力UP" },
      { k: "furnaceLv", name: "共鳴炉", d: "2段共鳴の判定幅拡大" },
      { k: "charmLv", name: "星辰護符", d: "調合秘奥ダメージUP" },
      { k: "mantleLv", name: "魔導外套", d: "回復薬効果＆被ダメ軽減" }
    ];
    box.innerHTML = `<div class="card-list">${items.map((it)=>{
      const lv = state.gear[it.k], cost = lv * 80;
      return `<div class="info-card"><div><h4>${it.name} Lv.${lv}</h4><p>${it.d}</p></div><button class="small-btn" onclick="upGear('${it.k}',${cost})">強化 ${cost}G</button></div>`;
    }).join("")}</div>`;
  } else if (guildSub === "quests") {
    box.innerHTML = `<div class="card-list">${QUESTS.map((q)=>{
      const v = state.stats[q.stat]||0, done = v>=q.goal, cl = state.claimedQuests.includes(q.id);
      return `<div class="info-card"><div><h4>${q.title} (${Math.min(v,q.goal)}/${q.goal})</h4><p>${q.desc} / +${q.reward}G</p></div><button class="small-btn" ${(!done||cl)?"disabled":""} onclick="clQuest('${q.id}',${q.reward})">${cl?"済":done?"受取":"中"}</button></div>`;
    }).join("")}</div>`;
  } else {
    box.innerHTML = `<div class="card-list">
      <div class="info-card"><div><h4>発見図鑑 (${state.codex.length})</h4><p>${state.codex.join(" / ") || "未発見"}</p></div></div>
      <div class="info-card"><div><h4>実績 (${state.achievements.length}/${ACHIEVEMENTS.length})</h4><p>${state.achievements.join(" / ") || "未解除"}</p></div></div>
    </div>`;
  }
}
window.upGear = (k, cost) => {
  if (state.gold < cost) return;
  state.gold -= cost; state.gear[k] += 1;
  if (state.gear[k] >= 4) unlockAch("装備Lv.4達成");
  playSfx(840, 0.16, "triangle"); saveState(); updateHud(); renderGuild();
};
window.clQuest = (id, rw) => {
  if (state.claimedQuests.includes(id)) return;
  state.claimedQuests.push(id); state.gold += rw;
  playSfx(980, 0.2, "triangle"); saveState(); updateHud(); renderGuild();
};

// CANVASES
function drawGarden(t) {
  const c = document.getElementById("gardenCanvas"), ctx = c.getContext("2d");
  const g = ctx.createLinearGradient(0,0,0,c.height); g.addColorStop(0,"#1c183b"); g.addColorStop(1,"#2a4a5a");
  ctx.fillStyle = g; ctx.fillRect(0,0,c.width,c.height);
  for (let i=0;i<22;i++) {
    ctx.fillStyle = `rgba(255,245,190,${0.3+0.5*Math.sin(t*3+i)})`;
    ctx.beginPath(); ctx.arc((i*41+t*9)%c.width, 12+(i*19)%65, 1.8, 0, Math.PI*2); ctx.fill();
  }
  ctx.fillStyle = "#1f4e3e"; ctx.beginPath(); ctx.moveTo(0,118); ctx.quadraticCurveTo(160,82,300,115); ctx.lineTo(440,104); ctx.lineTo(440,156); ctx.lineTo(0,156); ctx.fill();
  const bob = Math.sin(t*3.2)*3;
  ctx.fillStyle = "#6c5ce7"; ctx.beginPath(); ctx.ellipse(92,126+bob,16,19,0,0,Math.PI*2); ctx.fill();
  ctx.fillStyle = "#ffe2d1"; ctx.beginPath(); ctx.arc(92,104+bob,12,0,Math.PI*2); ctx.fill();
}
function drawAlchemy(t) {
  const c = document.getElementById("alchemyCanvas"), ctx = c.getContext("2d");
  ctx.fillStyle = "#18112a"; ctx.fillRect(0,0,c.width,c.height);
  const cx=c.width/2, cy=130;
  ctx.fillStyle = "#2c2147"; ctx.beginPath(); ctx.ellipse(cx,cy+12,68,42,0,0,Math.PI*2); ctx.fill();
  ctx.strokeStyle = "#f5cc72"; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = brew.phase>0 ? "#ff9f68" : "#5ef2d6";
  ctx.beginPath(); ctx.ellipse(cx,cy-14+Math.sin(t*5)*3,52,14,0,0,Math.PI*2); ctx.fill();
  const bx=40, by=28, bw=c.width-80, bh=18;
  ctx.fillStyle="#0d0918"; ctx.fillRect(bx,by,bw,bh);
  ctx.fillStyle="rgba(245,204,114,0.58)"; ctx.fillRect(bx+(brew.target-brew.win)*bw, by, brew.win*2*bw, bh);
  if (brew.phase>0) {
    brew.progress += brew.dir * (0.012 + brew.phase*0.004) * (1+state.gear.furnaceLv*0.04);
    if (brew.progress>=1){brew.progress=1;brew.dir=-1;} if (brew.progress<=0){brew.progress=0;brew.dir=1;}
  }
  ctx.fillStyle="#fff"; ctx.fillRect(bx+brew.progress*bw-3, by-4, 6, bh+8);
}
function drawBattle(t) {
  const c = document.getElementById("battleCanvas"), ctx = c.getContext("2d");
  const s = STAGES[state.stageIdx];
  const palette = { forest:"#152b2a", ruins:"#1e223d", fire:"#36181c", ice:"#142a3d", abyss:"#2c1328", void:"#190f2b" };
  ctx.fillStyle = palette[s.theme]||"#1a1530"; ctx.fillRect(0,0,c.width,c.height);
  ctx.fillStyle = "rgba(255,255,255,0.08)"; ctx.fillRect(0,186,c.width,50);
  const banner = document.getElementById("telegraphBanner");
  if (currentTab === "battle") {
    if (battle.brokenTimer > 0) {
      battle.brokenTimer = Math.max(0, battle.brokenTimer - 0.016);
      banner.classList.remove("danger");
      banner.textContent = `💥 BREAK中！与ダメ1.65倍（残り${battle.brokenTimer.toFixed(1)}s）`;
    } else {
      battle.telegraph += 0.0068 + state.stageIdx * 0.0016;
      if (battle.telegraph >= 1) {
        battle.telegraph = 0;
        const red = Math.max(0.25, 1 - state.gear.mantleLv*0.06);
        const dmg = Math.round((battle.shield>0 ? s.atk*0.35 : s.atk) * red);
        battle.shield = 0;
        state.hp = Math.max(0, state.hp - dmg);
        playSfx(190, 0.2, "sawtooth");
        pushBattleLog(`💥 ${s.enemy}の攻撃 ${dmg}ダメ！`);
        if (state.hp <= 0) { state.hp = Math.round(state.maxHp*0.65); pushBattleLog("💫 加護でHP65%復帰！"); }
        saveState(); updateHud();
      }
      if (battle.telegraph >= 0.65) { banner.classList.add("danger"); banner.textContent = "🚨 赤枠ピーク！今すぐ「回避/パリィ」！"; }
      else { banner.classList.remove("danger"); banner.textContent = `予備動作 ${Math.round(battle.telegraph*100)}%（65%〜でパリィ）`; }
    }
  }
  battle.playerAnim *= 0.86;
  const hx = 105 + battle.playerAnim*40, hy = 154 + Math.sin(t*4)*3;
  ctx.fillStyle="#7d5fff"; ctx.beginPath(); ctx.ellipse(hx,hy+18,18,21,0,0,Math.PI*2); ctx.fill();
  ctx.fillStyle="#ffe3d3"; ctx.beginPath(); ctx.arc(hx,hy-9,13,0,Math.PI*2); ctx.fill();
  battle.enemyAnim *= 0.86;
  const ex = 325 + battle.enemyAnim*24, ey = 142 + Math.cos(t*2.5)*4;
  ctx.strokeStyle = battle.telegraph>=0.65 ? "#ff4d6d" : "rgba(255,190,110,0.55)";
  ctx.lineWidth = battle.telegraph>=0.65 ? 5 : 2.5;
  ctx.beginPath(); ctx.arc(ex,ey,32+battle.telegraph*34,0,Math.PI*2); ctx.stroke();
  ctx.fillStyle = battle.flash>0 ? "#fff" : "#ff6b8b"; battle.flash = Math.max(0,battle.flash-0.06);
  ctx.beginPath(); ctx.roundRect(ex-36,ey-34,72,68,18); ctx.fill();
  ctx.fillStyle="rgba(0,0,0,0.5)"; ctx.fillRect(ex-50,ey-56,100,9);
  ctx.fillStyle="#ff5c8a"; ctx.fillRect(ex-50,ey-56,100*(battle.enemyHp/battle.enemyMaxHp),9);
  ctx.fillStyle="#5ef2d6"; ctx.fillRect(ex-50,ey-44,100*Math.min(1,battle.breakGauge/100),5);
}

function renderActiveTab() {
  if (currentTab==="garden") renderGarden();
  if (currentTab==="alchemy") renderAlchemy();
  if (currentTab==="battle") renderBattleStageSelect();
  if (currentTab==="guild") renderGuild();
}
function loop(ms) {
  const t = ms/1000;
  if (currentTab==="garden") drawGarden(t);
  if (currentTab==="alchemy") drawAlchemy(t);
  if (currentTab==="battle") drawBattle(t);
  requestAnimationFrame(loop);
}

document.getElementById("btnSound").onclick = () => { soundEnabled=!soundEnabled; document.getElementById("btnSound").textContent=soundEnabled?"🔊":"🔇"; if(bgmAudio)bgmAudio.muted=!soundEnabled; };
document.getElementById("btnSaveInfo").onclick = () => {
  document.getElementById("modalTitle").textContent = "PWA＆セーブ情報";
  document.getElementById("modalBody").innerHTML = `<p>iPhone(Safari): 共有→「ホーム画面に追加」<br>Android(Chrome): メニュー→「アプリをインストール」</p><p>日数: ${state.day} / 発見: ${state.codex.length} / 実績: ${state.achievements.length}</p>`;
  document.getElementById("modal").classList.remove("hidden");
};
document.getElementById("btnCloseModal").onclick = () => document.getElementById("modal").classList.add("hidden");
document.getElementById("btnCloseModal2").onclick = () => document.getElementById("modal").classList.add("hidden");
document.getElementById("btnResetSave").onclick = () => { localStorage.removeItem(STORAGE_KEY); state=defaultState(); battle.enemyHp=battle.enemyMaxHp=STAGES[0].hp; saveState(); updateHud(); renderActiveTab(); document.getElementById("modal").classList.add("hidden"); };
if ("serviceWorker" in navigator) window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(()=>{}));
renderAvatar(); updateHud(); renderActiveTab(); requestAnimationFrame(loop);
