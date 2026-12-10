import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://javzmfzuhasixqldfvbn.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_N2E5b9ojg7AOJ6SToMrpww_CiWIURBT';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
