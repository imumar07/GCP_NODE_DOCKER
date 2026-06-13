const mysql = require('mysql2/promise');

let pool;

async function initMySQL() {
  pool = mysql.createPool({
    host: process.env.MYSQL_HOST || 'localhost',
    port: process.env.MYSQL_PORT || 3306,
    user: process.env.MYSQL_USER || 'root',
    password: process.env.MYSQL_PASSWORD || 'root',
    database: process.env.MYSQL_DB || 'appdb',
    waitForConnections: true,
    connectionLimit: 10,
  });

  await pool.query(`
    CREATE TABLE IF NOT EXISTS products (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      price DECIMAL(10, 2) NOT NULL,
      stock INT DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  const [rows] = await pool.query('SELECT 1 FROM products LIMIT 1');
  if (rows.length === 0) {
    await pool.query(`
      INSERT INTO products (name, price, stock) VALUES
        ('Widget A', 9.99, 100),
        ('Widget B', 24.99, 50),
        ('Widget C', 4.49, 200)
    `);
    console.log('MySQL: seeded products table');
  }

  console.log('MySQL: connected and ready');
}

function getPool() {
  return pool;
}

module.exports = { initMySQL, getPool };
