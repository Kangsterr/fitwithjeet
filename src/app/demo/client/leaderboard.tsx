import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors, fonts } from '@/content/brand';
import { formatRange, lastNDays, startOfWeek, todayIST, weekDays } from '@/demo/dates';
import { displayName, leaderboard, useDemo } from '@/demo/store';
import { Avatar, DemoScreen, fmt, Label, Panel, Progress, Segmented, Small } from '@/demo/ui';

type Range = 'today' | 'week' | 'month';

export default function Leaderboard() {
  const { data, viewer } = useDemo();
  const [range, setRange] = useState<Range>('week');
  if (!viewer) return null;
  const today = todayIST();
  const days =
    range === 'today'
      ? [today]
      : range === 'week'
        ? weekDays(today).filter((d) => d <= today)
        : lastNDays(30, today);
  const rows = leaderboard(data, days);
  const me = rows.find((r) => r.client.id === viewer.id);
  const top = rows[0]?.steps ?? 1;
  const caption =
    range === 'today' ? 'Today so far' : range === 'week' ? formatRange(startOfWeek(today), today) : 'Last 30 days';

  return (
    <DemoScreen eyebrow="Community" title="Leaderboard">
      <Segmented
        options={[
          { id: 'today', label: 'Today' },
          { id: 'week', label: 'This week' },
          { id: 'month', label: '30 days' },
        ]}
        value={range}
        onChange={setRange}
      />

      {me && (
        <Panel accent style={{ gap: 6 }}>
          <Label>Your rank · {caption}</Label>
          <View style={styles.meRow}>
            <Text style={styles.meRank}>{String(me.rank).padStart(2, '0')}</Text>
            <View style={{ flex: 1, gap: 2, paddingBottom: 12 }}>
              <Text style={styles.meSteps}>{fmt.n(me.steps)} steps</Text>
              <Small>
                {me.rank > 1
                  ? `${fmt.n(rows[me.rank - 2].steps - me.steps)} behind #${me.rank - 1}`
                  : 'You are leading.'}
              </Small>
            </View>
          </View>
        </Panel>
      )}

      <View>
        {rows.map((r) => {
          const mine = r.client.id === viewer.id;
          return (
            <View key={r.client.id} style={styles.row}>
              <Text style={[styles.rank, r.rank <= 3 && { color: colors.ink }]}>{String(r.rank).padStart(2, '0')}</Text>
              <Avatar name={r.client.name} size={34} lime={mine} />
              <View style={{ flex: 1, gap: 6 }}>
                <View style={styles.between}>
                  <Text style={[styles.name, mine && { fontFamily: fonts.semibold }]}>
                    {mine ? 'You' : displayName(r.client)}
                  </Text>
                  <Text style={styles.steps}>{fmt.n(r.steps)}</Text>
                </View>
                <Progress value={r.steps} max={top} height={2} color={mine ? colors.lime : colors.ink} />
              </View>
            </View>
          );
        })}
      </View>
      <Small>
        Steps sync from Health Connect or Apple Health. Only first names and last initials are
        shown, and you can leave the board in Profile.
      </Small>
    </DemoScreen>
  );
}

const styles = StyleSheet.create({
  meRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 14 },
  meRank: { fontFamily: fonts.light, fontSize: 72, lineHeight: 78, color: colors.ink, letterSpacing: -3 },
  meSteps: { fontFamily: fonts.regular, fontSize: 18, color: colors.ink },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#D5D2CA',
  },
  rank: { width: 26, fontFamily: fonts.light, fontSize: 18, color: colors.muted },
  name: { fontFamily: fonts.regular, fontSize: 16, color: colors.ink },
  steps: { fontFamily: fonts.light, fontSize: 18, color: colors.ink },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
});
