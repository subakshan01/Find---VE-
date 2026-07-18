const express = require('express');
const { verifyToken, verifyRole } = require('../middleware/auth');
const supabase = require('../config/supabase');
const { withCache } = require('../middleware/cache');

const router = express.Router();

// Get public profile by ID
router.get('/:id', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('user_id', req.params.id)
      .single();

    if (error || !data) return res.status(404).json({ error: 'Profile not found' });
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'Server error fetching profile' });
  }
});

// Update or Create Profile (Both Client and Editor)
router.post('/me', verifyToken, async (req, res) => {
  try {
    const { 
      name, bio, skills, hourly_rate, portfolio_links, social_links, 
      experience_years, preferred_types, tagline, location, 
      available, response_time, avatar_url 
    } = req.body;

    // Fetch existing profile to check for sensitive changes
    const { data: existingProfile } = await supabase
      .from('profiles')
      .select('name, avatar_url, last_sensitive_update')
      .eq('user_id', req.user.id)
      .single();

    let newLastSensitiveUpdate = existingProfile?.last_sensitive_update || null;

    if (existingProfile) {
      const nameChanged = existingProfile.name !== name;
      const avatarChanged = existingProfile.avatar_url !== avatar_url;

      if (nameChanged || avatarChanged) {
        if (existingProfile.last_sensitive_update) {
          const lastUpdateDate = new Date(existingProfile.last_sensitive_update);
          const now = new Date();
          const diffTime = Math.abs(now - lastUpdateDate);
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
          
          if (diffDays < 14) {
            return res.status(403).json({ 
              error: `You can only change your name and photo once every 14 days. Please wait ${14 - diffDays} more days.` 
            });
          }
        }
        newLastSensitiveUpdate = new Date();
      }
    } else {
      // First time creating profile, set the timestamp
      newLastSensitiveUpdate = new Date();
    }
    
    // Upsert profile data
    const { data, error } = await supabase
      .from('profiles')
      .upsert([
        {
          user_id: req.user.id,
          name,
          bio,
          skills,
          hourly_rate,
          portfolio_links,
          social_links,
          experience_years,
          preferred_types,
          tagline,
          location,
          available,
          response_time,
          avatar_url,
          last_sensitive_update: newLastSensitiveUpdate,
          updated_at: new Date()
        }
      ], { onConflict: 'user_id' })
      .select()
      .single();

    if (error) throw error;
    res.status(200).json({ message: 'Profile updated successfully', profile: data });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// Browse all editors (Paginated & Cached)
router.get('/', withCache('profiles_list'), async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const from = (page - 1) * limit;
    const to = from + limit - 1;

    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .not('skills', 'is', null) // only show those who have set up their profile
      .range(from, to);

    if (error) throw error;
    res.json(data || []);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch editors' });
  }
});

module.exports = router;
