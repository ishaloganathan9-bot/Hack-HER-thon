const pool = require('../config/db');

// POST new idea
const postIdea = async (req, res) => {
  try {
    const { title, description, category } = req.body;

    // get user name
    const user = await pool.query(
      `SELECT name FROM users WHERE id = $1`,
      [req.user.id]
    );

    const result = await pool.query(
      `INSERT INTO ideas (poster_id, poster_name, title, description, category, created_at)
       VALUES ($1, $2, $3, $4, $5, NOW())
       RETURNING *`,
      [req.user.id, user.rows[0].name, title, description, category]
    );

    // auto post to feed
    await pool.query(
      `INSERT INTO feed (user_id, type, message, extra_details, congratulations)
       VALUES ($1, 'idea_posted', $2, $3, 0)`,
      [
        req.user.id,
        `💡 ${user.rows[0].name} just posted a new idea on Elevatia!`,
        `Idea: ${title} | Category: ${category}`
      ]
    );

    res.status(201).json({ success: true, idea: result.rows[0] });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// GET all ideas
const getIdeas = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT i.id, i.title, i.description, i.category,
       i.poster_name, i.created_at,
       u.name as posted_by, u.city, u.state
       FROM ideas i
       JOIN users u ON i.poster_id = u.id
       ORDER BY i.created_at DESC`
    );

    res.json({ success: true, ideas: result.rows });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// POST interest in an idea
const expressInterest = async (req, res) => {
  try {
    const { id } = req.params;

    const idea = await pool.query(
      `SELECT * FROM ideas WHERE id = $1`,
      [id]
    );

    if (idea.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Idea not found' });
    }

    const user = await pool.query(
      `SELECT name FROM users WHERE id = $1`,
      [req.user.id]
    );

    res.json({ 
      success: true, 
      message: `Interest expressed by ${user.rows[0].name}` 
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { postIdea, getIdeas, expressInterest };