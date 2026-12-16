import { useDemo } from '@/demo/store';
import { DemoScreen, PhotoHeader } from '@/demo/ui';
import { WorkoutsView } from '@/demo/views/workouts';

export default function ClientWorkouts() {
  const { viewer } = useDemo();
  if (!viewer) return null;
  return (
    <DemoScreen>
      <PhotoHeader source={require('@/assets/images/hero-gym.jpg')} eyebrow="Training" title="Workouts" />
      <WorkoutsView clientId={viewer.id} editable />
    </DemoScreen>
  );
}
