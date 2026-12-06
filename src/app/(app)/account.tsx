import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Switch, Text, View } from 'react-native';

import { Body, Button, Card, Field, Heading, Message, Screen, Title } from '@/components/ui';
import { colors, fonts, goals, type GoalId } from '@/content/brand';
import { useAuth, type Profile } from '@/lib/auth';

export default function Account() {
  const { session, profile, signOut, deleteAccount } = useAuth();
  const [error, setError] = useState<string | null>(null);

  function confirmDelete() {
    Alert.alert(
      'Delete your account?',
      'This permanently deletes your account and data. It cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const problem = await deleteAccount();
            if (problem) setError(problem);
          },
        },
      ],
    );
  }

  return (
    <Screen>
      <Title>Account</Title>
      <Body muted>{session?.user.email}</Body>
      {/* Keyed so the form refills once the profile has loaded. */}
      <ProfileForm key={profile?.id ?? 'loading'} profile={profile} />
      <Message text={error} />
      <Button title="Log out" variant="ghost" onPress={signOut} />
      <Button title="Delete account" variant="danger" onPress={confirmDelete} />
    </Screen>
  );
}

function ProfileForm({ profile }: { profile: Profile | null }) {
  const { updateProfile } = useAuth();
  const [name, setName] = useState(profile?.full_name ?? '');
  const [goal, setGoal] = useState<GoalId | null>(profile?.goal ?? null);
  const [onLeaderboard, setOnLeaderboard] = useState(profile?.show_on_leaderboard ?? true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  async function save() {
    if (!name.trim()) return setError('Enter your name.');
    setError(null);
    setSaved(false);
    setBusy(true);
    const problem = await updateProfile({
      full_name: name.trim(),
      goal,
      show_on_leaderboard: onLeaderboard,
    });
    setBusy(false);
    if (problem) setError(problem);
    else setSaved(true);
  }

  return (
    <Card>
      <Heading>Profile</Heading>
      <Field label="Name" value={name} onChangeText={setName} autoComplete="name" />
      <Text style={styles.label}>Your goal</Text>
      <View style={styles.chips}>
        {goals.map((g) => {
          const selected = g.id === goal;
          return (
            <Pressable
              key={g.id}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              onPress={() => setGoal(g.id)}
              style={[styles.chip, selected && styles.chipSelected]}>
              <Text style={styles.chipText}>{g.label}</Text>
            </Pressable>
          );
        })}
      </View>
      <View style={styles.toggleRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.label}>Show me on the leaderboard</Text>
          <Body muted style={{ fontSize: 14 }}>
            Others see your first name and step count.
          </Body>
        </View>
        <Switch
          value={onLeaderboard}
          onValueChange={setOnLeaderboard}
          trackColor={{ true: colors.ink, false: colors.line }}
        />
      </View>
      <Message text={error} />
      <Message text={saved ? 'Saved.' : null} tone="info" />
      <Button title="Save changes" onPress={save} loading={busy} />
    </Card>
  );
}

const styles = StyleSheet.create({
  label: { fontFamily: fonts.semibold, fontSize: 14, color: colors.ink },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.paper,
  },
  chipSelected: { backgroundColor: colors.lime, borderColor: colors.lime },
  chipText: { fontFamily: fonts.medium, fontSize: 14, color: colors.ink },
  toggleRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 4 },
});
