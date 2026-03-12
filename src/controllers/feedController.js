const pool = require('../config/db');

// GET feed - shows all activities
const getFeed = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT f.id, f.type, f.message, f.congratulations,
       f.related_name, f.extra_details, f.created_at,
       u.name as posted_by
       FROM feed f
       JOIN users u ON f.user_id = u.id
       ORDER BY f.created_at DESC
       LIMIT 50`
    );

    res.json({ success: true, feed: result.rows });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// POST congratulate a feed item
const congratulateFeed = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `UPDATE feed 
       SET congratulations = congratulations + 1 
       WHERE id = $1 
       RETURNING *`,
      [id]
    );

    res.json({ success: true, feed: result.rows[0] });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// AUTO POST to feed when first sale happens
const postFirstSale = async (req, res) => {
  try {
    const user = await pool.query(
      `SELECT name, order_count FROM users WHERE id = $1`,
      [req.user.id]
    );

    if (user.rows[0].order_count === 1) {
      await pool.query(
        `INSERT INTO feed (user_id, type, message, congratulations)
         VALUES ($1, 'first_sale', $2, 0)`,
        [req.user.id, `🎉 ${user.rows[0].name} just made their FIRST sale on Elevatia!`]
      );
    }

    res.json({ success: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// AUTO POST to feed when partnership is accepted
const postPartnership = async (req, res) => {
  try {
    const { partner_name, extra_details } = req.body;

    const user = await pool.query(
      `SELECT name FROM users WHERE id = $1`,
      [req.user.id]
    );

    await pool.query(
      `INSERT INTO feed (user_id, type, message, related_name, extra_details, congratulations)
       VALUES ($1, 'partnership', $2, $3, $4, 0)`,
      [
        req.user.id,
        `🤝 ${user.rows[0].name} and ${partner_name} are now Business Partners on Elevatia!`,
        partner_name,
        extra_details
      ]
    );

    res.json({ success: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// AUTO POST to feed when idea is posted
const postIdeaFeed = async (req, res) => {
  try {
    const { idea_title, category } = req.body;

    const user = await pool.query(
      `SELECT name FROM users WHERE id = $1`,
      [req.user.id]
    );

    await pool.query(
      `INSERT INTO feed (user_id, type, message, extra_details, congratulations)
       VALUES ($1, 'idea_posted', $2, $3, 0)`,
      [
        req.user.id,
        `💡 ${user.rows[0].name} just posted a new idea on Elevatia!`,
        `Idea: ${idea_title} | Category: ${category}`
      ]
    );

    res.json({ success: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// AUTO POST to feed when skill swap is accepted
const postSkillSwap = async (req, res) => {
  try {
    const { swap_partner_name, offer, need } = req.body;

    const user = await pool.query(
      `SELECT name FROM users WHERE id = $1`,
      [req.user.id]
    );

    await pool.query(
      `INSERT INTO feed (user_id, type, message, related_name, extra_details, congratulations)
       VALUES ($1, 'skill_swap', $2, $3, $4, 0)`,
      [
        req.user.id,
        `🔄 ${user.rows[0].name} and ${swap_partner_name} completed a Skill Swap!`,
        swap_partner_name,
        `Offered: ${offer} | Needed: ${need}`
      ]
    );

    res.json({ success: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// AUTO POST to feed when shop is set up
const postShopSetup = async (req, res) => {
  try {
    const user = await pool.query(
      `SELECT name FROM users WHERE id = $1`,
      [req.user.id]
    );

    await pool.query(
      `INSERT INTO feed (user_id, type, message, congratulations)
       VALUES ($1, 'shop_setup', $2, 0)`,
      [
        req.user.id,
        `🛍️ ${user.rows[0].name} just set up their Shop on Elevatia!`
      ]
    );

    res.json({ success: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = {
  getFeed,
  congratulateFeed,
  postFirstSale,
  postPartnership,
  postIdeaFeed,
  postSkillSwap,
  postShopSetup
};