// src/lib/db.ts
import mysql, { PoolOptions, QueryError, RowDataPacket, OkPacket, ResultSetHeader } from "mysql2";

type QueryResult = RowDataPacket[] | RowDataPacket[][] | OkPacket | OkPacket[] | ResultSetHeader;

const poolConfig: PoolOptions = {
  host:              process.env.DB_HOST     || "127.0.0.1",
  user:              process.env.DB_USER     || "root",
  password:          process.env.DB_PASSWORD || "",
  database:          process.env.DB_NAME     || "elearning_platform",
  waitForConnections: true,
  connectionLimit:   10,
};

const pool = mysql.createPool(poolConfig);

export { pool };

export const query = <T extends QueryResult>(sql: string, params: unknown[] = []): Promise<T> =>
  new Promise((resolve, reject) =>
    pool.query(sql, params, (err: QueryError | null, results: QueryResult) =>
      err ? reject(err) : resolve(results as T)
    )
  );