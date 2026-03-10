const pool = require('../config/db');

// Get profile
const getProfile = async (req, res) => {
  try {
    const user = await pool.query(
      'SELECT id, name, email, city, state, bio, skills, looking_for, badge_level, is_mentor, vouch_count, order_count, photo_url FROM users WHERE id = $1',
      [req.user.id]
    );

    if (user.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.status(200).json({ success: true, user: user.rows[0] });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Update profile
const updateProfile = async (req, res) => {
  try {
    const { name, city, state, bio, skills, looking_for, is_mentor } = req.body;

    const updatedUser = await pool.query(
      'UPDATE users SET name=$1, city=$2, state=$3, bio=$4, skills=$5, looking_for=$6, is_mentor=$7 WHERE id=$8 RETURNING id, name, email, city, state, bio, skills, looking_for, badge_level, is_mentor',
      [name, city, state, bio, skills, looking_for, is_mentor, req.user.id]
    );

    res.status(200).json({ success: true, message: 'Profile updated!', user: updatedUser.rows[0] });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getProfile, updateProfile };