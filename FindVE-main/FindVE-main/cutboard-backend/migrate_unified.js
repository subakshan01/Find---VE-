const { Client } = require('pg');

const run = async () => {
  const connectionString = 'postgresql://postgres:FindVE%402026.@db.ykbzhzbmmxeihvjmssqj.supabase.co:5432/postgres';

  const client = new Client({
    connectionString,
  });

  try {
    await client.connect();
    console.log('Connected to database for Phase 3 migration...');

    const query = `
      -- 1. Add jobs_posted_count to users
      ALTER TABLE users ADD COLUMN IF NOT EXISTS jobs_posted_count INTEGER DEFAULT 0;

      -- 2. Add experience_points to profiles
      ALTER TABLE profiles ADD COLUMN IF NOT EXISTS experience_points INTEGER DEFAULT 0;

      -- 3. Add open tasks flags to jobs
      ALTER TABLE jobs ADD COLUMN IF NOT EXISTS is_open_task BOOLEAN DEFAULT false;

      -- 4. Add payment tracking to jobs
      ALTER TABLE jobs ADD COLUMN IF NOT EXISTS payment_status VARCHAR(50) DEFAULT 'free';
      ALTER TABLE jobs ADD COLUMN IF NOT EXISTS transaction_id TEXT;
    `;

    console.log('Executing migration queries for Phase 3 features...');
    await client.query(query);
    console.log('Phase 3 Migration completed successfully!');

  } catch (err) {
    console.error('Migration error:', err.message);
  } finally {
    await client.end();
  }
};

run();
