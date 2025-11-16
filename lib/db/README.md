# Drizzle ORM 配置说明

本项目已集成 Drizzle ORM 用于数据库操作。

## 环境变量配置

请在 `.env.local` 文件中添加以下环境变量：

```env
# Supabase 配置
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key

# 数据库连接 URL (用于 Drizzle ORM)
# 格式: postgresql://postgres:[YOUR-PASSWORD]@[HOST]:[PORT]/[DATABASE]
# 可以从 Supabase 项目设置 -> Database -> Connection string 中获取
DATABASE_URL=postgresql://postgres:your-password@db.your-project.supabase.co:5432/postgres
```

### 如何获取 DATABASE_URL

1. 登录 Supabase 控制台
2. 选择你的项目
3. 进入 Project Settings -> Database
4. 找到 Connection string -> URI
5. 复制连接字符串并替换密码

## 目录结构

```
lib/db/
├── schema.ts      # 数据库表结构定义
├── drizzle.ts     # Drizzle 客户端实例
├── index.ts       # 导出文件
└── README.md      # 本文档
```

## 使用方法

### 1. 定义表结构

在 `lib/db/schema.ts` 中定义你的表结构：

```typescript
import { pgTable, serial, text, timestamp, varchar } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});
```

### 2. 生成迁移文件

```bash
pnpm db:generate
```

### 3. 推送到数据库

有两种方式：

**方式 1: 使用 push (开发环境推荐)**
```bash
pnpm db:push
```

**方式 2: 使用 migrate (生产环境推荐)**
```bash
pnpm db:migrate
```

### 4. 在代码中使用

```typescript
import { db } from "@/lib/db/drizzle";
import { users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

// 查询所有用户
const allUsers = await db.select().from(users);

// 查询单个用户
const user = await db.select().from(users).where(eq(users.id, 1));

// 插入用户
const newUser = await db.insert(users).values({
  name: "John Doe",
  email: "john@example.com",
}).returning();

// 更新用户
await db.update(users)
  .set({ name: "Jane Doe" })
  .where(eq(users.id, 1));

// 删除用户
await db.delete(users).where(eq(users.id, 1));
```

## 可用命令

- `pnpm db:generate` - 根据 schema 生成迁移文件
- `pnpm db:migrate` - 执行迁移
- `pnpm db:push` - 直接推送 schema 到数据库（跳过迁移）
- `pnpm db:studio` - 启动 Drizzle Studio 可视化数据库管理工具

## Drizzle Studio

运行 `pnpm db:studio` 可以启动一个可视化的数据库管理界面，默认在 `https://local.drizzle.studio` 打开。

## 注意事项

1. 确保 `.env.local` 文件中的 `DATABASE_URL` 正确配置
2. 不要将 `.env.local` 文件提交到版本控制
3. 在生产环境使用 `db:migrate`，在开发环境可以使用 `db:push`
4. 所有的表结构定义都应该在 `lib/db/schema.ts` 中

## 参考资料

- [Drizzle ORM 官方文档](https://orm.drizzle.team/)
- [Drizzle with Supabase 教程](https://orm.drizzle.team/docs/tutorials/drizzle-with-supabase)
- [Drizzle Kit 文档](https://orm.drizzle.team/kit-docs/overview)

