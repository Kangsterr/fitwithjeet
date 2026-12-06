export function validateEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ? null : 'Enter a valid email address.';
}

export function validatePassword(password: string) {
  return password.length >= 8 ? null : 'Use at least 8 characters for your password.';
}

// Supabase error messages are fine for developers but not always for clients.
export function friendlyAuthError(message: string) {
  const m = message.toLowerCase();
  if (m.includes('invalid login credentials'))
    return 'That email and password don’t match. Try again or reset your password.';
  if (m.includes('email not confirmed'))
    return 'Please confirm your email first. Check your inbox for the code.';
  if (m.includes('already registered'))
    return 'An account with this email already exists. Try logging in.';
  if (m.includes('expired') || (m.includes('invalid') && m.includes('token')))
    return 'That code is wrong or has expired. Request a new one.';
  if (m.includes('rate limit')) return 'Too many attempts. Please wait a minute and try again.';
  if (m.includes('network') || m.includes('fetch'))
    return 'Can’t reach the server. Check your connection.';
  return message;
}
