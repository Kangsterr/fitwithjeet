import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { clientsOf, clientSnapshot, coachMetrics, useDemo, type ClientStatus } from '@/demo/store';
import { DemoScreen, fmt, Panel, Segmented, Small, Stat } from '@/demo/ui';
import { ClientRow } from '@/demo/views/client-row';

type Filter = 'all' | 'attention' | 'messages';

const order: Record<ClientStatus, number> = { Inactive: 0, 'Needs attention': 1, 'On track': 2 };

export default function CoachHome() {
  const { data, viewer } = useDemo();
  const [filter, setFilter] = useState<Filter>('all');
  if (!viewer) return null;
  const snaps = clientsOf(data, viewer.id)
    .map((c) => clientSnapshot(data, c))
    .sort((a, b) => order[a.status] - order[b.status] || b.unanswered - a.unanswered);
  const m = coachMetrics(data, viewer);
  const shown = snaps.filter((s) =>
    filter === 'all' ? true : filter === 'attention' ? s.status !== 'On track' : s.unanswered > 0,
  );

  return (
    <DemoScreen eyebrow="Coach portal" title="My clients">
      <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap' }}>
        <Stat label="Active" value={`${m.activeClients}/${m.clients}`} sub="logged in last 4 days" />
        <Stat label="Adherence" value={fmt.pct(m.adherence)} sub="avg, last 7 days" />
        <Stat label="Need you" value={String(m.needsAttention)} sub={`${snaps.reduce((s, x) => s + x.unanswered, 0)} unread messages`} />
      </View>
      <Segmented
        options={[
          { id: 'all', label: 'All' },
          { id: 'attention', label: 'Needs attention' },
          { id: 'messages', label: 'Messages' },
        ]}
        value={filter}
        onChange={setFilter}
      />
      <Panel style={{ gap: 0, paddingVertical: 4 }}>
        {shown.map((s) => (
          <ClientRow key={s.client.id} snap={s} onPress={() => router.push(`/demo/coach/client/${s.client.id}`)} />
        ))}
        {shown.length === 0 && <Small style={{ paddingVertical: 14 }}>Nothing here. Nice work.</Small>}
      </Panel>
    </DemoScreen>
  );
}
