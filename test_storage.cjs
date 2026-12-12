const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://site-builder.alibaba.com/supabase/v1/sites/eb1dnqzfsiv75e8b';
const supabaseKey = 'eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJyb2xlIjoiYW5vbiIsImlzcyI6InBvbGFyZGIiLCJpYXQiOjE3ODkwMjU3MDMsImV4cCI6MjEwNDM4NTcwM30.FIg1eZhO2Czg6-9ZOj8IjBWWfZBwRsyWJV1F8Xyn5Fk';
const BUCKET = 'bucket_eb1dnqzfsiv75e8b';

const supabase = createClient(supabaseUrl, supabaseKey);

async function testStorage() {
  console.log('Testing upload to storage...');
  const testData = JSON.stringify({ message: 'Hello from B2B workbench cloud sync', timestamp: new Date().toISOString() });
  const blob = Buffer.from(testData, 'utf-8');

  const { data, error } = await supabase.storage
    .from(BUCKET)
    .upload('sync/test.json', blob, {
      contentType: 'application/json',
      upsert: true
    });

  if (error) {
    console.error('Upload error:', error);
  } else {
    console.log('Upload success:', data);
  }

  console.log('Testing download...');
  const { data: downloadData, error: downloadError } = await supabase.storage
    .from(BUCKET)
    .download('sync/test.json');

  if (downloadError) {
    console.error('Download error:', downloadError);
  } else {
    const text = await downloadData.text();
    console.log('Downloaded content:', text);
  }
}

testStorage();
