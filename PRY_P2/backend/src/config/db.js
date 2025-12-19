import sql from "mssql";

const config = {
  user: "sa",
  password: "123",
  server: "localhost",
  database: "gestion_usuarios",
  port: 1433,
  options: {
    encrypt: false,
    trustServerCertificate: true
  }
};

export const pool = await sql.connect(config);
