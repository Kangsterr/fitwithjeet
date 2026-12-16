import { Stack } from 'expo-router';
import { Platform, StyleSheet, View } from 'react-native';

import { colors } from '@/content/brand';
import { DemoProvider } from '@/demo/store';

// Clickable demo with seed data. It needs no Supabase project and no sign-in,
// and it resets on reload.
export default function DemoLayout() {
  return (
    <DemoProvider>
      <View style={styles.outer}>
        <View style={styles.phone}>
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.paper } }} />
        </View>
      </View>
    </DemoProvider>
  );
}

// On a wide browser window, show the demo at phone width.
const styles = StyleSheet.create({
  outer: { flex: 1, backgroundColor: Platform.OS === 'web' ? colors.line : colors.paper },
  phone: {
    flex: 1,
    width: '100%',
    maxWidth: Platform.OS === 'web' ? 480 : undefined,
    alignSelf: 'center',
    backgroundColor: colors.paper,
    overflow: 'hidden',
  },
});
