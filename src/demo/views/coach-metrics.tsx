import { StyleSheet, Text, View } from 'react-native';

import { colors, fonts } from '@/content/brand';

import type { CoachMetrics } from '../store';
import { fmt, Progress, Small } from '../ui';

export function hours(h: number | null) {
  if (h == null) return '—';
  return h < 1 ? `${Math.round(h * 60)} min` : `${h.toFixed(h < 10 ? 1 : 0)} h`;
}

// The engagement numbers an admin uses to compare coaches.
export function MetricGrid({ m }: { m: CoachMetrics }) {
  const items = [
    { label: 'Active clients', value: `${m.activeClients}/${m.clients}`, bar: m.clients ? m.activeClients / m.clients : 0 },
    { label: 'Data reviews, 7 days', value: String(m.reviewsPerWeek), bar: Math.min(1, m.reviewsPerWeek / 14) },
    { label: 'Median reply time', value: hours(m.medianResponseHours), bar: m.medianResponseHours == null ? 0 : Math.max(0, 1 - m.medianResponseHours / 24) },
    { label: 'Client adherence', value: fmt.pct(m.adherence), bar: m.adherence },
    { label: '4-week retention', value: fmt.pct(m.retention), bar: m.retention },
  ];
  return (
    <View style={styles.grid}>
      {items.map((i) => (
        <View key={i.label} style={styles.cell}>
          <Text style={styles.value}>{i.value}</Text>
          <Small style={{ fontSize: 11 }}>{i.label}</Small>
          <Progress value={i.bar} max={1} height={5} color={i.bar >= 0.6 ? colors.ink : i.bar >= 0.35 ? '#B8A44A' : colors.danger} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  cell: { flexGrow: 1, flexBasis: 120, backgroundColor: colors.paper, borderRadius: 14, padding: 10, gap: 4 },
  value: { fontFamily: fonts.extrabold, fontSize: 18, color: colors.ink },
});
