# ⚠️ 环境变量配置必读

## 🔴 重要提醒

在运行项目之前，您需要在 `.env.local` 文件中配置以下环境变量：

```env
# 1. Supabase 配置（应该已经存在）
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key

# 2. 数据库连接 URL（用于 Drizzle ORM）
DATABASE_URL=postgresql://postgres:your-password@db.your-project.supabase.co:5432/postgres

# 3. Creem API Key（测试环境）⭐ 新增
CREEM_API_KEY=your-creem-test-api-key

# 4. 网站 URL（用于支付回调）⭐ 新增
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

## 📝 配置步骤

### 1. 获取 Creem API Key

1. 访问 [Creem Dashboard](https://creem.io/dashboard)
2. 登录您的账户
3. 进入 **Settings** → **API Keys**
4. 复制 **Test Mode API Key**
5. 粘贴到 `.env.local` 的 `CREEM_API_KEY`

### 2. 配置数据库 URL

从 Supabase Dashboard 获取：
1. 进入 **Project Settings** → **Database**
2. 找到 **Connection string** → **URI**
3. 复制并替换密码
4. 粘贴到 `.env.local` 的 `DATABASE_URL`

### 3. 设置网站 URL

- 开发环境：`http://localhost:3000`
- 生产环境：您的实际域名（如 `https://yourdomain.com`）

## 🗄️ 推送数据库表结构

配置好环境变量后，运行以下命令创建数据库表：

```bash
pnpm db:push
```

## ✅ 验证配置

配置完成后，您可以：

1. 启动开发服务器：`pnpm dev`
2. 访问 `/protected` 页面
3. 查看两个价格卡片
4. 点击"立即购买"测试支付流程

## 📚 详细文档

- **Creem 集成说明**: `CREEM_INTEGRATION.md`
- **Drizzle 配置说明**: `DRIZZLE_SETUP.md`
- **数据库使用文档**: `lib/db/README.md`

---

配置完成后，请删除此文件。

