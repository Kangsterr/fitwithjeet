import { useDemo } from '@/demo/store';
import { DemoScreen } from '@/demo/ui';
import { WorkoutsView } from '@/demo/views/workouts';

export default function ClientWorkouts() {
  const { viewer } = useDemo();
  if (!viewer) return null;
  return (
    <DemoScreen eyebrow="Training" title="Workouts">
      <WorkoutsView clientId={viewer.id} editable />
    </DemoScreen>
  );
}
