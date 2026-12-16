const sql = require("mssql");

const instance = process.env.DB_INSTANCE;
const config = {
  server: process.env.DB_SERVER || "localhost",
  port: instance ? undefined : Number(process.env.DB_PORT || 1433),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  options: {
    encrypt: false,
    trustServerCertificate: true,
    ...(instance ? { instanceName: instance } : {})
  }
};

let poolPromise;
function getPool() {
  if (!poolPromise) {
    poolPromise = new sql.ConnectionPool(config).connect().catch(err => {
      poolPromise = null;
      throw err;
    });
  }
  return poolPromise;
}

// query("... WHERE id=@id", { id: 5 })
async function query(text, params = {}, transaction) {
  const request = transaction ? new sql.Request(transaction) : (await getPool()).request();
  for (const [name, value] of Object.entries(params)) request.input(name, value ?? null);
  return request.query(text);
}

// sends async errors to the error handler in server.js
const handle = fn => (req, res, next) => fn(req, res, next).catch(next);

module.exports = { sql, getPool, query, handle };
