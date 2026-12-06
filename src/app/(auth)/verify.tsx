import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { Body, Button, Field, Message, Screen, Title } from '@/components/ui';
import { supabase } from '@/lib/supabase';
import { friendlyAuthError } from '@/lib/validation';

export default function Verify() {
  const { email } = useLocalSearchParams<{ email: string }>();
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit() {
    if (code.trim().length < 6) return setError('Enter the code from the email.');
    setError(null);
    setBusy(true);
    const { error: verifyError } = await supabase.auth.verifyOtp({
      email,
      token: code.trim(),
      type: 'email',
    });
    setBusy(false);
    // On success the session changes and the app opens by itself.
    if (verifyError) setError(friendlyAuthError(verifyError.message));
  }

  async function resend() {
    setError(null);
    const { error: resendError } = await supabase.auth.resend({ type: 'signup', email });
    if (resendError) setError(friendlyAuthError(resendError.message));
    else setInfo('New code sent. Check your inbox and spam folder.');
  }

  return (
    <Screen belowHeader>
      <Title>Check your email</Title>
      <Body muted>We sent a code to {email}. Enter it below to confirm your account.</Body>
      <Field
        label="Confirmation code"
        value={code}
        onChangeText={setCode}
        keyboardType="number-pad"
        autoComplete="one-time-code"
        textContentType="oneTimeCode"
        maxLength={10}
        placeholder="123456"
      />
      <Message text={error} />
      <Message text={info} tone="info" />
      <Button title="Confirm" onPress={submit} loading={busy} />
      <Button title="Send a new code" variant="ghost" onPress={resend} />
    </Screen>
  );
}
