import { useEffect, useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { Button } from '@/components/ui';
import { colors, fonts } from '@/content/brand';

import { formatAgo, formatDay } from '../dates';
import { clientSnapshot, useDemo, usePerson, type ClientSnapshot } from '../store';
import { Avatar, Chip, fmt, Panel, Segmented, Small } from '../ui';
import { ActivityView } from './activity';
import { NutritionView } from './nutrition';
import { WorkoutsView } from './workouts';

export function statusKind(s: ClientSnapshot['status']) {
  return s === 'On track' ? 'good' : s === 'Needs attention' ? 'warn' : 'bad';
}

// What a coach or admin sees when they open a client.
export function ClientDetail({ clientId }: { clientId: string }) {
  const { data, logReview, viewer } = useDemo();
  const client = usePerson(clientId);
  const coach = usePerson(client?.coachId);
  const [tab, setTab] = useState<'activity' | 'workouts' | 'nutrition' | 'notes'>('activity');

  // Opening a client counts as a review for the coach engagement metrics.
  useEffect(() => {
    logReview(clientId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clientId]);

  if (!client) return <Small>Client not found.</Small>;
  const snap = clientSnapshot(data, client);

  return (
    <View style={{ gap: 14 }}>
      <Panel>
        <View style={styles.head}>
          <Avatar name={client.name} size={52} lime />
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={styles.name}>{client.name}</Text>
            <Small>
              {client.goal} · {client.city} · {client.weightKg} kg
              {viewer?.role === 'admin' && coach ? ` · Coach ${coach.name}` : ''}
            </Small>
          </View>
          <Chip label={snap.status} kind={statusKind(snap.status)} />
        </View>
        <View style={styles.kpis}>
          <Kpi label="Adherence" value={fmt.pct(snap.adherence7)} />
          <Kpi label="Avg steps" value={fmt.k(snap.avgSteps7)} />
          <Kpi label="Workouts" value={String(snap.workouts7)} />
          <Kpi label="Last log" value={snap.lastLogged ? formatDay(snap.lastLogged) : '—'} />
        </View>
      </Panel>

      <Segmented
        options={[
          { id: 'activity', label: 'Activity' },
          { id: 'workouts', label: 'Workouts' },
          { id: 'nutrition', label: 'Food' },
          { id: 'notes', label: snap.unanswered ? `Notes (${snap.unanswered})` : 'Notes' },
        ]}
        value={tab}
        onChange={setTab}
      />

      {tab === 'activity' && <ActivityView clientId={clientId} />}
      {tab === 'workouts' && <WorkoutsView clientId={clientId} />}
      {tab === 'nutrition' && <NutritionView clientId={clientId} />}
      {tab === 'notes' && <NotesView clientId={clientId} canWrite={viewer?.role !== 'admin'} />}
    </View>
  );
}

function Kpi({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.kpi}>
      <Text style={styles.kpiVal}>{value}</Text>
      <Small style={{ fontSize: 10 }}>{label}</Small>
    </View>
  );
}

export function NotesView({ clientId, canWrite = true }: { clientId: string; canWrite?: boolean }) {
  const { data, addNote, viewer } = useDemo();
  const [text, setText] = useState('');
  const notes = data.notes.filter((n) => n.clientId === clientId);
  const people = Object.fromEntries(data.people.map((p) => [p.id, p]));

  return (
    <View style={{ gap: 10 }}>
      {notes.length === 0 && <Small>No notes yet.</Small>}
      {notes.slice(-12).map((n) => {
        const mine = n.authorId === viewer?.id;
        const author = people[n.authorId];
        const fromClient = author?.role === 'client';
        return (
          <View key={n.id} style={[styles.bubble, mine ? styles.bubbleMine : fromClient ? styles.bubbleClient : styles.bubbleCoach]}>
            <Text style={[styles.bubbleText, mine && { color: colors.white }]}>{n.text}</Text>
            <Text style={[styles.bubbleMeta, mine && { color: '#BDBDB6' }]}>
              {author?.name.split(' ')[0]} · {formatAgo(n.at)}
            </Text>
          </View>
        );
      })}
      {canWrite ? (
        <View style={{ gap: 8 }}>
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder={viewer?.role === 'client' ? 'Message your coach…' : 'Leave feedback for this client…'}
            placeholderTextColor={colors.muted}
            multiline
            style={styles.input}
          />
          <Button
            title="Send"
            disabled={!text.trim()}
            onPress={() => {
              addNote(clientId, text.trim());
              setText('');
            }}
          />
        </View>
      ) : (
        <Small>Admins can read notes but only the coach and client write them.</Small>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  name: { fontFamily: fonts.extrabold, fontSize: 22, color: colors.ink },
  kpis: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  kpi: { flex: 1, minWidth: 66, backgroundColor: colors.paper, borderRadius: 14, padding: 8, gap: 2 },
  kpiVal: { fontFamily: fonts.extrabold, fontSize: 17, color: colors.ink },
  bubble: { borderRadius: 18, padding: 12, gap: 4, maxWidth: '88%' },
  bubbleMine: { backgroundColor: colors.ink, alignSelf: 'flex-end' },
  bubbleCoach: { backgroundColor: colors.lime, alignSelf: 'flex-start' },
  bubbleClient: { backgroundColor: colors.white, alignSelf: 'flex-start', borderWidth: 1, borderColor: colors.line },
  bubbleText: { fontFamily: fonts.medium, fontSize: 15, lineHeight: 21, color: colors.ink },
  bubbleMeta: { fontFamily: fonts.medium, fontSize: 11, color: colors.muted },
  input: {
    fontFamily: fonts.regular,
    fontSize: 16,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 12,
    minHeight: 70,
    color: colors.ink,
    textAlignVertical: 'top',
  },
});

