import { useDemo, usePerson } from '@/demo/store';
import { DemoScreen } from '@/demo/ui';
import { NotesView } from '@/demo/views/client-detail';

export default function ClientMessages() {
  const { viewer } = useDemo();
  const coach = usePerson(viewer?.coachId);
  if (!viewer) return null;
  return (
    <DemoScreen back eyebrow="Messages" title={coach ? `Coach ${coach.name.split(' ')[0]}` : 'Your coach'}>
      <NotesView clientId={viewer.id} />
    </DemoScreen>
  );
}
