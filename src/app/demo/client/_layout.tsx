import { Redirect } from 'expo-router';
import { TabList, Tabs, TabSlot, TabTrigger } from 'expo-router/ui';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, fonts } from '@/content/brand';
import { useDemo } from '@/demo/store';

const tabs = [
  { name: 'index', href: '/demo/client', label: 'Today' },
  { name: 'workouts', href: '/demo/client/workouts', label: 'Workouts' },
  { name: 'nutrition', href: '/demo/client/nutrition', label: 'Food' },
  { name: 'leaderboard', href: '/demo/client/leaderboard', label: 'Steps' },
  { name: 'profile', href: '/demo/client/profile', label: 'Profile' },
] as const;

export default function ClientTabs() {
  const { viewer } = useDemo();
  const insets = useSafeAreaInsets();
  if (viewer?.role !== 'client') return <Redirect href="/demo" />;
  return (
    <Tabs style={{ flex: 1 }}>
      <TabSlot />
      <TabList style={StyleSheet.flatten([styles.bar, { paddingBottom: Math.max(insets.bottom, 10) }])}>
        {tabs.map((t) => (
          <TabTrigger key={t.name} name={t.name} href={t.href} asChild>
            <TabButton label={t.label} />
          </TabTrigger>
        ))}
      </TabList>
    </Tabs>
  );
}

type TabButtonProps = ComponentProps<typeof Pressable> & { label: string; isFocused?: boolean };

// React 19 passes ref as a normal prop, so no forwardRef is needed.
function TabButton({ label, isFocused, ...props }: TabButtonProps) {
  return (
    <Pressable {...props} style={styles.tab} accessibilityRole="tab" accessibilityState={{ selected: isFocused }}>
      <View style={[styles.pill, isFocused && styles.pillOn]}>
        <Text style={[styles.label, isFocused && styles.labelOn]}>{label}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    paddingTop: 10,
    paddingHorizontal: 8,
  },
  tab: { flex: 1, alignItems: 'center' },
  pill: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999 },
  pillOn: { backgroundColor: colors.lime },
  label: { fontFamily: fonts.semibold, fontSize: 13, color: colors.muted },
  labelOn: { color: colors.ink, fontFamily: fonts.bold },
});
