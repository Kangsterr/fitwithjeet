import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { colors, fonts } from '@/content/brand';
import { formatAgo, formatDay, todayIST } from '@/demo/dates';
import { useDemo, usePerson } from '@/demo/store';
import { Avatar, DemoScreen, Panel, Small } from '@/demo/ui';
import { ActivityView } from '@/demo/views/activity';

export default function ClientToday() {
  const { data, viewer } = useDemo();
  const coach = usePerson(viewer?.coachId);
  if (!viewer) return null;
  const lastCoachNote = data.notes.filter((n) => n.clientId === viewer.id && n.authorId === coach?.id).at(-1);

  return (
    <DemoScreen eyebrow={formatDay(todayIST())} title={`Hi ${viewer.name.split(' ')[0]}`}>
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
    </DemoScreen>
  );
}
