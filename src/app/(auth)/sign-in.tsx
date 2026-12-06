import { Link } from 'expo-router';
import { useState } from 'react';

import { ConfigNotice } from '@/components/config-notice';
import { Body, Button, Field, Message, Screen, Title } from '@/components/ui';
import { supabase } from '@/lib/supabase';
import { friendlyAuthError, validateEmail } from '@/lib/validation';

export default function SignIn() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit() {
    const problem = validateEmail(email) || (password ? null : 'Enter your password.');
    if (problem) return setError(problem);
    setError(null);
    setBusy(true);
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setBusy(false);
    if (signInError) setError(friendlyAuthError(signInError.message));
  }

  return (
    <Screen belowHeader>
      <Title>Welcome back</Title>
      <ConfigNotice />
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
        autoComplete="current-password"
        textContentType="password"
      />
      <Link
        href={{ pathname: '/forgot-password', params: { email } }}
        style={{ alignSelf: 'flex-end' }}>
        <Body style={{ textDecorationLine: 'underline' }}>Forgot password?</Body>
      </Link>
      <Message text={error} />
      <Button title="Log in" onPress={submit} loading={busy} />
      <Body muted style={{ textAlign: 'center' }}>
        New here?{' '}
        <Link href="/sign-up" replace style={{ textDecorationLine: 'underline' }}>
          Create an account
        </Link>
      </Body>
    </Screen>
  );
}
