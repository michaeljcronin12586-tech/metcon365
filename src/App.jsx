import { useState, useEffect, useRef, useCallback } from "react";

// ─── METCON DATABASE ──────────────────────────────────────────────────────────
// 365 days of workouts, cycling through categories
// Categories: EMOM, AMRAP, Intervals, For Time, Tabata, Ladder, Circuit
// Equipment: Rower, Bike, KB, Battle Ropes, Sled, BW combinations

const METCONS = [
  // ── EMOM ──────────────────────────────────────────────────────────────────
  { id:1,  name:"Rower Death",          type:"EMOM",     duration:12, equipment:["Rower"],
    description:"Every minute on the minute for 12 minutes",
    rounds: 12,
    work: [{ move:"Row", detail:"250m sprint", rest:"Remainder of minute" }],
    rx:"Target: complete each 250m in 55-60 sec. Leaves 0-5 sec rest. Brutal." },

  { id:2,  name:"KB Complex EMOM",      type:"EMOM",     duration:16, equipment:["Kettlebell"],
    description:"E2MOM (every 2 min) × 8 rounds",
    rounds: 8,
    work: [
      { move:"KB Swing", detail:"15 reps" },
      { move:"KB Goblet Squat", detail:"10 reps" },
      { move:"KB Clean + Press", detail:"5 each side" },
    ],
    rx:"Rest is whatever's left of 2 min. Go heavy on swings — RPE 8." },

  { id:3,  name:"Bike + Battle Rope EMOM", type:"EMOM",  duration:15, equipment:["Bike","Battle Ropes"],
    description:"Alternating EMOM × 15 min",
    rounds: 15,
    work: [
      { move:"Odd minutes", detail:"Bike — max cals" },
      { move:"Even minutes", detail:"Battle ropes — 30 sec alternating waves + 30 sec rest" },
    ],
    rx:"Bike target: 18+ cals/min. Ropes: max intensity first 30 sec." },

  { id:4,  name:"Sled Push EMOM",       type:"EMOM",     duration:10, equipment:["Sled"],
    description:"Every 90 sec × 7 rounds",
    rounds: 7,
    work: [{ move:"Sled Push", detail:"40 yards sprint, moderate load" }],
    rx:"Load: bodyweight on sled. Rest is remaining 90 sec. Pace hard." },

  { id:5,  name:"Pull Push EMOM",       type:"EMOM",     duration:12, equipment:["Rower","Battle Ropes"],
    description:"E2MOM × 6 rounds",
    rounds: 6,
    work: [
      { move:"Row", detail:"20 hard strokes (max power)" },
      { move:"Battle Rope Slams", detail:"20 reps" },
    ],
    rx:"Both movements inside 2 min. Rest what remains. Score: total strokes." },

  { id:6,  name:"KB Snatch EMOM",       type:"EMOM",     duration:14, equipment:["Kettlebell"],
    description:"Every minute × 14 — alternating sides",
    rounds: 14,
    work: [{ move:"KB Snatch", detail:"10 reps each arm (alternating minutes)" }],
    rx:"Use 35-53 lbs. Smooth hip drive — don't muscle it. Rest remainder." },

  { id:7,  name:"Bike Surge EMOM",      type:"EMOM",     duration:20, equipment:["Bike"],
    description:"20 min — odd/even split",
    rounds: 20,
    work: [
      { move:"Odd minutes", detail:"30 sec max sprint + 30 sec easy" },
      { move:"Even minutes", detail:"60 sec moderate pace (Zone 2)" },
    ],
    rx:"Sprint: 100+ RPM. Moderate: 70-80 RPM. Aerobic base builder." },

  // ── AMRAP ─────────────────────────────────────────────────────────────────
  { id:8,  name:"The Furnace",          type:"AMRAP",    duration:15, equipment:["Kettlebell","Rower"],
    description:"As many rounds as possible in 15 min",
    rounds: null,
    work: [
      { move:"Row", detail:"200m" },
      { move:"KB Swing", detail:"15 reps (53 lbs)" },
      { move:"KB Goblet Squat", detail:"10 reps" },
    ],
    rx:"Score: total rounds + reps. Target: 6+ rounds. Rest only when needed." },

  { id:9,  name:"Rope & Breathe",       type:"AMRAP",    duration:12, equipment:["Battle Ropes","Bike"],
    description:"AMRAP 12 min",
    rounds: null,
    work: [
      { move:"Battle Rope Alt Waves", detail:"30 sec" },
      { move:"Bike", detail:"20 cals" },
      { move:"Battle Rope Slams", detail:"10 reps" },
    ],
    rx:"Target: 5+ rounds. No stopping on ropes — drop intensity before stopping." },

  { id:10, name:"Sled + KB",            type:"AMRAP",    duration:16, equipment:["Sled","Kettlebell"],
    description:"AMRAP 16 min",
    rounds: null,
    work: [
      { move:"Sled Push", detail:"20 yards" },
      { move:"Sled Pull (rope)", detail:"20 yards back" },
      { move:"KB Swing", detail:"12 reps" },
      { move:"KB Clean + Press", detail:"8 reps each side" },
    ],
    rx:"Target: 4+ rounds. Load sled at 50% BW. Score: rounds completed." },

  { id:11, name:"Blistering 10",        type:"AMRAP",    duration:10, equipment:["Kettlebell"],
    description:"AMRAP 10 min — pure KB",
    rounds: null,
    work: [
      { move:"KB Swing", detail:"20 reps" },
      { move:"KB Goblet Squat", detail:"15 reps" },
      { move:"KB Push Press", detail:"10 each side" },
      { move:"KB Row", detail:"10 each side" },
    ],
    rx:"Go unbroken as long as possible. Score: rounds + reps." },

  { id:12, name:"Rower AMRAP",          type:"AMRAP",    duration:20, equipment:["Rower"],
    description:"AMRAP 20 min — row-based aerobic monster",
    rounds: null,
    work: [
      { move:"Row", detail:"500m @ 80% effort" },
      { move:"Rest", detail:"90 seconds" },
    ],
    rx:"Track splits. Target: sub-1:55/500m pace. Score: total meters." },

  { id:13, name:"Triple Threat",        type:"AMRAP",    duration:18, equipment:["Rower","KB","Battle Ropes"],
    description:"AMRAP 18 min — all three",
    rounds: null,
    work: [
      { move:"Row", detail:"250m" },
      { move:"KB Swing", detail:"15 reps" },
      { move:"Battle Rope Waves", detail:"30 sec" },
    ],
    rx:"Brutal transition workout. 6+ rounds = elite. No resting between movements." },

  // ── INTERVALS ─────────────────────────────────────────────────────────────
  { id:14, name:"30/30 Bike",           type:"Intervals", duration:16, equipment:["Bike"],
    description:"30 sec max / 30 sec easy × 16 rounds",
    rounds: 16,
    work: [
      { move:"Sprint", detail:"30 sec — absolute max effort" },
      { move:"Easy", detail:"30 sec — near stop, recover" },
    ],
    rx:"Sprint: 110+ RPM or max resistance. Easy: 50 RPM spin. Pure anaerobic." },

  { id:15, name:"Row Intervals",        type:"Intervals", duration:15, equipment:["Rower"],
    description:"500m hard / 2 min rest × 5 rounds",
    rounds: 5,
    work: [
      { move:"Row Hard", detail:"500m — target sub-1:50 pace" },
      { move:"Rest", detail:"2 min — off rower, walk" },
    ],
    rx:"Each interval should feel like a sprint. Splits should stay consistent." },

  { id:16, name:"Sled Sprint Intervals", type:"Intervals", duration:14, equipment:["Sled"],
    description:"40 yard push / walk back × 8 rounds",
    rounds: 8,
    work: [
      { move:"Sled Sprint Push", detail:"40 yards — heavy load (BW on sled)" },
      { move:"Walk back", detail:"40 yards — full recovery" },
    ],
    rx:"Sprint should be RPE 9-10. Load heavy enough that you can't fully sprint — fight it." },

  { id:17, name:"Battle Rope Tabata",   type:"Tabata",   duration:12, equipment:["Battle Ropes"],
    description:"8 rounds Tabata × 3 exercises",
    rounds: 24,
    work: [
      { move:"Exercise 1", detail:"Alternating waves — 20 sec on / 10 sec off × 8" },
      { move:"Exercise 2", detail:"Slams — 20 sec on / 10 sec off × 8" },
      { move:"Exercise 3", detail:"Lateral waves — 20 sec on / 10 sec off × 8" },
    ],
    rx:"Max intensity every 20 sec. Score: total reps each exercise." },

  { id:18, name:"KB Tabata",            type:"Tabata",   duration:12, equipment:["Kettlebell"],
    description:"4 exercises × 8 rounds each (20/10)",
    rounds: 32,
    work: [
      { move:"KB Swing", detail:"20 sec max reps / 10 sec rest × 8" },
      { move:"KB Goblet Squat", detail:"20 sec max reps / 10 sec rest × 8" },
      { move:"KB Push Press (L)", detail:"20 sec / 10 sec × 8" },
      { move:"KB Push Press (R)", detail:"20 sec / 10 sec × 8" },
    ],
    rx:"4 min per exercise. No rest between exercises — only the 10 sec built in." },

  { id:19, name:"Mixed Modal Intervals", type:"Intervals", duration:20, equipment:["Rower","Bike","KB"],
    description:"4 min on / 1 min rest × 4 rounds (rotate equipment)",
    rounds: 4,
    work: [
      { move:"Round 1", detail:"Rower — max cals in 4 min" },
      { move:"Round 2", detail:"Bike — max cals in 4 min" },
      { move:"Round 3", detail:"KB Complex — swings + cleans in 4 min" },
      { move:"Round 4", detail:"Choice — go hardest on your weakest modality" },
    ],
    rx:"1 min full rest between rounds. Score: cals each modality." },

  { id:20, name:"5-Minute Hell",        type:"Intervals", duration:15, equipment:["Rower","Battle Ropes"],
    description:"5 min max effort / 2 min rest × 3 rounds",
    rounds: 3,
    work: [
      { move:"Round 1", detail:"Row — max meters in 5 min" },
      { move:"Round 2", detail:"Battle Ropes — max continuous work in 5 min" },
      { move:"Round 3", detail:"Alternate rower 30s / ropes 30s — 5 min" },
    ],
    rx:"RPE 9 each round. 2 min rest is mandatory — use it all." },

  // ── FOR TIME ───────────────────────────────────────────────────────────────
  { id:21, name:"1000m Row For Time",   type:"For Time",  duration:10, equipment:["Rower"],
    description:"1000m row — fastest possible time",
    rounds: 1,
    work: [{ move:"Row", detail:"1000m — all out, record time" }],
    rx:"Target: sub-3:40. Pacing: go out at race pace, hold it. Don't die early." },

  { id:22, name:"KB Death March",       type:"For Time",  duration:15, equipment:["Kettlebell"],
    description:"Complete for time",
    rounds: 1,
    work: [
      { move:"KB Swing", detail:"50 reps" },
      { move:"KB Goblet Squat", detail:"40 reps" },
      { move:"KB Clean + Press", detail:"30 reps (15 each)" },
      { move:"KB Row", detail:"20 reps each side" },
      { move:"KB Swing", detail:"10 reps — finish strong" },
    ],
    rx:"Target: sub-12 min. Go unbroken on first swing set if possible." },

  { id:23, name:"500m Repeats",         type:"For Time",  duration:18, equipment:["Rower"],
    description:"5 × 500m — record each split",
    rounds: 5,
    work: [{ move:"Row 500m", detail:"Max effort — rest 90 sec between" }],
    rx:"All splits within 5 sec of each other = consistent pacing. Score: total time." },

  { id:24, name:"Sled Chipper",         type:"For Time",  duration:16, equipment:["Sled","Kettlebell"],
    description:"Complete for time",
    rounds: 1,
    work: [
      { move:"Sled Push", detail:"4 × 40 yards (no rest)" },
      { move:"KB Swing", detail:"40 reps" },
      { move:"Sled Pull", detail:"4 × 40 yards" },
      { move:"KB Goblet Squat", detail:"30 reps" },
    ],
    rx:"Target: sub-14 min. Chip through it — don't stop on KB movements." },

  { id:25, name:"Bike + KB Chipper",    type:"For Time",  duration:20, equipment:["Bike","Kettlebell"],
    description:"Complete for time",
    rounds: 1,
    work: [
      { move:"Bike", detail:"50 cals" },
      { move:"KB Swing", detail:"50 reps" },
      { move:"Bike", detail:"40 cals" },
      { move:"KB Clean + Press", detail:"20 each side" },
      { move:"Bike", detail:"30 cals" },
      { move:"KB Goblet Squat", detail:"30 reps" },
    ],
    rx:"Target: sub-18 min. Bike pace: 1000+ watts on sprints." },

  // ── LADDER ─────────────────────────────────────────────────────────────────
  { id:26, name:"KB Swing Ladder",      type:"Ladder",   duration:12, equipment:["Kettlebell"],
    description:"Ascending/descending ladder",
    rounds: null,
    work: [{ move:"KB Swing", detail:"5-10-15-20-15-10-5 reps, 30 sec rest between rungs" }],
    rx:"Heavy KB. Rest exactly 30 sec between sets. Total: 80 reps." },

  { id:27, name:"Row / Rope Ladder",    type:"Ladder",   duration:15, equipment:["Rower","Battle Ropes"],
    description:"Calorie ladder on bike/rower + ropes",
    rounds: null,
    work: [
      { move:"Row", detail:"5 cals → ropes 10 sec → 10 cals → ropes 20 sec → 15 cals → ropes 30 sec → back down" },
    ],
    rx:"No rest between transitions. Score: time to complete full ladder." },

  { id:28, name:"Sled Load Ladder",     type:"Ladder",   duration:16, equipment:["Sled"],
    description:"Add weight each round, same distance",
    rounds: 6,
    work: [
      { move:"Round 1-2", detail:"40 yards @ 50% BW — sprint" },
      { move:"Round 3-4", detail:"40 yards @ 75% BW — push" },
      { move:"Round 5-6", detail:"40 yards @ 100% BW — grind" },
    ],
    rx:"90 sec rest between pushes. Each round should feel harder. Score: time per round." },

  // ── CIRCUIT ────────────────────────────────────────────────────────────────
  { id:29, name:"Full Gym Circuit",     type:"Circuit",  duration:18, equipment:["Rower","KB","Battle Ropes","Sled"],
    description:"4 stations × 45 sec work / 15 sec transition × 4 rounds",
    rounds: 4,
    work: [
      { move:"Station 1", detail:"Row — max cals (45 sec)" },
      { move:"Station 2", detail:"KB Swing — max reps (45 sec)" },
      { move:"Station 3", detail:"Battle Ropes — alternating waves (45 sec)" },
      { move:"Station 4", detail:"Sled Push — 20 yards and back (45 sec)" },
    ],
    rx:"15 sec to transition. 2 min rest between rounds. Score: total cals + reps." },

  { id:30, name:"Push/Pull/Hinge",      type:"Circuit",  duration:15, equipment:["Rower","KB","Battle Ropes"],
    description:"3 rounds of push/pull/hinge circuit",
    rounds: 3,
    work: [
      { move:"Battle Rope Slams (Push)", detail:"20 reps" },
      { move:"Row (Pull)", detail:"250m hard" },
      { move:"KB Swing (Hinge)", detail:"20 reps" },
    ],
    rx:"No rest within a round. 90 sec rest between rounds. Total: 9 sets." },

  { id:31, name:"Metabolic Finisher",   type:"Circuit",  duration:10, equipment:["Bike","KB"],
    description:"10 min — go until you can't",
    rounds: null,
    work: [
      { move:"Bike", detail:"10 cals sprint" },
      { move:"KB Swing", detail:"10 reps" },
      { move:"KB Goblet Squat", detail:"10 reps" },
      { move:"Bike", detail:"10 cals sprint" },
    ],
    rx:"This is a finisher — use after lifting. Target: 4+ rounds in 10 min." },

  { id:32, name:"Zone 2 + Strength",    type:"Circuit",  duration:20, equipment:["Bike","KB"],
    description:"Aerobic base — 20 min steady state with KB breaks",
    rounds: 4,
    work: [
      { move:"Bike Zone 2", detail:"4 min @ 65-70% max HR (can hold conversation)" },
      { move:"KB Carry", detail:"1 min farmer carry — heavy, both hands" },
    ],
    rx:"Keep HR 130-145 throughout. This builds the aerobic base that fuels everything else." },

  { id:33, name:"Deck of Cards",        type:"Circuit",  duration:15, equipment:["KB","Battle Ropes"],
    description:"Random order — keep moving for 15 min",
    rounds: null,
    work: [
      { move:"Hearts", detail:"KB Swings (suit value = reps)" },
      { move:"Diamonds", detail:"Battle Rope Waves (value × 2 sec)" },
      { move:"Clubs", detail:"KB Goblet Squats (value = reps)" },
      { move:"Spades", detail:"KB Push Press (value = reps each side)" },
    ],
    rx:"Use a deck of cards, flip one per round. Face cards = 10. Aces = 11." },

  { id:34, name:"Death by Cals",        type:"EMOM",     duration:15, equipment:["Bike"],
    description:"Death by calories — minute 1: 3 cals, add 1 each minute",
    rounds: 15,
    work: [{ move:"Bike", detail:"Min 1: 3 cals | Min 2: 4 cals | Continue until you can't complete in time" }],
    rx:"When you fail to hit the target, do max cals for remaining minutes. Record which minute you failed." },

  { id:35, name:"Turkish Get-Up EMOM",  type:"EMOM",     duration:10, equipment:["Kettlebell"],
    description:"EMOM × 10 — one TGU per minute each side",
    rounds: 10,
    work: [
      { move:"Odd minutes", detail:"Turkish Get-Up — Left side (1 rep, controlled)" },
      { move:"Even minutes", detail:"Turkish Get-Up — Right side (1 rep, controlled)" },
    ],
    rx:"Heavy as possible with perfect form. This is skill + conditioning. 35-53 lbs target." },

  { id:36, name:"Rowing Pyramid",       type:"For Time",  duration:18, equipment:["Rower"],
    description:"Row pyramid — ascending then descending",
    rounds: 1,
    work: [{ move:"Row", detail:"100m-200m-300m-400m-300m-200m-100m (60 sec rest between)" }],
    rx:"Each piece at race pace. Total ~1600m. Record each split. Rest exactly 60 sec." },
];

// Generate 365 days by cycling through the 36 metcons with variations
function getMetConForDay(dayNum) {
  const idx = (dayNum - 1) % METCONS.length;
  return METCONS[idx];
}

function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
}

function getDayNum() {
  const start = new Date("2025-01-01");
  const now = new Date();
  return Math.floor((now - start) / (1000*60*60*24)) + 1;
}

const TYPE_COLORS = {
  "EMOM":     "#00E5A0",
  "AMRAP":    "#FF6B6B",
  "Intervals":"#FFD93D",
  "Tabata":   "#FF9A3C",
  "For Time": "#4FACFE",
  "Ladder":   "#C471ED",
  "Circuit":  "#FF6B9D",
};

const LS = {
  get: (k) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : null; } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [view, setView] = useState("home"); // home | timer | history
  const [completed, setCompleted] = useState(() => LS.get("metcon_completed") || {});
  const [skipped, setSkipped] = useState(() => LS.get("metcon_skipped") || {});

  const dayNum = getDayNum();
  const todayMetcon = getMetConForDay(dayNum);
  const todayDone = completed[todayKey()];
  const todaySkipped = skipped[todayKey()];
  const color = TYPE_COLORS[todayMetcon.type] || "#00E5A0";

  const markDone = () => {
    const next = { ...completed, [todayKey()]: { metcon: todayMetcon.id, ts: Date.now() } };
    setCompleted(next);
    LS.set("metcon_completed", next);
  };

  const markSkipped = () => {
    const next = { ...skipped, [todayKey()]: true };
    setSkipped(next);
    LS.set("metcon_skipped", next);
  };

  if (view === "timer") return <TimerView metcon={todayMetcon} onBack={() => setView("home")} onDone={() => { markDone(); setView("home"); }} />;
  if (view === "history") return <HistoryView completed={completed} skipped={skipped} onBack={() => setView("home")} />;

  return (
    <div style={S.app}>
      {/* Header */}
      <div style={S.header}>
        <div style={S.headerRow}>
          <div>
            <div style={S.logo}>MET<span style={{ color }}>CON</span></div>
            <div style={S.sub}>Daily Conditioning · Full Gym · Optional</div>
          </div>
          <button onClick={() => setView("history")} style={S.histBtn}>📋 Log</button>
        </div>
      </div>

      {/* Day badge */}
      <div style={S.dayBadge}>
        <div style={{ ...S.dayNum, color }}>DAY {dayNum}</div>
        <div style={S.dateStr}>{new Date().toLocaleDateString("en-US", { weekday:"long", month:"long", day:"numeric" })}</div>
      </div>

      {/* Today's MetCon Card */}
      <div style={{ ...S.mainCard, borderColor: color + "55", background: color + "08" }}>
        {/* Type + Duration */}
        <div style={S.cardTop}>
          <div style={{ ...S.typeBadge, background: color + "20", color, borderColor: color + "44" }}>
            {todayMetcon.type}
          </div>
          <div style={S.duration}>⏱ {todayMetcon.duration} MIN</div>
          <div style={S.equipRow}>
            {todayMetcon.equipment.map(e => (
              <span key={e} style={S.equipTag}>{e}</span>
            ))}
          </div>
        </div>

        <div style={{ ...S.metconName, color }}>{todayMetcon.name}</div>
        <div style={S.metconDesc}>{todayMetcon.description}</div>

        {/* Movements */}
        <div style={S.movementList}>
          {todayMetcon.work.map((w, i) => (
            <div key={i} style={S.movement}>
              <div style={{ ...S.moveDot, background: color }} />
              <div>
                <div style={S.moveName}>{w.move}</div>
                <div style={S.moveDetail}>{w.detail}</div>
                {w.rest && <div style={S.moveRest}>↪ {w.rest}</div>}
              </div>
            </div>
          ))}
        </div>

        {/* RX note */}
        <div style={{ ...S.rxBox, borderColor: color + "33" }}>
          <div style={{ ...S.rxLabel, color }}>RX NOTES</div>
          <div style={S.rxText}>{todayMetcon.rx}</div>
        </div>
      </div>

      {/* Action Buttons */}
      {!todayDone && !todaySkipped ? (
        <div style={S.actionRow}>
          <button onClick={() => setView("timer")} style={{ ...S.goBtn, background: color }}>
            🔥 Start Workout
          </button>
          <button onClick={markSkipped} style={S.skipBtn}>
            Skip Today
          </button>
        </div>
      ) : todayDone ? (
        <div style={{ ...S.doneCard, borderColor: color + "55" }}>
          <div style={{ ...S.doneCheck, color }}>✓</div>
          <div style={S.doneText}>Done for today</div>
          <div style={S.doneTime}>Completed at {new Date(todayDone.ts).toLocaleTimeString("en-US", { hour:"numeric", minute:"2-digit" })}</div>
        </div>
      ) : (
        <div style={S.skippedCard}>
          <div style={S.skippedText}>Skipped today — come back tomorrow 💪</div>
          <button onClick={() => { const s = { ...skipped }; delete s[todayKey()]; setSkipped(s); LS.set("metcon_skipped", s); }} style={S.undoBtn}>
            Undo — I'll do it
          </button>
        </div>
      )}

      {/* Streak */}
      <StreakBar completed={completed} skipped={skipped} color={color} />

      {/* Upcoming preview */}
      <div style={S.upcomingSection}>
        <div style={S.upcomingTitle}>COMING UP</div>
        {[1,2,3].map(offset => {
          const mc = getMetConForDay(dayNum + offset);
          const c2 = TYPE_COLORS[mc.type] || "#00E5A0";
          return (
            <div key={offset} style={S.upcomingRow}>
              <div style={{ ...S.upcomingDay, color: c2 }}>+{offset}d</div>
              <div style={{ ...S.upcomingType, background: c2+"15", color: c2 }}>{mc.type}</div>
              <div style={S.upcomingName}>{mc.name}</div>
              <div style={S.upcomingDur}>{mc.duration}m</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── STREAK BAR ───────────────────────────────────────────────────────────────
function StreakBar({ completed, skipped, color }) {
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const key = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
    const isToday = i === 6;
    const done = !!completed[key];
    const skip = !!skipped[key];
    return { key, isToday, done, skip, label: d.toLocaleDateString("en-US",{weekday:"short"}).slice(0,2).toUpperCase() };
  });

  const streak = (() => {
    let s = 0;
    for (let i = days.length - 1; i >= 0; i--) {
      if (days[i].done) s++;
      else if (days[i].isToday) continue;
      else break;
    }
    return s;
  })();

  return (
    <div style={S.streakSection}>
      <div style={S.streakRow}>
        <div style={S.streakLabel}>LAST 7 DAYS</div>
        <div style={{ fontSize:12, color, fontWeight:700 }}>{streak} day streak 🔥</div>
      </div>
      <div style={S.streakDots}>
        {days.map(d => (
          <div key={d.key} style={{ alignItems:"center", display:"flex", flexDirection:"column", gap:4 }}>
            <div style={{
              width: 32, height: 32, borderRadius:"50%",
              background: d.done ? color : d.skip ? "#1a1a1f" : d.isToday ? color+"22" : "#0f0f12",
              border: `2px solid ${d.done ? color : d.isToday ? color+"66" : "#1a1a1f"}`,
              display:"flex", alignItems:"center", justifyContent:"center",
              fontSize: 14,
            }}>
              {d.done ? "✓" : d.skip ? "—" : ""}
            </div>
            <div style={{ fontSize:8, color: d.isToday ? color : "#333", letterSpacing:0.5 }}>{d.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── TIMER VIEW ───────────────────────────────────────────────────────────────
function TimerView({ metcon, onBack, onDone }) {
  const color = TYPE_COLORS[metcon.type] || "#00E5A0";
  const totalSec = metcon.duration * 60;
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const [intervalSec, setIntervalSec] = useState(0); // for interval timer
  const [intervalMode, setIntervalMode] = useState("work"); // work | rest
  const intervalRef = useRef(null);

  // Interval presets for EMOM/Tabata/Intervals
  const isIntervalType = ["EMOM","Tabata","Intervals"].includes(metcon.type);
  const workDuration = metcon.type === "Tabata" ? 20 : metcon.type === "EMOM" ? 60 : 30;
  const restDuration = metcon.type === "Tabata" ? 10 : metcon.type === "EMOM" ? 0 : 30;

  useEffect(() => {
    if (running && !done) {
      intervalRef.current = setInterval(() => {
        setElapsed(prev => {
          if (prev >= totalSec - 1) {
            clearInterval(intervalRef.current);
            setDone(true);
            setRunning(false);
            return totalSec;
          }
          return prev + 1;
        });
        if (isIntervalType) {
          setIntervalSec(prev => {
            const cycleDur = workDuration + restDuration;
            const posInCycle = (prev + 1) % cycleDur;
            const newMode = posInCycle < workDuration ? "work" : "rest";
            setIntervalMode(newMode);
            return prev + 1;
          });
        }
      }, 1000);
    }
    return () => clearInterval(intervalRef.current);
  }, [running, done, totalSec, isIntervalType, workDuration, restDuration]);

  const remaining = totalSec - elapsed;
  const mins = Math.floor(remaining / 60);
  const secs = remaining % 60;
  const pct = elapsed / totalSec;

  const cyclePos = isIntervalType ? intervalSec % (workDuration + restDuration) : 0;
  const intervalRemaining = intervalMode === "work"
    ? workDuration - cyclePos
    : (workDuration + restDuration) - cyclePos;

  const currentRound = isIntervalType ? Math.floor(intervalSec / (workDuration + restDuration)) + 1 : null;

  return (
    <div style={{ ...S.app, display:"flex", flexDirection:"column" }}>
      <div style={{ ...S.workoutHeader, borderBottomColor: color }}>
        <button onClick={onBack} style={S.backBtn}>← Back</button>
        <div style={{ flex:1, textAlign:"center" }}>
          <div style={{ fontSize:9, letterSpacing:3, color, fontWeight:700 }}>{metcon.type}</div>
          <div style={{ fontSize:16, fontWeight:700, color:"#fff" }}>{metcon.name}</div>
        </div>
        <div style={{ width:50 }} />
      </div>

      {/* Main Timer */}
      <div style={S.timerSection}>
        <div style={{ position:"relative", width:220, height:220, margin:"0 auto" }}>
          <svg width={220} height={220} style={{ transform:"rotate(-90deg)" }}>
            <circle cx={110} cy={110} r={95} fill="none" stroke="#1a1a1f" strokeWidth={12} />
            <circle cx={110} cy={110} r={95} fill="none"
              stroke={done ? "#00E5A0" : color}
              strokeWidth={12}
              strokeDasharray={`${pct * 2 * Math.PI * 95} ${2 * Math.PI * 95}`}
              strokeLinecap="round"
              style={{ transition:"stroke-dasharray 0.5s" }} />
          </svg>
          <div style={{ position:"absolute", inset:0, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center" }}>
            {done ? (
              <>
                <div style={{ fontSize:48, color:"#00E5A0" }}>✓</div>
                <div style={{ fontSize:14, color:"#00E5A0", fontWeight:700 }}>DONE!</div>
              </>
            ) : (
              <>
                <div style={{ fontSize:52, fontWeight:700, color, lineHeight:1, letterSpacing:-2 }}>
                  {String(mins).padStart(2,"0")}:{String(secs).padStart(2,"0")}
                </div>
                <div style={{ fontSize:11, color:"#444", letterSpacing:2 }}>REMAINING</div>
              </>
            )}
          </div>
        </div>

        {/* Interval indicator */}
        {isIntervalType && running && !done && (
          <div style={{ ...S.intervalBadge, background: intervalMode==="work" ? color+"20" : "#1a1a1f", borderColor: intervalMode==="work" ? color : "#333" }}>
            <div style={{ ...S.intervalMode, color: intervalMode==="work" ? color : "#888" }}>
              {intervalMode === "work" ? "⚡ WORK" : "💨 REST"}
            </div>
            <div style={{ fontSize:28, fontWeight:700, color: intervalMode==="work" ? color : "#555", lineHeight:1 }}>
              {intervalRemaining}s
            </div>
            {currentRound && (
              <div style={{ fontSize:10, color:"#444", letterSpacing:2 }}>ROUND {currentRound}</div>
            )}
          </div>
        )}

        {/* Controls */}
        <div style={S.timerControls}>
          {!done ? (
            <>
              <button onClick={() => setRunning(r => !r)}
                style={{ ...S.playBtn, background: running ? "#1a1a1f" : color, color: running ? color : "#000", borderColor: color }}>
                {running ? "⏸ Pause" : elapsed === 0 ? "▶ Start" : "▶ Resume"}
              </button>
              <button onClick={() => { setElapsed(0); setIntervalSec(0); setRunning(false); setIntervalMode("work"); }} style={S.resetBtn}>
                ↺ Reset
              </button>
            </>
          ) : (
            <button onClick={onDone} style={{ ...S.playBtn, background:"#00E5A0", color:"#000", borderColor:"#00E5A0", width:"100%" }}>
              ✓ Mark Complete & Exit
            </button>
          )}
        </div>
      </div>

      {/* Workout reference */}
      <div style={S.timerRef}>
        <div style={{ fontSize:9, color:"#333", letterSpacing:3, marginBottom:10 }}>WORKOUT REFERENCE</div>
        {metcon.work.map((w, i) => (
          <div key={i} style={S.timerMove}>
            <div style={{ ...S.moveDot, background: color, flexShrink:0 }} />
            <div>
              <div style={{ fontSize:13, color:"#ccc", fontWeight:600 }}>{w.move}</div>
              <div style={{ fontSize:11, color:"#555" }}>{w.detail}</div>
            </div>
          </div>
        ))}
        <div style={{ ...S.rxBox, borderColor: color+"22", marginTop:12 }}>
          <div style={{ ...S.rxLabel, color }}>RX</div>
          <div style={S.rxText}>{metcon.rx}</div>
        </div>
      </div>
    </div>
  );
}

// ─── HISTORY VIEW ─────────────────────────────────────────────────────────────
function HistoryView({ completed, skipped, onBack }) {
  const totalDone = Object.keys(completed).length;
  const totalSkipped = Object.keys(skipped).length;
  const streak = (() => {
    let s = 0;
    const d = new Date();
    for (let i = 0; i < 365; i++) {
      const key = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
      if (completed[key]) s++;
      else if (key === todayKey()) { d.setDate(d.getDate()-1); continue; }
      else break;
      d.setDate(d.getDate()-1);
    }
    return s;
  })();

  const last14 = Array.from({ length: 14 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (13 - i));
    const key = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
    const done = !!completed[key];
    const skip = !!skipped[key];
    const isToday = key === todayKey();
    return { key, done, skip, isToday, day: d.getDate(), label: d.toLocaleDateString("en-US",{weekday:"short"}).slice(0,1) };
  });

  return (
    <div style={S.app}>
      <div style={{ ...S.workoutHeader, borderBottomColor:"#FFD93D" }}>
        <button onClick={onBack} style={S.backBtn}>← Back</button>
        <div style={{ flex:1, textAlign:"center" }}>
          <div style={{ fontSize:9, letterSpacing:3, color:"#FFD93D", fontWeight:700 }}>WORKOUT LOG</div>
          <div style={{ fontSize:16, fontWeight:700, color:"#fff" }}>Your History</div>
        </div>
        <div style={{ width:50 }} />
      </div>

      {/* Stats */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:8, padding:"16px 12px 8px" }}>
        {[
          { label:"Streak", val:`${streak}🔥`, color:"#FF6B6B" },
          { label:"Completed", val:totalDone, color:"#00E5A0" },
          { label:"Skipped", val:totalSkipped, color:"#555" },
        ].map(({ label, val, color }) => (
          <div key={label} style={{ background:"#0f0f12", border:"1px solid #1e1e24", borderRadius:12, padding:"14px 8px", textAlign:"center" }}>
            <div style={{ fontSize:22, fontWeight:700, color }}>{val}</div>
            <div style={{ fontSize:9, color:"#444", letterSpacing:1, marginTop:3 }}>{label}</div>
          </div>
        ))}
      </div>

      {/* 14-day grid */}
      <div style={{ padding:"8px 16px 0", fontSize:9, color:"#333", letterSpacing:2 }}>LAST 14 DAYS</div>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(7,1fr)", gap:6, padding:"8px 12px 16px" }}>
        {last14.map((d, i) => (
          <div key={d.key} style={{ textAlign:"center" }}>
            <div style={{ width:"100%", aspectRatio:1, borderRadius:8,
              background: d.done ? "#00E5A0" : d.skip ? "#1a1a1f" : "#0f0f12",
              border:`2px solid ${d.done ? "#00E5A0" : d.isToday ? "#FFD93D66" : "#1a1a1f"}`,
              display:"flex", alignItems:"center", justifyContent:"center",
              fontSize:14, color: d.done ? "#000" : "#333", fontWeight:700,
            }}>
              {d.done ? "✓" : d.skip ? "—" : d.day}
            </div>
            <div style={{ fontSize:8, color: d.isToday ? "#FFD93D" : "#2a2a2f", marginTop:3 }}>{d.label}</div>
          </div>
        ))}
      </div>

      {/* Recent sessions */}
      <div style={{ padding:"0 16px 8px", fontSize:9, color:"#333", letterSpacing:2 }}>RECENT SESSIONS</div>
      <div style={{ padding:"0 12px 40px", display:"flex", flexDirection:"column", gap:6 }}>
        {Object.entries(completed).sort((a,b) => b[1].ts - a[1].ts).slice(0, 10).map(([date, data]) => {
          const mc = METCONS.find(m => m.id === data.metcon) || METCONS[0];
          const c = TYPE_COLORS[mc.type] || "#00E5A0";
          return (
            <div key={date} style={{ background:"#0f0f12", border:`1px solid ${c}22`, borderLeft:`3px solid ${c}`, borderRadius:"0 10px 10px 0", padding:"10px 14px", display:"flex", alignItems:"center", gap:12 }}>
              <div>
                <div style={{ fontSize:9, color: c, letterSpacing:2, fontWeight:700 }}>{mc.type}</div>
                <div style={{ fontSize:14, color:"#ddd", fontWeight:600 }}>{mc.name}</div>
                <div style={{ fontSize:10, color:"#444", marginTop:2 }}>{new Date(date.replace(/-/g,'/')).toLocaleDateString("en-US",{weekday:"short",month:"short",day:"numeric"})}</div>
              </div>
              <div style={{ marginLeft:"auto", fontSize:11, color:"#555" }}>{mc.duration} min</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── STYLES ───────────────────────────────────────────────────────────────────
const S = {
  app: { background:"#080809", minHeight:"100vh", color:"#e8e8e8", fontFamily:"'DM Mono','Fira Code','Courier New',monospace", maxWidth:520, margin:"0 auto", paddingBottom:60 },
  header: { padding:"18px 16px 14px", borderBottom:"1px solid #111" },
  headerRow: { display:"flex", justifyContent:"space-between", alignItems:"center" },
  logo: { fontSize:26, fontWeight:700, letterSpacing:4, color:"#fff" },
  sub: { fontSize:10, color:"#2a2a2f", letterSpacing:2, marginTop:2 },
  histBtn: { background:"#0f0f12", border:"1px solid #1e1e24", color:"#555", padding:"8px 12px", borderRadius:8, cursor:"pointer", fontSize:13, fontFamily:"inherit" },
  dayBadge: { padding:"12px 16px 8px", display:"flex", alignItems:"baseline", gap:12 },
  dayNum: { fontSize:11, fontWeight:700, letterSpacing:3 },
  dateStr: { fontSize:13, color:"#333" },
  mainCard: { margin:"0 12px 16px", border:"1px solid", borderRadius:14, padding:"18px 16px" },
  cardTop: { display:"flex", alignItems:"center", gap:8, marginBottom:14, flexWrap:"wrap" },
  typeBadge: { border:"1px solid", borderRadius:20, padding:"4px 12px", fontSize:11, fontWeight:700, letterSpacing:1 },
  duration: { fontSize:11, color:"#555", letterSpacing:1 },
  equipRow: { display:"flex", gap:5, flexWrap:"wrap" },
  equipTag: { background:"#111", border:"1px solid #1e1e24", borderRadius:4, padding:"2px 8px", fontSize:10, color:"#444" },
  metconName: { fontSize:22, fontWeight:700, marginBottom:6, lineHeight:1.2 },
  metconDesc: { fontSize:12, color:"#555", marginBottom:14, lineHeight:1.6 },
  movementList: { display:"flex", flexDirection:"column", gap:10, marginBottom:14 },
  movement: { display:"flex", gap:10, alignItems:"flex-start" },
  moveDot: { width:6, height:6, borderRadius:"50%", marginTop:6, flexShrink:0 },
  moveName: { fontSize:13, fontWeight:700, color:"#ddd", marginBottom:2 },
  moveDetail: { fontSize:12, color:"#666" },
  moveRest: { fontSize:11, color:"#444", fontStyle:"italic" },
  rxBox: { background:"#0a0a0b", border:"1px solid", borderRadius:8, padding:"10px 12px" },
  rxLabel: { fontSize:9, letterSpacing:3, fontWeight:700, marginBottom:4 },
  rxText: { fontSize:11, color:"#555", lineHeight:1.7 },
  actionRow: { padding:"0 12px 16px", display:"flex", gap:10 },
  goBtn: { flex:3, border:"none", color:"#000", fontWeight:700, padding:"16px", borderRadius:12, cursor:"pointer", fontSize:16, fontFamily:"inherit" },
  skipBtn: { flex:1, background:"#0f0f12", border:"1px solid #1e1e24", color:"#444", padding:"16px 10px", borderRadius:12, cursor:"pointer", fontSize:12, fontFamily:"inherit" },
  doneCard: { margin:"0 12px 16px", border:"1px solid", borderRadius:12, padding:"20px", textAlign:"center" },
  doneCheck: { fontSize:40, marginBottom:4 },
  doneText: { fontSize:16, fontWeight:700, color:"#fff" },
  doneTime: { fontSize:11, color:"#444", marginTop:4 },
  skippedCard: { margin:"0 12px 16px", background:"#0f0f12", border:"1px solid #1e1e24", borderRadius:12, padding:"16px", textAlign:"center" },
  skippedText: { fontSize:13, color:"#444", marginBottom:10 },
  undoBtn: { background:"none", border:"1px solid #333", color:"#666", padding:"8px 16px", borderRadius:8, cursor:"pointer", fontSize:12, fontFamily:"inherit" },
  streakSection: { padding:"0 16px 16px" },
  streakRow: { display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:10 },
  streakLabel: { fontSize:9, color:"#2a2a2f", letterSpacing:3 },
  streakDots: { display:"flex", justifyContent:"space-between" },
  upcomingSection: { padding:"0 16px 16px" },
  upcomingTitle: { fontSize:9, color:"#2a2a2f", letterSpacing:3, marginBottom:10 },
  upcomingRow: { display:"flex", alignItems:"center", gap:8, padding:"10px 0", borderTop:"1px solid #0f0f12" },
  upcomingDay: { fontSize:11, fontWeight:700, width:28, letterSpacing:1 },
  upcomingType: { fontSize:9, padding:"3px 8px", borderRadius:10, letterSpacing:1, fontWeight:700, whiteSpace:"nowrap" },
  upcomingName: { flex:1, fontSize:13, color:"#888" },
  upcomingDur: { fontSize:11, color:"#333" },
  workoutHeader: { display:"flex", alignItems:"center", gap:12, padding:"14px 14px", borderBottom:"1px solid", position:"sticky", top:0, background:"#080809", zIndex:10 },
  backBtn: { background:"none", border:"none", color:"#555", cursor:"pointer", fontSize:14, padding:"6px 0", fontFamily:"inherit" },
  timerSection: { padding:"24px 20px", display:"flex", flexDirection:"column", alignItems:"center", gap:20 },
  intervalBadge: { border:"1px solid", borderRadius:14, padding:"14px 24px", textAlign:"center", minWidth:160 },
  intervalMode: { fontSize:10, letterSpacing:3, fontWeight:700, marginBottom:4 },
  timerControls: { display:"flex", gap:10, width:"100%", maxWidth:300 },
  playBtn: { flex:3, border:"2px solid", fontWeight:700, padding:"14px", borderRadius:12, cursor:"pointer", fontSize:15, fontFamily:"inherit" },
  resetBtn: { flex:1, background:"#0f0f12", border:"1px solid #1e1e24", color:"#555", padding:"14px", borderRadius:12, cursor:"pointer", fontSize:14, fontFamily:"inherit" },
  timerRef: { padding:"0 16px 40px", borderTop:"1px solid #0f0f12" },
  timerMove: { display:"flex", gap:10, alignItems:"flex-start", marginBottom:10 },
};
