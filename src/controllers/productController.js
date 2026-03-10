const pool = require('../config/db');

// Add product
const addProduct = async (req, res) => {
  try {
    const { name, description, price, category, photo_url } = req.body;

    const newProduct = await pool.query(
      'INSERT INTO products (seller_id, name, description, price, category, photo_url) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
      [req.user.id, name, description, price, category, photo_url]
    );

    res.status(201).json({ success: true, message: 'Product added!', product: newProduct.rows[0] });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get all products
const getAllProducts = async (req, res) => {
  try {
    const products = await pool.query(
      'SELECT products.*, users.name as seller_name, users.city as seller_city FROM products JOIN users ON products.seller_id = users.id ORDER BY products.created_at DESC'
    );

    res.status(200).json({ success: true, products: products.rows });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get my products
const getMyProducts = async (req, res) => {
  try {
    const products = await pool.query(
      'SELECT * FROM products WHERE seller_id = $1 ORDER BY created_at DESC',
      [req.user.id]
    );

    res.status(200).json({ success: true, products: products.rows });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Mark as sold
const markAsSold = async (req, res) => {
  try {
    const { id } = req.params;

    const product = await pool.query(
      'UPDATE products SET status = $1 WHERE id = $2 AND seller_id = $3 RETURNING *',
      ['sold', id, req.user.id]
    );

    if (product.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    res.status(200).json({ success: true, message: 'Product marked as sold!', product: product.rows[0] });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { addProduct, getAllProducts, getMyProducts, markAsSold };