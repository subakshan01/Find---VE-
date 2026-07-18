const { Client } = require('pg');

const run = async () => {
  const connectionString = 'postgresql://postgres:FindVE%402026.@db.ykbzhzbmmxeihvjmssqj.supabase.co:5432/postgres';

  const client = new Client({
    connectionString,
  });

  try {
    await client.connect();
    console.log('Connected to database for Phase 4 (E2EE) migration...');

    const query = `
      -- 1. Add E2EE key fields to users
      ALTER TABLE users ADD COLUMN IF NOT EXISTS public_key TEXT;
      ALTER TABLE users ADD COLUMN IF NOT EXISTS encrypted_private_key TEXT;
      ALTER TABLE users ADD COLUMN IF NOT EXISTS e2ee_salt TEXT;
      ALTER TABLE users ADD COLUMN IF NOT EXISTS e2ee_iv TEXT;

      -- 2. Add E2EE envelope fields to messages
      ALTER TABLE messages ADD COLUMN IF NOT EXISTS sender_enc_key TEXT;
      ALTER TABLE messages ADD COLUMN IF NOT EXISTS receiver_enc_key TEXT;
      ALTER TABLE messages ADD COLUMN IF NOT EXISTS iv TEXT;
      
      -- 3. Add is_system flag to distinguish unencrypted alerts
      ALTER TABLE messages ADD COLUMN IF NOT EXISTS is_system BOOLEAN DEFAULT false;
    `;

    console.log('Executing migration queries for Phase 4 features...');
    await client.query(query);
    console.log('Phase 4 Migration completed successfully!');

  } catch (err) {
    console.error('Migration error:', err.message);
  } finally {
    await client.end();
  }
};

run();
