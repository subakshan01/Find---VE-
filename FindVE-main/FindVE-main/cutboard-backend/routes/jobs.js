const express = require('express');
const { verifyToken, verifyRole } = require('../middleware/auth');
const supabase = require('../config/supabase');
const { withCache } = require('../middleware/cache');

const router = express.Router();

// Get all public jobs (Paginated & Cached)
router.get('/', withCache('jobs_list'), async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const from = (page - 1) * limit;
    const to = from + limit - 1;

    const { data, error } = await supabase
      .from('jobs')
      .select('*, profiles(name, avatar_url)')
      .eq('status', 'open')
      .order('created_at', { ascending: false })
      .range(from, to);

    if (error) throw error;
    res.json(data || []);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch jobs' });
  }
});

// Post a new job (Any authenticated user)
router.post('/', verifyToken, async (req, res) => {
  try {
    const { title, description, video_type, budget_min, budget_max, deadline, required_software, is_open_task, transaction_id } = req.body;
    
    if (!title || !description || !budget_min || !budget_max) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Check user's posted job count
    const { data: user, error: userError } = await supabase
      .from('users')
      .select('jobs_posted_count')
      .eq('id', req.user.id)
      .single();

    if (userError) throw userError;

    const count = user.jobs_posted_count || 0;
    let payment_status = 'free';

    if (count >= 3) {
      if (!transaction_id) {
        return res.status(402).json({ error: 'Payment required: Please provide a valid UPI Transaction ID (UTR).' });
      }
      payment_status = 'pending_verification';
    }

    const { data, error } = await supabase
      .from('jobs')
      .insert([
        {
          client_id: req.user.id,
          title,
          description,
          video_type,
          budget_min,
          budget_max,
          deadline,
          required_software,
          status: 'open',
          is_open_task: !!is_open_task,
          payment_status,
          transaction_id: transaction_id || null
        }
      ])
      .select()
      .single();

    if (error) throw error;

    // Increment posted count
    await supabase
      .from('users')
      .update({ jobs_posted_count: count + 1 })
      .eq('id', req.user.id);

    res.status(201).json({ message: 'Job posted successfully', job: data });
  } catch (error) {
    res.status(500).json({ error: 'Failed to post job' });
  }
});

// Get jobs posted by the logged-in user
router.get('/me', verifyToken, async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('jobs')
      .select('*, bids(count)')
      .eq('client_id', req.user.id)
      .order('created_at', { ascending: false });

    if (error) throw error;
    res.json(data || []);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch your jobs' });
  }
});

// Job Matching Engine
router.get('/match', verifyToken, async (req, res) => {
  try {
    // 1. Fetch editor profile
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('skills, hourly_rate, preferred_types')
      .eq('user_id', req.user.id)
      .single();

    if (profileError || !profile) {
      return res.status(404).json({ error: 'Profile not found or incomplete' });
    }

    const editorSkills = Array.isArray(profile.skills) ? profile.skills : [];
    const editorPrefTypes = Array.isArray(profile.preferred_types) ? profile.preferred_types : [];
    const editorRate = profile.hourly_rate || 0;

    // 2. Fetch open jobs
    const { data: jobs, error: jobsError } = await supabase
      .from('jobs')
      .select('*, profiles(name, avatar_url)')
      .eq('status', 'open');

    if (jobsError) throw jobsError;

    // 3. Score jobs
    const scoredJobs = jobs.map(job => {
      let score = 0;
      let reasons = [];

      // A. Skill Match (40 pts max)
      const jobSkills = Array.isArray(job.required_software) ? job.required_software : (typeof job.required_software === 'string' ? job.required_software.split(',') : []);
      if (jobSkills.length > 0) {
        let matchCount = 0;
        jobSkills.forEach(s => {
          if (editorSkills.some(es => es.toLowerCase() === s.toLowerCase().trim())) matchCount++;
        });
        const skillScore = Math.round((matchCount / jobSkills.length) * 40);
        score += skillScore;
        if (skillScore === 40) reasons.push('Full software match');
        else if (skillScore > 0) reasons.push('Partial software overlap');
      } else {
        score += 40; // No requirements means full fit
      }

      // B. Video Type Match (25 pts)
      if (editorPrefTypes.length === 0) {
        score += 12; // Neutral
      } else if (editorPrefTypes.includes(job.video_type)) {
        score += 25;
        reasons.push('Matches your preferred video type');
      } else {
        reasons.push('Outside preferred video types');
      }

      // C. Budget Fit (20 pts)
      const budgetMax = job.budget_max || 0;
      if (budgetMax >= editorRate * 3) {
        score += 20;
        reasons.push('High budget fit');
      } else if (budgetMax >= editorRate) {
        score += 10;
        reasons.push('Acceptable budget fit');
      } else {
        reasons.push('Budget below your rate');
      }

      // D. Freshness (15 pts)
      const hoursOld = (new Date() - new Date(job.created_at)) / (1000 * 60 * 60);
      if (hoursOld <= 24) {
        score += 15;
      } else if (hoursOld <= 72) {
        score += 10;
      } else if (hoursOld <= 168) { // 7 days
        score += 5;
      }

      const recommended = score >= 65;
      
      // Combine reasons concisely
      let finalReason = reasons.join(', ') + '.';
      if (score >= 80) finalReason = 'Excellent match: ' + reasons.slice(0, 2).join(' and ') + '.';

      return {
        ...job,
        match_score: score,
        reason: finalReason.substring(0, 150),
        recommended
      };
    });

    // 4. Sort and return
    scoredJobs.sort((a, b) => b.match_score - a.match_score);
    res.json(scoredJobs);

  } catch (error) {
    console.error('Match Engine Error:', error);
    res.status(500).json({ error: 'Failed to run matching engine' });
  }
});

module.exports = router;
