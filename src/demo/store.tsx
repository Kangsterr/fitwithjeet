import { createContext, useContext, useState, type ReactNode } from 'react';

import { foodById, type MealType } from './catalog';
import { addDays, lastNDays, todayIST } from './dates';
import {
  buildSeed,
  restingKcal,
  type DemoData,
  type MealEntry,
  type Person,
  type WorkoutSet,
} from './seed';

type DemoState = {
  data: DemoData;
  viewer: Person | null;
  signInAs: (personId: string) => void;
  signOut: () => void;
  addWorkoutSet: (clientId: string, date: string, exerciseId: string, set: WorkoutSet) => void;
  removeWorkout: (entryId: string) => void;
  addMeal: (entry: Omit<MealEntry, 'id'>) => void;
  removeMeal: (entryId: string) => void;
  addNote: (clientId: string, text: string) => void;
  logReview: (clientId: string) => void;
  updateClient: (clientId: string, changes: Partial<Person>) => void;
};

const DemoContext = createContext<DemoState | null>(null);

let counter = 0;
const newId = (prefix: string) => `${prefix}-local-${Date.now()}-${++counter}`;

export function DemoProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<DemoData>(() => buildSeed());
  const [viewerId, setViewerId] = useState<string | null>(null);
  const viewer = data.people.find((p) => p.id === viewerId) ?? null;

  const value: DemoState = {
    data,
    viewer,
    signInAs: setViewerId,
    signOut: () => setViewerId(null),
    addWorkoutSet: (clientId, date, exerciseId, set) =>
      setData((d) => {
        const existing = d.workouts.find(
          (w) => w.clientId === clientId && w.date === date && w.exerciseId === exerciseId,
        );
        const workouts = existing
          ? d.workouts.map((w) => (w === existing ? { ...w, sets: [...w.sets, set] } : w))
          : [...d.workouts, { id: newId('w'), clientId, date, exerciseId, sets: [set] }];
        return { ...d, workouts };
      }),
    removeWorkout: (entryId) =>
      setData((d) => ({ ...d, workouts: d.workouts.filter((w) => w.id !== entryId) })),
    addMeal: (entry) =>
      setData((d) => ({ ...d, meals: [...d.meals, { ...entry, id: newId('m') }] })),
    removeMeal: (entryId) =>
      setData((d) => ({ ...d, meals: d.meals.filter((m) => m.id !== entryId) })),
    addNote: (clientId, text) =>
      setData((d) =>
        viewerId
          ? {
              ...d,
              notes: [...d.notes, { id: newId('n'), clientId, authorId: viewerId, at: Date.now(), text }],
            }
          : d,
      ),
    logReview: (clientId) =>
      setData((d) =>
        viewer?.role === 'coach'
          ? { ...d, reviews: [...d.reviews, { coachId: viewer.id, clientId, at: Date.now() }] }
          : d,
      ),
    updateClient: (clientId, changes) =>
      setData((d) => ({
        ...d,
        people: d.people.map((p) => (p.id === clientId ? { ...p, ...changes } : p)),
      })),
  };

  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
}

export function useDemo() {
  const value = useContext(DemoContext);
  if (!value) throw new Error('useDemo must be used inside DemoProvider');
  return value;
}

export function usePerson(id: string | undefined) {
  const { data } = useDemo();
  return data.people.find((p) => p.id === id) ?? null;
}

// ---------- Derived values ----------

export type DaySummary = {
  date: string;
  steps: number;
  activeKcal: number;
  burned: number;
  eaten: number;
  protein: number;
  carbs: number;
  fat: number;
  net: number;
  loggedMeals: boolean;
  workedOut: boolean;
};

export function summariseDay(data: DemoData, client: Person, date: string): DaySummary {
  const act = data.activity.find((a) => a.clientId === client.id && a.date === date);
  const meals = data.meals.filter((m) => m.clientId === client.id && m.date === date);
  const totals = mealTotals(meals);
  const resting = restingKcal(client);
  // Resting burn is a whole-day estimate (Mifflin-St Jeor), plus active
  // calories from the health app.
  const burned = Math.round(resting + (act?.activeKcal ?? 0));
  return {
    date,
    steps: act?.steps ?? 0,
    activeKcal: act?.activeKcal ?? 0,
    burned,
    eaten: totals.kcal,
    protein: totals.protein,
    carbs: totals.carbs,
    fat: totals.fat,
    net: totals.kcal - burned,
    loggedMeals: meals.length > 0,
    workedOut: data.workouts.some((w) => w.clientId === client.id && w.date === date),
  };
}

export function mealTotals(meals: MealEntry[]) {
  return meals.reduce(
    (t, m) => {
      const food = foodById[m.foodId];
      if (!food) return t;
      return {
        kcal: t.kcal + Math.round(food.kcal * m.servings),
        protein: t.protein + food.protein * m.servings,
        carbs: t.carbs + food.carbs * m.servings,
        fat: t.fat + food.fat * m.servings,
      };
    },
    { kcal: 0, protein: 0, carbs: 0, fat: 0 },
  );
}

export function mealsFor(data: DemoData, clientId: string, date: string, meal: MealType) {
  return data.meals.filter((m) => m.clientId === clientId && m.date === date && m.meal === meal);
}

export type ClientStatus = 'On track' | 'Needs attention' | 'Inactive';

export type ClientSnapshot = {
  client: Person;
  today: DaySummary;
  adherence7: number; // share of last 7 days with a meal or workout logged
  avgSteps7: number;
  lastLogged: string | null;
  status: ClientStatus;
  workouts7: number;
  lastReviewedAt: number | null;
  unanswered: number;
};

export function clientSnapshot(data: DemoData, client: Person): ClientSnapshot {
  const today = todayIST();
  const week = lastNDays(7, today);
  const days = week.map((d) => summariseDay(data, client, d));
  const active = days.filter((d) => d.loggedMeals || d.workedOut).length;
  const lastLogged =
    [...data.meals, ...data.workouts]
      .filter((x) => x.clientId === client.id)
      .map((x) => x.date)
      .sort()
      .at(-1) ?? null;
  const adherence7 = active / 7;
  const status: ClientStatus =
    !lastLogged || lastLogged < addDays(today, -4)
      ? 'Inactive'
      : adherence7 >= 0.7
        ? 'On track'
        : 'Needs attention';
  const reviews = data.reviews.filter((r) => r.clientId === client.id).map((r) => r.at);
  const notes = data.notes.filter((n) => n.clientId === client.id);
  const lastCoachNote = notes.filter((n) => n.authorId !== client.id).at(-1)?.at ?? 0;
  return {
    client,
    today: days[6],
    adherence7,
    avgSteps7: Math.round(days.reduce((s, d) => s + d.steps, 0) / 7),
    lastLogged,
    status,
    workouts7: new Set(
      data.workouts
        .filter((w) => w.clientId === client.id && week.includes(w.date))
        .map((w) => w.date),
    ).size,
    lastReviewedAt: reviews.length ? Math.max(...reviews) : null,
    unanswered: notes.filter((n) => n.authorId === client.id && n.at > lastCoachNote).length,
  };
}

export function clientsOf(data: DemoData, coachId: string) {
  return data.people.filter((p) => p.role === 'client' && p.coachId === coachId);
}

export type CoachMetrics = {
  coach: Person;
  clients: number;
  activeClients: number;
  reviewsPerWeek: number;
  medianResponseHours: number | null;
  adherence: number;
  retention: number; // clients active in each of the last 4 weeks
  needsAttention: number;
};

export function coachMetrics(data: DemoData, coach: Person): CoachMetrics {
  const today = todayIST();
  const clients = clientsOf(data, coach.id);
  const snaps = clients.map((c) => clientSnapshot(data, c));
  const weekAgo = Date.now() - 7 * 86400000;
  const monthAgo = Date.now() - 30 * 86400000;

  const responses: number[] = [];
  for (const c of clients) {
    const notes = data.notes.filter((n) => n.clientId === c.id);
    notes.forEach((n, i) => {
      if (n.authorId !== c.id || n.at < monthAgo) return;
      const reply = notes.slice(i + 1).find((x) => x.authorId === coach.id);
      if (reply) responses.push((reply.at - n.at) / 3600000);
    });
  }
  responses.sort((a, b) => a - b);

  const retained = clients.filter((c) =>
    [0, 1, 2, 3].every((w) => {
      const days = lastNDays(7, addDays(today, -7 * w));
      return [...data.meals, ...data.workouts].some(
        (x) => x.clientId === c.id && days.includes(x.date),
      );
    }),
  ).length;

  return {
    coach,
    clients: clients.length,
    activeClients: snaps.filter((s) => s.status !== 'Inactive').length,
    reviewsPerWeek: data.reviews.filter((r) => r.coachId === coach.id && r.at >= weekAgo).length,
    medianResponseHours: responses.length ? responses[Math.floor(responses.length / 2)] : null,
    adherence: snaps.length ? snaps.reduce((s, x) => s + x.adherence7, 0) / snaps.length : 0,
    retention: clients.length ? retained / clients.length : 0,
    needsAttention: snaps.filter((s) => s.status !== 'On track').length,
  };
}

export type LeaderRow = { client: Person; steps: number; rank: number };

export function leaderboard(data: DemoData, days: string[]): LeaderRow[] {
  return data.people
    .filter((p) => p.role === 'client' && p.showOnLeaderboard)
    .map((client) => ({
      client,
      steps: data.activity
        .filter((a) => a.clientId === client.id && days.includes(a.date))
        .reduce((s, a) => s + a.steps, 0),
      rank: 0,
    }))
    .sort((a, b) => b.steps - a.steps)
    .map((row, i) => ({ ...row, rank: i + 1 }));
}

export function displayName(p: Person) {
  const [first, last] = p.name.split(' ');
  return last ? `${first} ${last[0]}.` : first;
}
