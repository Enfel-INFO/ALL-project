// src/lib/db.ts
import mysql, { PoolOptions } from "mysql2";

const poolConfig: PoolOptions = {
  host: process.env.DB_HOST || "127.0.0.1",
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "elearning_platform_l3",
  waitForConnections: true,
  connectionLimit: 10,
};

const pool = mysql.createPool(poolConfig);

export { pool };

export const query = <T extends any[]>(sql: string, params: unknown[] = []): Promise<T> =>
  new Promise((resolve, reject) =>
    pool.query(sql, params, (err, results) =>
      err ? reject(err) : resolve(results as T)
    )
  );