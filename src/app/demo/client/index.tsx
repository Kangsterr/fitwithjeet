import { router } from 'expo-router';
import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fonts } from '@/content/brand';
import { daysBetween, formatAgo, formatDay, todayIST, weekDays } from '@/demo/dates';
import { leaderboard, useDemo, usePerson } from '@/demo/store';
import { DemoButton, DemoScreen, fmt, Label, Panel, Small, TextLink } from '@/demo/ui';
import { ActivityView } from '@/demo/views/activity';

const PROGRAM_DAYS = 90;

export default function ClientToday() {
  const { data, viewer } = useDemo();
  const coach = usePerson(viewer?.coachId);
  if (!viewer) return null;
  const today = todayIST();
  const board = leaderboard(data, weekDays(today).filter((d) => d <= today));
  const me = board.find((r) => r.client.id === viewer.id);
  const lastCoachNote = data.notes.filter((n) => n.clientId === viewer.id && n.authorId === coach?.id).at(-1);
  const day = Math.min(PROGRAM_DAYS, daysBetween(viewer.joined, today) % PROGRAM_DAYS || 1);
  const week = Math.ceil(day / 7);

  return (
    <DemoScreen eyebrow={formatDay(today)} title={`Hello, ${viewer.name.split(' ')[0]}`}>
      <View style={styles.hero}>
        <Image
          source={require('@/assets/images/hero-run.jpg')}
          contentFit="cover"
          contentPosition="bottom"
          style={StyleSheet.absoluteFill}
        />
        <View style={styles.heroShade}>
          <Label style={{ color: '#E9E6DF' }}>Your 90-day plan</Label>
          <Text style={styles.heroTitle}>
            Week {week} of 13.{'\n'}Stronger every day.
          </Text>
          <View style={styles.heroBar}>
            <View style={[styles.heroFill, { width: `${(day / PROGRAM_DAYS) * 100}%` }]} />
          </View>
          <Text style={styles.heroMeta}>Day {day} · coached by FitWithJeet</Text>
        </View>
      </View>

      <View style={{ flexDirection: 'row', gap: 10 }}>
        <DemoButton title="Log workout" onPress={() => router.replace('/demo/client/workouts')} style={{ flex: 1 }} />
        <DemoButton title="Log meal" variant="outline" onPress={() => router.replace('/demo/client/nutrition')} style={{ flex: 1 }} />
      </View>

      <ActivityView clientId={viewer.id} />

      {me && (
        <Pressable onPress={() => router.replace('/demo/client/leaderboard')}>
          <Panel accent style={styles.rankPanel}>
            <Text style={styles.rank}>{String(me.rank).padStart(2, '0')}</Text>
            <View style={{ flex: 1, gap: 2 }}>
              <Label>Leaderboard this week</Label>
              <Small>
                {fmt.n(me.steps)} steps · of {board.length} clients
              </Small>
            </View>
            <Text style={styles.chev}>›</Text>
          </Panel>
        </Pressable>
      )}

      {lastCoachNote && coach && (
        <View style={styles.note}>
          <Label>From your coach · {formatAgo(lastCoachNote.at)}</Label>
          <Text style={styles.noteText}>“{lastCoachNote.text}”</Text>
          <View style={styles.between}>
            <Small>{coach.name}</Small>
            <TextLink label="Reply" onPress={() => router.push('/demo/messages')} />
          </View>
        </View>
      )}
    </DemoScreen>
  );
}

const styles = StyleSheet.create({
  hero: { height: 360, overflow: 'hidden', justifyContent: 'flex-end', backgroundColor: '#3A3A3A', borderRadius: 6 },
  heroShade: {
    padding: 20,
    gap: 10,
    backgroundColor: 'rgba(18,18,18,0.45)',
    borderBottomLeftRadius: 6,
    borderBottomRightRadius: 6,
  },
  heroTitle: { fontFamily: fonts.light, fontSize: 30, lineHeight: 34, color: colors.white, letterSpacing: -0.8 },
  heroBar: { height: 2, backgroundColor: 'rgba(255,255,255,0.3)' },
  heroFill: { height: 2, backgroundColor: colors.lime },
  heroMeta: { fontFamily: fonts.medium, fontSize: 12, color: '#E9E6DF' },
  rankPanel: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  rank: { fontFamily: fonts.light, fontSize: 44, color: colors.ink, letterSpacing: -1.5 },
  chev: { fontFamily: fonts.light, fontSize: 28, color: colors.ink },
  note: { borderLeftWidth: 2, borderLeftColor: colors.lime, paddingLeft: 16, gap: 10, marginTop: 6 },
  noteText: { fontFamily: fonts.light, fontSize: 20, lineHeight: 28, color: colors.ink, letterSpacing: -0.3 },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
});
