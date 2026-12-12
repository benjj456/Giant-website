const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = 'https://site-builder.alibaba.com/supabase/v1/sites/eb1dnqzfsiv75e8b';
const SUPABASE_KEY = 'eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJyb2xlIjoiYW5vbiIsImlzcyI6InBvbGFyZGIiLCJpYXQiOjE3ODkwMjU3MDMsImV4cCI6MjEwNDM4NTcwM30.FIg1eZhO2Czg6-9ZOj8IjBWWfZBwRsyWJV1F8Xyn5Fk';
const BUCKET = 'bucket_eb1dnqzfsiv75e8b';
const SYNC_PATH = 'cloud_sync/state.json';

const WORKSPACE_EMAIL = 'yxl_workspace@site.accio.ai';
const WORKSPACE_PASS = 'YxlWorkspace2026!Pass';

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

const REMOVE_NAMES = [
  'David Miller',
  'Marcus Weber',
  'Ahmed Al-Mansoor',
  'Carlos Fernandez',
  'Pham Van Minh'
];

const REMOVE_CODES = [
  'ALI-202611-001',
  'ALI-202611-002',
  'ALI-202611-003',
  'ALI-202611-004',
  'ALI-202611-005'
];

async function removeTemplateCustomers() {
  console.log('Authenticating...');
  const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
    email: WORKSPACE_EMAIL,
    password: WORKSPACE_PASS
  });

  if (authError) {
    console.error('Auth error:', authError);
    return;
  }

  console.log('Fetching cloud state from storage...');
  const { data: downloadData, error: downloadError } = await supabase.storage
    .from(BUCKET)
    .download(SYNC_PATH);

  if (downloadError) {
    console.error('Download error:', downloadError);
    return;
  }

  const text = await downloadData.text();
  const json = JSON.parse(text);
  const originalCount = json.customers?.length || 0;
  console.log(`Current cloud customers count: ${originalCount}`);

  // Filter out sample template clients
  const cleanedCustomers = (json.customers || []).filter(c => {
    const isSampleCode = REMOVE_CODES.some(code => (c.code || '').includes(code));
    const isSampleName = REMOVE_NAMES.some(name => (c.name || '').includes(name));
    return !isSampleCode && !isSampleName;
  });

  console.log(`Cleaned customers count: ${cleanedCustomers.length} (Removed ${originalCount - cleanedCustomers.length} template clients)`);

  const updatedPayload = {
    ...json,
    updatedAt: new Date().toISOString(),
    customers: cleanedCustomers
  };

  const blob = Buffer.from(JSON.stringify(updatedPayload, null, 2), 'utf-8');
  const { error: uploadError } = await supabase.storage
    .from(BUCKET)
    .upload(SYNC_PATH, blob, {
      contentType: 'application/json',
      upsert: true
    });

  if (uploadError) {
    console.error('Upload error:', uploadError);
  } else {
    console.log('Successfully updated cloud storage without the 5 template customers!');
  }
}

removeTemplateCustomers().catch(console.error);
