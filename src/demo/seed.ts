// Seed data for the clickable demo. Every value is generated from fixed seeds
// relative to today (IST), so the demo always looks current and repeatable.
// The shapes match the planned Supabase tables (see supabase/migrations).

import { exercises, type MealType } from './catalog';
import { addDays, atIST, lastNDays, todayIST } from './dates';

export type Role = 'client' | 'coach' | 'admin';

export type Person = {
  id: string;
  name: string;
  role: Role;
  city: string;
  coachId?: string; // clients only
  goal?: string;
  joined: string;
  // Clients
  weightKg?: number;
  heightCm?: number;
  age?: number;
  kcalTarget?: number;
  proteinTarget?: number;
  stepGoal?: number;
  showOnLeaderboard?: boolean;
  healthSource?: HealthSource;
  // Coaches
  title?: string;
};

export type HealthSource = 'Health Connect' | 'Apple Health' | 'Fitbit' | 'Amazfit (via Health Connect)' | 'Noise (via Health Connect)';

export type WorkoutSet = { reps: number; weightKg: number };
export type WorkoutEntry = {
  id: string;
  clientId: string;
  date: string;
  exerciseId: string;
  sets: WorkoutSet[];
};

export type MealEntry = {
  id: string;
  clientId: string;
  date: string;
  meal: MealType;
  foodId: string;
  servings: number;
};

export type DailyActivity = {
  clientId: string;
  date: string;
  steps: number;
  activeKcal: number;
  syncedAt: number;
};

export type Note = {
  id: string;
  clientId: string;
  authorId: string;
  at: number;
  text: string;
};

// A coach opening a client's data. Feeds the admin engagement metrics.
export type ReviewEvent = { coachId: string; clientId: string; at: number };

export type DemoData = {
  people: Person[];
  workouts: WorkoutEntry[];
  meals: MealEntry[];
  activity: DailyActivity[];
  notes: Note[];
  reviews: ReviewEvent[];
};

// Small deterministic PRNG so the seed is the same on every load.
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

export const DEMO_CLIENT_ID = 'c-neha';
export const DEMO_COACH_ID = 'coach-aanya';
export const DEMO_ADMIN_ID = 'admin-jeet';

const coaches: Person[] = [
  { id: 'coach-aanya', name: 'Aanya Kapoor', role: 'coach', city: 'Delhi', joined: '2025-03-01', title: 'Nutrition coach' },
  { id: 'coach-rohan', name: 'Rohan Mehta', role: 'coach', city: 'Mumbai', joined: '2025-06-15', title: 'Strength coach' },
  { id: 'coach-priya', name: 'Priya Nair', role: 'coach', city: 'Bengaluru', joined: '2026-01-10', title: 'PCOD & thyroid coach' },
];

type Persona = {
  id: string;
  name: string;
  coachId: string;
  city: string;
  goal: string;
  weightKg: number;
  heightCm: number;
  age: number;
  kcalTarget: number;
  stepBase: number;
  adherence: number; // 0..1 chance of logging on a given day
  veg: boolean;
  source: HealthSource;
  showOnLeaderboard?: boolean;
};

const personas: Persona[] = [
  { id: 'c-neha', name: 'Neha Sharma', coachId: 'coach-aanya', city: 'Gurugram', goal: 'Lose weight', weightKg: 72, heightCm: 162, age: 31, kcalTarget: 1600, stepBase: 8200, adherence: 0.9, veg: true, source: 'Health Connect' },
  { id: 'c-kavya', name: 'Kavya Reddy', coachId: 'coach-aanya', city: 'Hyderabad', goal: 'Get toned', weightKg: 61, heightCm: 158, age: 27, kcalTarget: 1750, stepBase: 10400, adherence: 0.95, veg: false, source: 'Apple Health' },
  { id: 'c-simran', name: 'Simran Gill', coachId: 'coach-aanya', city: 'Chandigarh', goal: 'Lose weight', weightKg: 80, heightCm: 165, age: 36, kcalTarget: 1650, stepBase: 6100, adherence: 0.6, veg: true, source: 'Noise (via Health Connect)' },
  { id: 'c-ananya', name: 'Ananya Iyer', coachId: 'coach-aanya', city: 'Chennai', goal: 'Build healthy habits', weightKg: 58, heightCm: 155, age: 24, kcalTarget: 1800, stepBase: 7300, adherence: 0.35, veg: true, source: 'Health Connect' },
  { id: 'c-meera', name: 'Meera Joshi', coachId: 'coach-rohan', city: 'Pune', goal: 'Get toned', weightKg: 64, heightCm: 163, age: 29, kcalTarget: 1850, stepBase: 9600, adherence: 0.85, veg: true, source: 'Amazfit (via Health Connect)' },
  { id: 'c-pooja', name: 'Pooja Patel', coachId: 'coach-rohan', city: 'Ahmedabad', goal: 'Lose weight', weightKg: 77, heightCm: 160, age: 38, kcalTarget: 1550, stepBase: 5400, adherence: 0.7, veg: true, source: 'Health Connect' },
  { id: 'c-ritika', name: 'Ritika Bansal', coachId: 'coach-rohan', city: 'Mumbai', goal: 'Get toned', weightKg: 59, heightCm: 168, age: 26, kcalTarget: 1900, stepBase: 11800, adherence: 0.8, veg: false, source: 'Fitbit' },
  { id: 'c-farah', name: 'Farah Khan', coachId: 'coach-rohan', city: 'Lucknow', goal: 'Lose weight', weightKg: 83, heightCm: 157, age: 41, kcalTarget: 1500, stepBase: 4300, adherence: 0.2, veg: false, source: 'Health Connect', showOnLeaderboard: false },
  { id: 'c-divya', name: 'Divya Menon', coachId: 'coach-priya', city: 'Kochi', goal: 'Manage PCOD / thyroid', weightKg: 69, heightCm: 159, age: 30, kcalTarget: 1650, stepBase: 7800, adherence: 0.88, veg: false, source: 'Apple Health' },
  { id: 'c-ishita', name: 'Ishita Das', coachId: 'coach-priya', city: 'Kolkata', goal: 'Manage PCOD / thyroid', weightKg: 74, heightCm: 161, age: 33, kcalTarget: 1600, stepBase: 6700, adherence: 0.75, veg: false, source: 'Health Connect' },
  { id: 'c-tanvi', name: 'Tanvi Kulkarni', coachId: 'coach-priya', city: 'Nagpur', goal: 'Lose weight', weightKg: 70, heightCm: 164, age: 35, kcalTarget: 1650, stepBase: 9100, adherence: 0.92, veg: true, source: 'Amazfit (via Health Connect)' },
  { id: 'c-sana', name: 'Sana Qureshi', coachId: 'coach-priya', city: 'Bhopal', goal: 'Build healthy habits', weightKg: 63, heightCm: 156, age: 28, kcalTarget: 1750, stepBase: 5900, adherence: 0.5, veg: false, source: 'Health Connect' },
];

// Weekly training split per day of the week (0 = Mon). Empty = rest day.
const split: string[][] = [
  ['goblet-squat', 'hip-thrust', 'rdl', 'band-walk'],
  ['lat-pulldown', 'seated-row', 'shoulder-press', 'bicep-curl'],
  ['brisk-walk', 'plank', 'dead-bug'],
  ['hip-thrust', 'walking-lunge', 'leg-curl', 'cable-kickback'],
  ['incline-pushup', 'db-row', 'lateral-raise', 'tricep-pushdown'],
  ['surya-namaskar', 'treadmill-incline'],
  [],
];

const startWeights: Record<string, number> = {
  'goblet-squat': 10, 'hip-thrust': 30, rdl: 8, 'band-walk': 0, 'lat-pulldown': 20,
  'seated-row': 20, 'shoulder-press': 5, 'bicep-curl': 4, 'walking-lunge': 6, 'leg-curl': 15,
  'cable-kickback': 7.5, 'incline-pushup': 0, 'db-row': 8, 'lateral-raise': 3, 'tricep-pushdown': 12.5,
};

function bmr(p: { weightKg: number; heightCm: number; age: number }) {
  // Mifflin-St Jeor for women. A real profile would ask for sex.
  return Math.round(10 * p.weightKg + 6.25 * p.heightCm - 5 * p.age - 161);
}

export function restingKcal(p: Person) {
  if (!p.weightKg || !p.heightCm || !p.age) return 1350;
  return bmr({ weightKg: p.weightKg, heightCm: p.heightCm, age: p.age });
}

const mealPlans: Record<MealType, { veg: string[][]; nonveg: string[][] }> = {
  breakfast: {
    veg: [['poha', 'masala-chai'], ['idli', 'sambar', 'coconut-chutney'], ['besan-chilla', 'dahi'], ['oats-milk', 'banana'], ['moong-chilla', 'masala-chai'], ['upma', 'filter-coffee']],
    nonveg: [['veg-omelette', 'roti', 'masala-chai'], ['boiled-eggs', 'oats-milk'], ['egg-bhurji', 'phulka'], ['idli', 'sambar']],
  },
  lunch: {
    veg: [['roti', 'roti', 'dal-tadka', 'mixed-veg', 'salad'], ['rice', 'rajma', 'raita'], ['phulka', 'phulka', 'palak-paneer', 'salad'], ['brown-rice', 'chole', 'salad'], ['khichdi', 'dahi']],
    nonveg: [['rice', 'chicken-curry', 'salad'], ['roti', 'roti', 'fish-curry', 'mixed-veg'], ['chicken-biryani', 'raita']],
  },
  dinner: {
    veg: [['phulka', 'phulka', 'moong-dal', 'bhindi'], ['paneer-bhurji', 'roti', 'salad'], ['plain-dosa', 'sambar'], ['khichdi', 'raita'], ['roti', 'aloo-gobi', 'dahi']],
    nonveg: [['tandoori-chicken', 'salad', 'phulka'], ['egg-bhurji', 'roti', 'salad'], ['roti', 'chicken-curry']],
  },
  snacks: {
    veg: [['roasted-chana'], ['makhana', 'masala-chai'], ['apple'], ['sprouts'], ['almonds', 'chaas'], ['whey'], ['samosa'], ['dhokla']],
    nonveg: [['boiled-eggs'], ['whey']],
  },
};

export function buildSeed(today = todayIST()): DemoData {
  const people: Person[] = [
    { id: DEMO_ADMIN_ID, name: 'Simranjeet Singh', role: 'admin', city: 'Delhi', joined: '2025-01-01', title: 'Founder, FitWithJeet' },
    ...coaches,
  ];
  const workouts: WorkoutEntry[] = [];
  const meals: MealEntry[] = [];
  const activity: DailyActivity[] = [];
  const notes: Note[] = [];
  const reviews: ReviewEvent[] = [];
  const days = lastNDays(42, today);
  let n = 0;
  const id = (p: string) => `${p}-${++n}`;

  for (const p of personas) {
    const r = rng(hash(p.id));
    people.push({
      id: p.id,
      name: p.name,
      role: 'client',
      city: p.city,
      coachId: p.coachId,
      goal: p.goal,
      joined: addDays(today, -60 - Math.floor(r() * 120)),
      weightKg: p.weightKg,
      heightCm: p.heightCm,
      age: p.age,
      kcalTarget: p.kcalTarget,
      proteinTarget: Math.round(p.weightKg * 1.2),
      stepGoal: p.stepBase > 9000 ? 10000 : 8000,
      showOnLeaderboard: p.showOnLeaderboard ?? true,
      healthSource: p.source,
    });

    days.forEach((day, i) => {
      const isToday = day === today;
      const weekday = (new Date(`${day}T00:00:00Z`).getUTCDay() + 6) % 7;
      // Low-adherence clients drift off in recent weeks.
      const fade = p.adherence < 0.5 ? Math.max(0.2, 1 - (i / days.length) * 0.8) : 1;
      const logs = r() < p.adherence * fade || (p.id === DEMO_CLIENT_ID && i > days.length - 9);

      const weekend = weekday >= 5 ? 0.8 : 1;
      let steps = Math.round(p.stepBase * weekend * (0.65 + r() * 0.7));
      if (isToday) steps = Math.round(steps * 0.72);
      activity.push({
        clientId: p.id,
        date: day,
        steps,
        activeKcal: Math.round(steps * 0.04 * (p.weightKg / 70) + (logs ? 60 : 0)),
        syncedAt: isToday ? Date.now() - Math.floor(r() * 90) * 60000 : atIST(day, 23, 30),
      });

      if (!logs) return;

      // Workouts: follow the split, skipping some days.
      const plan = split[weekday];
      if (plan.length && (r() < 0.85 || p.id === DEMO_CLIENT_ID) && !(isToday && p.id === DEMO_CLIENT_ID)) {
        const weeksIn = Math.floor(i / 7);
        for (const exId of plan) {
          const e = exercises.find((x) => x.id === exId)!;
          const base = startWeights[exId] ?? 0;
          const weight = base ? base + weeksIn * (base >= 20 ? 2.5 : 1) : 0;
          const setCount = e.unit === 'minutes' ? 1 : 3;
          workouts.push({
            id: id('w'),
            clientId: p.id,
            date: day,
            exerciseId: exId,
            sets: Array.from({ length: setCount }, (_, s) => ({
              reps: e.unit === 'minutes' ? 25 + Math.round(r() * 15) : exId === 'surya-namaskar' ? 12 : 12 - (s === 2 ? 2 : 0),
              weightKg: weight,
            })),
          });
        }
      }

      // Meals.
      const mealsToLog: MealType[] = isToday ? ['breakfast', 'lunch'] : ['breakfast', 'lunch', 'dinner', 'snacks'];
      for (const meal of mealsToLog) {
        if (meal === 'snacks' && r() < 0.3) continue;
        const pool = p.veg ? mealPlans[meal].veg : [...mealPlans[meal].veg, ...mealPlans[meal].nonveg];
        const plate = pool[Math.floor(r() * pool.length)];
        const counts: Record<string, number> = {};
        plate.forEach((fid) => (counts[fid] = (counts[fid] ?? 0) + 1));
        for (const [foodId, servings] of Object.entries(counts)) {
          meals.push({ id: id('m'), clientId: p.id, date: day, meal, foodId, servings });
        }
      }
    });
  }

  // Coach review habits: how often each coach opens client data and how
  // quickly they reply to client messages.
  const coachHabits: Record<string, { reviewsPerDay: number; replyHours: [number, number] }> = {
    'coach-aanya': { reviewsPerDay: 2.2, replyHours: [1, 5] },
    'coach-rohan': { reviewsPerDay: 0.8, replyHours: [6, 30] },
    'coach-priya': { reviewsPerDay: 1.6, replyHours: [2, 10] },
  };

  const conversations: [string, string][] = [
    ['Is it okay to have poha every morning or should I switch it up?', 'Poha is fine. Add a katori of dahi or two boiled eggs on the side to lift protein.'],
    ['Missed my workout yesterday, office ran late. Can I do two today?', 'Just do today’s session and add a 20-minute walk. No need to double up.'],
    ['My knees hurt a bit on lunges. Any swap?', 'Swap walking lunges for step-ups this week and keep the weight the same.'],
    ['Had a family function, ate a lot of sweets. How do I get back on track?', 'No stress about one heavy day. Back to your normal plate today and get your 8k steps in.'],
    ['Can I replace whey with paneer for protein?', 'Yes, 100 g paneer is about 18 g protein. Keep the portion to one katori.'],
    ['Feeling bloated after rajma, should I avoid it?', 'Soak it overnight and keep it to one katori. Try moong dal on heavy days.'],
  ];

  for (const coach of coaches) {
    const r = rng(hash(coach.id));
    const habit = coachHabits[coach.id];
    const clients = personas.filter((p) => p.coachId === coach.id);
    for (const day of days.slice(-30)) {
      const count = Math.floor(habit.reviewsPerDay + r());
      for (let k = 0; k < count; k++) {
        const c = clients[Math.floor(r() * clients.length)];
        const at = atIST(day, 9 + Math.floor(r() * 11), Math.floor(r() * 60));
        if (at < Date.now()) reviews.push({ coachId: coach.id, clientId: c.id, at });
      }
    }
    clients.forEach((c, ci) => {
      for (let w = 0; w < 4; w++) {
        const day = addDays(today, -3 - w * 7 - ci);
        const askedAt = atIST(day, 8 + Math.floor(r() * 10), Math.floor(r() * 60));
        const [question, answer] = conversations[(ci + w) % conversations.length];
        notes.push({ id: id('n'), clientId: c.id, authorId: c.id, at: askedAt, text: question });
        const [lo, hi] = habit.replyHours;
        const delay = (lo + r() * (hi - lo)) * 3600000;
        if (askedAt + delay > Date.now()) continue;
        notes.push({ id: id('n'), clientId: c.id, authorId: coach.id, at: askedAt + delay, text: answer });
      }
    });
  }

  // A fresh note for the demo client so the home screen has coach feedback.
  notes.push({
    id: id('n'),
    clientId: DEMO_CLIENT_ID,
    authorId: DEMO_COACH_ID,
    at: Date.now() - 2 * 3600000,
    text: 'Lovely week, Neha! Protein is still a little low at dinner. Try paneer bhurji or moong chilla instead of plain roti-sabzi.',
  });

  notes.sort((a, b) => a.at - b.at);
  return { people, workouts, meals, activity, notes, reviews };
}

