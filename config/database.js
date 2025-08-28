const mysql = require("mysql2");
require("dotenv").config();

const connection = mysql.createConnection({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "myapp_db",
});

connection.connect((err) => {
  if (err) {
    console.error("error not working", err);
    return;
  }
  console.log("connection is working 200ok");
});

module.exports = connection;
