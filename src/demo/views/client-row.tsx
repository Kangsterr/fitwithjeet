import { StyleSheet, Text, View } from 'react-native';

import { colors, fonts } from '@/content/brand';

import { formatAgo } from '../dates';
import type { ClientSnapshot } from '../store';
import { Avatar, Chip, fmt, Progress, Row, Small } from '../ui';
import { statusKind } from './client-detail';

// One client in a coach's or admin's list, with quick status.
export function ClientRow({ snap, onPress }: { snap: ClientSnapshot; onPress: () => void }) {
  const { client, today } = snap;
  const target = client.kcalTarget ?? 1600;
  return (
    <Row onPress={onPress} style={styles.row}>
      <Avatar name={client.name} size={42} />
      <View style={{ flex: 1, gap: 4 }}>
        <View style={styles.line}>
          <Text style={styles.name} numberOfLines={1}>
            {client.name}
          </Text>
          <Chip label={snap.status} kind={statusKind(snap.status)} />
        </View>
        <Small>
          {fmt.n(today.steps)} steps · {fmt.n(today.eaten)}/{fmt.n(target)} kcal · {snap.workouts7} workouts this week
        </Small>
        <View style={styles.line}>
          <View style={{ flex: 1 }}>
            <Progress value={snap.adherence7} max={1} height={6} color={snap.adherence7 >= 0.7 ? colors.ink : '#BDBAB0'} />
          </View>
          <Small style={{ fontSize: 11 }}>
            {fmt.pct(snap.adherence7)} adherence
            {snap.unanswered ? ` · ${snap.unanswered} new message${snap.unanswered > 1 ? 's' : ''}` : ''}
            {snap.lastReviewedAt ? ` · reviewed ${formatAgo(snap.lastReviewedAt)}` : ''}
          </Small>
        </View>
      </View>
      <Text style={styles.chev}>›</Text>
    </Row>
  );
}

const styles = StyleSheet.create({
  row: { alignItems: 'flex-start' },
  line: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  name: { flex: 1, fontFamily: fonts.bold, fontSize: 16, color: colors.ink },
  chev: { fontFamily: fonts.bold, fontSize: 22, color: colors.muted, alignSelf: 'center' },
});
