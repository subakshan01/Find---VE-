const { Client } = require('pg');

const run = async () => {
  const connectionString = 'postgresql://postgres:FindVE%402026.@db.ykbzhzbmmxeihvjmssqj.supabase.co:5432/postgres';
  const client = new Client({ connectionString });

  try {
    await client.connect();
    console.log('Connected to database for payment migration...');

    // 1. Add is_premium column to users table
    console.log('Adding is_premium column to users...');
    await client.query(`
      ALTER TABLE users ADD COLUMN IF NOT EXISTS is_premium BOOLEAN DEFAULT false;
    `);

    // 2. Create payments table
    console.log('Creating payments table...');
    await client.query(`
      CREATE TABLE IF NOT EXISTS payments (
        id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        plan_name TEXT NOT NULL,
        amount NUMERIC NOT NULL,
        utr_number TEXT UNIQUE NOT NULL,
        status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'failed')),
        created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
      );
    `);

    console.log('Payment migration completed successfully!');
  } catch (err) {
    console.error('Migration error:', err.message);
  } finally {
    await client.end();
  }
};

run();
