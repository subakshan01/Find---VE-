const express = require('express');
const { verifyToken } = require('../middleware/auth');
const supabase = require('../config/supabase');

const router = express.Router();

// Submit a review
router.post('/', verifyToken, async (req, res) => {
  try {
    const { project_id, reviewee_id, rating, comment } = req.body;

    // Verify project exists and is completed
    const { data: project, error: projError } = await supabase
      .from('projects')
      .select('*')
      .eq('id', project_id)
      .single();

    if (projError || !project) return res.status(404).json({ error: 'Project not found' });
    if (project.stage !== 'Completed') return res.status(400).json({ error: 'Project is not yet completed' });

    // Verify user is part of the project
    if (project.client_id !== req.user.id && project.editor_id !== req.user.id) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    // Insert review (unique constraint on project_id + reviewer_id will block duplicates automatically)
    const { data: review, error: revError } = await supabase
      .from('reviews')
      .insert([{
        project_id,
        reviewer_id: req.user.id,
        reviewee_id,
        rating,
        comment
      }])
      .select()
      .single();

    if (revError) {
      if (revError.code === '23505') { // Unique violation
        return res.status(400).json({ error: 'You have already reviewed this project' });
      }
      throw revError;
    }

    res.status(201).json({ message: 'Review submitted successfully', review });
  } catch (error) {
    res.status(500).json({ error: 'Failed to submit review' });
  }
});

// Get reviews for a user
router.get('/user/:id', async (req, res) => {
  try {
    const { data: reviews, error } = await supabase
      .from('reviews')
      .select('*, reviewer:users!reviews_reviewer_id_fkey(email)')
      .eq('reviewee_id', req.params.id)
      .order('created_at', { ascending: false });

    if (error) throw error;
    res.json(reviews || []);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch reviews' });
  }
});

module.exports = router;
