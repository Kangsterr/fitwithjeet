import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { colors, fonts } from '@/content/brand';

import { exerciseById, exercises, muscleGroups, type Exercise, type MuscleGroup } from '../catalog';
import {
  addDays,
  dayOfMonth,
  formatDay,
  formatRange,
  shortWeekday,
  startOfWeek,
  todayIST,
  weekDays,
} from '../dates';
import type { WorkoutEntry } from '../seed';
import { useDemo } from '../store';
import { Chip, DemoButton, fmt, Label, Panel, Row, Segmented, SectionTitle, Sheet, Small, Strong, TextLink, tone } from '../ui';

export function WorkoutsView({ clientId, editable }: { clientId: string; editable?: boolean }) {
  const { data } = useDemo();
  const today = todayIST();
  const [mode, setMode] = useState<'week' | 'history'>('week');
  const [day, setDay] = useState(today);
  const [picking, setPicking] = useState(false);
  const [logging, setLogging] = useState<Exercise | null>(null);

  const entries = data.workouts.filter((w) => w.clientId === clientId);
  const week = weekDays(day);
  const dayEntries = entries.filter((w) => w.date === day);

  return (
    <View style={{ gap: 14 }}>
      <Segmented
        options={[
          { id: 'week', label: 'Weekly log' },
          { id: 'history', label: 'History' },
        ]}
        value={mode}
        onChange={setMode}
      />

      {mode === 'week' ? (
        <>
          <View style={styles.weekHeader}>
            <Pressable onPress={() => setDay(addDays(day, -7))} hitSlop={10}>
              <Text style={styles.arrow}>‹</Text>
            </Pressable>
            <Strong>{formatRange(week[0], week[6])}</Strong>
            <Pressable
              onPress={() => day < startOfWeek(today) && setDay(addDays(day, 7))}
              hitSlop={10}>
              <Text style={[styles.arrow, day >= startOfWeek(today) && { opacity: 0.2 }]}>›</Text>
            </Pressable>
          </View>
          <View style={styles.week}>
            {week.map((d) => {
              const on = d === day;
              const done = entries.some((w) => w.date === d);
              const future = d > today;
              return (
                <Pressable
                  key={d}
                  disabled={future}
                  onPress={() => setDay(d)}
                  style={[styles.dayPill, on && styles.dayPillOn, future && { opacity: 0.35 }]}>
                  <Text style={[styles.dayName, on && { color: colors.white }]}>{shortWeekday(d)}</Text>
                  <Text style={[styles.dayNum, on && { color: colors.white }]}>{dayOfMonth(d)}</Text>
                  <View style={[styles.dot, done && { backgroundColor: on ? colors.lime : colors.ink }]} />
                </Pressable>
              );
            })}
          </View>

          <SectionTitle
            action={
              editable ? <TextLink label="Add exercise" onPress={() => setPicking(true)} /> : undefined
            }>
            {formatDay(day)}
          </SectionTitle>

          {dayEntries.length === 0 ? (
            <Panel accent>
              <Label>Nothing logged</Label>
              <Text style={styles.emptyTitle}>{editable ? 'Ready when you are.' : 'Rest day.'}</Text>
              {editable && <DemoButton title="Browse exercise library" onPress={() => setPicking(true)} />}
            </Panel>
          ) : (
            dayEntries.map((w) => (
              <ExerciseCard key={w.id} entry={w} editable={editable} onAddSet={() => setLogging(exerciseById[w.exerciseId])} />
            ))
          )}
          {dayEntries.length > 0 && <DaySummary entries={dayEntries} />}
        </>
      ) : (
        <History entries={entries} />
      )}

      <ExercisePicker
        visible={picking}
        onClose={() => setPicking(false)}
        onPick={(e) => {
          setPicking(false);
          setLogging(e);
        }}
      />
      <SetLogger
        exercise={logging}
        previous={logging ? lastSet(entries, logging.id, day) : undefined}
        onClose={() => setLogging(null)}
        clientId={clientId}
        day={day}
      />
    </View>
  );
}

function lastSet(entries: WorkoutEntry[], exerciseId: string, beforeOrOn: string) {
  const prior = entries
    .filter((w) => w.exerciseId === exerciseId && w.date <= beforeOrOn)
    .sort((a, b) => a.date.localeCompare(b.date))
    .at(-1);
  return prior?.sets.at(-1);
}

function ExerciseCard({ entry, editable, onAddSet }: { entry: WorkoutEntry; editable?: boolean; onAddSet: () => void }) {
  const { removeWorkout } = useDemo();
  const e = exerciseById[entry.exerciseId];
  const minutes = e?.unit === 'minutes';
  return (
    <Panel style={{ gap: 8 }}>
      <View style={styles.between}>
        <View style={{ flex: 1 }}>
          <Text style={styles.exName}>{e?.name ?? entry.exerciseId}</Text>
          <Small>
            {e?.muscle} · {e?.equipment}
          </Small>
        </View>
        {editable && (
          <Pressable onPress={() => removeWorkout(entry.id)} hitSlop={8}>
            <Text style={styles.remove}>Remove</Text>
          </Pressable>
        )}
      </View>
      <View style={styles.setHeader}>
        <Text style={styles.setCol}>Set</Text>
        <Text style={styles.setCol}>{minutes ? 'Minutes' : 'Reps'}</Text>
        <Text style={styles.setCol}>{minutes ? '' : 'Weight'}</Text>
      </View>
      {entry.sets.map((s, i) => (
        <View key={i} style={styles.setRow}>
          <Text style={styles.setVal}>{i + 1}</Text>
          <Text style={styles.setVal}>{s.reps}</Text>
          <Text style={styles.setVal}>{minutes ? '' : s.weightKg ? `${s.weightKg} kg` : 'Bodyweight'}</Text>
        </View>
      ))}
      {editable && (
        <Pressable onPress={onAddSet}>
          <Text style={styles.addSet}>+ Add set</Text>
        </Pressable>
      )}
    </Panel>
  );
}

function volume(entries: WorkoutEntry[]) {
  return entries.reduce(
    (v, w) => v + (exerciseById[w.exerciseId]?.unit === 'minutes' ? 0 : w.sets.reduce((s, x) => s + x.reps * x.weightKg, 0)),
    0,
  );
}

function DaySummary({ entries }: { entries: WorkoutEntry[] }) {
  const sets = entries.reduce((s, w) => s + w.sets.length, 0);
  const muscles = [...new Set(entries.map((w) => exerciseById[w.exerciseId]?.muscle))].join(', ');
  return (
    <Small>
      {entries.length} exercises · {sets} sets · {fmt.n(volume(entries))} kg moved · {muscles}
    </Small>
  );
}

function History({ entries }: { entries: WorkoutEntry[] }) {
  const today = todayIST();
  const weeks = Array.from({ length: 6 }, (_, i) => startOfWeek(addDays(today, -7 * i)));
  const best: Record<string, number> = {};
  for (const w of entries) for (const s of w.sets) best[w.exerciseId] = Math.max(best[w.exerciseId] ?? 0, s.weightKg);
  const prs = Object.entries(best)
    .filter(([, kg]) => kg > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  return (
    <View style={{ gap: 14 }}>
      <Panel>
        {weeks.map((start) => {
          const days = weekDays(start);
          const wk = entries.filter((w) => days.includes(w.date));
          const sessions = new Set(wk.map((w) => w.date)).size;
          return (
            <Row key={start}>
              <View style={{ flex: 1 }}>
                <Strong>{start === startOfWeek(today) ? 'This week' : formatRange(days[0], days[6])}</Strong>
                <Small>
                  {sessions} sessions · {wk.reduce((s, w) => s + w.sets.length, 0)} sets
                </Small>
              </View>
              <View style={{ flexDirection: 'row', gap: 3 }}>
                {days.map((d) => (
                  <View
                    key={d}
                    style={[styles.histDot, wk.some((w) => w.date === d) && { backgroundColor: colors.ink }]}
                  />
                ))}
              </View>
              <Text style={styles.histVol}>{fmt.k(volume(wk))} kg</Text>
            </Row>
          );
        })}
      </Panel>
      <SectionTitle>Heaviest lifts</SectionTitle>
      <Panel>
        {prs.length === 0 && <Small>No weighted lifts logged yet.</Small>}
        {prs.map(([id, kg]) => (
          <Row key={id}>
            <Text style={{ flex: 1, fontFamily: fonts.semibold, color: colors.ink }}>{exerciseById[id]?.name}</Text>
            <Strong>{kg} kg</Strong>
          </Row>
        ))}
      </Panel>
    </View>
  );
}

function ExercisePicker({
  visible,
  onClose,
  onPick,
}: {
  visible: boolean;
  onClose: () => void;
  onPick: (e: Exercise) => void;
}) {
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState<MuscleGroup | 'All'>('All');
  const q = query.trim().toLowerCase();
  const list = exercises.filter(
    (e) =>
      (group === 'All' || e.muscle === group) &&
      (!q || e.name.toLowerCase().includes(q) || e.muscle.toLowerCase().includes(q) || e.equipment.toLowerCase().includes(q)),
  );
  const grouped = muscleGroups
    .map((m) => ({ m, items: list.filter((e) => e.muscle === m) }))
    .filter((g) => g.items.length);

  return (
    <Sheet visible={visible} onClose={onClose} title="Exercise library">
      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder="Search squats, rows, glutes…"
        placeholderTextColor={colors.muted}
        style={styles.search}
      />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        {(['All', ...muscleGroups] as const).map((m) => (
          <Chip key={m} label={m} selected={group === m} onPress={() => setGroup(m)} />
        ))}
      </View>
      <ScrollView style={{ flexGrow: 0 }}>
        {grouped.map(({ m, items }) => (
          <View key={m} style={{ marginBottom: 8 }}>
            <Text style={styles.groupTitle}>{m}</Text>
            {items.map((e) => (
              <Row key={e.id} onPress={() => onPick(e)}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.itemName}>{e.name}</Text>
                  <Small>{e.equipment}</Small>
                </View>
                <Text style={styles.plus}>+</Text>
              </Row>
            ))}
          </View>
        ))}
        {grouped.length === 0 && <Small>No exercises match “{query}”.</Small>}
      </ScrollView>
    </Sheet>
  );
}

function SetLogger({
  exercise,
  previous,
  onClose,
  clientId,
  day,
}: {
  exercise: Exercise | null;
  previous?: { reps: number; weightKg: number };
  onClose: () => void;
  clientId: string;
  day: string;
}) {
  const { addWorkoutSet } = useDemo();
  const minutes = exercise?.unit === 'minutes';
  const [reps, setReps] = useState<number | null>(null);
  const [kg, setKg] = useState<number | null>(null);
  const r = reps ?? previous?.reps ?? (minutes ? 20 : 12);
  const w = kg ?? previous?.weightKg ?? 0;

  const close = () => {
    setReps(null);
    setKg(null);
    onClose();
  };

  return (
    <Sheet visible={!!exercise} onClose={close} title={exercise?.name ?? ''}>
      {previous && (
        <Small>
          Last time: {previous.reps} {minutes ? 'min' : 'reps'}
          {!minutes && previous.weightKg ? ` at ${previous.weightKg} kg` : ''}
        </Small>
      )}
      <Stepper label={minutes ? 'Minutes' : 'Reps'} value={r} step={1} min={1} onChange={setReps} />
      {!minutes && <Stepper label="Weight (kg)" value={w} step={2.5} min={0} onChange={setKg} />}
      <DemoButton
        title="Save set"
        onPress={() => {
          if (exercise) addWorkoutSet(clientId, day, exercise.id, { reps: r, weightKg: minutes ? 0 : w });
          close();
        }}
      />
    </Sheet>
  );
}

export function Stepper({
  label,
  value,
  step,
  min,
  onChange,
  format = (v: number) => String(v),
}: {
  label: string;
  value: number;
  step: number;
  min: number;
  onChange: (v: number) => void;
  format?: (v: number) => string;
}) {
  return (
    <View style={styles.stepper}>
      <Text style={styles.stepLabel}>{label}</Text>
      <View style={styles.stepControls}>
        <Pressable style={styles.stepBtn} onPress={() => onChange(Math.max(min, +(value - step).toFixed(2)))}>
          <Text style={styles.stepBtnText}>−</Text>
        </Pressable>
        <Text style={styles.stepValue}>{format(value)}</Text>
        <Pressable style={styles.stepBtn} onPress={() => onChange(+(value + step).toFixed(2))}>
          <Text style={styles.stepBtnText}>+</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  weekHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  arrow: { fontFamily: fonts.light, fontSize: 28, color: colors.ink, paddingHorizontal: 8 },
  exName: { fontFamily: fonts.regular, fontSize: 18, color: colors.ink, letterSpacing: -0.3 },
  emptyTitle: { fontFamily: fonts.light, fontSize: 26, color: colors.ink, letterSpacing: -0.6 },
  week: { flexDirection: 'row', gap: 4 },
  dayPill: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 4,
    gap: 4,
  },
  dayPillOn: { backgroundColor: colors.ink },
  dayName: { fontFamily: fonts.semibold, fontSize: 10, letterSpacing: 1, textTransform: 'uppercase', color: colors.muted },
  dayNum: { fontFamily: fonts.light, fontSize: 22, color: colors.ink },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'transparent', marginTop: 2 },
  remove: { fontFamily: fonts.semibold, fontSize: 13, color: colors.danger },
  setHeader: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: colors.line, paddingBottom: 6 },
  setRow: { flexDirection: 'row' },
  setCol: { flex: 1, fontFamily: fonts.semibold, fontSize: 10, letterSpacing: 1.2, color: colors.muted, textTransform: 'uppercase' },
  setVal: { flex: 1, fontFamily: fonts.light, fontSize: 18, color: colors.ink },
  addSet: { fontFamily: fonts.semibold, fontSize: 13, color: colors.ink, marginTop: 4 },
  histDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: tone.soft },
  histVol: { width: 64, textAlign: 'right', fontFamily: fonts.light, fontSize: 18, color: colors.ink },
  search: {
    fontFamily: fonts.regular,
    fontSize: 16,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 2,
    paddingHorizontal: 16,
    paddingVertical: 12,
    color: colors.ink,
  },
  groupTitle: {
    fontFamily: fonts.bold,
    fontSize: 12,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: colors.muted,
    marginTop: 10,
  },
  itemName: { fontFamily: fonts.semibold, fontSize: 15, color: colors.ink },
  plus: { fontFamily: fonts.light, fontSize: 26, color: colors.ink, paddingHorizontal: 6 },
  stepper: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  stepLabel: { fontFamily: fonts.medium, fontSize: 15, color: colors.ink },
  stepControls: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  stepBtn: {
    width: 44,
    height: 44,
    borderRadius: 2,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBtnText: { fontFamily: fonts.light, fontSize: 24, color: colors.ink },
  stepValue: { fontFamily: fonts.light, fontSize: 28, color: colors.ink, minWidth: 70, textAlign: 'center', letterSpacing: -0.5 },
});
