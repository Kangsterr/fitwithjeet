import { Redirect, Stack } from 'expo-router';

import { colors } from '@/content/brand';
import { useDemo } from '@/demo/store';

export default function AdminLayout() {
  const { viewer } = useDemo();
  if (viewer?.role !== 'admin') return <Redirect href="/demo" />;
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.paper } }} />;
}
