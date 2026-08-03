import { useState, useEffect, useRef } from "react";

// ═══════════════════════════════════════════════════════════════════════════════
// TACTICAL CONDITIONING — Pyramid Progression
// Military / Firefighting / Tactical work capacity
// Sprints · Stairs · Sandbags · Kettlebells · Weight Vest · Sleds · Rucks · Carries
// NO Olympic lifts · NO barbell squats
//
// PYRAMID STRUCTURE: 6 tiers. You start at the base (accessible, completable) and
// climb. Each tier introduces harder movements, heavier loads, longer efforts.
// Complete a set number of sessions in a tier to unlock the next.
// ═══════════════════════════════════════════════════════════════════════════════

const TIERS = [
  {
    id: 1, name: "BASE CAMP", codename: "Recruit",
    color: "#4ADE80", accent: "#22C55E",
    desc: "Build the engine. Bodyweight, light loads, learn to pace.",
    sessionsToAdvance: 6,
    loadGuide: "Light — vest 10-20 lb · KB 26-35 lb · sandbag 40-60 lb · sled light",
  },
  {
    id: 2, name: "FIELD READY", codename: "Operator",
    color: "#38BDF8", accent: "#0EA5E9",
    desc: "Add load and duration. Vest work, carries, sled starts.",
    sessionsToAdvance: 8,
    loadGuide: "Moderate — vest 20 lb · KB 35-44 lb · sandbag 60-80 lb · sled moderate",
  },
  {
    id: 3, name: "SMOKE SHOW", codename: "Technician",
    color: "#FBBF24", accent: "#F59E0B",
    desc: "Firefighter engine. Stairs, drags, sustained grinds under load.",
    sessionsToAdvance: 8,
    loadGuide: "Working — vest 20-30 lb · KB 44-53 lb · sandbag 80 lb · sled heavy",
  },
  {
    id: 4, name: "GUT CHECK", codename: "Veteran",
    color: "#FB923C", accent: "#EA580C",
    desc: "Long efforts, heavy carries, mixed-modal chaos. No easy days.",
    sessionsToAdvance: 10,
    loadGuide: "Heavy — vest 30 lb · KB 53 lb · sandbag 80-100 lb · sled heavy",
  },
  {
    id: 5, name: "MASS CASUALTY", codename: "Team Leader",
    color: "#F87171", accent: "#DC2626",
    desc: "Sustained max-effort work capacity. Built for the worst day.",
    sessionsToAdvance: 12,
    loadGuide: "Very heavy — vest 30-40 lb · KB 53-70 lb · sandbag 100 lb · sled max",
  },
  {
    id: 6, name: "SELECTION", codename: "Ghost",
    color: "#C084FC", accent: "#9333EA",
    desc: "The apex. Everything, under load, for time, when you're smoked.",
    sessionsToAdvance: 999,
    loadGuide: "Max — vest 40 lb · KB 70 lb · sandbag 100+ lb · sled max · ruck 45 lb",
  },
];

// ── WORKOUT LIBRARY BY TIER ────────────────────────────────────────────────────
// Each tier has multiple workouts that cycle. Format types:
// FOR TIME | AMRAP | INTERVALS | EMOM | LADDER | CHIPPER | GRIND
// Every workout has a built-in timer where applicable.

const WORKOUTS = {
  1: [
    { name:"First Formation", type:"FOR TIME", dur:12,
      gear:["Bodyweight","Weight Vest (light)"],
      brief:"Baseline test. Move steady, don't redline.",
      blocks:[
        { move:"Run / Ruck", detail:"400m easy pace" },
        { move:"Air Squats", detail:"40 reps" },
        { move:"Push-Ups", detail:"30 reps" },
        { move:"Walking Lunges", detail:"40 steps" },
        { move:"Run / Ruck", detail:"400m to finish" },
      ],
      rx:"Vest optional (10-20 lb). Target sub-12 min. This is your benchmark — log the time." },
    { name:"Stair Intro", type:"INTERVALS", dur:15, rounds:5,
      gear:["Stairs / Stadium"],
      brief:"5 rounds. Learn to pace stairs — they humble everyone.",
      blocks:[
        { move:"Stair Climb", detail:"Up 3-4 flights, fast" },
        { move:"Walk Down", detail:"Recover on the descent" },
        { move:"Rest", detail:"60 sec between rounds" },
      ],
      rx:"Steady effort, not a sprint yet. If no stairs: 20 step-ups per round." },
    { name:"KB Foundations", type:"EMOM", dur:16, rounds:16,
      gear:["Kettlebell (light)"],
      brief:"E2MOM × 8. Groove the swing and carry.",
      blocks:[
        { move:"KB Swings", detail:"15 reps (Russian, chest height)" },
        { move:"KB Suitcase Carry", detail:"40m each side, remaining time" },
      ],
      rx:"26-35 lb bell. Rest is whatever's left of the 2 min. Hinge, don't squat." },
    { name:"Sandbag Onboard", type:"AMRAP", dur:12,
      gear:["Sandbag (light)"],
      brief:"AMRAP 12. Meet the bag.",
      blocks:[
        { move:"Sandbag Clean to Shoulder", detail:"5 each side" },
        { move:"Sandbag Carry", detail:"40m bear hug" },
        { move:"Sandbag Ground-to-Shoulder", detail:"5 reps" },
        { move:"Rest as needed", detail:"—" },
      ],
      rx:"40-60 lb bag. Round back is fine to lift a bag off the deck — brace hard." },
    { name:"Sprint Ladder", type:"LADDER", dur:14,
      gear:["Open Ground / Track"],
      brief:"Ascending sprints. Build the top end gently.",
      blocks:[
        { move:"Sprints", detail:"50m → 100m → 150m → 200m → 150m → 100m → 50m" },
        { move:"Walk back", detail:"Full recovery between each" },
      ],
      rx:"Build to ~80% effort. Full rest. This is priming, not punishment." },
    { name:"Ruck & Carry", type:"FOR TIME", dur:20,
      gear:["Ruck / Vest","Kettlebell (light)"],
      brief:"Steady state under light load.",
      blocks:[
        { move:"Ruck / Vest Walk", detail:"800m brisk" },
        { move:"KB Farmer Carry", detail:"100m" },
        { move:"Ruck / Vest Walk", detail:"800m brisk" },
      ],
      rx:"Keep moving. This builds the aerobic base everything else sits on." },
  ],
  2: [
    { name:"Engine Start", type:"AMRAP", dur:15,
      gear:["Weight Vest","Kettlebell"],
      brief:"AMRAP 15 under vest. Settle into discomfort.",
      blocks:[
        { move:"Run / Ruck", detail:"200m" },
        { move:"KB Goblet Squats", detail:"15 reps" },
        { move:"Push-Ups", detail:"20 reps" },
        { move:"KB Swings", detail:"20 reps" },
      ],
      rx:"20 lb vest, 35-44 lb bell. Target 5+ rounds. Break before you fail." },
    { name:"Sled Starts", type:"INTERVALS", dur:16, rounds:8,
      gear:["Sled","Weight Vest"],
      brief:"8 rounds. Drive the sled, walk it back.",
      blocks:[
        { move:"Sled Push", detail:"25m hard drive" },
        { move:"Sled Pull (backward drag)", detail:"25m back" },
        { move:"Rest", detail:"60 sec" },
      ],
      rx:"Moderate load — should slow you down but not stop you. Low hips on push." },
    { name:"Stadium Grind", type:"INTERVALS", dur:18, rounds:6,
      gear:["Stairs / Stadium","Weight Vest"],
      brief:"6 rounds. Vest on the stairs now.",
      blocks:[
        { move:"Stair Climb", detail:"4-5 flights fast" },
        { move:"Push-Ups (top)", detail:"15 reps at the top" },
        { move:"Walk Down", detail:"Recover" },
        { move:"Rest", detail:"45 sec" },
      ],
      rx:"20 lb vest. Consistent climb times = good pacing. No stairs: 30 step-ups." },
    { name:"Sandbag Chipper", type:"CHIPPER", dur:18,
      gear:["Sandbag","Weight Vest"],
      brief:"Chip through it. One pass, no rounds.",
      blocks:[
        { move:"Sandbag Carry", detail:"200m bear hug" },
        { move:"Sandbag Ground-to-Shoulder", detail:"20 reps (alt shoulders)" },
        { move:"Sandbag Reverse Lunges", detail:"30 steps" },
        { move:"Sandbag Carry", detail:"200m to finish" },
      ],
      rx:"60-80 lb bag. Put it down when you must, keep the clock honest." },
    { name:"400 Repeats", type:"INTERVALS", dur:20, rounds:5,
      gear:["Track / Open Ground","Weight Vest"],
      brief:"5 × 400m. Learn your sustainable pace.",
      blocks:[
        { move:"Run", detail:"400m at 80% effort" },
        { move:"Rest", detail:"90 sec walk" },
      ],
      rx:"Vest optional. Hold splits within 10 sec of each other. Even pacing wins." },
    { name:"Carry Medley", type:"FOR TIME", dur:16,
      gear:["Kettlebell","Sandbag"],
      brief:"Loaded carries back to back. Grip and core.",
      blocks:[
        { move:"KB Farmer Carry", detail:"100m heavy" },
        { move:"Sandbag Bear Hug Carry", detail:"100m" },
        { move:"KB Rack Carry", detail:"100m (50 each side)" },
        { move:"Sandbag Shoulder Carry", detail:"100m (50 each side)" },
      ],
      rx:"Minimize drops. Every drop is a rep you owe on the next round." },
  ],
  3: [
    { name:"Working Fire", type:"FOR TIME", dur:20,
      gear:["Stairs","Weight Vest","Sandbag"],
      brief:"Firefighter simulation. Stairs under load, then work.",
      blocks:[
        { move:"Stair Climb (vest)", detail:"6 flights" },
        { move:"Sandbag Drag", detail:"30m (victim drag simulation)" },
        { move:"Sandbag Ground-to-Shoulder", detail:"15 reps" },
        { move:"Stair Climb (vest)", detail:"6 flights" },
        { move:"Sandbag Drag", detail:"30m back" },
      ],
      rx:"20-30 lb vest, 80 lb bag. This is the job. Move with purpose." },
    { name:"Sled Suffer", type:"INTERVALS", dur:18, rounds:8,
      gear:["Sled","Weight Vest"],
      brief:"8 heavy rounds. Push, pull, no quit.",
      blocks:[
        { move:"Sled Push", detail:"30m heavy" },
        { move:"Sled Rope Pull", detail:"30m hand-over-hand" },
        { move:"Rest", detail:"45 sec" },
      ],
      rx:"Heavy sled. Grind pace. Drive through the legs, brace the trunk." },
    { name:"KB Gauntlet", type:"EMOM", dur:20, rounds:20,
      gear:["Kettlebell","Weight Vest"],
      brief:"EMOM 20. Four movements rotating.",
      blocks:[
        { move:"Min 1", detail:"KB Swings ×20" },
        { move:"Min 2", detail:"KB Goblet Squats ×15" },
        { move:"Min 3", detail:"KB Push Press ×10 each" },
        { move:"Min 4", detail:"KB Farmer Hold ×remaining time" },
      ],
      rx:"44-53 lb bell. If you can't finish a minute's reps, scale reps not load." },
    { name:"Hose Advance", type:"CHIPPER", dur:22,
      gear:["Sled","Sandbag","Weight Vest"],
      brief:"Simulated hose advance and haul. One brutal pass.",
      blocks:[
        { move:"Sled Pull (toward you)", detail:"50m hand-over-hand" },
        { move:"Sandbag Carry", detail:"100m" },
        { move:"Sandbag Ground-to-Shoulder", detail:"20 reps" },
        { move:"Sled Push", detail:"50m" },
        { move:"Sandbag Drag", detail:"50m to finish" },
      ],
      rx:"Full kit. This is a grind — pace it or it breaks you at the halfway point." },
    { name:"Hill Sprints", type:"INTERVALS", dur:18, rounds:10,
      gear:["Hill / Incline","Weight Vest"],
      brief:"10 hill sprints. Where mental toughness is built.",
      blocks:[
        { move:"Hill Sprint", detail:"40-50m steep, max effort" },
        { move:"Walk Down", detail:"Full recovery" },
      ],
      rx:"Vest optional. Every sprint at 90%+. No jogging the last two — earn them." },
    { name:"The Grind", type:"AMRAP", dur:20,
      gear:["Sandbag","Kettlebell","Weight Vest"],
      brief:"AMRAP 20. Sustained mixed work.",
      blocks:[
        { move:"Sandbag Carry", detail:"50m" },
        { move:"KB Swings", detail:"20 reps" },
        { move:"Sandbag Reverse Lunges", detail:"20 steps" },
        { move:"KB Push Press", detail:"10 each side" },
        { move:"Run / Ruck", detail:"200m" },
      ],
      rx:"Target 4+ rounds. This is a work-capacity builder — keep transitions tight." },
  ],
  4: [
    { name:"Long Haul", type:"FOR TIME", dur:30,
      gear:["Ruck","Sandbag","Kettlebell"],
      brief:"30 min of loaded movement. Mental as much as physical.",
      blocks:[
        { move:"Ruck", detail:"1 mile / 1600m" },
        { move:"Sandbag Ground-to-Shoulder", detail:"30 reps" },
        { move:"KB Farmer Carry", detail:"200m" },
        { move:"Ruck", detail:"800m to finish" },
      ],
      rx:"30 lb vest/ruck, 80-100 lb bag. Settle in — this rewards patience and grit." },
    { name:"Sled Marathon", type:"INTERVALS", dur:24, rounds:10,
      gear:["Sled","Weight Vest"],
      brief:"10 rounds heavy sled. Legs will scream.",
      blocks:[
        { move:"Sled Push", detail:"40m heavy" },
        { move:"Sled Backward Drag", detail:"40m" },
        { move:"Rest", detail:"40 sec" },
      ],
      rx:"Heavy. Short rest. This is a leg and lung annihilator — respect the pace." },
    { name:"Stairwell Hell", type:"INTERVALS", dur:24, rounds:8,
      gear:["Stairs","Weight Vest","Kettlebell"],
      brief:"8 rounds. Stairs plus KB work under load.",
      blocks:[
        { move:"Stair Climb (vest)", detail:"8 flights" },
        { move:"KB Swings", detail:"20 reps at top" },
        { move:"Walk Down", detail:"Recover" },
        { move:"Rest", detail:"30 sec" },
      ],
      rx:"30 lb vest, 53 lb bell. High-rise fire scenario. Controlled, relentless." },
    { name:"Casualty Carry", type:"CHIPPER", dur:26,
      gear:["Sandbag","Sled","Weight Vest"],
      brief:"Drag, carry, haul. The rescue chipper.",
      blocks:[
        { move:"Sandbag Drag", detail:"100m (victim drag)" },
        { move:"Sandbag Ground-to-Shoulder", detail:"25 reps" },
        { move:"Sled Pull", detail:"75m hand-over-hand" },
        { move:"Sandbag Carry", detail:"200m" },
        { move:"Sled Push", detail:"75m to finish" },
      ],
      rx:"Full heavy kit. One pass. Break the big sets into chunks and keep moving." },
    { name:"800 Repeats", type:"INTERVALS", dur:28, rounds:5,
      gear:["Track","Weight Vest"],
      brief:"5 × 800m. The classic engine tester, now under vest.",
      blocks:[
        { move:"Run", detail:"800m hard" },
        { move:"Rest", detail:"2 min" },
      ],
      rx:"Vest 20-30 lb. Hold consistent splits. The last rep should match the first." },
    { name:"Chaos AMRAP", type:"AMRAP", dur:25,
      gear:["Sandbag","Kettlebell","Sled","Weight Vest"],
      brief:"AMRAP 25. Everything, rotating, under load.",
      blocks:[
        { move:"Sled Push", detail:"30m" },
        { move:"Sandbag Ground-to-Shoulder", detail:"10 reps" },
        { move:"KB Swings", detail:"25 reps" },
        { move:"Sandbag Carry", detail:"50m" },
        { move:"Hill / Stair Sprint", detail:"1 climb" },
      ],
      rx:"Target 4+ rounds. Long, mixed, unforgiving. Fuel and hydrate before this." },
  ],
  5: [
    { name:"Mass Cal", type:"FOR TIME", dur:35,
      gear:["Sandbag","Sled","Kettlebell","Weight Vest"],
      brief:"35 min. Sustained rescue-scenario work capacity.",
      blocks:[
        { move:"Sandbag Drag", detail:"100m" },
        { move:"Sled Push", detail:"50m" },
        { move:"Sandbag Ground-to-Shoulder", detail:"30 reps" },
        { move:"KB Farmer Carry", detail:"200m" },
        { move:"Sled Pull", detail:"50m" },
        { move:"Sandbag Carry", detail:"200m to finish" },
      ],
      rx:"Very heavy vest 30-40 lb. This is a war of attrition. Pace to survive it." },
    { name:"Sled Death March", type:"INTERVALS", dur:30, rounds:12,
      gear:["Sled","Weight Vest"],
      brief:"12 rounds. Heaviest sled you can move with purpose.",
      blocks:[
        { move:"Sled Push", detail:"40m max heavy" },
        { move:"Sled Rope Pull", detail:"40m" },
        { move:"Rest", detail:"30 sec" },
      ],
      rx:"Max sustainable load. 30 sec rest is not enough — that's the point." },
    { name:"Vertical Assault", type:"INTERVALS", dur:30, rounds:10,
      gear:["Stairs","Weight Vest","Sandbag"],
      brief:"10 rounds. Stairs with a bag. High-rise nightmare.",
      blocks:[
        { move:"Stair Climb (vest + bag)", detail:"8-10 flights carrying sandbag" },
        { move:"Sandbag Ground-to-Shoulder", detail:"10 reps at top" },
        { move:"Walk Down", detail:"Recover" },
        { move:"Rest", detail:"30 sec" },
      ],
      rx:"40 lb vest, carry 80-100 lb bag up. This is elite. Scale flights if needed." },
    { name:"The Full Send", type:"CHIPPER", dur:32,
      gear:["Sandbag","Sled","Kettlebell","Weight Vest"],
      brief:"Massive chipper. One pass through hell.",
      blocks:[
        { move:"Sled Pull", detail:"100m" },
        { move:"Sandbag Ground-to-Shoulder", detail:"40 reps" },
        { move:"KB Swings", detail:"50 reps" },
        { move:"Sandbag Drag", detail:"100m" },
        { move:"Sled Push", detail:"100m" },
        { move:"Sandbag Carry", detail:"200m to finish" },
      ],
      rx:"Full max kit. Chunk everything. Expect 25-32 min of continuous grind." },
    { name:"Mile Repeats", type:"INTERVALS", dur:32, rounds:3,
      gear:["Track / Road","Weight Vest"],
      brief:"3 × 1 mile under vest. Pure engine and will.",
      blocks:[
        { move:"Run", detail:"1 mile hard" },
        { move:"Rest", detail:"3 min" },
      ],
      rx:"Vest 30 lb. Negative split if you can. This is where the mind breaks first." },
    { name:"Total Chaos", type:"AMRAP", dur:30,
      gear:["Sandbag","Kettlebell","Sled","Stairs","Weight Vest"],
      brief:"AMRAP 30. Every modality, maximum load.",
      blocks:[
        { move:"Sled Push", detail:"40m" },
        { move:"Stair / Hill Climb", detail:"1 full climb" },
        { move:"Sandbag Ground-to-Shoulder", detail:"15 reps" },
        { move:"KB Push Press", detail:"10 each side" },
        { move:"Sandbag Carry", detail:"100m" },
        { move:"Run / Ruck", detail:"200m" },
      ],
      rx:"Target 4+ rounds. Half an hour of maximal mixed work. Elite conditioning." },
  ],
  6: [
    { name:"Selection Day", type:"FOR TIME", dur:45,
      gear:["Ruck","Sandbag","Sled","Kettlebell","Weight Vest"],
      brief:"45 min. The apex test. Everything you've built.",
      blocks:[
        { move:"Ruck", detail:"1 mile (45 lb)" },
        { move:"Sandbag Ground-to-Shoulder", detail:"50 reps" },
        { move:"Sled Push", detail:"100m" },
        { move:"KB Farmer Carry", detail:"400m" },
        { move:"Sandbag Drag", detail:"100m" },
        { move:"Sled Pull", detail:"100m" },
        { move:"Ruck", detail:"1 mile to finish" },
      ],
      rx:"Max everything, 45 lb ruck. This is the standard few reach. Own it." },
    { name:"Ghost Protocol", type:"INTERVALS", dur:40, rounds:12,
      gear:["Sled","Sandbag","Weight Vest"],
      brief:"12 rounds. Max load, minimal rest, no mercy.",
      blocks:[
        { move:"Sled Push", detail:"40m max" },
        { move:"Sandbag Ground-to-Shoulder", detail:"10 reps" },
        { move:"Sled Pull", detail:"40m" },
        { move:"Rest", detail:"20 sec" },
      ],
      rx:"Everything maxed. 20 sec rest. Only Ghost tier attempts this. Survive it." },
    { name:"Tower Run", type:"INTERVALS", dur:40, rounds:12,
      gear:["Stairs","Weight Vest","Sandbag"],
      brief:"12 rounds. Loaded stairs until your legs quit.",
      blocks:[
        { move:"Stair Climb (vest + bag)", detail:"10 flights with sandbag" },
        { move:"Sandbag Ground-to-Shoulder", detail:"12 reps" },
        { move:"Walk Down", detail:"Recover" },
        { move:"Rest", detail:"20 sec" },
      ],
      rx:"40 lb vest + 100 lb bag up. The definitive high-rise standard. Relentless." },
    { name:"The Reckoning", type:"CHIPPER", dur:42,
      gear:["Sandbag","Sled","Kettlebell","Ruck","Weight Vest"],
      brief:"The ultimate chipper. One pass. Empty the tank.",
      blocks:[
        { move:"Ruck", detail:"800m" },
        { move:"Sled Pull", detail:"100m" },
        { move:"Sandbag Ground-to-Shoulder", detail:"50 reps" },
        { move:"KB Swings", detail:"75 reps" },
        { move:"Sandbag Drag", detail:"100m" },
        { move:"Sled Push", detail:"100m" },
        { move:"Sandbag Carry", detail:"400m" },
        { move:"Ruck", detail:"800m to finish" },
      ],
      rx:"Everything, max load. 35-42 min of continuous max effort. The final boss." },
    { name:"2-Mile Standard", type:"INTERVALS", dur:40, rounds:2,
      gear:["Track / Road","Weight Vest"],
      brief:"2 × 2 miles under vest. The mental and aerobic apex.",
      blocks:[
        { move:"Run", detail:"2 miles hard" },
        { move:"Rest", detail:"5 min" },
      ],
      rx:"Vest 40 lb. Hold pace across both. This is where the strong are separated." },
    { name:"Apex", type:"AMRAP", dur:40,
      gear:["Sandbag","Kettlebell","Sled","Stairs","Ruck","Weight Vest"],
      brief:"AMRAP 40. Every modality, max load, 40 minutes.",
      blocks:[
        { move:"Sled Push", detail:"50m" },
        { move:"Stair / Hill Climb", detail:"1 full climb (loaded)" },
        { move:"Sandbag Ground-to-Shoulder", detail:"20 reps" },
        { move:"KB Push Press", detail:"12 each side" },
        { move:"Sandbag Carry", detail:"100m" },
        { move:"Ruck / Run", detail:"400m" },
      ],
      rx:"Target 4+ rounds. 40 min of maximal everything. The peak of tactical fitness." },
  ],
};

// ── STORAGE ─────────────────────────────────────────────────────────────────────
const LS = {
  get: (k) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : null; } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};

function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
}

// ── TIER / PROGRESS LOGIC ────────────────────────────────────────────────────────
// progress = { tier: 1-6, sessionsInTier: n, workoutIndex: n }
function getProgress() {
  return LS.get("metcon_progress") || { tier: 1, sessionsInTier: 0, workoutIndex: 0 };
}
function currentWorkout(progress) {
  const list = WORKOUTS[progress.tier];
  return list[progress.workoutIndex % list.length];
}

const TYPE_ICON = {
  "FOR TIME":"⏱","AMRAP":"🔁","INTERVALS":"📊","EMOM":"⏲","LADDER":"📈","CHIPPER":"🪓","GRIND":"⚙",
};

// ═══════════════════════════════════════════════════════════════════════════════
export default function App() {
  const [progress, setProgress] = useState(getProgress);
  const [completed, setCompleted] = useState(() => LS.get("metcon_completed") || {});
  const [skipped, setSkipped] = useState(() => LS.get("metcon_skipped") || {});
  const [view, setView] = useState("home");

  const tier = TIERS[progress.tier - 1];
  const workout = currentWorkout(progress);
  const todayDone = completed[todayKey()];
  const todaySkip = skipped[todayKey()];

  const saveProgress = (p) => { setProgress(p); LS.set("metcon_progress", p); };

  const completeWorkout = () => {
    const nextCompleted = { ...completed, [todayKey()]: { tier: progress.tier, workout: workout.name, ts: Date.now() } };
    setCompleted(nextCompleted); LS.set("metcon_completed", nextCompleted);

    // Advance pyramid
    const newSessions = progress.sessionsInTier + 1;
    let np;
    if (newSessions >= tier.sessionsToAdvance && progress.tier < 6) {
      np = { tier: progress.tier + 1, sessionsInTier: 0, workoutIndex: 0 };
    } else {
      np = { ...progress, sessionsInTier: newSessions, workoutIndex: progress.workoutIndex + 1 };
    }
    saveProgress(np);
    setView("home");
  };

  const skipToday = () => {
    const ns = { ...skipped, [todayKey()]: true };
    setSkipped(ns); LS.set("metcon_skipped", ns);
    saveProgress({ ...progress, workoutIndex: progress.workoutIndex + 1 });
  };

  if (view === "timer") return <TimerView workout={workout} tier={tier} onBack={() => setView("home")} onDone={completeWorkout} />;
  if (view === "tiers") return <TiersView progress={progress} onBack={() => setView("home")} />;
  if (view === "log")   return <LogView completed={completed} skipped={skipped} onBack={() => setView("home")} />;

  const advanced = progress.sessionsInTier;
  const needed = tier.sessionsToAdvance;
  const pctToNext = progress.tier < 6 ? Math.min(100, Math.round((advanced / needed) * 100)) : 100;

  return (
    <div style={S.app}>
      {/* Header */}
      <div style={S.header}>
        <div style={S.headerRow}>
          <div>
            <div style={S.logo}>TACTICAL<span style={{ color: tier.color }}>·</span>OPS</div>
            <div style={S.sub}>Pyramid Conditioning · Military / Fire / Tactical</div>
          </div>
          <div style={{ display:"flex", gap:6 }}>
            <button onClick={() => setView("tiers")} style={S.iconBtn}>▲</button>
            <button onClick={() => setView("log")} style={S.iconBtn}>▤</button>
          </div>
        </div>
      </div>

      {/* Current tier banner */}
      <div style={{ ...S.tierBanner, borderColor: tier.color, background: `linear-gradient(135deg, ${tier.color}18, transparent)` }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
          <div>
            <div style={{ ...S.tierLevel, color: tier.color }}>TIER {tier.id} / 6 · {tier.codename.toUpperCase()}</div>
            <div style={S.tierName}>{tier.name}</div>
            <div style={S.tierDesc}>{tier.desc}</div>
          </div>
          <div style={{ ...S.tierChip, borderColor: tier.color, color: tier.color }}>{tier.codename}</div>
        </div>
        {/* Progress to next tier */}
        <div style={{ marginTop:12 }}>
          <div style={{ display:"flex", justifyContent:"space-between", marginBottom:5 }}>
            <span style={{ fontSize:10, color:"#8a8f8a", letterSpacing:1 }}>
              {progress.tier < 6 ? `PROGRESS TO TIER ${tier.id + 1}` : "MAX TIER REACHED"}
            </span>
            <span style={{ fontSize:10, color: tier.color, fontWeight:700 }}>
              {progress.tier < 6 ? `${advanced} / ${needed} sessions` : `${advanced} logged`}
            </span>
          </div>
          <div style={S.progTrack}>
            <div style={{ width:`${pctToNext}%`, height:"100%", background: tier.color, borderRadius:3, transition:"width 0.4s" }} />
          </div>
        </div>
      </div>

      {/* Load guide */}
      <div style={S.loadGuide}>
        <span style={{ fontSize:9, letterSpacing:2, color:"#6b706b", fontWeight:700 }}>TODAY'S LOADING</span>
        <div style={{ fontSize:11, color:"#a8ada8", marginTop:3, lineHeight:1.5 }}>{tier.loadGuide}</div>
      </div>

      {/* Today's workout card */}
      <div style={{ ...S.woCard, borderColor: tier.color + "55" }}>
        <div style={S.woTop}>
          <div style={{ ...S.typeTag, background: tier.color + "22", color: tier.color, borderColor: tier.color + "55" }}>
            {TYPE_ICON[workout.type] || "⚙"} {workout.type}
          </div>
          <div style={S.woDur}>⏱ {workout.dur} MIN</div>
        </div>

        <div style={{ ...S.woName, color: tier.color }}>{workout.name}</div>
        <div style={S.woBrief}>{workout.brief}</div>

        {/* Gear */}
        <div style={S.gearRow}>
          {workout.gear.map(g => <span key={g} style={S.gearTag}>{g}</span>)}
        </div>

        {/* Blocks */}
        <div style={S.blockList}>
          {workout.blocks.map((bl, i) => (
            <div key={i} style={S.block}>
              <div style={{ ...S.blockDot, background: tier.color }} />
              <div style={{ flex:1 }}>
                <div style={S.blockMove}>{bl.move}</div>
                <div style={S.blockDetail}>{bl.detail}</div>
              </div>
            </div>
          ))}
        </div>

        {/* RX */}
        <div style={{ ...S.rxBox, borderColor: tier.color + "33" }}>
          <div style={{ ...S.rxLabel, color: tier.color }}>RX / STANDARD</div>
          <div style={S.rxText}>{workout.rx}</div>
        </div>
      </div>

      {/* Actions */}
      {!todayDone && !todaySkip ? (
        <div style={S.actionRow}>
          <button onClick={() => setView("timer")} style={{ ...S.goBtn, background: tier.color }}>▶ BEGIN MISSION</button>
          <button onClick={skipToday} style={S.skipBtn}>Skip</button>
        </div>
      ) : todayDone ? (
        <div style={{ ...S.doneCard, borderColor: tier.color + "55" }}>
          <div style={{ fontSize:32, color: tier.color }}>✓</div>
          <div style={S.doneText}>Mission complete</div>
          <div style={S.doneSub}>{new Date(todayDone.ts).toLocaleTimeString("en-US",{hour:"numeric",minute:"2-digit"})} · {todayDone.workout}</div>
        </div>
      ) : (
        <div style={S.skipCard}>
          <div style={{ fontSize:13, color:"#6b706b" }}>Skipped today. Back at it tomorrow.</div>
          <button onClick={() => { const s = {...skipped}; delete s[todayKey()]; setSkipped(s); LS.set("metcon_skipped", s); }} style={S.undoBtn}>Undo</button>
        </div>
      )}

      {/* Next up preview */}
      <div style={S.nextSection}>
        <div style={S.nextTitle}>NEXT IN ROTATION</div>
        {[1,2,3].map(off => {
          const list = WORKOUTS[progress.tier];
          const nw = list[(progress.workoutIndex + off) % list.length];
          return (
            <div key={off} style={S.nextRow}>
              <span style={{ ...S.nextType, background: tier.color+"18", color: tier.color }}>{nw.type}</span>
              <span style={S.nextName}>{nw.name}</span>
              <span style={S.nextDur}>{nw.dur}m</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── TIMER VIEW ────────────────────────────────────────────────────────────────
function TimerView({ workout, tier, onBack, onDone }) {
  const totalSec = workout.dur * 60;
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const ref = useRef(null);

  const isInterval = ["INTERVALS","EMOM"].includes(workout.type);
  const workDur = workout.type === "EMOM" ? 60 : 40;
  const restDur = workout.type === "EMOM" ? 0 : 20;
  const [intSec, setIntSec] = useState(0);
  const [intMode, setIntMode] = useState("work");

  useEffect(() => {
    if (running && !done) {
      ref.current = setInterval(() => {
        setElapsed(prev => {
          if (prev >= totalSec - 1) { clearInterval(ref.current); setDone(true); setRunning(false);
            try { if (navigator.vibrate) navigator.vibrate([300,100,300,100,300]); } catch {}
            return totalSec; }
          return prev + 1;
        });
        if (isInterval) {
          setIntSec(prev => {
            const cyc = workDur + restDur;
            const pos = (prev + 1) % cyc;
            setIntMode(pos < workDur ? "work" : "rest");
            return prev + 1;
          });
        }
      }, 1000);
    }
    return () => clearInterval(ref.current);
  }, [running, done, totalSec, isInterval, workDur, restDur]);

  const remaining = totalSec - elapsed;
  const mm = Math.floor(remaining/60), ss = remaining%60;
  const pct = elapsed/totalSec;
  const cyc = workDur + restDur;
  const cycPos = isInterval ? intSec % cyc : 0;
  const intRemaining = intMode === "work" ? workDur - cycPos : cyc - cycPos;
  const round = isInterval ? Math.floor(intSec / cyc) + 1 : null;

  return (
    <div style={{ ...S.app, display:"flex", flexDirection:"column" }}>
      <div style={{ ...S.woHeader, borderBottomColor: tier.color }}>
        <button onClick={onBack} style={S.backBtn}>← Abort</button>
        <div style={{ flex:1, textAlign:"center" }}>
          <div style={{ fontSize:9, letterSpacing:3, color: tier.color, fontWeight:700 }}>{workout.type} · TIER {tier.id}</div>
          <div style={{ fontSize:16, fontWeight:700, color:"#fff" }}>{workout.name}</div>
        </div>
        <div style={{ width:60 }} />
      </div>

      {/* Timer ring */}
      <div style={S.timerWrap}>
        <div style={{ position:"relative", width:240, height:240, margin:"0 auto" }}>
          <svg width={240} height={240} style={{ transform:"rotate(-90deg)" }}>
            <circle cx={120} cy={120} r={104} fill="none" stroke="#1a1f1a" strokeWidth={14} />
            <circle cx={120} cy={120} r={104} fill="none" stroke={done ? "#4ADE80" : tier.color} strokeWidth={14}
              strokeDasharray={`${pct * 2 * Math.PI * 104} ${2 * Math.PI * 104}`} strokeLinecap="round"
              style={{ transition:"stroke-dasharray 0.5s" }} />
          </svg>
          <div style={{ position:"absolute", inset:0, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center" }}>
            {done ? (<>
              <div style={{ fontSize:52, color:"#4ADE80" }}>✓</div>
              <div style={{ fontSize:14, color:"#4ADE80", fontWeight:700, letterSpacing:2 }}>COMPLETE</div>
            </>) : (<>
              <div style={{ fontSize:58, fontWeight:800, color: tier.color, lineHeight:1, letterSpacing:-2 }}>
                {String(mm).padStart(2,"0")}:{String(ss).padStart(2,"0")}
              </div>
              <div style={{ fontSize:11, color:"#6b706b", letterSpacing:3, marginTop:4 }}>REMAINING</div>
            </>)}
          </div>
        </div>

        {isInterval && running && !done && (
          <div style={{ ...S.intBadge, background: intMode==="work" ? tier.color+"22" : "#1a1f1a", borderColor: intMode==="work" ? tier.color : "#333" }}>
            <div style={{ fontSize:10, letterSpacing:3, fontWeight:700, color: intMode==="work" ? tier.color : "#888" }}>
              {intMode==="work" ? "⚡ WORK" : "💨 REST"}
            </div>
            <div style={{ fontSize:30, fontWeight:800, color: intMode==="work" ? tier.color : "#555", lineHeight:1 }}>{intRemaining}s</div>
            {round && <div style={{ fontSize:10, color:"#6b706b", letterSpacing:2 }}>ROUND {round}</div>}
          </div>
        )}

        <div style={S.timerCtrls}>
          {!done ? (<>
            <button onClick={() => setRunning(r => !r)} style={{ ...S.playBtn, background: running ? "#1a1f1a" : tier.color, color: running ? tier.color : "#0d0f0d", borderColor: tier.color }}>
              {running ? "⏸ PAUSE" : elapsed===0 ? "▶ START" : "▶ RESUME"}
            </button>
            <button onClick={() => { setElapsed(0); setIntSec(0); setRunning(false); setIntMode("work"); }} style={S.resetBtn}>↺</button>
          </>) : (
            <button onClick={onDone} style={{ ...S.playBtn, background:"#4ADE80", color:"#0d0f0d", borderColor:"#4ADE80", width:"100%" }}>
              ✓ LOG COMPLETE
            </button>
          )}
        </div>
      </div>

      {/* Reference */}
      <div style={S.timerRef}>
        <div style={{ fontSize:9, color:"#4a4f4a", letterSpacing:3, marginBottom:10 }}>MISSION BRIEF</div>
        {workout.blocks.map((bl, i) => (
          <div key={i} style={S.refBlock}>
            <div style={{ ...S.blockDot, background: tier.color, flexShrink:0 }} />
            <div>
              <div style={{ fontSize:13, color:"#d8ddd8", fontWeight:600 }}>{bl.move}</div>
              <div style={{ fontSize:11, color:"#6b706b" }}>{bl.detail}</div>
            </div>
          </div>
        ))}
        <div style={{ ...S.rxBox, borderColor: tier.color+"22", marginTop:12 }}>
          <div style={{ ...S.rxLabel, color: tier.color }}>RX</div>
          <div style={S.rxText}>{workout.rx}</div>
        </div>
      </div>
    </div>
  );
}

// ── TIERS VIEW (the pyramid) ──────────────────────────────────────────────────
function TiersView({ progress, onBack }) {
  return (
    <div style={S.app}>
      <div style={{ ...S.woHeader, borderBottomColor:"#FBBF24" }}>
        <button onClick={onBack} style={S.backBtn}>← Back</button>
        <div style={{ flex:1, textAlign:"center" }}>
          <div style={{ fontSize:9, letterSpacing:3, color:"#FBBF24", fontWeight:700 }}>THE PYRAMID</div>
          <div style={{ fontSize:16, fontWeight:700, color:"#fff" }}>Progression Path</div>
        </div>
        <div style={{ width:56 }} />
      </div>

      <div style={{ padding:"16px 14px 40px" }}>
        {[...TIERS].reverse().map(t => {
          const isCurrent = t.id === progress.tier;
          const isPast = t.id < progress.tier;
          const isLocked = t.id > progress.tier;
          const width = 55 + t.id * 7; // pyramid visual — wider at base
          return (
            <div key={t.id} style={{ display:"flex", justifyContent:"center", marginBottom:10 }}>
              <div style={{
                width: `${width}%`,
                background: isCurrent ? `linear-gradient(135deg, ${t.color}28, ${t.color}10)` : isPast ? "#12151230" : "#101210",
                border: `2px solid ${isCurrent ? t.color : isPast ? t.color+"55" : "#1e231e"}`,
                borderRadius:14, padding:"14px 16px", position:"relative",
                opacity: isLocked ? 0.5 : 1,
              }}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                  <div>
                    <div style={{ fontSize:9, letterSpacing:2, color: isLocked ? "#4a4f4a" : t.color, fontWeight:700 }}>
                      TIER {t.id} {isPast ? "· CLEARED ✓" : isCurrent ? "· ACTIVE" : "· LOCKED 🔒"}
                    </div>
                    <div style={{ fontSize:17, fontWeight:800, color: isLocked ? "#5a5f5a" : "#fff", marginTop:2 }}>{t.name}</div>
                    <div style={{ fontSize:11, color: isLocked ? "#4a4f4a" : "#8a8f8a", marginTop:3, lineHeight:1.4 }}>{t.desc}</div>
                  </div>
                  <div style={{ fontSize:22, fontWeight:800, color: isLocked ? "#3a3f3a" : t.color, marginLeft:10 }}>{t.id}</div>
                </div>
                {isCurrent && (
                  <div style={{ marginTop:10, paddingTop:10, borderTop:`1px solid ${t.color}33` }}>
                    <div style={{ fontSize:10, color:"#8a8f8a" }}>
                      {progress.sessionsInTier} / {t.sessionsToAdvance} sessions to advance
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
        <div style={{ textAlign:"center", fontSize:10, color:"#4a4f4a", letterSpacing:2, marginTop:8 }}>
          ▲ CLIMB THE PYRAMID ▲
        </div>
      </div>
    </div>
  );
}

// ── LOG VIEW ──────────────────────────────────────────────────────────────────
function LogView({ completed, skipped, onBack }) {
  const total = Object.keys(completed).length;
  const streak = (() => {
    let s = 0; const d = new Date();
    for (let i = 0; i < 365; i++) {
      const k = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
      if (completed[k]) s++;
      else if (k === todayKey()) { d.setDate(d.getDate()-1); continue; }
      else break;
      d.setDate(d.getDate()-1);
    }
    return s;
  })();

  const byTier = {};
  Object.values(completed).forEach(c => { byTier[c.tier] = (byTier[c.tier]||0)+1; });

  const last21 = Array.from({ length: 21 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (20 - i));
    const k = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
    return { k, done: !!completed[k], skip: !!skipped[k], isToday: k === todayKey() };
  });

  return (
    <div style={S.app}>
      <div style={{ ...S.woHeader, borderBottomColor:"#38BDF8" }}>
        <button onClick={onBack} style={S.backBtn}>← Back</button>
        <div style={{ flex:1, textAlign:"center" }}>
          <div style={{ fontSize:9, letterSpacing:3, color:"#38BDF8", fontWeight:700 }}>SERVICE RECORD</div>
          <div style={{ fontSize:16, fontWeight:700, color:"#fff" }}>Mission Log</div>
        </div>
        <div style={{ width:56 }} />
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"repeat(2,1fr)", gap:10, padding:"16px 14px 8px" }}>
        {[{ label:"Missions Complete", val:total, color:"#4ADE80" },{ label:"Current Streak", val:`${streak}🔥`, color:"#FB923C" }].map(({label,val,color}) => (
          <div key={label} style={{ background:"#101210", border:"1px solid #1e231e", borderRadius:14, padding:"18px 12px", textAlign:"center" }}>
            <div style={{ fontSize:28, fontWeight:800, color }}>{val}</div>
            <div style={{ fontSize:9, color:"#6b706b", letterSpacing:1, marginTop:3 }}>{label}</div>
          </div>
        ))}
      </div>

      <div style={{ padding:"8px 16px 4px", fontSize:9, color:"#4a4f4a", letterSpacing:2 }}>LAST 21 DAYS</div>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(7,1fr)", gap:6, padding:"8px 14px 16px" }}>
        {last21.map(d => (
          <div key={d.k} style={{ aspectRatio:1, borderRadius:8,
            background: d.done ? "#4ADE80" : d.skip ? "#1a1f1a" : "#101210",
            border:`2px solid ${d.done ? "#4ADE80" : d.isToday ? "#38BDF866" : "#1a1f1a"}`,
            display:"flex", alignItems:"center", justifyContent:"center", fontSize:13, color: d.done ? "#0d0f0d" : "#3a3f3a", fontWeight:800 }}>
            {d.done ? "✓" : d.skip ? "—" : ""}
          </div>
        ))}
      </div>

      <div style={{ padding:"8px 16px 4px", fontSize:9, color:"#4a4f4a", letterSpacing:2 }}>MISSIONS BY TIER</div>
      <div style={{ padding:"8px 14px 16px", display:"flex", flexDirection:"column", gap:6 }}>
        {TIERS.map(t => (
          <div key={t.id} style={{ display:"flex", alignItems:"center", gap:12, background:"#101210", border:`1px solid ${t.color}22`, borderLeft:`3px solid ${t.color}`, borderRadius:"0 10px 10px 0", padding:"10px 14px" }}>
            <div style={{ fontSize:11, color: t.color, fontWeight:700, width:44 }}>T{t.id}</div>
            <div style={{ flex:1, fontSize:13, color:"#c8cdc8" }}>{t.name}</div>
            <div style={{ fontSize:16, fontWeight:800, color: t.color }}>{byTier[t.id] || 0}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── STYLES ──────────────────────────────────────────────────────────────────────
const S = {
  app: { background:"#0d0f0d", minHeight:"100vh", color:"#e8ede8", fontFamily:"'Inter',-apple-system,sans-serif", maxWidth:520, margin:"0 auto", paddingBottom:60 },
  header: { padding:"20px 16px 14px", borderBottom:"1px solid #161916" },
  headerRow: { display:"flex", justifyContent:"space-between", alignItems:"center" },
  logo: { fontSize:24, fontWeight:800, letterSpacing:1, color:"#fff", fontFamily:"'Oswald',sans-serif" },
  sub: { fontSize:10, color:"#4a4f4a", letterSpacing:1, marginTop:2 },
  iconBtn: { background:"#101210", border:"1px solid #1e231e", color:"#8a8f8a", width:38, height:38, borderRadius:8, cursor:"pointer", fontSize:15, fontFamily:"inherit" },
  tierBanner: { margin:"14px 14px 8px", padding:"16px", border:"2px solid", borderRadius:14 },
  tierLevel: { fontSize:10, letterSpacing:2, fontWeight:700, marginBottom:4 },
  tierName: { fontSize:24, fontWeight:800, color:"#fff", fontFamily:"'Oswald',sans-serif", letterSpacing:1 },
  tierDesc: { fontSize:12, color:"#8a8f8a", marginTop:4, lineHeight:1.5, maxWidth:"90%" },
  tierChip: { border:"1.5px solid", borderRadius:8, padding:"4px 10px", fontSize:10, fontWeight:700, whiteSpace:"nowrap" },
  progTrack: { height:6, background:"#1a1f1a", borderRadius:3, overflow:"hidden" },
  loadGuide: { margin:"0 14px 12px", padding:"10px 14px", background:"#101210", borderRadius:10, border:"1px solid #1a1f1a" },
  woCard: { margin:"0 12px 14px", border:"1px solid", borderRadius:16, padding:"18px 16px", background:"#101210" },
  woTop: { display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:12 },
  typeTag: { border:"1px solid", borderRadius:8, padding:"5px 12px", fontSize:12, fontWeight:700, letterSpacing:1 },
  woDur: { fontSize:12, color:"#6b706b", fontWeight:600, letterSpacing:1 },
  woName: { fontSize:26, fontWeight:800, marginBottom:6, fontFamily:"'Oswald',sans-serif", letterSpacing:1, lineHeight:1.1 },
  woBrief: { fontSize:13, color:"#a8ada8", marginBottom:14, lineHeight:1.5, fontStyle:"italic" },
  gearRow: { display:"flex", gap:6, flexWrap:"wrap", marginBottom:16 },
  gearTag: { background:"#161916", border:"1px solid #232823", borderRadius:6, padding:"4px 10px", fontSize:10, color:"#8a8f8a", fontWeight:500 },
  blockList: { display:"flex", flexDirection:"column", gap:11, marginBottom:16 },
  block: { display:"flex", gap:11, alignItems:"flex-start" },
  blockDot: { width:7, height:7, borderRadius:2, marginTop:5, flexShrink:0, transform:"rotate(45deg)" },
  blockMove: { fontSize:14, fontWeight:700, color:"#e8ede8", marginBottom:2 },
  blockDetail: { fontSize:12, color:"#7a7f7a" },
  rxBox: { background:"#0a0c0a", border:"1px solid", borderRadius:10, padding:"11px 13px" },
  rxLabel: { fontSize:9, letterSpacing:2, fontWeight:700, marginBottom:5 },
  rxText: { fontSize:12, color:"#8a8f8a", lineHeight:1.6 },
  actionRow: { padding:"0 12px 16px", display:"flex", gap:10 },
  goBtn: { flex:3, border:"none", color:"#0d0f0d", fontWeight:800, padding:"17px", borderRadius:12, cursor:"pointer", fontSize:16, fontFamily:"'Oswald',sans-serif", letterSpacing:2 },
  skipBtn: { flex:1, background:"#101210", border:"1px solid #1e231e", color:"#5a5f5a", padding:"17px 10px", borderRadius:12, cursor:"pointer", fontSize:13, fontFamily:"inherit" },
  doneCard: { margin:"0 12px 16px", border:"1px solid", borderRadius:14, padding:"24px", textAlign:"center", background:"#101210" },
  doneText: { fontSize:18, fontWeight:800, color:"#fff", fontFamily:"'Oswald',sans-serif", letterSpacing:1, marginTop:4 },
  doneSub: { fontSize:11, color:"#6b706b", marginTop:5 },
  skipCard: { margin:"0 12px 16px", background:"#101210", border:"1px solid #1e231e", borderRadius:14, padding:"18px", textAlign:"center" },
  undoBtn: { marginTop:10, background:"none", border:"1px solid #2a2f2a", color:"#8a8f8a", padding:"8px 18px", borderRadius:8, cursor:"pointer", fontSize:12, fontFamily:"inherit" },
  nextSection: { padding:"0 16px 20px" },
  nextTitle: { fontSize:9, color:"#4a4f4a", letterSpacing:2, marginBottom:10 },
  nextRow: { display:"flex", alignItems:"center", gap:10, padding:"11px 0", borderTop:"1px solid #161916" },
  nextType: { fontSize:9, padding:"3px 9px", borderRadius:6, letterSpacing:1, fontWeight:700, whiteSpace:"nowrap" },
  nextName: { flex:1, fontSize:14, color:"#a8ada8", fontWeight:500 },
  nextDur: { fontSize:11, color:"#4a4f4a" },
  woHeader: { display:"flex", alignItems:"center", gap:10, paddingTop:"calc(env(safe-area-inset-top,0px) + 14px)", paddingBottom:14, paddingLeft:14, paddingRight:14, borderBottom:"2px solid", position:"sticky", top:0, background:"#0d0f0d", zIndex:10 },
  backBtn: { background:"#101210", border:"1px solid #1e231e", color:"#8a8f8a", cursor:"pointer", fontSize:13, padding:"8px 14px", borderRadius:8, fontFamily:"inherit", fontWeight:600, whiteSpace:"nowrap" },
  timerWrap: { padding:"28px 20px", display:"flex", flexDirection:"column", alignItems:"center", gap:22 },
  intBadge: { border:"1px solid", borderRadius:14, padding:"14px 26px", textAlign:"center", minWidth:150 },
  timerCtrls: { display:"flex", gap:10, width:"100%", maxWidth:320 },
  playBtn: { flex:3, border:"2px solid", fontWeight:800, padding:"16px", borderRadius:12, cursor:"pointer", fontSize:15, fontFamily:"'Oswald',sans-serif", letterSpacing:2 },
  resetBtn: { flex:1, background:"#101210", border:"1px solid #1e231e", color:"#8a8f8a", padding:"16px", borderRadius:12, cursor:"pointer", fontSize:18, fontFamily:"inherit" },
  timerRef: { padding:"0 16px 40px" },
  refBlock: { display:"flex", gap:11, alignItems:"flex-start", marginBottom:11 },
};
