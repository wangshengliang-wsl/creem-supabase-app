# Drizzle ORM 集成完成 ✅

本项目已成功集成 Drizzle ORM，用于与 Supabase PostgreSQL 数据库交互。

## 📦 已安装的依赖

- `drizzle-orm` - Drizzle ORM 核心库
- `postgres` - PostgreSQL 客户端
- `drizzle-kit` - Drizzle 开发工具（devDependency）

## 📁 创建的文件

```
项目根目录/
├── drizzle.config.ts           # Drizzle 配置文件
├── lib/db/
│   ├── schema.ts               # 数据库表结构定义（空模板）
│   ├── drizzle.ts              # Drizzle 客户端实例
│   ├── index.ts                # 导出文件
│   ├── example.ts              # 使用示例代码
│   └── README.md               # 详细使用文档
└── DRIZZLE_SETUP.md            # 本文档
```

## ⚙️ 配置步骤

### 1. 配置环境变量

在 `.env.local` 文件中添加数据库连接字符串：

```env
DATABASE_URL=postgresql://postgres:[YOUR-PASSWORD]@db.your-project.supabase.co:5432/postgres
```

**如何获取 DATABASE_URL：**

1. 登录 [Supabase Dashboard](https://app.supabase.com)
2. 选择你的项目
3. 进入 **Project Settings** → **Database**
4. 找到 **Connection string** → **URI**
5. 复制连接字符串并替换 `[YOUR-PASSWORD]` 为你的数据库密码

### 2. 定义数据库表结构

编辑 `lib/db/schema.ts` 文件，定义你的表结构。例如：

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

### 3. 推送到数据库

定义好表结构后，运行以下命令将 schema 推送到数据库：

```bash
pnpm db:push
```

或者生成迁移文件后再执行：

```bash
pnpm db:generate
pnpm db:migrate
```

## 🚀 可用命令

| 命令 | 说明 |
|------|------|
| `pnpm db:generate` | 根据 schema 生成迁移文件 |
| `pnpm db:migrate` | 执行数据库迁移 |
| `pnpm db:push` | 直接推送 schema 到数据库（开发环境推荐） |
| `pnpm db:studio` | 启动 Drizzle Studio 可视化管理工具 |

## 💡 使用示例

### 在 Server Component 中使用

```typescript
// app/users/page.tsx
import { db } from "@/lib/db/drizzle";
import { users } from "@/lib/db/schema";

export default async function UsersPage() {
  const allUsers = await db.select().from(users);

  return (
    <div>
      <h1>用户列表</h1>
      <ul>
        {allUsers.map((user) => (
          <li key={user.id}>
            {user.name} - {user.email}
          </li>
        ))}
      </ul>
    </div>
  );
}
```

### 在 API Route 中使用

```typescript
// app/api/users/route.ts
import { NextResponse } from "next/server";
import { db } from "@/lib/db/drizzle";
import { users } from "@/lib/db/schema";

export async function GET() {
  try {
    const allUsers = await db.select().from(users);
    return NextResponse.json(allUsers);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch users" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const data = await request.json();
    const newUser = await db.insert(users).values(data).returning();
    return NextResponse.json(newUser[0]);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to create user" },
      { status: 500 }
    );
  }
}
```

### 常用查询操作

```typescript
import { db } from "@/lib/db/drizzle";
import { users } from "@/lib/db/schema";
import { eq, and, or, like, gt } from "drizzle-orm";

// 查询所有
const allUsers = await db.select().from(users);

// 条件查询
const user = await db.select().from(users).where(eq(users.id, 1));

// 插入
const newUser = await db.insert(users).values({
  name: "张三",
  email: "zhangsan@example.com",
}).returning();

// 更新
await db.update(users)
  .set({ name: "李四" })
  .where(eq(users.id, 1));

// 删除
await db.delete(users).where(eq(users.id, 1));

// 复杂查询
const results = await db.select()
  .from(users)
  .where(
    and(
      like(users.name, "%张%"),
      gt(users.id, 10)
    )
  )
  .limit(10);
```

## 🔧 Drizzle Studio

运行以下命令启动可视化数据库管理工具：

```bash
pnpm db:studio
```

这将在浏览器中打开 Drizzle Studio，你可以：
- 查看所有表和数据
- 执行 SQL 查询
- 编辑数据
- 查看表关系

## 📚 更多资源

- **详细使用文档**: `lib/db/README.md`
- **使用示例代码**: `lib/db/example.ts`
- [Drizzle ORM 官方文档](https://orm.drizzle.team/)
- [Drizzle with Supabase 教程](https://orm.drizzle.team/docs/tutorials/drizzle-with-supabase)
- [Drizzle Kit 文档](https://orm.drizzle.team/kit-docs/overview)

## ⚠️ 注意事项

1. **环境变量**: 确保 `.env.local` 中的 `DATABASE_URL` 配置正确
2. **不要提交敏感信息**: `.env.local` 已在 `.gitignore` 中
3. **开发 vs 生产**:
   - 开发环境：使用 `pnpm db:push` 快速迭代
   - 生产环境：使用 `pnpm db:generate` + `pnpm db:migrate` 进行版本控制
4. **Supabase Auth**: Drizzle ORM 与 Supabase Auth 可以共存，继续使用 `@supabase/ssr` 处理认证

## ✅ 下一步

1. 在 `.env.local` 中配置 `DATABASE_URL`
2. 在 `lib/db/schema.ts` 中定义你的表结构
3. 运行 `pnpm db:push` 将表结构推送到数据库
4. 开始在你的应用中使用 Drizzle ORM！

---

如有问题，请参考 `lib/db/README.md` 或查阅官方文档。

