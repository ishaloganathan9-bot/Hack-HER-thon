const pool = require('../config/db');

// GET all upcoming festivals
const getFestivals = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT * FROM festivals 
       WHERE festival_date >= CURRENT_DATE 
       ORDER BY festival_date ASC`
    );

    res.json({ success: true, festivals: result.rows });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// GET upcoming festivals within 30 days - for home page alert
const getUpcomingAlerts = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT *, 
       (festival_date - CURRENT_DATE) AS days_left
       FROM festivals 
       WHERE festival_date >= CURRENT_DATE 
       AND festival_date <= CURRENT_DATE + INTERVAL '30 days'
       ORDER BY festival_date ASC`
    );

    res.json({ success: true, alerts: result.rows });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// GET all festivals - for calendar view
const getCalendar = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, name, festival_date, description, alert_message,
       (festival_date - CURRENT_DATE) AS days_left
       FROM festivals 
       ORDER BY festival_date ASC`
    );

    res.json({ success: true, calendar: result.rows });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// POST add new festival - admin only
const addFestival = async (req, res) => {
  try {
    const { name, festival_date, description, alert_message } = req.body;

    const result = await pool.query(
      `INSERT INTO festivals (name, festival_date, description, alert_message)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [name, festival_date, description, alert_message]
    );

    res.status(201).json({ success: true, festival: result.rows[0] });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { getFestivals, getUpcomingAlerts, getCalendar, addFestival };