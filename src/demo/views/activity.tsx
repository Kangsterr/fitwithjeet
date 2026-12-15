import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors, fonts } from '@/content/brand';

import { dayOfMonth, formatTimeIST, lastNDays, shortWeekday, todayIST } from '../dates';
import { summariseDay, useDemo, usePerson } from '../store';
import { Bars, BigNumber, fmt, Label, PairBars, Panel, Progress, Segmented, SectionTitle, Small } from '../ui';

export function ActivityView({ clientId }: { clientId: string }) {
  const { data } = useDemo();
  const client = usePerson(clientId);
  const [range, setRange] = useState<'week' | 'month'>('week');
  if (!client) return null;

  const today = todayIST();
  const t = summariseDay(data, client, today);
  const goal = client.stepGoal ?? 8000;
  const target = client.kcalTarget ?? 1600;
  const sync = data.activity.find((a) => a.clientId === clientId && a.date === today);

  const days = lastNDays(range === 'week' ? 7 : 30, today);
  const series = days.map((d) => summariseDay(data, client, d));
  const labels = days.map((d) => (range === 'week' ? shortWeekday(d).slice(0, 1) : String(dayOfMonth(d))));
  const avg = (k: 'steps' | 'net') => series.reduce((s, x) => s + x[k], 0) / series.length;
  const goalDays = series.filter((x) => x.steps >= goal).length;

  return (
    <View style={{ gap: 18 }}>
      <Panel style={{ gap: 18 }}>
        <View style={styles.between}>
          <Label>Steps today</Label>
          <Small style={{ fontSize: 11 }}>
            {client.healthSource ?? 'Health Connect'} · {sync ? formatTimeIST(sync.syncedAt) : '—'}
          </Small>
        </View>
        <View style={styles.stepsRow}>
          <BigNumber value={fmt.n(t.steps)} size={60} />
          <Small style={{ marginBottom: 10 }}>/ {fmt.n(goal)}</Small>
        </View>
        <Progress value={t.steps} max={goal} color={colors.lime} />
        <View style={styles.trio}>
          <Metric label="Burned" value={fmt.n(t.burned)} unit="kcal" />
          <View style={styles.vr} />
          <Metric label="Eaten" value={fmt.n(t.eaten)} unit="kcal" sub={`of ${fmt.n(target)}`} />
          <View style={styles.vr} />
          <Metric
            label="Net"
            value={t.loggedMeals ? fmt.signed(t.net) : '—'}
            unit={t.loggedMeals ? 'kcal' : undefined}
            sub={t.loggedMeals ? (t.net <= 0 ? 'Deficit' : 'Surplus') : 'No meals yet'}
          />
        </View>
      </Panel>

      <SectionTitle>Trends</SectionTitle>
      <Segmented
        options={[
          { id: 'week', label: 'This week' },
          { id: 'month', label: '30 days' },
        ]}
        value={range}
        onChange={setRange}
      />
      <Panel>
        <View style={styles.between}>
          <Label>Steps</Label>
          <Small style={{ fontSize: 12 }}>
            Avg {fmt.n(avg('steps'))} · goal {goalDays}/{days.length} days
          </Small>
        </View>
        <Bars values={series.map((x) => x.steps)} labels={labels} target={goal} format={fmt.k} />
      </Panel>
      <Panel>
        <View style={styles.between}>
          <Label>Calories in and out</Label>
          <Small style={{ fontSize: 12 }}>Avg net {fmt.signed(avg('net'))} kcal</Small>
        </View>
        <PairBars pairs={series.map((x) => ({ a: x.eaten, b: x.burned }))} labels={labels} />
      </Panel>
    </View>
  );
}

function Metric({ label, value, unit, sub }: { label: string; value: string; unit?: string; sub?: string }) {
  return (
    <View style={{ flex: 1, gap: 4 }}>
      <Label style={{ fontSize: 10 }}>{label}</Label>
      <Text style={styles.metric}>
        {value}
        {unit ? <Text style={styles.metricUnit}> {unit}</Text> : null}
      </Text>
      {sub ? <Small style={{ fontSize: 11 }}>{sub}</Small> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  stepsRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  trio: { flexDirection: 'row', gap: 14, paddingTop: 4 },
  vr: { width: StyleSheet.hairlineWidth, backgroundColor: '#D5D2CA' },
  metric: { fontFamily: fonts.light, fontSize: 22, color: colors.ink, letterSpacing: -0.5 },
  metricUnit: { fontFamily: fonts.regular, fontSize: 11, color: colors.muted, letterSpacing: 0 },
});
