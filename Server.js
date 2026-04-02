const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const multer = require('multer');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));
app.use('/uploads', express.static('uploads'));

// File upload configuration
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/')
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + '-' + file.originalname)
  }
});

const upload = multer({ storage: storage });

// Database setup
const db = new sqlite3.Database('./rensell.db', (err) => {
  if (err) {
    console.error('Error opening database:', err.message);
  } else {
    console.log('Connected to SQLite database.');
    initializeDatabase();
  }
});

function initializeDatabase() {
  // Create items table
  db.run(`CREATE TABLE IF NOT EXISTS items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    price REAL NOT NULL,
    category TEXT NOT NULL,
    transaction_type TEXT NOT NULL,
    condition TEXT,
    contact_info TEXT,
    image_path TEXT,
    seller_name TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // Create users table
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // Insert sample data
  const sampleItems = [
    {
      title: 'Wireless Headphones',
      description: 'Brand new, excellent sound quality',
      price: 600,
      category: 'electronics',
      transaction_type: 'sale',
      condition: 'new',
      contact_info: 'om@example.com',
      image_path: 'boath.jpg',
      seller_name: 'Om'
    },
    {
      title: 'Study Table',
      description: 'Wooden study table in good condition',
      price: 1200,
      category: 'furniture',
      transaction_type: 'sale',
      condition: 'good',
      contact_info: 'virat@example.com',
      image_path: 'ChuTable.jpg',
      seller_name: 'Virat Kohli'
    },
    {
      title: 'Atomic Habit',
      description: 'Build Yourself - self improvement book',
      price: 50,
      category: 'books',
      transaction_type: 'rent',
      condition: 'like-new',
      contact_info: 'pankaj@example.com',
      image_path: 'AH2.jpg',
      seller_name: 'Pankaj Shinde'
    }
  ];

  sampleItems.forEach(item => {
    db.get('SELECT * FROM items WHERE title = ?', [item.title], (err, row) => {
      if (err) return console.error(err);
      if (!row) {
        db.run(
          `INSERT INTO items (title, description, price, category, transaction_type, condition, contact_info, image_path, seller_name) 
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [item.title, item.description, item.price, item.category, item.transaction_type, item.condition, item.contact_info, item.image_path, item.seller_name]
        );
      }
    });
  });
}

// API Routes

// Get all items with optional filtering
app.get('/api/items', (req, res) => {
  const { category, transaction_type, min_price, max_price, condition } = req.query;
  
  let sql = `SELECT * FROM items WHERE 1=1`;
  const params = [];

  if (category) {
    sql += ` AND category = ?`;
    params.push(category);
  }

  if (transaction_type && transaction_type !== 'both') {
    sql += ` AND transaction_type = ?`;
    params.push(transaction_type);
  }

  if (min_price) {
    sql += ` AND price >= ?`;
    params.push(min_price);
  }

  if (max_price) {
    sql += ` AND price <= ?`;
    params.push(max_price);
  }

  if (condition) {
    sql += ` AND condition = ?`;
    params.push(condition);
  }

  sql += ` ORDER BY created_at DESC`;

  db.all(sql, params, (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

// Get single item by ID
app.get('/api/items/:id', (req, res) => {
  const { id } = req.params;
  
  db.get('SELECT * FROM items WHERE id = ?', [id], (err, row) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    if (!row) {
      res.status(404).json({ error: 'Item not found' });
      return;
    }
    res.json(row);
  });
});

// Create new item
app.post('/api/items', upload.single('image'), (req, res) => {
  const { title, description, price, category, transaction_type, condition, contact_info, seller_name } = req.body;
  const image_path = req.file ? req.file.filename : null;

  if (!title || !price || !category || !transaction_type) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  db.run(
    `INSERT INTO items (title, description, price, category, transaction_type, condition, contact_info, image_path, seller_name) 
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [title, description, price, category, transaction_type, condition, contact_info, image_path, seller_name],
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json({ 
        id: this.lastID,
        message: 'Item created successfully'
      });
    }
  );
});

// User registration
app.post('/api/register', (req, res) => {
  const { username, email, password } = req.body;

  if (!username || !email || !password) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  db.run(
    'INSERT INTO users (username, email, password) VALUES (?, ?, ?)',
    [username, email, password],
    function(err) {
      if (err) {
        if (err.message.includes('UNIQUE constraint failed')) {
          return res.status(400).json({ error: 'Username or email already exists' });
        }
        res.status(500).json({ error: err.message });
        return;
      }
      res.json({ 
        id: this.lastID,
        message: 'User registered successfully'
      });
    }
  );
});

// User login
app.post('/api/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  db.get(
    'SELECT * FROM users WHERE email = ? AND password = ?',
    [email, password],
    (err, row) => {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      if (!row) {
        return res.status(401).json({ error: 'Invalid email or password' });
      }
      res.json({ 
        id: row.id,
        username: row.username,
        email: row.email,
        message: 'Login successful'
      });
    }
  );
});

// Search items
app.get('/api/search', (req, res) => {
  const { q } = req.query;

  if (!q) {
    return res.status(400).json({ error: 'Search query is required' });
  }

  db.all(
    `SELECT * FROM items 
     WHERE title LIKE ? OR description LIKE ? OR category LIKE ?
     ORDER BY created_at DESC`,
    [`%${q}%`, `%${q}%`, `%${q}%`],
    (err, rows) => {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json(rows);
    }
  );
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});