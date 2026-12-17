import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL || '';
const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY || '';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: { persistSession: false },
});

export interface TeamMember {
  id: string;
  member_code: string;
  name: string;
  email: string;
  role: string;
  institution: string;
  current_class: string;
  address: string | null;
  date_of_birth: string | null;
  photo_url: string | null;
  created_at: string;
}
