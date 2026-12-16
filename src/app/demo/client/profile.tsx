import { useState } from 'react';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';

import { colors, fonts } from '@/content/brand';
import type { HealthSource } from '@/demo/seed';
import { useDemo, usePerson } from '@/demo/store';
import { Avatar, Chip, DemoScreen, fmt, Label, Panel, Row, SectionTitle, Small, Strong } from '@/demo/ui';
import { Stepper } from '@/demo/views/workouts';

const integrations: { id: string; name: string; detail: string; platform: string; status: 'ready' | 'later' }[] = [
  { id: 'hc', name: 'Health Connect', detail: 'Google Fit, Samsung Health, Mi Fitness, Zepp (Amazfit), NoiseFit and Fitbit write here on Android.', platform: 'Android', status: 'ready' },
  { id: 'ah', name: 'Apple Health', detail: 'Steps and active energy from iPhone and Apple Watch, plus apps that write to Health.', platform: 'iPhone', status: 'ready' },
  { id: 'fb', name: 'Fitbit (direct)', detail: 'Cloud sync through the Google Health API. Needs Google security review.', platform: 'Both', status: 'later' },
  { id: 'gm', name: 'Garmin Connect', detail: 'Needs Garmin partner approval; new sign-ups are paused.', platform: 'Both', status: 'later' },
];

const sourceToId: Record<HealthSource, string> = {
  'Health Connect': 'hc',
  'Amazfit (via Health Connect)': 'hc',
  'Noise (via Health Connect)': 'hc',
  'Apple Health': 'ah',
  Fitbit: 'fb',
};

export default function Profile() {
  const { viewer, updateClient } = useDemo();
  const me = usePerson(viewer?.id);
  const coach = usePerson(me?.coachId);
  const [connected, setConnected] = useState<string[]>(me?.healthSource ? [sourceToId[me.healthSource]] : []);
  const [consent, setConsent] = useState({ health: true, coach: true, marketing: false });
  const [notice, setNotice] = useState<string | null>(null);
  if (!me) return null;

  return (
    <DemoScreen eyebrow="Account" title="Profile">
      <Panel>
        <View style={styles.head}>
          <Avatar name={me.name} size={56} lime />
          <View style={{ flex: 1 }}>
            <Text style={styles.name}>{me.name}</Text>
            <Small>
              {me.city} · {me.goal}
            </Small>
            {coach && <Small>Coach: {coach.name}</Small>}
          </View>
        </View>
        <View style={styles.facts}>
          <Fact label="Weight" value={`${me.weightKg} kg`} />
          <Fact label="Height" value={`${me.heightCm} cm`} />
          <Fact label="Age" value={String(me.age)} />
        </View>
      </Panel>

      <SectionTitle>Daily targets</SectionTitle>
      <Panel>
        <Stepper label="Calories (kcal)" value={me.kcalTarget ?? 1600} step={50} min={1000} onChange={(v) => updateClient(me.id, { kcalTarget: v })} format={fmt.n} />
        <Stepper label="Steps" value={me.stepGoal ?? 8000} step={500} min={2000} onChange={(v) => updateClient(me.id, { stepGoal: v })} format={fmt.n} />
        <Small>Your coach usually sets these. Changes show on Today and Meals right away.</Small>
      </Panel>

      <SectionTitle>Health apps</SectionTitle>
      <Panel style={{ gap: 0, paddingVertical: 6 }}>
        {integrations.map((i) => {
          const on = connected.includes(i.id);
          return (
            <Row key={i.id} style={{ alignItems: 'flex-start' }}>
              <View style={{ flex: 1, gap: 2 }}>
                <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
                  <Strong>{i.name}</Strong>
                  <Chip label={i.platform} />
                  {i.status === 'later' && <Chip label="Coming later" kind="warn" />}
                </View>
                <Small>{i.detail}</Small>
              </View>
              <Pressable
                disabled={i.status === 'later'}
                onPress={() => {
                  setConnected((c) => (on ? c.filter((x) => x !== i.id) : [...c, i.id]));
                  setNotice(
                    on
                      ? `${i.name} disconnected. Synced history stays until you delete it.`
                      : `Demo: the real app would now show the ${i.name} permission screen for steps and active calories.`,
                  );
                }}
                style={[styles.connect, on && styles.connectOn, i.status === 'later' && { opacity: 0.35 }]}>
                <Text style={[styles.connectText, on && { color: colors.ink }]}>{on ? 'Connected' : 'Connect'}</Text>
              </Pressable>
            </Row>
          );
        })}
      </Panel>
      {notice && <Small style={{ color: colors.ink }}>{notice}</Small>}

      <SectionTitle>Privacy and consent</SectionTitle>
      <Panel style={{ gap: 14 }}>
        <Toggle label="Sync health app data" sub="Steps and calories burned, read once an hour." value={consent.health} onChange={(v) => setConsent({ ...consent, health: v })} />
        <Toggle label="Share my logs with my coach" sub="Your coach sees workouts, meals and activity. FitWithJeet admins can see them for quality checks." value={consent.coach} onChange={(v) => setConsent({ ...consent, coach: v })} />
        <Toggle label="Show me on the leaderboard" sub="First name and last initial only." value={!!me.showOnLeaderboard} onChange={(v) => updateClient(me.id, { showOnLeaderboard: v })} />
        <Toggle label="Tips and offers by email" sub="Optional. Never uses your health data." value={consent.marketing} onChange={(v) => setConsent({ ...consent, marketing: v })} />
        <Small>
          Under India&apos;s DPDP Act you can withdraw consent, download your data or delete your
          account at any time. Data is stored in India (Mumbai region).
        </Small>
        <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
          <Chip label="Download my data" onPress={() => setNotice('Demo: a copy of your data would be emailed to you within 72 hours.')} />
          <Chip label="Privacy policy" onPress={() => setNotice('Demo: opens the FitWithJeet privacy policy.')} />
          <Chip label="Grievance officer" onPress={() => setNotice('Demo: shows the grievance officer’s name and email.')} />
          <Chip label="Delete account" kind="bad" onPress={() => setNotice('Demo: the real app asks you to confirm, then deletes your account and data.')} />
        </View>
      </Panel>
    </DemoScreen>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.fact}>
      <Label style={{ fontSize: 10 }}>{label}</Label>
      <Text style={{ fontFamily: fonts.light, fontSize: 20, color: colors.ink }}>{value}</Text>
    </View>
  );
}

function Toggle({ label, sub, value, onChange }: { label: string; sub: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
      <View style={{ flex: 1 }}>
        <Strong>{label}</Strong>
        <Small>{sub}</Small>
      </View>
      <Switch value={value} onValueChange={onChange} trackColor={{ true: colors.ink, false: colors.line }} thumbColor={colors.white} />
    </View>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  name: { fontFamily: fonts.light, fontSize: 26, color: colors.ink, letterSpacing: -0.6 },
  facts: { flexDirection: 'row', gap: 8 },
  fact: { flex: 1, backgroundColor: colors.paper, borderRadius: 4, padding: 12, gap: 4 },
  connect: { borderRadius: 2, paddingHorizontal: 14, paddingVertical: 9, backgroundColor: colors.ink },
  connectOn: { backgroundColor: colors.lime },
  connectText: { fontFamily: fonts.medium, fontSize: 13, color: colors.white },
});
