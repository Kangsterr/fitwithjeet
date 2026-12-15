import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors, fonts } from '@/content/brand';
import { formatRange, lastNDays, startOfWeek, todayIST, weekDays } from '@/demo/dates';
import { displayName, leaderboard, useDemo } from '@/demo/store';
import { Avatar, DemoScreen, fmt, Panel, Segmented, Small, Strong } from '@/demo/ui';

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
  const top = rows.slice(0, 3);
  const caption =
    range === 'today' ? 'Today so far' : range === 'week' ? `This week, ${formatRange(startOfWeek(today), today)}` : 'Last 30 days';

  return (
    <DemoScreen eyebrow="Community" title="Step leaderboard">
      <Segmented
        options={[
          { id: 'today', label: 'Today' },
          { id: 'week', label: 'Week' },
          { id: 'month', label: '30 days' },
        ]}
        value={range}
        onChange={setRange}
      />
      <Small>{caption} · all FitWithJeet clients who opted in</Small>

      <View style={styles.podium}>
        {[top[1], top[0], top[2]].map((r, i) =>
          r ? (
            <View key={r.client.id} style={[styles.podiumCol, i === 1 && { marginTop: 0 }]}>
              <Avatar name={r.client.name} size={i === 1 ? 56 : 44} lime={i === 1} />
              <Text style={styles.podiumName} numberOfLines={1}>
                {displayName(r.client)}
              </Text>
              <Text style={styles.podiumSteps}>{fmt.k(r.steps)}</Text>
              <View style={[styles.block, { height: i === 1 ? 72 : i === 0 ? 52 : 40 }, i === 1 && { backgroundColor: colors.lime }]}>
                <Text style={styles.blockRank}>{r.rank}</Text>
              </View>
            </View>
          ) : null,
        )}
      </View>

      {me && (
        <Panel accent style={styles.meRow}>
          <Text style={styles.rank}>#{me.rank}</Text>
          <View style={{ flex: 1 }}>
            <Strong>You</Strong>
            <Small style={{ color: colors.ink }}>
              {me.rank > 1 ? `${fmt.n(rows[me.rank - 2].steps - me.steps)} steps behind #${me.rank - 1}` : 'Leading the board!'}
            </Small>
          </View>
          <Strong>{fmt.n(me.steps)}</Strong>
        </Panel>
      )}

      <Panel style={{ gap: 0, paddingVertical: 6 }}>
        {rows.map((r) => (
          <View key={r.client.id} style={[styles.row, r.client.id === viewer.id && { backgroundColor: '#F7FBE6' }]}>
            <Text style={styles.rankSmall}>{r.rank}</Text>
            <Avatar name={r.client.name} size={32} lime={r.client.id === viewer.id} />
            <Text style={styles.name}>{r.client.id === viewer.id ? 'You' : displayName(r.client)}</Text>
            <Text style={styles.steps}>{fmt.n(r.steps)}</Text>
          </View>
        ))}
      </Panel>
      <Small>
        Only first names and last initials are shown. You can hide yourself from the board in
        Profile.
      </Small>
    </DemoScreen>
  );
}

const styles = StyleSheet.create({
  podium: { flexDirection: 'row', alignItems: 'flex-end', gap: 10, marginTop: 8 },
  podiumCol: { flex: 1, alignItems: 'center', gap: 4, marginTop: 20 },
  podiumName: { fontFamily: fonts.semibold, fontSize: 13, color: colors.ink },
  podiumSteps: { fontFamily: fonts.extrabold, fontSize: 16, color: colors.ink },
  block: { width: '100%', backgroundColor: colors.white, borderRadius: 14, borderWidth: 1, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' },
  blockRank: { fontFamily: fonts.extrabold, fontSize: 22, color: colors.ink },
  meRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  rank: { fontFamily: fonts.extrabold, fontSize: 26, color: colors.ink },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, paddingHorizontal: 6, borderRadius: 12 },
  rankSmall: { width: 22, fontFamily: fonts.bold, fontSize: 14, color: colors.muted, textAlign: 'center' },
  name: { flex: 1, fontFamily: fonts.semibold, fontSize: 15, color: colors.ink },
  steps: { fontFamily: fonts.bold, fontSize: 15, color: colors.ink },
});
