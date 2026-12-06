import * as WebBrowser from 'expo-web-browser';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Body, Button, Card, Eyebrow, Heading, Screen, Title } from '@/components/ui';
import { brand, goals } from '@/content/brand';
import { useAuth } from '@/lib/auth';

export default function Home() {
  const { profile, session } = useAuth();
  const firstName = (profile?.full_name ?? session?.user.user_metadata.full_name ?? '').split(
    ' ',
  )[0];
  const goal = goals.find((g) => g.id === profile?.goal);

  return (
    <Screen>
      <View style={styles.header}>
        <Eyebrow>{brand.name}</Eyebrow>
        <Title>{firstName ? `Hi, ${firstName}` : 'Welcome'}</Title>
        <Body muted>
          {goal ? `Your goal: ${goal.label.toLowerCase()}.` : 'Small steps, every day.'}
        </Body>
      </View>

      <Card accent>
        <Heading>Work with {brand.coachShort} 1:1</Heading>
        <Body>A 90-day plan built around your routine. No crash diets, just habits that last.</Body>
        <Button
          title="Book a free call"
          onPress={() => WebBrowser.openBrowserAsync(brand.bookingUrl)}
        />
      </Card>

      <Card>
        <Heading>Step challenge</Heading>
        <Body muted>
          Connect Apple Health or Health Connect and climb the community leaderboard. Coming soon.
        </Body>
        <Button
          title="See what's coming"
          variant="ghost"
          onPress={() => router.navigate('/leaderboard')}
        />
      </Card>

      {!goal && (
        <Card>
          <Heading>Set your goal</Heading>
          <Body muted>
            Tell us what you&apos;re working towards so we can tailor the app for you.
          </Body>
          <Button
            title="Choose a goal"
            variant="ghost"
            onPress={() => router.navigate('/account')}
          />
        </Card>
      )}

      <Card>
        <Heading>Daily tips on Instagram</Heading>
        <Body muted>Recipes, workouts and client results from {brand.instagramHandle}.</Body>
        <Button
          title="Open Instagram"
          variant="ghost"
          onPress={() => WebBrowser.openBrowserAsync(brand.instagram)}
        />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { gap: 6, marginBottom: 4 },
});
