import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

let AsyncStorage;
const memoryStore = {};
try {
  // eslint-disable-next-line global-require
  AsyncStorage = require('@react-native-async-storage/async-storage').default;
} catch (e) {
  AsyncStorage = null;
}

const storage = {
  getItem: async (key) => {
    if (AsyncStorage) return AsyncStorage.getItem(key);
    return memoryStore[key] || null;
  },
  setItem: async (key, value) => {
    if (AsyncStorage) return AsyncStorage.setItem(key, value);
    memoryStore[key] = value;
  },
  removeItem: async (key) => {
    if (AsyncStorage) return AsyncStorage.removeItem(key);
    delete memoryStore[key];
  },
};

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
