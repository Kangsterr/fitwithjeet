import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { colors, fonts } from '@/content/brand';
import { clientSnapshot, clientsOf, coachMetrics, useDemo } from '@/demo/store';
import { Avatar, Chip, DemoScreen, fmt, Panel, SectionTitle, Small, Stat } from '@/demo/ui';
import { ClientRow } from '@/demo/views/client-row';
import { hours, MetricGrid } from '@/demo/views/coach-metrics';

export default function AdminHome() {
  const { data } = useDemo();
  const [query, setQuery] = useState('');
  const coaches = data.people.filter((p) => p.role === 'coach');
  const clients = data.people.filter((p) => p.role === 'client');
  const metrics = coaches.map((c) => coachMetrics(data, c));
  const snaps = clients.map((c) => clientSnapshot(data, c));
  const active = snaps.filter((s) => s.status !== 'Inactive').length;
  const avgAdherence = snaps.reduce((s, x) => s + x.adherence7, 0) / snaps.length;
  const slowest = [...metrics].sort((a, b) => (b.medianResponseHours ?? 0) - (a.medianResponseHours ?? 0))[0];
  const q = query.trim().toLowerCase();
  const found = q ? snaps.filter((s) => s.client.name.toLowerCase().includes(q)) : [];

  return (
    <DemoScreen eyebrow="Admin portal" title="FitWithJeet overview">
      <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap' }}>
        <Stat label="Coaches" value={String(coaches.length)} />
        <Stat label="Clients" value={String(clients.length)} sub={`${active} active this week`} />
        <Stat label="Adherence" value={fmt.pct(avgAdherence)} sub="all clients, 7 days" dark />
      </View>

      {slowest && (slowest.medianResponseHours ?? 0) > 12 && (
        <Panel accent>
          <Text style={styles.alertTitle}>
            {slowest.coach.name.split(' ')[0]}&apos;s clients wait {hours(slowest.medianResponseHours)} for a reply
          </Text>
          <Small style={{ color: colors.ink }}>
            That is the slowest median reply time this month, with {slowest.needsAttention} {slowest.needsAttention === 1 ? 'client' : 'clients'} needing attention.
          </Small>
        </Panel>
      )}

      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder="Find any client by name…"
        placeholderTextColor={colors.muted}
        style={styles.search}
      />
      {q ? (
        <Panel style={{ gap: 0, paddingVertical: 4 }}>
          {found.map((s) => (
            <ClientRow key={s.client.id} snap={s} onPress={() => router.push(`/demo/admin/client/${s.client.id}`)} />
          ))}
          {found.length === 0 && <Small style={{ paddingVertical: 12 }}>No client called “{query}”.</Small>}
        </Panel>
      ) : null}

      <SectionTitle>Coaches</SectionTitle>
      {metrics.map((m) => (
        <Pressable key={m.coach.id} onPress={() => router.push(`/demo/admin/coach/${m.coach.id}`)}>
          <Panel>
            <View style={styles.coachHead}>
              <Avatar name={m.coach.name} size={44} lime />
              <View style={{ flex: 1 }}>
                <Text style={styles.coachName}>{m.coach.name}</Text>
                <Small>
                  {m.coach.title} · {m.coach.city} · {clientsOf(data, m.coach.id).length} clients
                </Small>
                {m.needsAttention > 0 && (
                  <View style={{ marginTop: 6 }}>
                    <Chip label={`${m.needsAttention} need${m.needsAttention === 1 ? 's' : ''} attention`} kind="warn" />
                  </View>
                )}
              </View>
              <Text style={styles.chev}>›</Text>
            </View>
            <MetricGrid m={m} />
          </Panel>
        </Pressable>
      ))}
    </DemoScreen>
  );
}

const styles = StyleSheet.create({
  alertTitle: { fontFamily: fonts.bold, fontSize: 16, color: colors.ink },
  search: {
    fontFamily: fonts.regular,
    fontSize: 16,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 12,
    color: colors.ink,
  },
  coachHead: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  coachName: { fontFamily: fonts.extrabold, fontSize: 18, color: colors.ink },
  chev: { fontFamily: fonts.bold, fontSize: 22, color: colors.muted },
});
