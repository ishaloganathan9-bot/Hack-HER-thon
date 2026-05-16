const pool = require('../config/db');

const getUsers = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, name, city, state, bio, skills, badge_level, is_mentor, vouch_count
       FROM users 
       WHERE id != $1
       ORDER BY vouch_count DESC`,
      [req.user.id]
    );
    res.json({ success: true, users: result.rows });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const sendRequest = async (req, res) => {
  try {
    const { to_id } = req.body;
    const existing = await pool.query(
      `SELECT * FROM partners WHERE from_id = $1 AND to_id = $2`,
      [req.user.id, to_id]
    );
    if (existing.rows.length > 0) {
      return res.status(400).json({ success: false, message: 'Request already sent' });
    }
    const result = await pool.query(
      `INSERT INTO partners (from_id, to_id, status, created_at)
       VALUES ($1, $2, 'pending', NOW())
       RETURNING *`,
      [req.user.id, to_id]
    );
    res.status(201).json({ success: true, partner: result.rows[0] });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const getRequests = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT p.id, p.status, p.created_at,
       u.name as from_name, u.city, u.state, u.skills
       FROM partners p
       JOIN users u ON p.from_id = u.id
       WHERE p.to_id = $1 AND p.status = 'pending'
       ORDER BY p.created_at DESC`,
      [req.user.id]
    );
    res.json({ success: true, requests: result.rows });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// GET my accepted partners — includes email
const getMyPartners = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT u.id, u.name, u.city, u.state, u.skills, u.badge_level, u.email, p.created_at
       FROM partners p
       JOIN users u ON (
         (p.from_id = $1 AND p.to_id = u.id)
         OR
         (p.to_id = $1 AND p.from_id = u.id)
       )
       WHERE p.status = 'accepted'
       ORDER BY p.created_at DESC`,
      [req.user.id]
    );
    res.json({ success: true, partners: result.rows });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const acceptRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await pool.query(
      `SELECT * FROM partners WHERE id = $1`, [id]
    );
    if (existing.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Request not found' });
    }
    const result = await pool.query(
      `UPDATE partners SET status = 'accepted' WHERE id = $1 RETURNING *`, [id]
    );
    const from_user = await pool.query(
      `SELECT name FROM users WHERE id = $1`, [existing.rows[0].from_id]
    );
    const to_user = await pool.query(
      `SELECT name FROM users WHERE id = $1`, [existing.rows[0].to_id]
    );
    await pool.query(
      `INSERT INTO feed (user_id, type, message, related_name, congratulations)
       VALUES ($1, 'partnership', $2, $3, 0)`,
      [
        existing.rows[0].to_id,
        `🤝 ${to_user.rows[0].name} and ${from_user.rows[0].name} are now Business Partners on Elevatia!`,
        from_user.rows[0].name
      ]
    );
    res.json({ success: true, partner: result.rows[0] });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const declineRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      `UPDATE partners SET status = 'declined' WHERE id = $1 RETURNING *`, [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Request not found' });
    }
    res.json({ success: true, message: 'Request declined' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { getUsers, sendRequest, getRequests, getMyPartners, acceptRequest, declineRequest };