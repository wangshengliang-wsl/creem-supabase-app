import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

// 检查环境变量
if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL 环境变量未设置");
}

// 创建 postgres 连接
const connectionString = process.env.DATABASE_URL;

// 用于查询的连接
const client = postgres(connectionString);

// 创建 Drizzle 实例
export const db = drizzle(client, { schema });

