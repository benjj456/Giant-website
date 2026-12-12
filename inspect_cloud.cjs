const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = 'https://site-builder.alibaba.com/supabase/v1/sites/eb1dnqzfsiv75e8b';
const SUPABASE_KEY = 'eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJyb2xlIjoiYW5vbiIsImlzcyI6InBvbGFyZGIiLCJpYXQiOjE3ODkwMjU3MDMsImV4cCI6MjEwNDM4NTcwM30.FIg1eZhO2Czg6-9ZOj8IjBWWfZBwRsyWJV1F8Xyn5Fk';
const BUCKET = 'bucket_eb1dnqzfsiv75e8b';
const SYNC_PATH = 'cloud_sync/state.json';

const WORKSPACE_EMAIL = 'yxl_workspace@site.accio.ai';
const WORKSPACE_PASS = 'YxlWorkspace2026!Pass';

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

async function inspectCustomers() {
  await supabase.auth.signInWithPassword({ email: WORKSPACE_EMAIL, password: WORKSPACE_PASS });
  const { data } = await supabase.storage.from(BUCKET).download(SYNC_PATH);
  const json = JSON.parse(await data.text());
  console.log('Total customers:', json.customers.length);
  json.customers.forEach((c, i) => {
    if (i < 15 || i > json.customers.length - 15) {
      console.log(`[${i}] code: ${c.code}, name: ${c.name}, company: ${c.company}`);
    }
  });
}

inspectCustomers().catch(console.error);
