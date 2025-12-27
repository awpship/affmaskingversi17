import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://fjkpgmdxsfahfpuhwrbj.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZqa3BnbWR4c2ZhaGZwdWh3cmJqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjYzOTU5NTYsImV4cCI6MjA4MTk3MTk1Nn0.Z1SMX2bTJyrp9tAKm8ZNexMz3yYIjYY-H4vf9Hi_4os';

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface MaskedLink {
  id: string;
  created_at: string;
  title: string;
  description: string;
  target_url: string;
  bonus_link: string;
  og_image: string;
  short_code: string;
  clicks: number;
  user_id: string;
}
