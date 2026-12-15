import { useDemo } from '@/demo/store';
import { DemoScreen } from '@/demo/ui';
import { NutritionView } from '@/demo/views/nutrition';

export default function ClientNutrition() {
  const { viewer } = useDemo();
  if (!viewer) return null;
  return (
    <DemoScreen eyebrow="Nutrition" title="Food log">
      <NutritionView clientId={viewer.id} editable />
    </DemoScreen>
  );
}
