const express = require('express');
const { pool: pgPool, initPostgres } = require('./db/postgres');
// const { initMySQL, getPool: getMySQLPool } = require('./db/mysql');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.get('/', (req, res) => {
  res.json({ message: 'Hello, World!' });
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.post('/echo', (req, res) => {
  res.json({ received: req.body });
});

// PostgreSQL routes
app.get('/pg/users', async (req, res) => {
  try {
    const { rows } = await pgPool.query('SELECT * FROM users ORDER BY id');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/pg/users/:id', async (req, res) => {
  try {
    const { rows } = await pgPool.query('SELECT * FROM users WHERE id = $1', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ error: 'User not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


async function start() {
  await initPostgres();
  // await initMySQL();
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
