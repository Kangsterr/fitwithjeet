import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { colors, fonts } from '@/content/brand';

import { foodById, foods, mealTypes, type Food, type MealType } from '../catalog';
import { dayOfMonth, formatDay, lastNDays, shortWeekday, todayIST } from '../dates';
import { mealsFor, mealTotals, summariseDay, useDemo, usePerson } from '../store';
import { BigNumber, Chip, DemoButton, fmt, Label, Panel, Progress, Row, Sheet, Small, Strong, TextLink, tone } from '../ui';
import { Stepper } from './workouts';

export function NutritionView({ clientId, editable }: { clientId: string; editable?: boolean }) {
  const { data, removeMeal } = useDemo();
  const client = usePerson(clientId);
  const today = todayIST();
  const [day, setDay] = useState(today);
  const [adding, setAdding] = useState<MealType | null>(null);
  if (!client) return null;

  const target = client.kcalTarget ?? 1600;
  const sum = summariseDay(data, client, day);
  const left = target - sum.eaten;
  const proteinTarget = client.proteinTarget ?? 70;
  const carbTarget = Math.round((target * 0.45) / 4);
  const fatTarget = Math.round((target * 0.28) / 9);

  return (
    <View style={{ gap: 14 }}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
        {lastNDays(14, today)
          .reverse()
          .map((d) => {
            const on = d === day;
            const kcal = mealTotals(data.meals.filter((m) => m.clientId === clientId && m.date === d)).kcal;
            const status = kcal === 0 ? 'none' : kcal > target * 1.1 ? 'over' : 'ok';
            return (
              <Pressable key={d} onPress={() => setDay(d)} style={[styles.dayPill, on && styles.dayPillOn]}>
                <Text style={[styles.dayName, on && { color: colors.white }]}>{shortWeekday(d)}</Text>
                <Text style={[styles.dayNum, on && { color: colors.white }]}>{dayOfMonth(d)}</Text>
                <View
                  style={[
                    styles.dot,
                    status === 'ok' && { backgroundColor: on ? colors.lime : tone.good },
                    status === 'over' && { backgroundColor: tone.warn },
                  ]}
                />
              </Pressable>
            );
          })}
      </ScrollView>

      <Panel style={{ gap: 16 }}>
        <View style={styles.between}>
          <Label>{formatDay(day)}</Label>
          <Chip
            label={left >= 0 ? `${fmt.n(left)} kcal left` : `${fmt.n(-left)} kcal over`}
            kind={left >= 0 ? 'lime' : 'warn'}
          />
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8 }}>
          <BigNumber value={fmt.n(sum.eaten)} size={60} />
          <Small style={{ marginBottom: 10 }}>/ {fmt.n(target)} kcal</Small>
        </View>
        <Progress value={sum.eaten} max={target} color={left >= 0 ? colors.lime : '#E0A030'} />
        <View style={styles.macros}>
          <Macro label="Protein" value={sum.protein} target={proteinTarget} />
          <Macro label="Carbs" value={sum.carbs} target={carbTarget} />
          <Macro label="Fat" value={sum.fat} target={fatTarget} />
        </View>
      </Panel>

      {mealTypes.map((mt) => {
        const items = mealsFor(data, clientId, day, mt.id);
        const kcal = mealTotals(items).kcal;
        return (
          <Panel key={mt.id} style={{ gap: 4 }}>
            <View style={styles.between}>
              <View style={{ gap: 4 }}>
                <Label>{mt.label}</Label>
                <Text style={styles.mealKcal}>
                  {fmt.n(kcal)}
                  <Text style={styles.mealUnit}> / ~{fmt.n(target * mt.share)} kcal</Text>
                </Text>
              </View>
              {editable && <TextLink label="Add" onPress={() => setAdding(mt.id)} />}
            </View>
            {items.length === 0 && <Small style={{ marginTop: 6 }}>Nothing logged.</Small>}
            {items.map((m) => {
              const food = foodById[m.foodId];
              return (
                <Row key={m.id} style={{ paddingVertical: 10, borderBottomWidth: 0, borderTopWidth: 1, borderTopColor: colors.line }}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.food}>{food?.name}</Text>
                    <Small>
                      {m.servings !== 1 ? `${m.servings} × ` : ''}
                      {food?.serving} · P {fmt.g((food?.protein ?? 0) * m.servings)}
                    </Small>
                  </View>
                  <Text style={styles.kcal}>{fmt.n((food?.kcal ?? 0) * m.servings)}</Text>
                  {editable && (
                    <Pressable onPress={() => removeMeal(m.id)} hitSlop={8}>
                      <Text style={styles.remove}>×</Text>
                    </Pressable>
                  )}
                </Row>
              );
            })}
          </Panel>
        );
      })}

      <FoodPicker meal={adding} onClose={() => setAdding(null)} clientId={clientId} day={day} />
    </View>
  );
}

function Macro({ label, value, target }: { label: string; value: number; target: number }) {
  return (
    <View style={{ flex: 1, gap: 6 }}>
      <Label style={{ fontSize: 10 }}>{label}</Label>
      <Text style={styles.macroVal}>
        {Math.round(value)}
        <Text style={styles.macroUnit}> / {target} g</Text>
      </Text>
      <Progress value={value} max={target} color={colors.ink} height={3} />
    </View>
  );
}

function FoodPicker({
  meal,
  onClose,
  clientId,
  day,
}: {
  meal: MealType | null;
  onClose: () => void;
  clientId: string;
  day: string;
}) {
  const { addMeal } = useDemo();
  const [query, setQuery] = useState('');
  const [vegOnly, setVegOnly] = useState(false);
  const [picked, setPicked] = useState<Food | null>(null);
  const [servings, setServings] = useState(1);
  const q = query.trim().toLowerCase();
  const list = foods
    .filter((f) => (!vegOnly || f.veg) && (!q || f.name.toLowerCase().includes(q)))
    .sort((a, b) => Number(meal ? b.tags.includes(meal) : 0) - Number(meal ? a.tags.includes(meal) : 0));
  const label = mealTypes.find((m) => m.id === meal)?.label ?? '';

  const close = () => {
    setPicked(null);
    setServings(1);
    setQuery('');
    onClose();
  };

  return (
    <Sheet visible={!!meal} onClose={close} title={picked ? picked.name : `Add to ${label}`}>
      {picked ? (
        <>
          <Small>Per serving ({picked.serving}): {picked.kcal} kcal · P {picked.protein} g · C {picked.carbs} g · F {picked.fat} g</Small>
          <Stepper label="Servings" value={servings} step={0.5} min={0.5} onChange={setServings} />
          <Panel accent>
            <Strong>{fmt.n(picked.kcal * servings)} kcal</Strong>
            <Small style={{ color: colors.ink }}>
              Protein {fmt.g(picked.protein * servings)} · Carbs {fmt.g(picked.carbs * servings)} · Fat {fmt.g(picked.fat * servings)}
            </Small>
          </Panel>
          <DemoButton
            title={`Add to ${label}`}
            onPress={() => {
              if (meal) addMeal({ clientId, date: day, meal, foodId: picked.id, servings });
              close();
            }}
          />
          <DemoButton title="Back to search" variant="outline" onPress={() => setPicked(null)} />
        </>
      ) : (
        <>
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search dal, roti, paneer, idli…"
            placeholderTextColor={colors.muted}
            style={styles.search}
          />
          <View style={{ flexDirection: 'row', gap: 6 }}>
            <Chip label="All" selected={!vegOnly} onPress={() => setVegOnly(false)} />
            <Chip label="Veg only" selected={vegOnly} onPress={() => setVegOnly(true)} />
          </View>
          <ScrollView style={{ flexGrow: 0 }}>
            {list.map((f) => (
              <Row key={f.id} onPress={() => setPicked(f)}>
                <View style={[styles.vegMark, { borderColor: f.veg ? tone.good : colors.danger }]}>
                  <View style={[styles.vegDot, { backgroundColor: f.veg ? tone.good : colors.danger }]} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.food}>{f.name}</Text>
                  <Small>
                    {f.serving} · P {f.protein} g · C {f.carbs} g · F {f.fat} g
                  </Small>
                </View>
                <Text style={styles.kcal}>{f.kcal}</Text>
              </Row>
            ))}
            {list.length === 0 && <Small>No foods match “{query}”. Your coach can add it.</Small>}
          </ScrollView>
        </>
      )}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  dayPill: { width: 46, alignItems: 'center', paddingVertical: 10, borderRadius: 4, gap: 4 },
  dayPillOn: { backgroundColor: colors.ink },
  dayName: { fontFamily: fonts.semibold, fontSize: 10, letterSpacing: 1, textTransform: 'uppercase', color: colors.muted },
  dayNum: { fontFamily: fonts.light, fontSize: 22, color: colors.ink },
  mealKcal: { fontFamily: fonts.light, fontSize: 24, color: colors.ink, letterSpacing: -0.5 },
  mealUnit: { fontFamily: fonts.regular, fontSize: 12, color: colors.muted, letterSpacing: 0 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: tone.soft, marginTop: 2 },
  big: { fontFamily: fonts.extrabold, fontSize: 40, color: colors.white, letterSpacing: -1 },
  bigUnit: { fontFamily: fonts.semibold, fontSize: 16, color: '#BDBDB6', letterSpacing: 0 },
  macros: { flexDirection: 'row', gap: 14, marginTop: 4 },
  macroVal: { fontFamily: fonts.light, fontSize: 20, color: colors.ink },
  macroUnit: { fontFamily: fonts.regular, fontSize: 11, color: colors.muted },
  food: { fontFamily: fonts.regular, fontSize: 16, color: colors.ink },
  kcal: { fontFamily: fonts.light, fontSize: 18, color: colors.ink },
  remove: { fontFamily: fonts.bold, fontSize: 20, color: colors.muted, paddingHorizontal: 4 },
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
  vegMark: { width: 16, height: 16, borderWidth: 1.5, borderRadius: 3, alignItems: 'center', justifyContent: 'center' },
  vegDot: { width: 7, height: 7, borderRadius: 4 },
});
