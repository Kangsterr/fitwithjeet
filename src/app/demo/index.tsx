import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { brand, colors, fonts } from '@/content/brand';
import { DEMO_ADMIN_ID, DEMO_CLIENT_ID, DEMO_COACH_ID } from '@/demo/seed';
import { useDemo } from '@/demo/store';
import { Avatar, Small } from '@/demo/ui';

const logins = [
  {
    id: DEMO_CLIENT_ID,
    role: 'Client',
    href: '/demo/client',
    blurb: 'Log workouts and meals, see steps, calories and the leaderboard.',
  },
  {
    id: DEMO_COACH_ID,
    role: 'Coach',
    href: '/demo/coach',
    blurb: 'See your clients at a glance, open their data and leave feedback.',
  },
  {
    id: DEMO_ADMIN_ID,
    role: 'Admin',
    href: '/demo/admin',
    blurb: 'Every coach and client, plus coach engagement metrics.',
  },
] as const;

export default function DemoPicker() {
  const { data, signInAs } = useDemo();
  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.eyebrow}>{brand.name} · Demo</Text>
        <Text style={styles.title}>
          Pick a <Text style={styles.highlight}>role</Text> to explore
        </Text>
        <Small>
          Sample data for 3 coaches and 12 clients. Health app sync is simulated. Changes you make
          last until you reload.
        </Small>
        <View style={{ gap: 12, marginTop: 8 }}>
          {logins.map((l) => {
            const person = data.people.find((p) => p.id === l.id)!;
            return (
              <Pressable
                key={l.id}
                accessibilityRole="button"
                onPress={() => {
                  signInAs(l.id);
                  router.push(l.href);
                }}
                style={({ pressed }) => [styles.card, pressed && { opacity: 0.8 }]}>
                <Avatar name={person.name} size={48} lime={l.role === 'Client'} />
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={styles.role}>{l.role}</Text>
                  <Text style={styles.name}>{person.name}</Text>
                  <Small>{l.blurb}</Small>
                </View>
                <Text style={styles.chev}>›</Text>
              </Pressable>
            );
          })}
        </View>
        <Pressable onPress={() => router.replace('/')} style={{ marginTop: 12 }}>
          <Text style={styles.link}>Back to sign in</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  content: { padding: 24, gap: 12, maxWidth: 560, width: '100%', alignSelf: 'center' },
  eyebrow: { fontFamily: fonts.semibold, fontSize: 11, letterSpacing: 1.8, textTransform: 'uppercase', color: colors.muted, marginTop: 24 },
  title: { fontFamily: fonts.light, fontSize: 36, lineHeight: 44, color: colors.ink, letterSpacing: -1 },
  highlight: { backgroundColor: colors.lime },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: colors.white,
    borderRadius: 6,
    padding: 18,
  },
  role: { fontFamily: fonts.semibold, fontSize: 11, letterSpacing: 1.8, textTransform: 'uppercase', color: colors.ink },
  name: { fontFamily: fonts.regular, fontSize: 20, color: colors.ink, letterSpacing: -0.3 },
  chev: { fontFamily: fonts.light, fontSize: 28, color: colors.ink },
  link: { fontFamily: fonts.semibold, fontSize: 14, color: colors.muted, textAlign: 'center', textDecorationLine: 'underline' },
});
