import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { ConfigNotice } from '@/components/config-notice';
import { Body, Button, Eyebrow, Screen, Title } from '@/components/ui';
import { brand, colors, fonts } from '@/content/brand';

export default function Welcome() {
  return (
    <Screen scroll={false}>
      <View style={styles.top}>
        <Eyebrow>{brand.instagramHandle}</Eyebrow>
        <Title style={styles.title}>
          Your healthiest{'\n'}
          <Title style={styles.highlight}> 90 days </Title>
          {'\n'}start here.
        </Title>
        <Body muted>{brand.tagline}</Body>
      </View>
      <View style={styles.actions}>
        <ConfigNotice />
        <Button title="Create an account" onPress={() => router.push('/sign-up')} />
        <Button
          title="I already have an account"
          variant="ghost"
          onPress={() => router.push('/sign-in')}
        />
        <Button title="Explore the demo" variant="secondary" onPress={() => router.push('/demo')} />
        <Body muted style={styles.footer}>
          Coaching by {brand.coach}, MNU certified nutritionist
        </Body>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { flex: 1, justifyContent: 'center', gap: 16 },
  title: { fontSize: 40, lineHeight: 50 },
  highlight: { backgroundColor: colors.lime, fontFamily: fonts.extrabold },
  actions: { gap: 12 },
  footer: { textAlign: 'center', fontSize: 13 },
});
