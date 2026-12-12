const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

const SUPABASE_URL = 'https://site-builder.alibaba.com/supabase/v1/sites/eb1dnqzfsiv75e8b';
const SUPABASE_KEY = 'eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJyb2xlIjoiYW5vbiIsImlzcyI6InBvbGFyZGIiLCJpYXQiOjE3ODkwMjU3MDMsImV4cCI6MjEwNDM4NTcwM30.FIg1eZhO2Czg6-9ZOj8IjBWWfZBwRsyWJV1F8Xyn5Fk';
const BUCKET = 'bucket_eb1dnqzfsiv75e8b';
const SYNC_PATH = 'cloud_sync/state.json';

const WORKSPACE_EMAIL = 'yxl_workspace@site.accio.ai';
const WORKSPACE_PASS = 'YxlWorkspace2026!Pass';

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

const builtinCustomers = JSON.parse(fs.readFileSync('src/data/benCustomers.json', 'utf-8'));

async function restoreClean88() {
  console.log('Authenticating...');
  await supabase.auth.signInWithPassword({ email: WORKSPACE_EMAIL, password: WORKSPACE_PASS });

  const { data } = await supabase.storage.from(BUCKET).download(SYNC_PATH);
  const json = JSON.parse(await data.text());
  console.log('Current total in cloud:', json.customers.length);

  // Remove any imported items from template
  const filtered = json.customers.filter(c => {
    if (c.sourceSheet === '阿里商机与询盘客户导入表') return false;
    if (c.id && c.id.startsWith('cust-imp-')) return false;
    return true;
  });

  console.log('Filtered customers count:', filtered.length);

  // If filtered is empty or less than 88, fallback to builtinCustomers
  const finalCustomers = filtered.length >= 88 ? filtered : builtinCustomers;

  console.log('Final clean customers count:', finalCustomers.length);

  const updatedPayload = {
    ...json,
    updatedAt: new Date().toISOString(),
    customers: finalCustomers
  };

  const blob = Buffer.from(JSON.stringify(updatedPayload, null, 2), 'utf-8');
  const { error } = await supabase.storage.from(BUCKET).upload(SYNC_PATH, blob, {
    contentType: 'application/json',
    upsert: true
  });

  if (error) {
    console.error('Error uploading clean state:', error);
  } else {
    console.log('Successfully cleaned and restored 88 genuine customers to cloud!');
  }
}

restoreClean88().catch(console.error);
