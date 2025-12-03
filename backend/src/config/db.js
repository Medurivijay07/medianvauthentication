const { Pool } = require("pg");
const dotenv = require("dotenv");

dotenv.config();

const pool = new Pool({
  host: process.env.PG_HOST,
  port: process.env.PG_PORT,
  user: process.env.PG_USER,
  password: process.env.PG_PASSWORD,
  database: process.env.PG_DATABASE
});

pool.on("connect", () => {
  console.log("🚀 Connected to Local PostgreSQL");
});

pool.on("error", (err) => {
  console.error("❌ PostgreSQL Error:", err.message);
});

module.exports = pool;
