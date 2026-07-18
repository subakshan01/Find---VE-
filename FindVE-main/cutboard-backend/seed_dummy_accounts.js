const { Client } = require('pg');
const bcrypt = require('bcrypt');

const run = async () => {
  const connectionString = 'postgresql://postgres:FindVE%402026.@db.ykbzhzbmmxeihvjmssqj.supabase.co:5432/postgres';
  const client = new Client({ connectionString });

  try {
    await client.connect();
    console.log('Connected to database for seeding...');

    // Clear old seeded test data first (to allow clean re-runs)
    console.log('Cleaning up old test users and their referencing rows...');
    const testEmails = [
      'client1@gmail.com', 'client2@gmail.com', 'client3@gmail.com',
      'editor1@gmail.com', 'editor2@gmail.com', 'editor3@gmail.com'
    ];

    await client.query(`
      DELETE FROM reviews 
      WHERE reviewer_id IN (SELECT id FROM users WHERE email = ANY($1))
         OR reviewee_id IN (SELECT id FROM users WHERE email = ANY($1))
    `, [testEmails]);

    await client.query(`
      DELETE FROM messages 
      WHERE sender_id IN (SELECT id FROM users WHERE email = ANY($1))
         OR project_id IN (
           SELECT id FROM projects 
           WHERE client_id IN (SELECT id FROM users WHERE email = ANY($1))
              OR editor_id IN (SELECT id FROM users WHERE email = ANY($1))
         )
    `, [testEmails]);

    await client.query(`
      DELETE FROM projects 
      WHERE client_id IN (SELECT id FROM users WHERE email = ANY($1))
         OR editor_id IN (SELECT id FROM users WHERE email = ANY($1))
         OR job_id IN (SELECT id FROM jobs WHERE client_id IN (SELECT id FROM users WHERE email = ANY($1)))
    `, [testEmails]);

    await client.query(`
      DELETE FROM bids 
      WHERE editor_id IN (SELECT id FROM users WHERE email = ANY($1))
         OR job_id IN (SELECT id FROM jobs WHERE client_id IN (SELECT id FROM users WHERE email = ANY($1)))
    `, [testEmails]);

    await client.query(`
      DELETE FROM jobs 
      WHERE client_id IN (SELECT id FROM users WHERE email = ANY($1))
    `, [testEmails]);

    await client.query(`
      DELETE FROM profiles 
      WHERE user_id IN (SELECT id FROM users WHERE email = ANY($1))
    `, [testEmails]);

    await client.query(`
      DELETE FROM otp_tokens 
      WHERE user_id IN (SELECT id FROM users WHERE email = ANY($1))
    `, [testEmails]);

    await client.query(`
      DELETE FROM users 
      WHERE email = ANY($1)
    `, [testEmails]);

    // Generate password hash for Password123!
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash('Password123!', salt);

    console.log('Inserting Clients...');
    const clientRes = await client.query(`
      INSERT INTO users (email, password_hash, role, is_verified, mobile_number) VALUES
      ('client1@gmail.com', $1, 'client', true, '9999911111'),
      ('client2@gmail.com', $1, 'client', true, '9999922222'),
      ('client3@gmail.com', $1, 'client', true, '9999933333')
      RETURNING id, email;
    `, [passwordHash]);

    console.log('Inserting Editors...');
    const editorRes = await client.query(`
      INSERT INTO users (email, password_hash, role, is_verified, mobile_number) VALUES
      ('editor1@gmail.com', $1, 'editor', true, '8888811111'),
      ('editor2@gmail.com', $1, 'editor', true, '8888822222'),
      ('editor3@gmail.com', $1, 'editor', true, '8888833333')
      RETURNING id, email;
    `, [passwordHash]);

    const clients = clientRes.rows;
    const editors = editorRes.rows;

    const c1Id = clients.find(c => c.email === 'client1@gmail.com').id;
    const c2Id = clients.find(c => c.email === 'client2@gmail.com').id;
    const c3Id = clients.find(c => c.email === 'client3@gmail.com').id;

    const e1Id = editors.find(e => e.email === 'editor1@gmail.com').id;
    const e2Id = editors.find(e => e.email === 'editor2@gmail.com').id;
    const e3Id = editors.find(e => e.email === 'editor3@gmail.com').id;

    console.log('Inserting Editor Profiles...');
    await client.query(`
      INSERT INTO profiles (user_id, name, bio, skills, hourly_rate, response_time, portfolio_links) VALUES
      ($1, 'Alex Rivera', 'Specialized in fast-paced retention editing for tech and gaming channels. I cut out empty space, add engaging text layers, and synchronize sound design.', ARRAY['Premiere Pro', 'After Effects', 'Sound Design'], 35, 'Within 2 hours', ARRAY['https://www.youtube.com/watch?v=dQw4w9WgXcQ']),
      ($2, 'Sarah Chen', 'Cinematic video editor and professional colorist. Offering high-end DaVinci Resolve grades for corporate brand documentaries and SaaS product walkthroughs.', ARRAY['DaVinci Resolve', 'Color Grading', 'Documentary'], 45, 'Within 6 hours', ARRAY['https://vimeo.com/148751763']),
      ($3, 'Marcus Johnson', 'Short-form master. I compile long podcasts into high-impact TikToks, Instagram Reels, and YouTube Shorts. Custom dynamic text presets and animations.', ARRAY['Final Cut Pro', 'YouTube', 'Short-form / Reels'], 25, 'Within 1 hour', ARRAY['https://www.youtube.com/watch?v=9bZkp7q19f0'])
    `, [e1Id, e2Id, e3Id]);

    console.log('Inserting Jobs...');
    const jobRes = await client.query(`
      INSERT INTO jobs (client_id, title, description, video_type, budget_min, budget_max, deadline, required_software, status) VALUES
      ($1, '10-Minute Tech Review Edit', 'Looking for an editor to assemble a 10-minute review of the latest tech gadgets. Need fast cuts, zoom-ins, background music, and text titles. Raw footage is about 30 mins.', 'YouTube Video', 150, 300, '2026-06-20', 'Premiere Pro', 'open'),
      ($2, 'Cinematic Brand Film', 'Need a cinematic editor to grade and compile a 2-minute brand film for a coffee startup. Aesthetic must be warm, cozy, and atmospheric.', 'Corporate / Commercial', 300, 600, '2026-06-25', 'DaVinci Resolve', 'open'),
      ($3, 'Podcast Clips Highlight Package', 'Convert a 1-hour interview into 5 engaging vertical reels/shorts. Must include auto-captions, dynamic emojis, and sound effect accents.', 'Short / Reel / TikTok', 80, 150, '2026-06-18', 'Any Software', 'open')
      RETURNING id, title;
    `, [c1Id, c2Id, c3Id]);

    const jobs = jobRes.rows;
    const j1Id = jobs.find(j => j.title === '10-Minute Tech Review Edit').id;
    const j2Id = jobs.find(j => j.title === 'Cinematic Brand Film').id;
    const j3Id = jobs.find(j => j.title === 'Podcast Clips Highlight Package').id;

    console.log('Inserting Bids/Applications...');
    await client.query(`
      INSERT INTO bids (job_id, editor_id, price, message, delivery_days, status) VALUES
      ($1, $4, 250, 'I can edit this gadget video with engaging graphics and sound effects. Completed 20+ similar edits.', 4, 'pending'),
      ($1, $6, 200, 'I edit fast and can turn this tech review around within 48 hours easily.', 2, 'pending'),
      ($2, $5, 500, 'I will grade this in Resolve to give it that organic coffee shop vibe you need.', 6, 'pending'),
      ($3, $6, 100, 'Here is my bid for the vertical clips. I deliver in MP4 with burnt-in animated captions.', 3, 'pending')
    `, [j1Id, j2Id, j3Id, e1Id, e2Id, e3Id]);

    console.log('Inserting an Active Project for testing...');
    const projectRes = await client.query(`
      INSERT INTO projects (job_id, client_id, editor_id, stage, revision_count, deadline) VALUES
      ($1, $2, $3, 'In Progress', 0, '2026-06-18')
      RETURNING id;
    `, [j3Id, c3Id, e3Id]);

    const pId = projectRes.rows[0].id;
    console.log('Project created, ID:', pId);

    console.log('Inserting messages for the active project...');
    await client.query(`
      INSERT INTO messages (project_id, sender_id, content) VALUES
      ($1, $2, '[SYSTEM] Project started! Direct chat opened.'),
      ($1, $2, 'Hey Marcus, welcome to the project! Raw files are shared in the GDrive link.'),
      ($1, $3, 'Hey Sam, thanks for hiring me! Downloading the assets now. Will send the first draft of the 5 reels by tomorrow evening.')
    `, [pId, c3Id, e3Id]);

    console.log('Seeding completed successfully!');

  } catch (err) {
    console.error('Seeding error:', err.message);
  } finally {
    await client.end();
  }
};

run();
