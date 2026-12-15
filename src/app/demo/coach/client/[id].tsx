import { useLocalSearchParams } from 'expo-router';

import { DemoScreen } from '@/demo/ui';
import { ClientDetail } from '@/demo/views/client-detail';

export default function CoachClient() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <DemoScreen back>
      <ClientDetail clientId={id} />
    </DemoScreen>
  );
}
