const Fastify = require("fastify");
const mysql = require("mysql2/promise");

const app = Fastify({ logger: true });

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
});

app.get("/products", async () => {
  const [rows] = await pool.query("SELECT * FROM products");

  return {
    servedBy: process.env.HOSTNAME,
    totalRecords: rows.length,
    data: rows,
  };
});

const start = async () => {
  try {
    await app.listen({
      host: "0.0.0.0",
      port: 3000,
    });
    console.log("Server running on http://localhost:3000");
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

start();
