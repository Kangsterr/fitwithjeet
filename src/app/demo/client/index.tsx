import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { colors, fonts } from '@/content/brand';
import { formatAgo, formatDay, todayIST, weekDays } from '@/demo/dates';
import { leaderboard, useDemo, usePerson } from '@/demo/store';
import { Avatar, DemoScreen, fmt, Panel, Small, Strong } from '@/demo/ui';
import { ActivityView } from '@/demo/views/activity';

export default function ClientToday() {
  const { data, viewer } = useDemo();
  const coach = usePerson(viewer?.coachId);
  if (!viewer) return null;
  const today = todayIST();
  const board = leaderboard(data, weekDays(today).filter((d) => d <= today));
  const me = board.find((r) => r.client.id === viewer.id);
  const lastCoachNote = data.notes.filter((n) => n.clientId === viewer.id && n.authorId === coach?.id).at(-1);

  return (
    <DemoScreen eyebrow={formatDay(today)} title={`Hi ${viewer.name.split(' ')[0]}`}>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <QuickAction label="+ Log workout" onPress={() => router.replace('/demo/client/workouts')} />
        <QuickAction label="+ Log meal" onPress={() => router.replace('/demo/client/nutrition')} lime />
      </View>
      {lastCoachNote && coach && (
        <Pressable onPress={() => router.push('/demo/messages')}>
          <Panel style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
            <Avatar name={coach.name} size={36} lime />
            <View style={{ flex: 1, gap: 4 }}>
              <Small>
                From your coach {coach.name.split(' ')[0]} · {formatAgo(lastCoachNote.at)}
              </Small>
              <Text style={{ fontFamily: fonts.medium, fontSize: 15, lineHeight: 21, color: colors.ink }}>
                {lastCoachNote.text}
              </Text>
              <Text style={{ fontFamily: fonts.bold, fontSize: 13, color: colors.ink, textDecorationLine: 'underline' }}>
                Reply
              </Text>
            </View>
          </Panel>
        </Pressable>
      )}
      <ActivityView clientId={viewer.id} />
      {me && (
        <Pressable onPress={() => router.replace('/demo/client/leaderboard')}>
          <Panel style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Text style={{ fontFamily: fonts.extrabold, fontSize: 28, color: colors.ink }}>#{me.rank}</Text>
            <View style={{ flex: 1 }}>
              <Strong>Leaderboard this week</Strong>
              <Small>
                {fmt.n(me.steps)} steps · {board.length} clients
              </Small>
            </View>
            <Text style={{ fontFamily: fonts.bold, fontSize: 22, color: colors.muted }}>›</Text>
          </Panel>
        </Pressable>
      )}
    </DemoScreen>
  );
}

function QuickAction({ label, onPress, lime }: { label: string; onPress: () => void; lime?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        {
          flex: 1,
          minHeight: 52,
          borderRadius: 999,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: lime ? colors.lime : colors.ink,
        },
        pressed && { opacity: 0.7 },
      ]}>
      <Text style={{ fontFamily: fonts.bold, fontSize: 15, color: lime ? colors.ink : colors.white }}>{label}</Text>
    </Pressable>
  );
}
