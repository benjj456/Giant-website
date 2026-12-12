async function testKvdb() {
  console.log('Creating a new KV bucket...');
  const createRes = await fetch('https://kvdb.io', { method: 'POST' });
  const bucketId = (await createRes.text()).trim();
  console.log('Created bucketId:', bucketId);

  const keyUrl = `https://kvdb.io/${bucketId}/yxl_workbench_state`;
  const payload = {
    updatedAt: new Date().toISOString(),
    customersCount: 88,
    message: 'Hello real-time cloud sync!'
  };

  const writeRes = await fetch(keyUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  console.log('Write status:', writeRes.status);

  const readRes = await fetch(keyUrl);
  console.log('Read status:', readRes.status);
  const data = await readRes.json();
  console.log('Read back:', data);
}

testKvdb().catch(console.error);
