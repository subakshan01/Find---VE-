const express = require('express');
const { verifyToken, verifyRole } = require('../middleware/auth');
const supabase = require('../config/supabase');
const { clearCache } = require('../middleware/cache');

const router = express.Router();

// Submit a bid (Any authenticated user)
router.post('/', verifyToken, async (req, res) => {
  try {
    const { job_id, price, message, delivery_days } = req.body;

    // Check if job exists and is open
    const { data: job, error: jobError } = await supabase
      .from('jobs')
      .select('status')
      .eq('id', job_id)
      .single();

    if (jobError || !job) return res.status(404).json({ error: 'Job not found' });
    if (job.status !== 'open') return res.status(400).json({ error: 'This job is no longer accepting bids' });

    // Insert bid
    const { data, error } = await supabase
      .from('bids')
      .insert([
        {
          job_id,
          editor_id: req.user.id,
          price,
          message,
          delivery_days,
          status: 'pending'
        }
      ])
      .select()
      .single();

    if (error) {
      if (error.code === '23505') return res.status(400).json({ error: 'You have already bid on this job' });
      throw error;
    }
    
    res.status(201).json({ message: 'Bid submitted successfully', bid: data });
  } catch (error) {
    res.status(500).json({ error: 'Failed to submit bid' });
  }
});

// View bids for a specific job
router.get('/job/:job_id', verifyToken, async (req, res) => {
  try {
    // Verify client owns the job
    const { data: job, error: jobError } = await supabase
      .from('jobs')
      .select('client_id')
      .eq('id', req.params.job_id)
      .single();

    if (jobError || !job) return res.status(404).json({ error: 'Job not found' });
    if (job.client_id !== req.user.id) return res.status(403).json({ error: 'Unauthorized to view these bids' });

    // Get bids with editor profile info
    const { data, error } = await supabase
      .from('bids')
      .select('*, profiles!editor_id(name, avatar_url, rating, reviews)')
      .eq('job_id', req.params.job_id)
      .order('created_at', { ascending: false });

    if (error) throw error;
    res.json(data || []);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch bids' });
  }
});

// Accept a bid
router.post('/:id/accept', verifyToken, async (req, res) => {
  try {
    const bidId = req.params.id;

    // Fetch the bid to get job_id and editor_id
    const { data: bid, error: bidError } = await supabase
      .from('bids')
      .select('*, jobs(client_id, is_open_task, status)')
      .eq('id', bidId)
      .single();

    if (bidError || !bid) return res.status(404).json({ error: 'Bid not found' });
    if (bid.jobs.client_id !== req.user.id) return res.status(403).json({ error: 'Unauthorized' });

    if (bid.jobs.status !== 'open') {
      return res.status(400).json({ error: 'This job is no longer open for hiring' });
    }

    // Transaction logic (simulated with multiple calls since we're using REST)
    // 1. Update bid status to accepted
    await supabase.from('bids').update({ status: 'accepted' }).eq('id', bidId);
    // 2. Reject other bids
    await supabase.from('bids').update({ status: 'rejected' }).eq('job_id', bid.job_id).neq('id', bidId);
    // 3. Mark job as in progress
    await supabase.from('jobs').update({ status: 'in_progress' }).eq('id', bid.job_id);
    
    // 4. Create project entry
    const { data: project, error: projectError } = await supabase
      .from('projects')
      .insert([{
        job_id: bid.job_id,
        client_id: req.user.id,
        editor_id: bid.editor_id,
        stage: 'Hired',
        revision_count: 0
      }])
      .select()
      .single();

    if (projectError) throw projectError;

    // 5. Award Experience Points
    const xpReward = bid.jobs.is_open_task ? 200 : 50;
    const { data: profile } = await supabase
      .from('profiles')
      .select('experience_points')
      .eq('user_id', bid.editor_id)
      .single();
    
    const currentXp = profile?.experience_points || 0;
    await supabase
      .from('profiles')
      .update({ experience_points: currentXp + xpReward })
      .eq('user_id', bid.editor_id);

    // 6. Clear cache for open jobs
    clearCache('jobs_list');

    res.status(200).json({ message: 'Bid accepted, project created!', project, xpAwarded: xpReward });
  } catch (error) {
    res.status(500).json({ error: 'Failed to accept bid' });
  }
});

module.exports = router;
