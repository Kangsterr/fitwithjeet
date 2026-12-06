import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { Body, Button, Field, Message, Screen, Title } from '@/components/ui';
import { supabase } from '@/lib/supabase';
import { friendlyAuthError, validateEmail, validatePassword } from '@/lib/validation';

// Two steps: email a reset code, then enter the code with a new password.
// Codes avoid deep links, so this works the same on iOS and Android.
export default function ForgotPassword() {
  const params = useLocalSearchParams<{ email?: string }>();
  const [email, setEmail] = useState(params.email ?? '');
  const [codeSent, setCodeSent] = useState(false);
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function sendCode() {
    const problem = validateEmail(email);
    if (problem) return setError(problem);
    setError(null);
    setBusy(true);
    const { error: sendError } = await supabase.auth.resetPasswordForEmail(email.trim());
    setBusy(false);
    if (sendError) return setError(friendlyAuthError(sendError.message));
    setCodeSent(true);
  }

  async function reset() {
    const problem =
      (code.trim().length >= 6 ? null : 'Enter the code from the email.') ||
      validatePassword(password);
    if (problem) return setError(problem);
    setError(null);
    setBusy(true);
    // The code signs the person in; the new password is then saved to their account.
    const { error: verifyError } = await supabase.auth.verifyOtp({
      email: email.trim(),
      token: code.trim(),
      type: 'recovery',
    });
    if (verifyError) {
      setBusy(false);
      return setError(friendlyAuthError(verifyError.message));
    }
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (updateError) setError(friendlyAuthError(updateError.message));
  }

  return (
    <Screen belowHeader>
      <Title>Reset your password</Title>
      {!codeSent ? (
        <>
          <Body muted>Enter your email and we&apos;ll send you a code.</Body>
          <Field
            label="Email"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            autoComplete="email"
            keyboardType="email-address"
            textContentType="emailAddress"
          />
          <Message text={error} />
          <Button title="Send code" onPress={sendCode} loading={busy} />
        </>
      ) : (
        <>
          <Body muted>We sent a code to {email}. Enter it with your new password.</Body>
          <Field
            label="Code"
            value={code}
            onChangeText={setCode}
            keyboardType="number-pad"
            autoComplete="one-time-code"
            textContentType="oneTimeCode"
            maxLength={10}
          />
          <Field
            label="New password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoComplete="new-password"
            textContentType="newPassword"
            placeholder="At least 8 characters"
          />
          <Message text={error} />
          <Button title="Save new password" onPress={reset} loading={busy} />
          <Button title="Send a new code" variant="ghost" onPress={sendCode} />
        </>
      )}
    </Screen>
  );
}
