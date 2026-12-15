import { Redirect, router, Slot, usePathname, type Href } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, fonts } from '@/content/brand';
import { useDemo } from '@/demo/store';

const tabs: { href: Href; path: string; label: string }[] = [
  { href: '/demo/client', path: '/demo/client', label: 'Today' },
  { href: '/demo/client/workouts', path: '/demo/client/workouts', label: 'Workouts' },
  { href: '/demo/client/nutrition', path: '/demo/client/nutrition', label: 'Meals' },
  { href: '/demo/client/leaderboard', path: '/demo/client/leaderboard', label: 'Leaderboard' },
  { href: '/demo/client/profile', path: '/demo/client/profile', label: 'Profile' },
];

// A plain bottom bar under a Slot. It lays out the same on iOS, Android and
// web (the headless tab slot pushed the bar off screen on phones).
export default function ClientTabs() {
  const { viewer } = useDemo();
  const insets = useSafeAreaInsets();
  const pathname = usePathname();
  if (viewer?.role !== 'client') return <Redirect href="/demo" />;
  return (
    <View style={styles.root}>
      <View style={styles.body}>
        <Slot />
      </View>
      <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 10) }]}>
        {tabs.map((t) => {
          const focused = pathname === t.path;
          return (
            <Pressable
              key={t.path}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              onPress={() => !focused && router.replace(t.href)}
              style={styles.tab}>
              <View style={[styles.pill, focused && styles.pillOn]}>
                <Text style={[styles.label, focused && styles.labelOn]}>{t.label}</Text>
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.paper },
  body: { flex: 1 },
  bar: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    paddingTop: 10,
    paddingHorizontal: 8,
  },
  tab: { flex: 1, alignItems: 'center' },
  pill: { paddingHorizontal: 10, paddingVertical: 8, borderRadius: 999 },
  pillOn: { backgroundColor: colors.lime },
  label: { fontFamily: fonts.semibold, fontSize: 12, color: colors.muted },
  labelOn: { color: colors.ink, fontFamily: fonts.bold },
});
