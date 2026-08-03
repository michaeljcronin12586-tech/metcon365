import { useState, useEffect, useRef } from "react";

// ═══════════════════════════════════════════════════════════════════════════════
// TACTICAL OPS — Pyramid Conditioning
// Military / Firefighting / Tactical work capacity
// Sprints · Stairs · Sandbags · Kettlebells · Weight Vest · Sleds · Rucks
// NO Olympic lifts · NO barbell squats
// ═══════════════════════════════════════════════════════════════════════════════

const TIERS = [
  { id:1, name:"BASE CAMP",      codename:"Recruit",     color:"#4ADE80", desc:"Build the engine. Bodyweight, light loads, learn to pace.",       sessionsToAdvance:6,
    loadGuide:{ vest:"10–20 lb", kb:"26–35 lb", bag:"40–60 lb", sled:"Light", ruck:"20 lb" } },
  { id:2, name:"FIELD READY",    codename:"Operator",    color:"#38BDF8", desc:"Add load and duration. Vest work, carries, sled starts.",         sessionsToAdvance:8,
    loadGuide:{ vest:"20 lb", kb:"35–44 lb", bag:"60–80 lb", sled:"Moderate", ruck:"25 lb" } },
  { id:3, name:"SMOKE SHOW",     codename:"Technician",  color:"#FBBF24", desc:"Firefighter engine. Stairs, drags, sustained grinds under load.", sessionsToAdvance:8,
    loadGuide:{ vest:"20–30 lb", kb:"44–53 lb", bag:"80 lb", sled:"Heavy", ruck:"30 lb" } },
  { id:4, name:"GUT CHECK",      codename:"Veteran",     color:"#FB923C", desc:"Long efforts, heavy carries, mixed-modal chaos. No easy days.",   sessionsToAdvance:10,
    loadGuide:{ vest:"30 lb", kb:"53 lb", bag:"80–100 lb", sled:"Heavy", ruck:"35 lb" } },
  { id:5, name:"MASS CASUALTY",  codename:"Team Leader", color:"#F87171", desc:"Sustained max-effort work capacity. Built for the worst day.",    sessionsToAdvance:12,
    loadGuide:{ vest:"30–40 lb", kb:"53–70 lb", bag:"100 lb", sled:"Max", ruck:"40 lb" } },
  { id:6, name:"SELECTION",      codename:"Ghost",       color:"#C084FC", desc:"The apex. Everything, under load, for time, when you're smoked.", sessionsToAdvance:999,
    loadGuide:{ vest:"40 lb", kb:"70 lb", bag:"100+ lb", sled:"Max", ruck:"45 lb" } },
];

// Score type per workout format
const SCORE_TYPE = { "FOR TIME":"time", "CHIPPER":"time", "LADDER":"time", "AMRAP":"rounds", "INTERVALS":"note", "EMOM":"note" };

// Universal warm-up by tier intensity
const WARMUPS = {
  low:  "5 min easy cardio · leg swings ×10 ea · hip circles ×10 · arm circles ×15 · 10 air squats · 10 push-ups",
  mid:  "8 min easy cardio · world's greatest stretch ×5 ea · hip circles · 15 air squats · 10 push-ups · 2 light sled/carry passes",
  high: "10 min build-up cardio · dynamic hip/T-spine work · 20 air squats · 15 push-ups · light sandbag ground-to-shoulder ×5 · 1 easy loaded pass at 50%",
};

// Gear substitutions — the app should work wherever you are
const SUBS = {
  "Sled":        "No sled → heavy sandbag drag on grass, or 6 × 40m hill sprints",
  "Stairs":      "No stairs → 30 box step-ups (weighted), or steep hill repeats",
  "Sandbag":     "No sandbag → heavy duffel, water jug, or single heavy KB for carries",
  "Weight Vest": "No vest → loaded backpack (books/water jugs) at same weight",
  "Ruck":        "No ruck → weight vest, or backpack with 25–45 lb",
  "Kettlebell":  "No KB → dumbbell for swings/carries, adjust reps for lighter load",
  "Hill":        "No hill → treadmill at 10–12% incline, or stair repeats",
};

const WORKOUTS = {
  1: [
    { name:"First Formation", type:"FOR TIME", dur:12, wu:"low", gear:["Bodyweight","Weight Vest"],
      brief:"Baseline test. Move steady, don't redline.",
      blocks:[{move:"Run / Ruck",detail:"400m easy pace"},{move:"Air Squats",detail:"40 reps"},{move:"Push-Ups",detail:"30 reps"},{move:"Walking Lunges",detail:"40 steps"},{move:"Run / Ruck",detail:"400m to finish"}],
      rx:"Vest optional (10–20 lb). Target sub-12 min. This is your benchmark — log the time and beat it later." },
    { name:"Stair Intro", type:"INTERVALS", dur:15, rounds:5, wu:"low", gear:["Stairs"],
      brief:"5 rounds. Learn to pace stairs — they humble everyone.",
      blocks:[{move:"Stair Climb",detail:"3–4 flights, fast"},{move:"Walk Down",detail:"Recover on the descent"},{move:"Rest",detail:"60 sec between rounds"}],
      rx:"Steady effort, not a sprint yet. Log your climb times — consistency is the goal." },
    { name:"KB Foundations", type:"EMOM", dur:16, rounds:8, wu:"low", gear:["Kettlebell"],
      brief:"E2MOM × 8. Groove the swing and the carry.",
      blocks:[{move:"KB Swings",detail:"15 reps (Russian, chest height)"},{move:"KB Suitcase Carry",detail:"40m each side, remaining time"}],
      rx:"26–35 lb bell. Rest is whatever's left of the 2 min. Hinge — don't squat the swing." },
    { name:"Sandbag Onboard", type:"AMRAP", dur:12, wu:"low", gear:["Sandbag"],
      brief:"AMRAP 12. Meet the bag.",
      blocks:[{move:"Sandbag Clean to Shoulder",detail:"5 each side"},{move:"Sandbag Carry",detail:"40m bear hug"},{move:"Sandbag Ground-to-Shoulder",detail:"5 reps"}],
      rx:"40–60 lb bag. Brace hard before every pull. Log rounds + reps." },
    { name:"Sprint Ladder", type:"LADDER", dur:14, wu:"mid", gear:["Open Ground"],
      brief:"Ascending then descending sprints. Build the top end gently.",
      blocks:[{move:"Sprints",detail:"50 → 100 → 150 → 200 → 150 → 100 → 50m"},{move:"Walk back",detail:"Full recovery between each"}],
      rx:"Build to ~80% effort. Full rest. This is priming, not punishment." },
    { name:"Ruck & Carry", type:"FOR TIME", dur:20, wu:"low", gear:["Ruck","Kettlebell"],
      brief:"Steady state under light load.",
      blocks:[{move:"Ruck / Vest Walk",detail:"800m brisk"},{move:"KB Farmer Carry",detail:"100m"},{move:"Ruck / Vest Walk",detail:"800m brisk"}],
      rx:"Keep moving. This builds the aerobic base everything else sits on." },
  ],
  2: [
    { name:"Engine Start", type:"AMRAP", dur:15, wu:"mid", gear:["Weight Vest","Kettlebell"],
      brief:"AMRAP 15 under vest. Settle into discomfort.",
      blocks:[{move:"Run / Ruck",detail:"200m"},{move:"KB Goblet Squats",detail:"15 reps"},{move:"Push-Ups",detail:"20 reps"},{move:"KB Swings",detail:"20 reps"}],
      rx:"20 lb vest, 35–44 lb bell. Target 5+ rounds. Break before you fail." },
    { name:"Sled Starts", type:"INTERVALS", dur:16, rounds:8, wu:"mid", gear:["Sled","Weight Vest"],
      brief:"8 rounds. Drive the sled, walk it back.",
      blocks:[{move:"Sled Push",detail:"25m hard drive"},{move:"Sled Pull (backward drag)",detail:"25m back"},{move:"Rest",detail:"60 sec"}],
      rx:"Moderate load — should slow you but not stop you. Low hips, arms locked on the push." },
    { name:"Stadium Grind", type:"INTERVALS", dur:18, rounds:6, wu:"mid", gear:["Stairs","Weight Vest"],
      brief:"6 rounds. Vest on the stairs now.",
      blocks:[{move:"Stair Climb",detail:"4–5 flights fast"},{move:"Push-Ups (at top)",detail:"15 reps"},{move:"Walk Down",detail:"Recover"},{move:"Rest",detail:"45 sec"}],
      rx:"20 lb vest. Consistent climb times = good pacing." },
    { name:"Sandbag Chipper", type:"CHIPPER", dur:18, wu:"mid", gear:["Sandbag","Weight Vest"],
      brief:"Chip through it. One pass, no rounds.",
      blocks:[{move:"Sandbag Carry",detail:"200m bear hug"},{move:"Sandbag Ground-to-Shoulder",detail:"20 reps (alt shoulders)"},{move:"Sandbag Reverse Lunges",detail:"30 steps"},{move:"Sandbag Carry",detail:"200m to finish"}],
      rx:"60–80 lb bag. Set it down when you must — keep the clock honest." },
    { name:"400 Repeats", type:"INTERVALS", dur:20, rounds:5, wu:"mid", gear:["Track","Weight Vest"],
      brief:"5 × 400m. Learn your sustainable pace.",
      blocks:[{move:"Run",detail:"400m at 80% effort"},{move:"Rest",detail:"90 sec walk"}],
      rx:"Hold splits within 10 sec of each other. Even pacing wins. Log your splits." },
    { name:"Carry Medley", type:"FOR TIME", dur:16, wu:"mid", gear:["Kettlebell","Sandbag"],
      brief:"Loaded carries back to back. Grip and core.",
      blocks:[{move:"KB Farmer Carry",detail:"100m heavy"},{move:"Sandbag Bear Hug Carry",detail:"100m"},{move:"KB Rack Carry",detail:"100m (50 each side)"},{move:"Sandbag Shoulder Carry",detail:"100m (50 each side)"}],
      rx:"Minimize drops. Log total drops alongside your time." },
  ],
  3: [
    { name:"Working Fire", type:"FOR TIME", dur:20, wu:"high", gear:["Stairs","Weight Vest","Sandbag"],
      brief:"Fireground simulation. Stairs under load, then work.",
      blocks:[{move:"Stair Climb (vest)",detail:"6 flights"},{move:"Sandbag Drag",detail:"30m (victim drag)"},{move:"Sandbag Ground-to-Shoulder",detail:"15 reps"},{move:"Stair Climb (vest)",detail:"6 flights"},{move:"Sandbag Drag",detail:"30m back"}],
      rx:"20–30 lb vest, 80 lb bag. This is the job. Move with purpose." },
    { name:"Sled Suffer", type:"INTERVALS", dur:18, rounds:8, wu:"high", gear:["Sled","Weight Vest"],
      brief:"8 heavy rounds. Push, pull, no quit.",
      blocks:[{move:"Sled Push",detail:"30m heavy"},{move:"Sled Rope Pull",detail:"30m hand-over-hand"},{move:"Rest",detail:"45 sec"}],
      rx:"Heavy sled, grind pace. Drive through the legs, brace the trunk." },
    { name:"KB Gauntlet", type:"EMOM", dur:20, rounds:20, wu:"mid", gear:["Kettlebell","Weight Vest"],
      brief:"EMOM 20. Four movements rotating.",
      blocks:[{move:"Min 1",detail:"KB Swings ×20"},{move:"Min 2",detail:"KB Goblet Squats ×15"},{move:"Min 3",detail:"KB Push Press ×10 each"},{move:"Min 4",detail:"KB Farmer Hold, remaining time"}],
      rx:"44–53 lb bell. If you can't finish a minute's reps, scale reps — not load." },
    { name:"Hose Advance", type:"CHIPPER", dur:22, wu:"high", gear:["Sled","Sandbag","Weight Vest"],
      brief:"Simulated hose advance and haul. One brutal pass.",
      blocks:[{move:"Sled Pull (toward you)",detail:"50m hand-over-hand"},{move:"Sandbag Carry",detail:"100m"},{move:"Sandbag Ground-to-Shoulder",detail:"20 reps"},{move:"Sled Push",detail:"50m"},{move:"Sandbag Drag",detail:"50m to finish"}],
      rx:"Full kit. Pace it or it breaks you at halfway." },
    { name:"Hill Sprints", type:"INTERVALS", dur:18, rounds:10, wu:"high", gear:["Hill","Weight Vest"],
      brief:"10 hill sprints. Where mental toughness gets built.",
      blocks:[{move:"Hill Sprint",detail:"40–50m steep, max effort"},{move:"Walk Down",detail:"Full recovery"}],
      rx:"Every sprint at 90%+. No jogging the last two — earn them." },
    { name:"The Grind", type:"AMRAP", dur:20, wu:"high", gear:["Sandbag","Kettlebell","Weight Vest"],
      brief:"AMRAP 20. Sustained mixed work.",
      blocks:[{move:"Sandbag Carry",detail:"50m"},{move:"KB Swings",detail:"20 reps"},{move:"Sandbag Reverse Lunges",detail:"20 steps"},{move:"KB Push Press",detail:"10 each side"},{move:"Run / Ruck",detail:"200m"}],
      rx:"Target 4+ rounds. Keep transitions tight — that's where rounds are won." },
  ],
  4: [
    { name:"Long Haul", type:"FOR TIME", dur:30, wu:"high", gear:["Ruck","Sandbag","Kettlebell"],
      brief:"30 min of loaded movement. Mental as much as physical.",
      blocks:[{move:"Ruck",detail:"1 mile / 1600m"},{move:"Sandbag Ground-to-Shoulder",detail:"30 reps"},{move:"KB Farmer Carry",detail:"200m"},{move:"Ruck",detail:"800m to finish"}],
      rx:"30 lb ruck, 80–100 lb bag. Settle in — this rewards patience and grit." },
    { name:"Sled Marathon", type:"INTERVALS", dur:24, rounds:10, wu:"high", gear:["Sled","Weight Vest"],
      brief:"10 rounds heavy sled. Legs will scream.",
      blocks:[{move:"Sled Push",detail:"40m heavy"},{move:"Sled Backward Drag",detail:"40m"},{move:"Rest",detail:"40 sec"}],
      rx:"Heavy, short rest. A leg and lung annihilator — respect the pace." },
    { name:"Stairwell Hell", type:"INTERVALS", dur:24, rounds:8, wu:"high", gear:["Stairs","Weight Vest","Kettlebell"],
      brief:"8 rounds. Stairs plus KB work under load.",
      blocks:[{move:"Stair Climb (vest)",detail:"8 flights"},{move:"KB Swings",detail:"20 reps at top"},{move:"Walk Down",detail:"Recover"},{move:"Rest",detail:"30 sec"}],
      rx:"30 lb vest, 53 lb bell. High-rise scenario. Controlled, relentless." },
    { name:"Casualty Carry", type:"CHIPPER", dur:26, wu:"high", gear:["Sandbag","Sled","Weight Vest"],
      brief:"Drag, carry, haul. The rescue chipper.",
      blocks:[{move:"Sandbag Drag",detail:"100m (victim drag)"},{move:"Sandbag Ground-to-Shoulder",detail:"25 reps"},{move:"Sled Pull",detail:"75m hand-over-hand"},{move:"Sandbag Carry",detail:"200m"},{move:"Sled Push",detail:"75m to finish"}],
      rx:"Full heavy kit. Break the big sets into chunks and keep moving." },
    { name:"800 Repeats", type:"INTERVALS", dur:28, rounds:5, wu:"high", gear:["Track","Weight Vest"],
      brief:"5 × 800m. The classic engine tester, now under vest.",
      blocks:[{move:"Run",detail:"800m hard"},{move:"Rest",detail:"2 min"}],
      rx:"Vest 20–30 lb. The last rep should match the first. Log all five splits." },
    { name:"Chaos AMRAP", type:"AMRAP", dur:25, wu:"high", gear:["Sandbag","Kettlebell","Sled","Weight Vest"],
      brief:"AMRAP 25. Everything, rotating, under load.",
      blocks:[{move:"Sled Push",detail:"30m"},{move:"Sandbag Ground-to-Shoulder",detail:"10 reps"},{move:"KB Swings",detail:"25 reps"},{move:"Sandbag Carry",detail:"50m"},{move:"Hill / Stair Sprint",detail:"1 climb"}],
      rx:"Target 4+ rounds. Long and unforgiving — fuel and hydrate beforehand." },
  ],
  5: [
    { name:"Mass Cal", type:"FOR TIME", dur:35, wu:"high", gear:["Sandbag","Sled","Kettlebell","Weight Vest"],
      brief:"35 min. Sustained rescue-scenario work capacity.",
      blocks:[{move:"Sandbag Drag",detail:"100m"},{move:"Sled Push",detail:"50m"},{move:"Sandbag Ground-to-Shoulder",detail:"30 reps"},{move:"KB Farmer Carry",detail:"200m"},{move:"Sled Pull",detail:"50m"},{move:"Sandbag Carry",detail:"200m to finish"}],
      rx:"Vest 30–40 lb. A war of attrition. Pace to survive it, not to win the first 5 min." },
    { name:"Sled Death March", type:"INTERVALS", dur:30, rounds:12, wu:"high", gear:["Sled","Weight Vest"],
      brief:"12 rounds. Heaviest sled you can move with purpose.",
      blocks:[{move:"Sled Push",detail:"40m max heavy"},{move:"Sled Rope Pull",detail:"40m"},{move:"Rest",detail:"30 sec"}],
      rx:"Max sustainable load. 30 sec rest is not enough — that's the point." },
    { name:"Vertical Assault", type:"INTERVALS", dur:30, rounds:10, wu:"high", gear:["Stairs","Weight Vest","Sandbag"],
      brief:"10 rounds. Stairs with a bag. High-rise nightmare.",
      blocks:[{move:"Stair Climb (vest + bag)",detail:"8–10 flights carrying sandbag"},{move:"Sandbag Ground-to-Shoulder",detail:"10 reps at top"},{move:"Walk Down",detail:"Recover"},{move:"Rest",detail:"30 sec"}],
      rx:"40 lb vest, 80–100 lb bag up. Scale flights before you scale load." },
    { name:"The Full Send", type:"CHIPPER", dur:32, wu:"high", gear:["Sandbag","Sled","Kettlebell","Weight Vest"],
      brief:"Massive chipper. One pass through hell.",
      blocks:[{move:"Sled Pull",detail:"100m"},{move:"Sandbag Ground-to-Shoulder",detail:"40 reps"},{move:"KB Swings",detail:"50 reps"},{move:"Sandbag Drag",detail:"100m"},{move:"Sled Push",detail:"100m"},{move:"Sandbag Carry",detail:"200m to finish"}],
      rx:"Full max kit. Chunk everything. Expect 25–32 min of continuous grind." },
    { name:"Mile Repeats", type:"INTERVALS", dur:32, rounds:3, wu:"high", gear:["Track","Weight Vest"],
      brief:"3 × 1 mile under vest. Pure engine and will.",
      blocks:[{move:"Run",detail:"1 mile hard"},{move:"Rest",detail:"3 min"}],
      rx:"Vest 30 lb. Negative split if you can. The mind breaks before the legs." },
    { name:"Total Chaos", type:"AMRAP", dur:30, wu:"high", gear:["Sandbag","Kettlebell","Sled","Stairs","Weight Vest"],
      brief:"AMRAP 30. Every modality, maximum load.",
      blocks:[{move:"Sled Push",detail:"40m"},{move:"Stair / Hill Climb",detail:"1 full climb"},{move:"Sandbag Ground-to-Shoulder",detail:"15 reps"},{move:"KB Push Press",detail:"10 each side"},{move:"Sandbag Carry",detail:"100m"},{move:"Run / Ruck",detail:"200m"}],
      rx:"Target 4+ rounds. Half an hour of maximal mixed work." },
  ],
  6: [
    { name:"Selection Day", type:"FOR TIME", dur:45, wu:"high", gear:["Ruck","Sandbag","Sled","Kettlebell","Weight Vest"],
      brief:"45 min. The apex test. Everything you've built.",
      blocks:[{move:"Ruck",detail:"1 mile (45 lb)"},{move:"Sandbag Ground-to-Shoulder",detail:"50 reps"},{move:"Sled Push",detail:"100m"},{move:"KB Farmer Carry",detail:"400m"},{move:"Sandbag Drag",detail:"100m"},{move:"Sled Pull",detail:"100m"},{move:"Ruck",detail:"1 mile to finish"}],
      rx:"Max everything, 45 lb ruck. The standard few reach. Own it." },
    { name:"Ghost Protocol", type:"INTERVALS", dur:40, rounds:12, wu:"high", gear:["Sled","Sandbag","Weight Vest"],
      brief:"12 rounds. Max load, minimal rest, no mercy.",
      blocks:[{move:"Sled Push",detail:"40m max"},{move:"Sandbag Ground-to-Shoulder",detail:"10 reps"},{move:"Sled Pull",detail:"40m"},{move:"Rest",detail:"20 sec"}],
      rx:"Everything maxed, 20 sec rest. Only Ghost tier attempts this." },
    { name:"Tower Run", type:"INTERVALS", dur:40, rounds:12, wu:"high", gear:["Stairs","Weight Vest","Sandbag"],
      brief:"12 rounds. Loaded stairs until your legs quit.",
      blocks:[{move:"Stair Climb (vest + bag)",detail:"10 flights with sandbag"},{move:"Sandbag Ground-to-Shoulder",detail:"12 reps"},{move:"Walk Down",detail:"Recover"},{move:"Rest",detail:"20 sec"}],
      rx:"40 lb vest + 100 lb bag. The definitive high-rise standard." },
    { name:"The Reckoning", type:"CHIPPER", dur:42, wu:"high", gear:["Sandbag","Sled","Kettlebell","Ruck","Weight Vest"],
      brief:"The ultimate chipper. One pass. Empty the tank.",
      blocks:[{move:"Ruck",detail:"800m"},{move:"Sled Pull",detail:"100m"},{move:"Sandbag Ground-to-Shoulder",detail:"50 reps"},{move:"KB Swings",detail:"75 reps"},{move:"Sandbag Drag",detail:"100m"},{move:"Sled Push",detail:"100m"},{move:"Sandbag Carry",detail:"400m"},{move:"Ruck",detail:"800m to finish"}],
      rx:"Everything, max load. 35–42 min of continuous max effort." },
    { name:"2-Mile Standard", type:"INTERVALS", dur:40, rounds:2, wu:"high", gear:["Track","Weight Vest"],
      brief:"2 × 2 miles under vest. The aerobic and mental apex.",
      blocks:[{move:"Run",detail:"2 miles hard"},{move:"Rest",detail:"5 min"}],
      rx:"Vest 40 lb. Hold pace across both. This separates the strong." },
    { name:"Apex", type:"AMRAP", dur:40, wu:"high", gear:["Sandbag","Kettlebell","Sled","Stairs","Ruck","Weight Vest"],
      brief:"AMRAP 40. Every modality, max load, 40 minutes.",
      blocks:[{move:"Sled Push",detail:"50m"},{move:"Stair / Hill Climb",detail:"1 full climb (loaded)"},{move:"Sandbag Ground-to-Shoulder",detail:"20 reps"},{move:"KB Push Press",detail:"12 each side"},{move:"Sandbag Carry",detail:"100m"},{move:"Ruck / Run",detail:"400m"}],
      rx:"Target 4+ rounds. The peak of tactical conditioning." },
  ],
};

// ── STORAGE (keys preserved from v1) ────────────────────────────────────────────
const LS = {
  get:(k)=>{ try{ const v=localStorage.getItem(k); return v?JSON.parse(v):null; }catch{ return null; } },
  set:(k,v)=>{ try{ localStorage.setItem(k,JSON.stringify(v)); }catch{} },
};
const todayKey = () => { const d=new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`; };

function getProgress(){ return LS.get("metcon_progress") || { tier:1, sessionsInTier:0, workoutIndex:0 }; }
function currentWorkout(p){ const l=WORKOUTS[p.tier]; return l[p.workoutIndex % l.length]; }

// Best previous result for a named workout
function bestResult(results, name, scoreType){
  const entries = Object.values(results).filter(r => r.workout === name && r.score);
  if (!entries.length) return null;
  if (scoreType === "time") {
    const withSec = entries.filter(e=>e.seconds>0);
    if (!withSec.length) return null;
    return withSec.reduce((a,b)=> b.seconds < a.seconds ? b : a);
  }
  if (scoreType === "rounds") {
    const withR = entries.filter(e=>e.rounds>0);
    if (!withR.length) return null;
    return withR.reduce((a,b)=> b.rounds > a.rounds ? b : a);
  }
  return entries[entries.length-1];
}
const fmtSec = (s) => `${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`;

// ── BACKUP ──────────────────────────────────────────────────────────────────────
function exportBackup(){
  const data={};
  try{ for(let i=0;i<localStorage.length;i++){ const k=localStorage.key(i); if(k&&k.startsWith("metcon_")) data[k]=localStorage.getItem(k); } }catch{}
  const blob=new Blob([JSON.stringify({app:"tactical-ops",exported:new Date().toISOString(),data},null,2)],{type:"application/json"});
  const url=URL.createObjectURL(blob); const a=document.createElement("a");
  a.href=url; a.download=`tactical-ops-backup-${new Date().toISOString().slice(0,10)}.json`;
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function importBackup(file,onDone){
  const r=new FileReader();
  r.onload=(e)=>{ try{ const p=JSON.parse(e.target.result); const d=p.data||p;
    Object.entries(d).forEach(([k,v])=>{ if(k.startsWith("metcon_")) localStorage.setItem(k,v); }); onDone(true);
  }catch{ onDone(false); } };
  r.onerror=()=>onDone(false);
  r.readAsText(file);
}

const TYPE_ICON = { "FOR TIME":"⏱","AMRAP":"🔁","INTERVALS":"📊","EMOM":"⏲","LADDER":"📈","CHIPPER":"🪓" };

// ═══════════════════════════════════════════════════════════════════════════════
export default function App(){
  const [progress,setProgress] = useState(getProgress);
  const [completed,setCompleted] = useState(()=>LS.get("metcon_completed")||{});
  const [skipped,setSkipped] = useState(()=>LS.get("metcon_skipped")||{});
  const [results,setResults] = useState(()=>LS.get("metcon_results")||{});
  const [view,setView] = useState("home");
  const [pendingScore,setPendingScore] = useState(null); // {elapsedSec}

  const tier = TIERS[progress.tier-1];
  const workout = currentWorkout(progress);
  const scoreType = SCORE_TYPE[workout.type] || "note";
  const todayDone = completed[todayKey()];
  const todaySkip = skipped[todayKey()];
  const pb = bestResult(results, workout.name, scoreType);

  const saveProgress = (p)=>{ setProgress(p); LS.set("metcon_progress",p); };

  // Called after score entry
  const finalizeComplete = (scoreData) => {
    const stamp = Date.now();
    const nc = { ...completed, [todayKey()]:{ tier:progress.tier, workout:workout.name, ts:stamp } };
    setCompleted(nc); LS.set("metcon_completed",nc);
    const nr = { ...results, [`${todayKey()}_${workout.name}`]:{ workout:workout.name, tier:progress.tier, date:todayKey(), ts:stamp, ...scoreData } };
    setResults(nr); LS.set("metcon_results",nr);

    const ns = progress.sessionsInTier+1;
    const np = (ns >= tier.sessionsToAdvance && progress.tier < 6)
      ? { tier:progress.tier+1, sessionsInTier:0, workoutIndex:0 }
      : { ...progress, sessionsInTier:ns, workoutIndex:progress.workoutIndex+1 };
    saveProgress(np);
    setPendingScore(null);
    setView("home");
  };

  const skipToday = ()=>{
    const ns={...skipped,[todayKey()]:true}; setSkipped(ns); LS.set("metcon_skipped",ns);
    saveProgress({...progress, workoutIndex:progress.workoutIndex+1});
  };

  const setTier = (t)=> saveProgress({ tier:t, sessionsInTier:0, workoutIndex:0 });

  if (view==="timer")  return <TimerView workout={workout} tier={tier} onBack={()=>setView("home")} onFinish={(sec)=>{ setPendingScore({elapsedSec:sec}); setView("score"); }} />;
  if (view==="score")  return <ScoreView workout={workout} tier={tier} scoreType={scoreType} pb={pb} elapsedSec={pendingScore?.elapsedSec||0} onCancel={()=>setView("home")} onSave={finalizeComplete} />;
  if (view==="tiers")  return <TiersView progress={progress} onBack={()=>setView("home")} onSetTier={setTier} />;
  if (view==="log")    return <LogView completed={completed} skipped={skipped} results={results} onBack={()=>setView("home")} />;

  const pct = progress.tier<6 ? Math.min(100,Math.round((progress.sessionsInTier/tier.sessionsToAdvance)*100)) : 100;
  const relevantSubs = workout.gear.map(g=>SUBS[g]).filter(Boolean);

  return (
    <div style={S.app}>
      {/* Header */}
      <div style={S.header}>
        <div style={S.headerRow}>
          <div>
            <div style={S.logo}>TACTICAL<span style={{color:tier.color}}>OPS</span></div>
            <div style={S.sub}>Pyramid Conditioning</div>
          </div>
          <div style={{display:"flex",gap:8}}>
            <button onClick={()=>setView("tiers")} style={S.iconBtn} aria-label="Pyramid">▲</button>
            <button onClick={()=>setView("log")} style={S.iconBtn} aria-label="Log">▤</button>
          </div>
        </div>
      </div>

      {/* Tier banner */}
      <div style={{...S.tierBanner, borderColor:tier.color, background:`linear-gradient(140deg, ${tier.color}20, transparent 70%)`}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",gap:10}}>
          <div style={{flex:1}}>
            <div style={{...S.tierLevel,color:tier.color}}>TIER {tier.id} OF 6 · {tier.codename.toUpperCase()}</div>
            <div style={S.tierName}>{tier.name}</div>
            <div style={S.tierDesc}>{tier.desc}</div>
          </div>
        </div>
        <div style={{marginTop:14}}>
          <div style={{display:"flex",justifyContent:"space-between",marginBottom:6}}>
            <span style={{fontSize:10,color:"#8a908a",letterSpacing:1,fontWeight:600}}>
              {progress.tier<6 ? `ADVANCE TO TIER ${tier.id+1}` : "MAX TIER"}
            </span>
            <span style={{fontSize:11,color:tier.color,fontWeight:800}}>
              {progress.tier<6 ? `${progress.sessionsInTier} / ${tier.sessionsToAdvance}` : `${progress.sessionsInTier} logged`}
            </span>
          </div>
          <div style={S.progTrack}><div style={{width:`${pct}%`,height:"100%",background:tier.color,borderRadius:4,transition:"width .4s"}}/></div>
        </div>
      </div>

      {/* Loading card — per-tier gear weights */}
      <div style={S.loadCard}>
        <div style={S.loadTitle}>TODAY'S LOADING</div>
        <div style={S.loadGrid}>
          {Object.entries(tier.loadGuide).map(([k,v])=>(
            <div key={k} style={S.loadItem}>
              <div style={{fontSize:9,color:"#6b716b",letterSpacing:1,textTransform:"uppercase"}}>{k}</div>
              <div style={{fontSize:13,color:"#dfe5df",fontWeight:700,marginTop:2}}>{v}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Workout card */}
      <div style={{...S.woCard,borderColor:tier.color+"66"}}>
        <div style={S.woTop}>
          <div style={{...S.typeTag,background:tier.color+"22",color:tier.color,borderColor:tier.color+"66"}}>
            {TYPE_ICON[workout.type]||"⚙"} {workout.type}
          </div>
          <div style={S.woDur}>{workout.dur} MIN CAP</div>
        </div>
        <div style={{...S.woName,color:tier.color}}>{workout.name}</div>
        <div style={S.woBrief}>{workout.brief}</div>

        {/* Personal best */}
        {pb && (
          <div style={{...S.pbBar,borderColor:tier.color+"44"}}>
            <span style={{fontSize:14}}>🏆</span>
            <div style={{flex:1}}>
              <div style={{fontSize:11,color:"#8a908a",letterSpacing:1}}>YOUR BEST</div>
              <div style={{fontSize:14,color:tier.color,fontWeight:800}}>
                {scoreType==="time" ? fmtSec(pb.seconds)
                 : scoreType==="rounds" ? `${pb.rounds} rounds${pb.reps?` + ${pb.reps}`:""}`
                 : (pb.score||"Logged")}
                <span style={{fontSize:11,color:"#6b716b",fontWeight:500}}> · {pb.date}</span>
              </div>
            </div>
            <div style={{fontSize:10,color:tier.color,fontWeight:700,letterSpacing:1}}>BEAT IT</div>
          </div>
        )}

        <div style={S.gearRow}>{workout.gear.map(g=><span key={g} style={S.gearTag}>{g}</span>)}</div>

        {/* Warm-up */}
        <div style={S.wuBox}>
          <div style={{fontSize:9,letterSpacing:2,color:"#6b716b",fontWeight:700,marginBottom:5}}>WARM-UP FIRST</div>
          <div style={{fontSize:12,color:"#9aa09a",lineHeight:1.6}}>{WARMUPS[workout.wu]}</div>
        </div>

        {/* Blocks */}
        <div style={S.blockList}>
          {workout.blocks.map((bl,i)=>(
            <div key={i} style={S.block}>
              <div style={{...S.blockNum,background:tier.color+"1f",color:tier.color}}>{i+1}</div>
              <div style={{flex:1}}>
                <div style={S.blockMove}>{bl.move}</div>
                <div style={S.blockDetail}>{bl.detail}</div>
              </div>
            </div>
          ))}
        </div>

        <div style={{...S.rxBox,borderColor:tier.color+"33"}}>
          <div style={{...S.rxLabel,color:tier.color}}>RX / STANDARD</div>
          <div style={S.rxText}>{workout.rx}</div>
        </div>

        {/* Substitutions */}
        {relevantSubs.length>0 && (
          <details style={S.subsBox}>
            <summary style={S.subsSummary}>No gear? Substitutions</summary>
            <div style={{marginTop:8,display:"flex",flexDirection:"column",gap:6}}>
              {relevantSubs.map((s,i)=><div key={i} style={{fontSize:12,color:"#9aa09a",lineHeight:1.5}}>• {s}</div>)}
            </div>
          </details>
        )}
      </div>

      {/* Actions */}
      {!todayDone && !todaySkip ? (
        <div style={S.actionRow}>
          <button onClick={()=>setView("timer")} style={{...S.goBtn,background:tier.color}}>▶ BEGIN</button>
          <button onClick={()=>setView("score")} style={S.manualBtn}>Log<br/>manually</button>
          <button onClick={skipToday} style={S.skipBtn}>Skip</button>
        </div>
      ) : todayDone ? (
        <div style={{...S.doneCard,borderColor:tier.color+"66"}}>
          <div style={{fontSize:34,color:tier.color,lineHeight:1}}>✓</div>
          <div style={S.doneText}>MISSION COMPLETE</div>
          <div style={S.doneSub}>{todayDone.workout} · {new Date(todayDone.ts).toLocaleTimeString("en-US",{hour:"numeric",minute:"2-digit"})}</div>
        </div>
      ) : (
        <div style={S.skipCard}>
          <div style={{fontSize:13,color:"#8a908a"}}>Skipped today. Back at it tomorrow.</div>
          <button onClick={()=>{const s={...skipped};delete s[todayKey()];setSkipped(s);LS.set("metcon_skipped",s);}} style={S.undoBtn}>Undo</button>
        </div>
      )}

      {/* Next up */}
      <div style={S.nextSection}>
        <div style={S.nextTitle}>NEXT IN ROTATION</div>
        {[1,2,3].map(off=>{
          const l=WORKOUTS[progress.tier];
          const nw=l[(progress.workoutIndex+off)%l.length];
          return (
            <div key={off} style={S.nextRow}>
              <span style={{...S.nextType,background:tier.color+"18",color:tier.color}}>{nw.type}</span>
              <span style={S.nextName}>{nw.name}</span>
              <span style={S.nextDur}>{nw.dur}m</span>
            </div>
          );
        })}
      </div>

      {/* Backup */}
      <div style={{display:"flex",gap:8,padding:"0 14px 30px"}}>
        <button onClick={exportBackup} style={S.backupBtn}>⬇ Backup data</button>
        <label style={{...S.backupBtn,textAlign:"center"}}>
          ⬆ Restore
          <input type="file" accept="application/json" style={{display:"none"}}
            onChange={(e)=>{const f=e.target.files?.[0]; if(f) importBackup(f,(ok)=>{ ok?window.location.reload():alert("Could not read that backup file."); });}} />
        </label>
      </div>
    </div>
  );
}

// ── TIMER ───────────────────────────────────────────────────────────────────────
function TimerView({workout,tier,onBack,onFinish}){
  const cap = workout.dur*60;
  const [elapsed,setElapsed] = useState(0);
  const [running,setRunning] = useState(false);
  const ref = useRef(null);
  const isInterval = ["INTERVALS","EMOM"].includes(workout.type);
  const workDur = workout.type==="EMOM"?60:40, restDur = workout.type==="EMOM"?0:20;
  const [intSec,setIntSec] = useState(0);
  const [intMode,setIntMode] = useState("work");
  const beep = (n=1)=>{ try{ if(navigator.vibrate) navigator.vibrate(n===1?[200]:[300,100,300]); }catch{}
    try{ const C=window.AudioContext||window.webkitAudioContext; if(!C)return; const ac=new C();
      const o=ac.createOscillator(),g=ac.createGain(); o.connect(g); g.connect(ac.destination);
      o.frequency.value=880; o.start(); g.gain.setValueAtTime(.15,ac.currentTime);
      g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+.4); o.stop(ac.currentTime+.4);}catch{} };

  useEffect(()=>{
    if(running){
      ref.current=setInterval(()=>{
        setElapsed(p=>p+1);
        if(isInterval){
          setIntSec(p=>{
            const cyc=workDur+restDur, pos=(p+1)%cyc;
            const mode = pos<workDur?"work":"rest";
            setIntMode(prev=>{ if(prev!==mode) beep(1); return mode; });
            return p+1;
          });
        }
      },1000);
    }
    return ()=>clearInterval(ref.current);
  },[running,isInterval,workDur,restDur]);

  // Count UP (elapsed) — for-time workouts need real finish time, not a countdown
  const mm=Math.floor(elapsed/60), ss=elapsed%60;
  const pct=Math.min(1,elapsed/cap);
  const overCap = elapsed>cap;
  const cyc=workDur+restDur, cycPos=isInterval?intSec%cyc:0;
  const intRemaining = intMode==="work"?workDur-cycPos:cyc-cycPos;
  const round = isInterval?Math.floor(intSec/cyc)+1:null;

  return (
    <div style={S.app}>
      <div style={{...S.woHeader,borderBottomColor:tier.color}}>
        <button onClick={onBack} style={S.backBtn}>← Abort</button>
        <div style={{flex:1,textAlign:"center"}}>
          <div style={{fontSize:9,letterSpacing:3,color:tier.color,fontWeight:700}}>{workout.type} · TIER {tier.id}</div>
          <div style={{fontSize:16,fontWeight:700,color:"#fff"}}>{workout.name}</div>
        </div>
        <div style={{width:64}}/>
      </div>

      <div style={S.timerWrap}>
        <div style={{position:"relative",width:250,height:250,margin:"0 auto"}}>
          <svg width={250} height={250} style={{transform:"rotate(-90deg)"}}>
            <circle cx={125} cy={125} r={108} fill="none" stroke="#1a201a" strokeWidth={14}/>
            <circle cx={125} cy={125} r={108} fill="none" stroke={overCap?"#F87171":tier.color} strokeWidth={14}
              strokeDasharray={`${pct*2*Math.PI*108} ${2*Math.PI*108}`} strokeLinecap="round" style={{transition:"stroke-dasharray .5s"}}/>
          </svg>
          <div style={{position:"absolute",inset:0,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center"}}>
            <div style={{fontSize:58,fontWeight:800,color:overCap?"#F87171":tier.color,lineHeight:1,letterSpacing:-2,fontVariantNumeric:"tabular-nums"}}>
              {String(mm).padStart(2,"0")}:{String(ss).padStart(2,"0")}
            </div>
            <div style={{fontSize:10,color:"#6b716b",letterSpacing:3,marginTop:6}}>
              {overCap?`OVER CAP (${workout.dur}:00)`:`CAP ${workout.dur}:00`}
            </div>
          </div>
        </div>

        {isInterval && running && (
          <div style={{...S.intBadge,background:intMode==="work"?tier.color+"22":"#161c16",borderColor:intMode==="work"?tier.color:"#2a302a"}}>
            <div style={{fontSize:10,letterSpacing:3,fontWeight:700,color:intMode==="work"?tier.color:"#8a908a"}}>
              {intMode==="work"?"⚡ WORK":"💨 REST"}
            </div>
            <div style={{fontSize:32,fontWeight:800,color:intMode==="work"?tier.color:"#6b716b",lineHeight:1.1,fontVariantNumeric:"tabular-nums"}}>{intRemaining}s</div>
            {round && <div style={{fontSize:10,color:"#6b716b",letterSpacing:2}}>ROUND {round}</div>}
          </div>
        )}

        <div style={S.timerCtrls}>
          <button onClick={()=>setRunning(r=>!r)} style={{...S.playBtn,background:running?"#161c16":tier.color,color:running?tier.color:"#0d0f0d",borderColor:tier.color}}>
            {running?"⏸ PAUSE":elapsed===0?"▶ START":"▶ RESUME"}
          </button>
          <button onClick={()=>{setElapsed(0);setIntSec(0);setRunning(false);setIntMode("work");}} style={S.resetBtn}>↺</button>
        </div>
        <button onClick={()=>{setRunning(false); beep(2); onFinish(elapsed);}} style={{...S.finishBtn,borderColor:tier.color,color:tier.color}}>
          ■ FINISH & LOG SCORE
        </button>
      </div>

      <div style={S.timerRef}>
        <div style={{fontSize:9,color:"#4a504a",letterSpacing:3,marginBottom:12}}>MISSION BRIEF</div>
        {workout.blocks.map((bl,i)=>(
          <div key={i} style={S.refBlock}>
            <div style={{...S.blockNum,background:tier.color+"1f",color:tier.color,flexShrink:0}}>{i+1}</div>
            <div>
              <div style={{fontSize:14,color:"#dfe5df",fontWeight:600}}>{bl.move}</div>
              <div style={{fontSize:12,color:"#7a807a"}}>{bl.detail}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── SCORE ENTRY ────────────────────────────────────────────────────────────────
function ScoreView({workout,tier,scoreType,pb,elapsedSec,onCancel,onSave}){
  const [min,setMin]   = useState(elapsedSec?String(Math.floor(elapsedSec/60)):"");
  const [sec,setSec]   = useState(elapsedSec?String(elapsedSec%60):"");
  const [rounds,setRounds] = useState("");
  const [reps,setReps] = useState("");
  const [note,setNote] = useState("");
  const [rpe,setRpe]   = useState(0);
  const [gearUsed,setGearUsed] = useState("");

  const totalSec = (parseInt(min)||0)*60 + (parseInt(sec)||0);
  const beatPB = pb && (scoreType==="time" ? (totalSec>0 && totalSec<pb.seconds)
                      : scoreType==="rounds" ? ((parseInt(rounds)||0) > pb.rounds) : false);

  const save = ()=> onSave({
    seconds: scoreType==="time" ? totalSec : 0,
    rounds:  scoreType==="rounds" ? (parseInt(rounds)||0) : 0,
    reps:    scoreType==="rounds" ? (parseInt(reps)||0) : 0,
    score:   scoreType==="note" ? (note||"Completed") : "",
    rpe, gearUsed, note,
  });

  return (
    <div style={S.app}>
      <div style={{...S.woHeader,borderBottomColor:tier.color}}>
        <button onClick={onCancel} style={S.backBtn}>← Cancel</button>
        <div style={{flex:1,textAlign:"center"}}>
          <div style={{fontSize:9,letterSpacing:3,color:tier.color,fontWeight:700}}>LOG RESULT</div>
          <div style={{fontSize:16,fontWeight:700,color:"#fff"}}>{workout.name}</div>
        </div>
        <div style={{width:70}}/>
      </div>

      <div style={{padding:"18px 14px 40px",display:"flex",flexDirection:"column",gap:16}}>
        {pb && (
          <div style={{...S.pbBar,borderColor:tier.color+"44",margin:0}}>
            <span style={{fontSize:14}}>🏆</span>
            <div style={{flex:1}}>
              <div style={{fontSize:10,color:"#8a908a",letterSpacing:1}}>TO BEAT</div>
              <div style={{fontSize:15,color:tier.color,fontWeight:800}}>
                {scoreType==="time"?fmtSec(pb.seconds):scoreType==="rounds"?`${pb.rounds} rounds`:(pb.score||"—")}
              </div>
            </div>
          </div>
        )}

        {/* Score input */}
        <div style={S.formCard}>
          <div style={S.formLabel}>
            {scoreType==="time"?"FINISH TIME":scoreType==="rounds"?"ROUNDS + REPS":"RESULT"}
          </div>
          {scoreType==="time" && (
            <div style={{display:"flex",gap:10,alignItems:"center"}}>
              <input type="number" inputMode="numeric" placeholder="min" value={min} onChange={e=>setMin(e.target.value)} style={S.bigInput}/>
              <span style={{fontSize:26,color:"#4a504a",fontWeight:800}}>:</span>
              <input type="number" inputMode="numeric" placeholder="sec" value={sec} onChange={e=>setSec(e.target.value)} style={S.bigInput}/>
            </div>
          )}
          {scoreType==="rounds" && (
            <div style={{display:"flex",gap:10,alignItems:"center"}}>
              <input type="number" inputMode="numeric" placeholder="rounds" value={rounds} onChange={e=>setRounds(e.target.value)} style={S.bigInput}/>
              <span style={{fontSize:22,color:"#4a504a",fontWeight:800}}>+</span>
              <input type="number" inputMode="numeric" placeholder="reps" value={reps} onChange={e=>setReps(e.target.value)} style={S.bigInput}/>
            </div>
          )}
          {scoreType==="note" && (
            <input type="text" placeholder="e.g. all rounds complete, splits 1:52–1:58" value={note} onChange={e=>setNote(e.target.value)} style={S.textInput}/>
          )}
          {beatPB && <div style={{marginTop:10,fontSize:13,color:"#4ADE80",fontWeight:800}}>🔥 NEW PERSONAL BEST</div>}
        </div>

        {/* Gear used */}
        <div style={S.formCard}>
          <div style={S.formLabel}>LOAD USED</div>
          <input type="text" placeholder="e.g. 30 lb vest, 80 lb bag, 53 lb KB" value={gearUsed} onChange={e=>setGearUsed(e.target.value)} style={S.textInput}/>
          <div style={{fontSize:11,color:"#6b716b",marginTop:6}}>Recording load makes the score meaningful next time.</div>
        </div>

        {/* RPE */}
        <div style={S.formCard}>
          <div style={S.formLabel}>EFFORT (RPE)</div>
          <div style={{display:"flex",gap:6}}>
            {[...Array(10)].map((_,i)=>{
              const v=i+1, on=rpe>=v;
              return <button key={v} onClick={()=>setRpe(v)}
                style={{flex:1,padding:"12px 0",borderRadius:8,border:`1px solid ${on?tier.color:"#2a302a"}`,
                  background:on?tier.color+"28":"#121612",color:on?tier.color:"#5a605a",fontWeight:800,fontSize:13,cursor:"pointer",fontFamily:"inherit"}}>{v}</button>;
            })}
          </div>
        </div>

        {/* Notes */}
        {scoreType!=="note" && (
          <div style={S.formCard}>
            <div style={S.formLabel}>NOTES</div>
            <textarea placeholder="How it felt, where you broke, what to fix next time..." value={note} onChange={e=>setNote(e.target.value)}
              style={{...S.textInput,minHeight:80,resize:"vertical"}}/>
          </div>
        )}

        <button onClick={save} style={{...S.goBtn,background:tier.color,width:"100%",padding:"18px"}}>✓ SAVE & COMPLETE</button>
      </div>
    </div>
  );
}

// ── PYRAMID ─────────────────────────────────────────────────────────────────────
function TiersView({progress,onBack,onSetTier}){
  return (
    <div style={S.app}>
      <div style={{...S.woHeader,borderBottomColor:"#FBBF24"}}>
        <button onClick={onBack} style={S.backBtn}>← Back</button>
        <div style={{flex:1,textAlign:"center"}}>
          <div style={{fontSize:9,letterSpacing:3,color:"#FBBF24",fontWeight:700}}>THE PYRAMID</div>
          <div style={{fontSize:16,fontWeight:700,color:"#fff"}}>Progression Path</div>
        </div>
        <div style={{width:60}}/>
      </div>

      <div style={{padding:"18px 14px 10px"}}>
        {[...TIERS].reverse().map(t=>{
          const cur=t.id===progress.tier, past=t.id<progress.tier, locked=t.id>progress.tier;
          const w = 52 + t.id*8;
          return (
            <div key={t.id} style={{display:"flex",justifyContent:"center",marginBottom:10}}>
              <div style={{width:`${w}%`,
                background: cur?`linear-gradient(140deg, ${t.color}28, ${t.color}0d)`:past?"#12161230":"#101410",
                border:`2px solid ${cur?t.color:past?t.color+"55":"#1e241e"}`,
                borderRadius:14,padding:"14px 16px",opacity:locked?.55:1}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:8}}>
                  <div style={{flex:1}}>
                    <div style={{fontSize:9,letterSpacing:2,color:locked?"#4a504a":t.color,fontWeight:700}}>
                      TIER {t.id}{past?" · CLEARED ✓":cur?" · ACTIVE":" · LOCKED"}
                    </div>
                    <div style={{fontSize:17,fontWeight:800,color:locked?"#5a605a":"#fff",marginTop:3,fontFamily:"'Oswald',sans-serif",letterSpacing:.5}}>{t.name}</div>
                    <div style={{fontSize:11,color:locked?"#4a504a":"#8a908a",marginTop:4,lineHeight:1.45}}>{t.desc}</div>
                  </div>
                  <div style={{fontSize:26,fontWeight:800,color:locked?"#2a302a":t.color,fontFamily:"'Oswald',sans-serif"}}>{t.id}</div>
                </div>
                {cur && (
                  <div style={{marginTop:10,paddingTop:10,borderTop:`1px solid ${t.color}33`,fontSize:11,color:"#8a908a"}}>
                    {progress.sessionsInTier} / {t.sessionsToAdvance} sessions to advance
                  </div>
                )}
              </div>
            </div>
          );
        })}
        <div style={{textAlign:"center",fontSize:10,color:"#4a504a",letterSpacing:3,marginTop:6}}>▲ CLIMB ▲</div>
      </div>

      {/* Manual tier select */}
      <div style={{padding:"14px 16px 40px"}}>
        <div style={{fontSize:9,color:"#4a504a",letterSpacing:2,marginBottom:10,fontWeight:700}}>JUMP TO TIER</div>
        <div style={{display:"flex",gap:6}}>
          {TIERS.map(t=>(
            <button key={t.id} onClick={()=>{ if(window.confirm(`Move to Tier ${t.id} — ${t.name}? This resets your session count for the tier.`)) onSetTier(t.id); }}
              style={{flex:1,padding:"14px 0",borderRadius:10,border:`1px solid ${progress.tier===t.id?t.color:"#2a302a"}`,
                background:progress.tier===t.id?t.color+"25":"#101410",color:progress.tier===t.id?t.color:"#6b716b",
                fontWeight:800,fontSize:14,cursor:"pointer",fontFamily:"inherit"}}>{t.id}</button>
          ))}
        </div>
        <div style={{fontSize:11,color:"#5a605a",marginTop:10,lineHeight:1.5}}>
          Tiers advance automatically as you log sessions. Use this only if a tier is clearly too easy or too hard — no shame in dropping back a level to build the base properly.
        </div>
      </div>
    </div>
  );
}

// ── LOG ─────────────────────────────────────────────────────────────────────────
function LogView({completed,skipped,results,onBack}){
  const total=Object.keys(completed).length;
  const streak=(()=>{ let s=0; const d=new Date();
    for(let i=0;i<365;i++){ const k=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
      if(completed[k]) s++; else if(k===todayKey()){ d.setDate(d.getDate()-1); continue; } else break;
      d.setDate(d.getDate()-1);} return s; })();
  const byTier={}; Object.values(completed).forEach(c=>{byTier[c.tier]=(byTier[c.tier]||0)+1;});
  const last21=Array.from({length:21},(_,i)=>{ const d=new Date(); d.setDate(d.getDate()-(20-i));
    const k=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
    return {k,done:!!completed[k],skip:!!skipped[k],isToday:k===todayKey()}; });
  const recent=Object.values(results).sort((a,b)=>b.ts-a.ts).slice(0,15);

  return (
    <div style={S.app}>
      <div style={{...S.woHeader,borderBottomColor:"#38BDF8"}}>
        <button onClick={onBack} style={S.backBtn}>← Back</button>
        <div style={{flex:1,textAlign:"center"}}>
          <div style={{fontSize:9,letterSpacing:3,color:"#38BDF8",fontWeight:700}}>SERVICE RECORD</div>
          <div style={{fontSize:16,fontWeight:700,color:"#fff"}}>Mission Log</div>
        </div>
        <div style={{width:60}}/>
      </div>

      <div style={{display:"grid",gridTemplateColumns:"repeat(2,1fr)",gap:10,padding:"16px 14px 8px"}}>
        {[{l:"Missions Complete",v:total,c:"#4ADE80"},{l:"Current Streak",v:`${streak}🔥`,c:"#FB923C"}].map(({l,v,c})=>(
          <div key={l} style={S.statCard}><div style={{fontSize:30,fontWeight:800,color:c}}>{v}</div>
            <div style={{fontSize:9,color:"#6b716b",letterSpacing:1,marginTop:4}}>{l}</div></div>
        ))}
      </div>

      <div style={S.secTitle}>LAST 21 DAYS</div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:6,padding:"8px 14px 16px"}}>
        {last21.map(d=>(
          <div key={d.k} style={{aspectRatio:1,borderRadius:8,
            background:d.done?"#4ADE80":d.skip?"#1a201a":"#101410",
            border:`2px solid ${d.done?"#4ADE80":d.isToday?"#38BDF888":"#1a201a"}`,
            display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,color:d.done?"#0d0f0d":"#3a403a",fontWeight:800}}>
            {d.done?"✓":d.skip?"—":""}
          </div>
        ))}
      </div>

      <div style={S.secTitle}>RECENT RESULTS</div>
      {recent.length===0
        ? <div style={{textAlign:"center",color:"#3a403a",padding:"24px 0",fontSize:13}}>No results logged yet.</div>
        : <div style={{padding:"8px 14px 16px",display:"flex",flexDirection:"column",gap:8}}>
            {recent.map((r,i)=>{
              const t=TIERS[r.tier-1];
              const st=SCORE_TYPE[Object.values(WORKOUTS).flat().find(w=>w.name===r.workout)?.type]||"note";
              return (
                <div key={i} style={{background:"#101410",border:`1px solid ${t.color}22`,borderLeft:`3px solid ${t.color}`,borderRadius:"0 10px 10px 0",padding:"12px 14px"}}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:10}}>
                    <div style={{flex:1}}>
                      <div style={{fontSize:14,color:"#dfe5df",fontWeight:700}}>{r.workout}</div>
                      <div style={{fontSize:11,color:"#6b716b",marginTop:2}}>{r.date} · Tier {r.tier}{r.rpe?` · RPE ${r.rpe}`:""}</div>
                      {r.gearUsed && <div style={{fontSize:11,color:"#7a807a",marginTop:3}}>⚖ {r.gearUsed}</div>}
                    </div>
                    <div style={{fontSize:16,fontWeight:800,color:t.color,whiteSpace:"nowrap"}}>
                      {st==="time"&&r.seconds?fmtSec(r.seconds):st==="rounds"&&r.rounds?`${r.rounds}+${r.reps||0}`:"✓"}
                    </div>
                  </div>
                  {r.note && <div style={{fontSize:11,color:"#7a807a",marginTop:6,lineHeight:1.5,fontStyle:"italic"}}>{r.note}</div>}
                </div>
              );
            })}
          </div>
      }

      <div style={S.secTitle}>MISSIONS BY TIER</div>
      <div style={{padding:"8px 14px 50px",display:"flex",flexDirection:"column",gap:6}}>
        {TIERS.map(t=>(
          <div key={t.id} style={{display:"flex",alignItems:"center",gap:12,background:"#101410",border:`1px solid ${t.color}22`,borderLeft:`3px solid ${t.color}`,borderRadius:"0 10px 10px 0",padding:"11px 14px"}}>
            <div style={{fontSize:11,color:t.color,fontWeight:800,width:34}}>T{t.id}</div>
            <div style={{flex:1,fontSize:13,color:"#c8cec8"}}>{t.name}</div>
            <div style={{fontSize:17,fontWeight:800,color:t.color}}>{byTier[t.id]||0}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── STYLES ──────────────────────────────────────────────────────────────────────
const S = {
  app:{background:"#0d0f0d",minHeight:"100vh",color:"#e8ede8",fontFamily:"'Inter',-apple-system,sans-serif",maxWidth:520,margin:"0 auto",paddingBottom:40},
  header:{padding:"20px 16px 16px",borderBottom:"1px solid #171b17"},
  headerRow:{display:"flex",justifyContent:"space-between",alignItems:"center"},
  logo:{fontSize:26,fontWeight:700,letterSpacing:1,color:"#fff",fontFamily:"'Oswald',sans-serif"},
  sub:{fontSize:10,color:"#5a605a",letterSpacing:2,marginTop:2,fontWeight:500},
  iconBtn:{background:"#141814",border:"1px solid #232923",color:"#9aa09a",width:42,height:42,borderRadius:10,cursor:"pointer",fontSize:16,fontFamily:"inherit"},
  tierBanner:{margin:"14px 14px 10px",padding:"16px",border:"2px solid",borderRadius:16},
  tierLevel:{fontSize:10,letterSpacing:2,fontWeight:800,marginBottom:5},
  tierName:{fontSize:27,fontWeight:700,color:"#fff",fontFamily:"'Oswald',sans-serif",letterSpacing:1,lineHeight:1.05},
  tierDesc:{fontSize:12,color:"#8a908a",marginTop:6,lineHeight:1.5},
  progTrack:{height:8,background:"#1a201a",borderRadius:4,overflow:"hidden"},
  loadCard:{margin:"0 14px 12px",padding:"12px 14px",background:"#101410",borderRadius:12,border:"1px solid #1c221c"},
  loadTitle:{fontSize:9,letterSpacing:2,color:"#6b716b",fontWeight:700,marginBottom:10},
  loadGrid:{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(72px,1fr))",gap:10},
  loadItem:{},
  woCard:{margin:"0 12px 14px",border:"1.5px solid",borderRadius:18,padding:"18px 16px",background:"#101410"},
  woTop:{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12},
  typeTag:{border:"1px solid",borderRadius:8,padding:"6px 12px",fontSize:12,fontWeight:800,letterSpacing:1},
  woDur:{fontSize:11,color:"#6b716b",fontWeight:700,letterSpacing:1},
  woName:{fontSize:30,fontWeight:700,marginBottom:6,fontFamily:"'Oswald',sans-serif",letterSpacing:1,lineHeight:1.05},
  woBrief:{fontSize:13,color:"#9aa09a",marginBottom:14,lineHeight:1.5,fontStyle:"italic"},
  pbBar:{display:"flex",alignItems:"center",gap:10,background:"#0a0d0a",border:"1px solid",borderRadius:10,padding:"10px 12px",marginBottom:14},
  gearRow:{display:"flex",gap:6,flexWrap:"wrap",marginBottom:14},
  gearTag:{background:"#171b17",border:"1px solid #262c26",borderRadius:6,padding:"5px 10px",fontSize:11,color:"#9aa09a",fontWeight:500},
  wuBox:{background:"#0a0d0a",border:"1px solid #1c221c",borderRadius:10,padding:"11px 13px",marginBottom:14},
  blockList:{display:"flex",flexDirection:"column",gap:12,marginBottom:14},
  block:{display:"flex",gap:12,alignItems:"flex-start"},
  blockNum:{width:24,height:24,borderRadius:6,display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,fontWeight:800,flexShrink:0},
  blockMove:{fontSize:14,fontWeight:700,color:"#e8ede8",marginBottom:2},
  blockDetail:{fontSize:12.5,color:"#8a908a",lineHeight:1.4},
  rxBox:{background:"#0a0d0a",border:"1px solid",borderRadius:10,padding:"11px 13px"},
  rxLabel:{fontSize:9,letterSpacing:2,fontWeight:800,marginBottom:5},
  rxText:{fontSize:12.5,color:"#9aa09a",lineHeight:1.6},
  subsBox:{marginTop:12,background:"#0a0d0a",border:"1px solid #1c221c",borderRadius:10,padding:"11px 13px"},
  subsSummary:{fontSize:12,color:"#8a908a",cursor:"pointer",fontWeight:600},
  actionRow:{padding:"0 12px 16px",display:"flex",gap:8},
  goBtn:{flex:3,border:"none",color:"#0d0f0d",fontWeight:700,padding:"18px",borderRadius:12,cursor:"pointer",fontSize:17,fontFamily:"'Oswald',sans-serif",letterSpacing:2},
  manualBtn:{flex:1.2,background:"#141814",border:"1px solid #262c26",color:"#9aa09a",padding:"10px 6px",borderRadius:12,cursor:"pointer",fontSize:11,fontFamily:"inherit",fontWeight:600,lineHeight:1.3},
  skipBtn:{flex:.9,background:"#141814",border:"1px solid #232923",color:"#6b716b",padding:"10px 6px",borderRadius:12,cursor:"pointer",fontSize:12,fontFamily:"inherit"},
  doneCard:{margin:"0 12px 16px",border:"1.5px solid",borderRadius:16,padding:"26px",textAlign:"center",background:"#101410"},
  doneText:{fontSize:19,fontWeight:700,color:"#fff",fontFamily:"'Oswald',sans-serif",letterSpacing:2,marginTop:6},
  doneSub:{fontSize:12,color:"#6b716b",marginTop:6},
  skipCard:{margin:"0 12px 16px",background:"#101410",border:"1px solid #1e241e",borderRadius:14,padding:"18px",textAlign:"center"},
  undoBtn:{marginTop:10,background:"none",border:"1px solid #2a302a",color:"#9aa09a",padding:"9px 20px",borderRadius:8,cursor:"pointer",fontSize:12,fontFamily:"inherit"},
  nextSection:{padding:"0 16px 18px"},
  nextTitle:{fontSize:9,color:"#4a504a",letterSpacing:2,marginBottom:8,fontWeight:700},
  nextRow:{display:"flex",alignItems:"center",gap:10,padding:"12px 0",borderTop:"1px solid #171b17"},
  nextType:{fontSize:9,padding:"4px 9px",borderRadius:6,letterSpacing:1,fontWeight:800,whiteSpace:"nowrap"},
  nextName:{flex:1,fontSize:14,color:"#9aa09a",fontWeight:500},
  nextDur:{fontSize:11,color:"#4a504a"},
  backupBtn:{flex:1,background:"#141814",border:"1px solid #232923",color:"#8a908a",padding:"11px",borderRadius:10,cursor:"pointer",fontSize:12,fontFamily:"inherit",fontWeight:600},
  woHeader:{display:"flex",alignItems:"center",gap:10,paddingTop:"calc(env(safe-area-inset-top,0px) + 16px)",paddingBottom:14,paddingLeft:14,paddingRight:14,borderBottom:"2px solid",position:"sticky",top:0,background:"#0d0f0d",zIndex:10},
  backBtn:{background:"#141814",border:"1px solid #262c26",color:"#9aa09a",cursor:"pointer",fontSize:13,padding:"9px 14px",borderRadius:8,fontFamily:"inherit",fontWeight:600,whiteSpace:"nowrap"},
  timerWrap:{padding:"26px 20px",display:"flex",flexDirection:"column",alignItems:"center",gap:20},
  intBadge:{border:"1.5px solid",borderRadius:14,padding:"14px 28px",textAlign:"center",minWidth:150},
  timerCtrls:{display:"flex",gap:10,width:"100%",maxWidth:330},
  playBtn:{flex:3,border:"2px solid",fontWeight:700,padding:"17px",borderRadius:12,cursor:"pointer",fontSize:16,fontFamily:"'Oswald',sans-serif",letterSpacing:2},
  resetBtn:{flex:1,background:"#141814",border:"1px solid #262c26",color:"#9aa09a",padding:"17px",borderRadius:12,cursor:"pointer",fontSize:18,fontFamily:"inherit"},
  finishBtn:{width:"100%",maxWidth:330,background:"transparent",border:"2px solid",padding:"15px",borderRadius:12,cursor:"pointer",fontSize:14,fontFamily:"'Oswald',sans-serif",letterSpacing:2,fontWeight:700},
  timerRef:{padding:"0 16px 40px"},
  refBlock:{display:"flex",gap:12,alignItems:"flex-start",marginBottom:12},
  formCard:{background:"#101410",border:"1px solid #1e241e",borderRadius:14,padding:"14px 16px"},
  formLabel:{fontSize:10,letterSpacing:2,color:"#6b716b",fontWeight:700,marginBottom:10},
  bigInput:{flex:1,background:"#0a0d0a",border:"2px solid #262c26",borderRadius:10,padding:"14px 10px",color:"#fff",fontSize:26,fontFamily:"inherit",width:"100%",boxSizing:"border-box",textAlign:"center",fontWeight:800},
  textInput:{width:"100%",background:"#0a0d0a",border:"1.5px solid #262c26",borderRadius:10,padding:"12px",color:"#dfe5df",fontSize:14,fontFamily:"inherit",boxSizing:"border-box"},
  statCard:{background:"#101410",border:"1px solid #1e241e",borderRadius:14,padding:"18px 12px",textAlign:"center"},
  secTitle:{fontSize:9,color:"#4a504a",letterSpacing:2,padding:"10px 16px 4px",fontWeight:700},
};
