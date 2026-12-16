import { Image } from 'expo-image';
import { router, useFocusEffect } from 'expo-router';
import { setStatusBarStyle } from 'expo-status-bar';
import { useCallback } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, fonts } from '@/content/brand';

// Full-bleed photo welcome. The photo's dark top holds the headline, and a
// bottom fade is baked into welcome-bg.jpg so the buttons stay readable.
export default function Welcome() {
  const { height } = useWindowDimensions();
  // Light status bar only while this dark screen is in front.
  useFocusEffect(
    useCallback(() => {
      setStatusBarStyle('light');
      return () => setStatusBarStyle('dark');
    }, []),
  );
  return (
    <View style={styles.root}>
      <Image
        source={require('@/assets/images/welcome-bg.jpg')}
        contentFit="cover"
        contentPosition="center"
        style={StyleSheet.absoluteFill}
      />
      <SafeAreaView style={styles.safe}>
        <Text style={styles.wordmark}>
          FITWITHJEET<Text style={styles.dot}>.</Text>
        </Text>
        <View style={[styles.copy, { marginTop: height < 700 ? 24 : height * 0.12 }]}>
            <Text style={styles.headline}>
              Your healthiest{'\n'}
              <Text style={styles.lime}>90 days</Text>
              {'\n'}start here.
            </Text>
          <Text style={styles.sub}>Coached by an MNU certified nutritionist</Text>
        </View>
        <View style={styles.actions}>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push('/sign-up')}
              style={({ pressed }) => [styles.btn, styles.primary, pressed && styles.pressed]}>
              <Text style={[styles.btnText, { color: colors.ink }]}>Create an account</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push('/sign-in')}
              style={({ pressed }) => [styles.btn, styles.outline, pressed && styles.pressed]}>
              <Text style={[styles.btnText, { color: colors.white }]}>Sign in</Text>
            </Pressable>
            <Pressable accessibilityRole="link" onPress={() => router.push('/demo')} hitSlop={10}>
              <Text style={styles.demo}>Explore the demo</Text>
            </Pressable>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.ink },
  safe: { flex: 1, paddingHorizontal: 28, paddingBottom: 24 },
  wordmark: {
    marginTop: 36,
    textAlign: 'center',
    color: colors.white,
    fontFamily: fonts.semibold,
    fontSize: 15,
    letterSpacing: 6,
  },
  dot: { color: colors.lime },
  copy: { gap: 14, alignItems: 'center' },
  headline: {
    textAlign: 'center',
    color: colors.white,
    fontFamily: fonts.extrabold,
    fontSize: 36,
    lineHeight: 39,
    letterSpacing: -0.5,
    textTransform: 'uppercase',
  },
  lime: { color: colors.lime },
  sub: {
    textAlign: 'center',
    color: 'rgba(255,255,255,0.85)',
    fontFamily: fonts.semibold,
    fontSize: 11,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
  },
  actions: { gap: 12, paddingHorizontal: 22, marginTop: 'auto' },
  btn: { minHeight: 50, alignItems: 'center', justifyContent: 'center', borderRadius: 2 },
  primary: { backgroundColor: colors.lime },
  outline: { borderWidth: 1, borderColor: 'rgba(255,255,255,0.7)' },
  pressed: { opacity: 0.8 },
  btnText: { fontFamily: fonts.semibold, fontSize: 15 },
  demo: {
    textAlign: 'center',
    color: colors.white,
    fontFamily: fonts.semibold,
    fontSize: 13,
    textDecorationLine: 'underline',
    marginTop: 4,
  },
});
