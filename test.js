const BASE_URL = process.env.BASE_URL || 'https://blocnum.liveweeeb.dev';
const ID_TOKEN = process.env.TOKEN || process.env.ID_TOKEN || process.argv[2];

async function getJson(path) {
  const url = new URL(path, BASE_URL);
  const headers = { 'Accept': 'application/json' };
  if (ID_TOKEN) {
    headers['Authorization'] = `Bearer ${ID_TOKEN}`;
    headers['X-ID-Token'] = ID_TOKEN;
  }

  const response = await fetch(url, { headers });

  if (!response.ok) {
    const errorBody = await response.text();
    let parsedMessage = errorBody;
    try {
      const jsonErr = JSON.parse(errorBody);
      parsedMessage = jsonErr.error || errorBody;
    } catch (_) {}
    throw new Error(`${url} : HTTP ${response.status} ${response.statusText} (${parsedMessage})`);
  }

  return response.json();
}

async function main() {
  try {
    const [health, tables] = await Promise.all([
      getJson('/api/health'),
      getJson('/api/tables'),
    ]);

    console.log('État de l’API :');
    console.log(JSON.stringify(health, null, 2));
    console.log('\nTables disponibles :');
    console.log(JSON.stringify(tables, null, 2));
  } catch (error) {
    console.error('Impossible de récupérer les données :', error.message);
    process.exitCode = 1;
  }
}

main();
