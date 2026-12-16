import { router, useLocalSearchParams } from 'expo-router';

import { clientSnapshot, clientsOf, coachMetrics, useDemo, usePerson } from '@/demo/store';
import { DemoScreen, Panel, SectionTitle, Small } from '@/demo/ui';
import { ClientRow } from '@/demo/views/client-row';
import { MetricGrid } from '@/demo/views/coach-metrics';

export default function AdminCoach() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data } = useDemo();
  const coach = usePerson(id);
  if (!coach) return <DemoScreen back title="Coach not found" />;
  const m = coachMetrics(data, coach);
  const snaps = clientsOf(data, coach.id).map((c) => clientSnapshot(data, c));
  return (
    <DemoScreen back eyebrow={coach.title} title={coach.name}>
      <Panel>
        <MetricGrid m={m} />
        <Small>
          Reviews count each time the coach opens a client. Reply time is from a client message to
          the coach&apos;s next note, over the last 30 days. Retention is clients who logged in each of the
          last 4 weeks.
        </Small>
      </Panel>
      <SectionTitle>Clients</SectionTitle>
      <Panel style={{ gap: 0, paddingVertical: 4 }}>
        {snaps.map((s) => (
          <ClientRow key={s.client.id} snap={s} onPress={() => router.push(`/demo/admin/client/${s.client.id}`)} />
        ))}
      </Panel>
    </DemoScreen>
  );
}
