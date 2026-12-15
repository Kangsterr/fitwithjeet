import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { colors } from '@/content/brand';

import { dayOfMonth, formatTimeIST, lastNDays, shortWeekday, todayIST } from '../dates';
import { summariseDay, useDemo, usePerson } from '../store';
import { Bars, Chip, fmt, PairBars, Panel, Progress, Segmented, SectionTitle, Small, Stat, Strong } from '../ui';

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
  const labels = days.map((d) => (range === 'week' ? shortWeekday(d) : String(dayOfMonth(d))));
  const avg = (k: 'steps' | 'eaten' | 'burned' | 'net') =>
    series.reduce((s, x) => s + x[k], 0) / series.length;
  const goalDays = series.filter((x) => x.steps >= goal).length;

  return (
    <View style={{ gap: 14 }}>
      <Panel dark>
        <View style={styles.between}>
          <Small style={{ color: '#BDBDB6' }}>STEPS TODAY</Small>
          <Chip label={`${client.healthSource ?? 'Health Connect'} · ${sync ? formatTimeIST(sync.syncedAt) : '—'}`} kind="lime" />
        </View>
        <Strong style={styles.bigNumber}>{fmt.n(t.steps)}</Strong>
        <Progress value={t.steps} max={goal} color={colors.lime} track="#2B2B2B" />
        <Small style={{ color: '#BDBDB6' }}>
          {t.steps >= goal ? 'Goal reached. ' : `${fmt.n(goal - t.steps)} to go · `}
          Goal {fmt.n(goal)}
        </Small>
      </Panel>

      <View style={styles.grid}>
        <Stat label="Burned" value={fmt.n(t.burned)} unit="kcal" sub={`${fmt.n(t.activeKcal)} active + resting (est.)`} />
        <Stat label="Eaten" value={fmt.n(t.eaten)} unit="kcal" sub={`Target ${fmt.n(target)}`} />
      </View>
      <Panel accent>
        <View style={styles.between}>
          <View style={{ gap: 2 }}>
            <Small style={{ color: colors.ink }}>NET BALANCE TODAY</Small>
            <Strong style={{ fontSize: 28 }}>{t.loggedMeals ? `${fmt.signed(t.net)} kcal` : 'No meals logged'}</Strong>
          </View>
          {t.loggedMeals && <Chip label={t.net <= 0 ? 'In deficit' : 'In surplus'} kind="dark" />}
        </View>
        <Small style={{ color: colors.ink }}>Eaten minus burned. A steady deficit of 300–500 kcal a day supports fat loss.</Small>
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
          <Strong>Steps</Strong>
          <Small>
            Avg {fmt.n(avg('steps'))} · goal hit {goalDays}/{days.length} days
          </Small>
        </View>
        <Bars values={series.map((x) => x.steps)} labels={labels} target={goal} format={fmt.k} />
      </Panel>
      <Panel>
        <View style={styles.between}>
          <Strong>Calories in vs out</Strong>
          <Small>Avg net {fmt.signed(avg('net'))} kcal</Small>
        </View>
        <PairBars pairs={series.map((x) => ({ a: x.eaten, b: x.burned }))} labels={labels} />
      </Panel>
    </View>
  );
}

const styles = StyleSheet.create({
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  grid: { flexDirection: 'row', gap: 12, flexWrap: 'wrap' },
  bigNumber: { fontSize: 44, color: colors.white, letterSpacing: -1 },
});
