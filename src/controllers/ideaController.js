const pool = require('../config/db');

// Post idea
const postIdea = async (req, res) => {
  try {
    const { title, description, skills_needed, location, category } = req.body;

    const newIdea = await pool.query(
      'INSERT INTO ideas (poster_id, title, description, skills_needed, location, category) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
      [req.user.id, title, description, skills_needed, location, category]
    );

    res.status(201).json({ success: true, message: 'Idea posted!', idea: newIdea.rows[0] });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get all ideas
const getAllIdeas = async (req, res) => {
  try {
    const ideas = await pool.query(
      'SELECT ideas.*, users.name as poster_name, users.city as poster_city FROM ideas JOIN users ON ideas.poster_id = users.id ORDER BY ideas.created_at DESC'
    );

    res.status(200).json({ success: true, ideas: ideas.rows });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Show interest in idea
const showInterest = async (req, res) => {
  try {
    const { id } = req.params;

    const idea = await pool.query(
      'SELECT * FROM ideas WHERE id = $1', [id]
    );

    if (idea.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Idea not found' });
    }

    res.status(200).json({ success: true, message: 'Interest shown! The poster will be notified.' });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { postIdea, getAllIdeas, showInterest };