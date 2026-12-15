import { Image } from 'expo-image';
import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { Body, Button, Eyebrow, Screen } from '@/components/ui';
import { brand, colors, fonts } from '@/content/brand';

export default function Welcome() {
  return (
    <Screen>
      <Text style={styles.wordmark}>FITWITHJEET</Text>
      <View style={styles.photo}>
        <Image
          source={require('@/assets/images/jeet.jpg')}
          contentFit="cover"
          contentPosition="top"
          style={StyleSheet.absoluteFill}
        />
      </View>
      <View style={styles.copy}>
        <Eyebrow>{brand.instagramHandle} · 90-day coaching</Eyebrow>
        <Text style={styles.title}>
          Your healthiest <Text style={styles.highlight}> 90 days </Text> start here.
        </Text>
        <Body muted>{brand.tagline}</Body>
      </View>
      <View style={styles.actions}>
        <Button title="Create an account" onPress={() => router.push('/sign-up')} />
        <Button title="I already have an account" variant="ghost" onPress={() => router.push('/sign-in')} />
        <Button title="Explore the demo" variant="secondary" onPress={() => router.push('/demo')} />
        <Text style={styles.footer}>Coaching by {brand.coach}, MNU certified nutritionist</Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  wordmark: { fontFamily: fonts.semibold, fontSize: 12, letterSpacing: 3.2, color: colors.ink, textAlign: 'center' },
  photo: { height: 260, borderRadius: 6, overflow: 'hidden', backgroundColor: '#3A3A3A' },
  copy: { gap: 10, marginTop: 4 },
  title: { fontFamily: fonts.light, fontSize: 32, lineHeight: 40, color: colors.ink, letterSpacing: -0.8 },
  highlight: { backgroundColor: colors.lime },
  actions: { gap: 10, marginTop: 8 },
  footer: { fontFamily: fonts.regular, fontSize: 12, color: colors.muted, textAlign: 'center', marginTop: 4 },
});
