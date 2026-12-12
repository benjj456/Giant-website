import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://site-builder.alibaba.com/supabase/v1/sites/eb1dnqzfsiv75e8b';
const SUPABASE_KEY = 'eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJyb2xlIjoiYW5vbiIsImlzcyI6InBvbGFyZGIiLCJpYXQiOjE3ODkwMjU3MDMsImV4cCI6MjEwNDM4NTcwM30.FIg1eZhO2Czg6-9ZOj8IjBWWfZBwRsyWJV1F8Xyn5Fk';
const BUCKET = 'bucket_eb1dnqzfsiv75e8b';
const SYNC_PATH = 'cloud_sync/state.json';

const WORKSPACE_EMAIL = 'yxl_workspace@site.accio.ai';
const WORKSPACE_PASS = 'YxlWorkspace2026!Pass';

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true
  }
});

let isAuthEnsuring = null;

export async function ensureAuth() {
  if (isAuthEnsuring) return isAuthEnsuring;

  isAuthEnsuring = (async () => {
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      if (sessionData?.session) {
        return sessionData.session;
      }

      const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
        email: WORKSPACE_EMAIL,
        password: WORKSPACE_PASS
      });

      if (!signInError && signInData?.session) {
        return signInData.session;
      }

      const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
        email: WORKSPACE_EMAIL,
        password: WORKSPACE_PASS
      });

      if (!signUpError && signUpData?.session) {
        return signUpData.session;
      }

      return null;
    } catch (e) {
      console.warn('ensureAuth warning:', e);
      return null;
    }
  })();

  const result = await isAuthEnsuring;
  isAuthEnsuring = null;
  return result;
}

export async function fetchCloudData() {
  try {
    await ensureAuth();
    const { data, error } = await supabase.storage
      .from(BUCKET)
      .download(SYNC_PATH);

    if (error) {
      console.log('No cloud state found yet or fetch error:', error.message);
      return null;
    }

    const text = await data.text();
    const json = JSON.parse(text);
    return json;
  } catch (e) {
    console.error('fetchCloudData error:', e);
    return null;
  }
}

let syncTimeout = null;

export function pushCloudDataDebounced(customers, tasks, settings, onStatusChange) {
  if (syncTimeout) clearTimeout(syncTimeout);
  if (onStatusChange) onStatusChange('syncing');

  syncTimeout = setTimeout(async () => {
    try {
      await ensureAuth();
      const payload = {
        version: '2.1',
        updatedAt: new Date().toISOString(),
        customers,
        tasks,
        settings: settings || null
      };

      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const { error } = await supabase.storage
        .from(BUCKET)
        .upload(SYNC_PATH, blob, {
          contentType: 'application/json',
          upsert: true
        });

      if (error) {
        console.error('Cloud sync upload error:', error);
        if (onStatusChange) onStatusChange('error');
      } else {
        console.log('Cloud sync uploaded successfully at', new Date().toLocaleTimeString());
        if (onStatusChange) onStatusChange('synced');
      }
    } catch (e) {
      console.error('pushCloudData error:', e);
      if (onStatusChange) onStatusChange('error');
    }
  }, 1000); // 1-second debounce
}
