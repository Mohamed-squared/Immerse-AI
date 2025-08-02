import { createClient } from '@supabase/supabase-js';

// It's safe to expose these keys in a browser extension
// as long as you have Row Level Security enabled on your tables.
const supabaseUrl = 'YOUR_SUPABASE_URL'; // This should be replaced by the user
const supabaseAnonKey = 'YOUR_SUPABASE_ANON_KEY'; // This should be replaced by the user

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
