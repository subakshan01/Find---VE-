const { Client } = require('pg');

const run = async () => {
  const connectionString = 'postgresql://postgres:FindVE%402026.@db.ykbzhzbmmxeihvjmssqj.supabase.co:5432/postgres';

  const client = new Client({
    connectionString,
  });

  try {
    await client.connect();
    console.log('Connected to database for migration...');

    const query = `
      ALTER TABLE users ADD COLUMN IF NOT EXISTS mobile_number TEXT UNIQUE;
    `;

    console.log('Executing migration query: Adding mobile_number to users...');
    await client.query(query);
    console.log('Migration completed successfully!');

  } catch (err) {
    console.error('Migration error:', err.message);
  } finally {
    await client.end();
  }
};

run();
