const { Client } = require('pg');

const run = async () => {
  // Using direct connection string
  // Note: Passwords with special chars might need URL encoding. @ -> %40
  // FindVE@2026. -> FindVE%402026.
  const connectionString = 'postgresql://postgres:FindVE%402026.@db.ykbzhzbmmxeihvjmssqj.supabase.co:5432/postgres';

  const client = new Client({
    connectionString,
  });

  try {
    await client.connect();
    console.log('Connected to database successfully!');

    const ddl = `
      CREATE TABLE IF NOT EXISTS users (
        id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL CHECK (role IN ('client', 'editor')),
        is_verified BOOLEAN DEFAULT false,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
      );

      CREATE TABLE IF NOT EXISTS otp_tokens (
        id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        code TEXT NOT NULL,
        expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
        attempts INTEGER DEFAULT 0,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
      );

      CREATE TABLE IF NOT EXISTS profiles (
        user_id UUID REFERENCES users(id) ON DELETE CASCADE PRIMARY KEY,
        name TEXT NOT NULL,
        avatar_url TEXT,
        bio TEXT,
        skills TEXT[],
        hourly_rate NUMERIC,
        response_time TEXT,
        portfolio_links TEXT[],
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
      );

      CREATE TABLE IF NOT EXISTS jobs (
        id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
        client_id UUID REFERENCES users(id) ON DELETE CASCADE,
        title TEXT NOT NULL,
        description TEXT NOT NULL,
        video_type TEXT NOT NULL,
        budget_min NUMERIC NOT NULL,
        budget_max NUMERIC NOT NULL,
        deadline DATE NOT NULL,
        required_software TEXT,
        status TEXT DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'completed')),
        created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
      );

      CREATE TABLE IF NOT EXISTS bids (
        id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
        job_id UUID REFERENCES jobs(id) ON DELETE CASCADE,
        editor_id UUID REFERENCES users(id) ON DELETE CASCADE,
        price NUMERIC NOT NULL,
        message TEXT,
        delivery_days INTEGER,
        status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected')),
        created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
        UNIQUE(job_id, editor_id)
      );

      CREATE TABLE IF NOT EXISTS projects (
        id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
        job_id UUID REFERENCES jobs(id),
        client_id UUID REFERENCES users(id),
        editor_id UUID REFERENCES users(id),
        stage TEXT DEFAULT 'Hired' CHECK (stage IN ('Hired', 'In Progress', 'Under Review', 'Completed')),
        revision_count INTEGER DEFAULT 0,
        deadline DATE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
      );

      CREATE TABLE IF NOT EXISTS messages (
        id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
        project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
        sender_id UUID REFERENCES users(id),
        content TEXT,
        file_url TEXT,
        read_at TIMESTAMP WITH TIME ZONE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
      );

      CREATE TABLE IF NOT EXISTS reviews (
        id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
        project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
        reviewer_id UUID REFERENCES users(id),
        reviewee_id UUID REFERENCES users(id),
        rating INTEGER CHECK (rating >= 1 AND rating <= 5),
        comment TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
        UNIQUE(project_id, reviewer_id)
      );
    `;

    console.log('Executing schema generation...');
    await client.query(ddl);
    console.log('Schema generated successfully!');

  } catch (err) {
    console.error('Database connection or query error:', err.message);
  } finally {
    await client.end();
  }
};

run();
