const express = require('express');
const { verifyToken } = require('../middleware/auth');
const supabase = require('../config/supabase');

const router = express.Router();

// Get all projects for current user (used in Messages Inbox)
router.get('/', verifyToken, async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('projects')
      .select('*, jobs(title), client:users!projects_client_id_fkey(email), editor:users!projects_editor_id_fkey(email)')
      .or(`client_id.eq.${req.user.id},editor_id.eq.${req.user.id}`)
      .order('updated_at', { ascending: false });

    if (error) throw error;
    res.json(data || []);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch projects' });
  }
});

// Get project details
router.get('/:id', verifyToken, async (req, res) => {
  try {
    const { data: project, error } = await supabase
      .from('projects')
      .select('*, jobs(*), client:users!projects_client_id_fkey(email), editor:users!projects_editor_id_fkey(email)')
      .eq('id', req.params.id)
      .single();

    if (error || !project) return res.status(404).json({ error: 'Project not found' });
    
    // Check access
    if (project.client_id !== req.user.id && project.editor_id !== req.user.id) {
      return res.status(403).json({ error: 'Unauthorized to view this project' });
    }

    res.json(project);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Get messages for a project
router.get('/:id/messages', verifyToken, async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .eq('project_id', req.params.id)
      .order('created_at', { ascending: true });

    if (error) throw error;
    res.json(data || []);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
});

// Send a message
router.post('/:id/messages', verifyToken, async (req, res) => {
  try {
    const { content, file_url, sender_enc_key, receiver_enc_key, iv, is_system } = req.body;
    
    const { data, error } = await supabase
      .from('messages')
      .insert([{
        project_id: req.params.id,
        sender_id: req.user.id,
        content,
        file_url,
        sender_enc_key,
        receiver_enc_key,
        iv,
        is_system: is_system || false
      }])
      .select()
      .single();

    if (error) throw error;
    res.status(201).json(data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to send message' });
  }
});

// Request Revision (Client only)
router.post('/:id/revision', verifyToken, async (req, res) => {
  try {
    // Increment revision count
    const { data: project, error: fetchError } = await supabase
      .from('projects')
      .select('revision_count, client_id')
      .eq('id', req.params.id)
      .single();

    if (fetchError || !project) return res.status(404).json({ error: 'Project not found' });
    if (project.client_id !== req.user.id) return res.status(403).json({ error: 'Unauthorized' });

    const newCount = project.revision_count + 1;
    
    await supabase.from('projects').update({ revision_count: newCount, stage: 'Under Review' }).eq('id', req.params.id);
    
    // Add system message
    await supabase.from('messages').insert([{
      project_id: req.params.id,
      sender_id: req.user.id,
      content: `[SYSTEM] Revision ${newCount} requested.`,
      is_system: true
    }]);

    res.json({ message: 'Revision requested', revision_count: newCount });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Complete Project (Client only)
router.post('/:id/complete', verifyToken, async (req, res) => {
  try {
    const { data: project, error: fetchError } = await supabase
      .from('projects')
      .select('client_id, stage')
      .eq('id', req.params.id)
      .single();

    if (fetchError || !project) return res.status(404).json({ error: 'Project not found' });
    if (project.client_id !== req.user.id) return res.status(403).json({ error: 'Unauthorized' });
    if (project.stage === 'Completed') return res.status(400).json({ error: 'Project is already completed' });

    await supabase.from('projects').update({ stage: 'Completed' }).eq('id', req.params.id);
    
    // Add system message
    await supabase.from('messages').insert([{
      project_id: req.params.id,
      sender_id: req.user.id,
      content: `[SYSTEM] Project marked as Completed by client. Please leave a review!`,
      is_system: true
    }]);

    res.json({ message: 'Project completed successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
