import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseAnonKey || !supabaseServiceRoleKey) {
  console.warn('Missing Supabase environment variables. Please check your .env file.');
}

// Standard client using SUPABASE_ANON_KEY
export const supabase = createClient(supabaseUrl || '', supabaseAnonKey || '');

// Admin client using SUPABASE_SERVICE_ROLE_KEY
// NOTE: This is ONLY for backend admin bypasses, though RLS should be preferred.
export const supabaseAdmin = createClient(supabaseUrl || '', supabaseServiceRoleKey || '');
