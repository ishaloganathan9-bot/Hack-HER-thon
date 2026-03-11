const pool = require('../config/db');

// Get all feed posts
const getFeed = async (req, res) => {
  try {
    const feed = await pool.query(
      'SELECT feed.*, users.name as user_name, users.photo_url as user_photo FROM feed JOIN users ON feed.user_id = users.id ORDER BY feed.created_at DESC'
    );

    res.status(200).json({ success: true, feed: feed.rows });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Congratulate a post
const congratulate = async (req, res) => {
  try {
    const { id } = req.params;

    const post = await pool.query(
      'UPDATE feed SET congratulations = congratulations + 1 WHERE id = $1 RETURNING *',
      [id]
    );

    if (post.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    res.status(200).json({ success: true, message: 'Congratulations sent!', post: post.rows[0] });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getFeed, congratulate };