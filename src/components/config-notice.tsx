import { Message } from '@/components/ui';
import { isSupabaseConfigured } from '@/lib/supabase';

export function ConfigNotice() {
  if (isSupabaseConfigured) return null;
  return (
    <Message
      tone="info"
      text="Developer note: Supabase isn't connected yet. Copy .env.example to .env.local and add the project URL and key."
    />
  );
}
