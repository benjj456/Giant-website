const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://site-builder.alibaba.com/supabase/v1/sites/eb1dnqzfsiv75e8b';
const supabaseKey = 'eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJyb2xlIjoiYW5vbiIsImlzcyI6InBvbGFyZGIiLCJpYXQiOjE3ODkwMjU3MDMsImV4cCI6MjEwNDM4NTcwM30.FIg1eZhO2Czg6-9ZOj8IjBWWfZBwRsyWJV1F8Xyn5Fk';
const BUCKET = 'bucket_eb1dnqzfsiv75e8b';

const supabase = createClient(supabaseUrl, supabaseKey);

async function testAuthAndStorage() {
  console.log('Signing in or signing up workspace user...');
  const email = 'yxl_workspace@site.accio.ai';
  const password = 'YxlWorkspace2026!Pass';

  let { data: authData, error: signInError } = await supabase.auth.signInWithPassword({
    email,
    password
  });

  if (signInError) {
    console.log('SignIn error, attempting signUp...', signInError.message);
    const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
      email,
      password
    });
    if (signUpError) {
      console.error('SignUp error:', signUpError);
      return;
    }
    authData = signUpData;
    console.log('SignUp success!');
  } else {
    console.log('SignIn success!');
  }

  console.log('User ID:', authData?.user?.id);

  console.log('Testing authenticated storage upload...');
  const testPayload = JSON.stringify({
    version: '1.0',
    updatedAt: new Date().toISOString(),
    message: 'Hello authenticated real-time cloud sync!'
  });
  const blob = Buffer.from(testPayload, 'utf-8');

  const { data: uploadData, error: uploadError } = await supabase.storage
    .from(BUCKET)
    .upload('cloud_sync/state.json', blob, {
      contentType: 'application/json',
      upsert: true
    });

  if (uploadError) {
    console.error('Upload error:', uploadError);
  } else {
    console.log('Upload success:', uploadData);
  }

  console.log('Testing authenticated storage download...');
  const { data: downloadData, error: downloadError } = await supabase.storage
    .from(BUCKET)
    .download('cloud_sync/state.json');

  if (downloadError) {
    console.error('Download error:', downloadError);
  } else {
    const text = await downloadData.text();
    console.log('Downloaded data from Supabase Storage:', text);
  }
}

testAuthAndStorage().catch(console.error);
