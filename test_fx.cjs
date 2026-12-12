async function checkFX() {
  const res = await fetch('https://open.er-api.com/v6/latest/CNY');
  const data = await res.json();
  console.log('Result:', data.result);
  console.log('1 USD =', (1 / data.rates.USD).toFixed(4), 'CNY');
  console.log('1 EUR =', (1 / data.rates.EUR).toFixed(4), 'CNY');
  console.log('1 GBP =', (1 / data.rates.GBP).toFixed(4), 'CNY');
  console.log('1 AUD =', (1 / data.rates.AUD).toFixed(4), 'CNY');
  console.log('1 SAR =', (1 / data.rates.SAR).toFixed(4), 'CNY');
  console.log('1 AED =', (1 / data.rates.AED).toFixed(4), 'CNY');
  console.log('1 BRL =', (1 / data.rates.BRL).toFixed(4), 'CNY');
  console.log('1 RUB =', (1 / data.rates.RUB).toFixed(4), 'CNY');
  console.log('Updated UTC:', data.time_last_update_utc);
}
checkFX().catch(console.error);
