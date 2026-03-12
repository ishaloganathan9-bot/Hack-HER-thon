const pool = require('../config/db');

// GET profile
const getProfile = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, name, email, phone_no, dob, 
       EXTRACT(YEAR FROM AGE(dob)) AS age,
       city, state, bio, skills, badge_level, 
       is_mentor, vouch_count, order_count
       FROM users WHERE id = $1`,
      [req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.json({ success: true, profile: result.rows[0] });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// PUT update profile
const updateProfile = async (req, res) => {
  try {
    const { name, phone_no, dob, city, state, bio, skills, is_mentor } = req.body;

    const result = await pool.query(
      `UPDATE users 
       SET name = COALESCE($1, name),
           phone_no = COALESCE($2, phone_no),
           dob = COALESCE($3, dob),
           city = COALESCE($4, city),
           state = COALESCE($5, state),
           bio = COALESCE($6, bio),
           skills = COALESCE($7, skills),
           is_mentor = COALESCE($8, is_mentor)
       WHERE id = $9
       RETURNING id, name, email, phone_no, dob,
       EXTRACT(YEAR FROM AGE(dob)) AS age,
       city, state, bio, skills, badge_level, is_mentor`,
      [name, phone_no, dob, city, state, bio, skills, is_mentor, req.user.id]
    );

    res.json({ success: true, profile: result.rows[0] });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { getProfile, updateProfile };