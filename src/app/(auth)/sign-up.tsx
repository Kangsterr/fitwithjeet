import { Link, router } from 'expo-router';
import { useState } from 'react';

import { ConfigNotice } from '@/components/config-notice';
import { Body, Button, Field, Message, Screen, Title } from '@/components/ui';
import { supabase } from '@/lib/supabase';
import { friendlyAuthError, validateEmail, validatePassword } from '@/lib/validation';

export default function SignUp() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit() {
    const problem =
      (name.trim() ? null : 'Enter your name.') ||
      validateEmail(email) ||
      validatePassword(password);
    if (problem) return setError(problem);
    setError(null);
    setBusy(true);
    const { data, error: signUpError } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      // Read by the database trigger that creates the profile row.
      options: { data: { full_name: name.trim() } },
    });
    setBusy(false);
    if (signUpError) return setError(friendlyAuthError(signUpError.message));
    // With email confirmation on, there is no session until the code is entered.
    if (!data.session) {
      router.push({ pathname: '/verify', params: { email: email.trim() } });
    }
  }

  return (
    <Screen belowHeader>
      <Title>Create your account</Title>
      <Body muted>Track your progress and join the step challenge with Jeet&apos;s community.</Body>
      <ConfigNotice />
      <Field
        label="Your name"
        value={name}
        onChangeText={setName}
        autoComplete="name"
        textContentType="name"
        placeholder="Priya"
      />
      <Field
        label="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        textContentType="emailAddress"
        placeholder="you@example.com"
      />
      <Field
        label="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoComplete="new-password"
        textContentType="newPassword"
        placeholder="At least 8 characters"
      />
      <Message text={error} />
      <Button title="Create account" onPress={submit} loading={busy} />
      <Body muted style={{ textAlign: 'center' }}>
        Already have an account?{' '}
        <Link href="/sign-in" replace style={{ textDecorationLine: 'underline' }}>
          Log in
        </Link>
      </Body>
    </Screen>
  );
}
