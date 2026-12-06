import { StyleSheet, Text, View } from 'react-native';

import { Body, Card, Eyebrow, Heading, Screen, Title } from '@/components/ui';
import { colors, fonts } from '@/content/brand';

// Placeholder until phase 2 adds HealthKit / Health Connect step syncing.
const preview = [
  { rank: 1, name: 'Your name here', steps: '—' },
  { rank: 2, name: 'Community member', steps: '—' },
  { rank: 3, name: 'Community member', steps: '—' },
];

export default function Leaderboard() {
  return (
    <Screen>
      <Eyebrow>Coming soon</Eyebrow>
      <Title>Step leaderboard</Title>
      <Body muted>
        Your daily steps will sync from Apple Health or Health Connect, and you&apos;ll see how you
        rank against the FitWithJeet community each week.
      </Body>
      <Card>
        <Heading>This week</Heading>
        {preview.map((row) => (
          <View key={row.rank} style={styles.row}>
            <Text style={styles.rank}>{row.rank}</Text>
            <Text style={styles.name}>{row.name}</Text>
            <Text style={styles.steps}>{row.steps}</Text>
          </View>
        ))}
      </Card>
      <Body muted style={{ fontSize: 14 }}>
        You choose whether you appear on the leaderboard. Change it any time in Account.
      </Body>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  rank: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.lime,
    textAlign: 'center',
    lineHeight: 28,
    fontFamily: fonts.bold,
    overflow: 'hidden',
  },
  name: { flex: 1, fontFamily: fonts.medium, fontSize: 16, color: colors.ink },
  steps: { fontFamily: fonts.bold, fontSize: 16, color: colors.muted },
});
