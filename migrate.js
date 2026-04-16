const mysql = require('C:/RmBackend/node_modules/mysql2/promise');
require('C:/RmBackend/node_modules/dotenv').config({ path: 'C:/RmBackend/.env' });

async function run() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'rm_tawssil'
  });
  
  try {
    const [rows] = await connection.query("SHOW COLUMNS FROM deliveries LIKE 'voyage_id'");
    if (rows.length === 0) {
      await connection.query("ALTER TABLE deliveries ADD COLUMN voyage_id VARCHAR(36) DEFAULT NULL");
      console.log('Added voyage_id to deliveries');
    } else {
      console.log('voyage_id already exists');
    }
  } catch(e) {
    console.error(e);
  } finally {
    connection.end();
  }
}
run();
