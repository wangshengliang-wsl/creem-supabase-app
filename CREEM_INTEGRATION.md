# Creem 支付集成说明

本项目已成功集成 Creem 支付系统，支持订阅和一次性支付两种模式。

## ✅ 已完成的工作

### 1. 数据库表结构（Drizzle ORM）

已创建以下数据库表：

- **customers** - 客户信息表
- **checkouts** - 支付会话表
- **orders** - 订单信息表
- **subscriptions** - 订阅信息表

所有表结构定义在 `lib/db/schema.ts` 中。

### 2. 前端页面

- **价格展示页面**: `/app/protected/page.tsx`
  - 展示两个产品卡片（订阅模式和一次性支付）
  - 点击购买按钮发起支付流程

- **支付成功页面**: `/app/protected/payment-success/page.tsx`
  - 显示支付结果和订单详情
  - 从 URL 参数中获取支付信息

### 3. API 接口

- **POST /api/checkout** - 创建支付会话
  - 调用 Creem API 创建 checkout session
  - 保存 checkout 信息到数据库
  - 返回支付链接给前端

### 4. UI 组件

- **PricingCard** (`components/pricing-card.tsx`)
  - 价格卡片组件
  - 处理购买按钮点击事件
  - 显示加载状态

## ⚙️ 环境变量配置

**重要：请在 `.env.local` 文件中添加以下环境变量：**

```env
# Supabase 配置（应该已经存在）
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key

# 数据库连接 URL（用于 Drizzle ORM）
DATABASE_URL=postgresql://postgres:your-password@db.your-project.supabase.co:5432/postgres

# Creem API 配置
CREEM_API_KEY=your-creem-test-api-key

# 网站 URL（用于支付成功回调）
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

### 如何获取 Creem API Key

1. 登录 [Creem Dashboard](https://creem.io/dashboard)
2. 进入 Settings → API Keys
3. 复制 **Test Mode API Key**（因为我们使用测试环境）
4. 将 API Key 粘贴到 `.env.local` 中

## 🗄️ 数据库设置

### 1. 推送数据库表结构

运行以下命令将表结构推送到 Supabase 数据库：

```bash
pnpm db:push
```

或者使用迁移方式（推荐用于生产环境）：

```bash
pnpm db:generate
pnpm db:migrate
```

### 2. 验证表创建

可以通过以下方式验证表是否创建成功：

- 在 Supabase Dashboard 中查看 Database → Tables
- 或运行 `pnpm db:studio` 启动 Drizzle Studio 查看

## 🚀 使用流程

### 用户支付流程

1. 用户访问 `/protected` 页面
2. 查看两个产品卡片（订阅/一次性支付）
3. 点击"立即购买"按钮
4. 前端调用 `/api/checkout` 创建支付会话
5. 后端调用 Creem API 获取支付链接
6. 后端保存 checkout 信息到数据库
7. 前端跳转到 Creem 支付页面
8. 用户完成支付
9. Creem 重定向用户到 `/protected/payment-success`
10. 显示支付成功页面和订单信息

### 技术流程

```
用户点击购买
    ↓
前端 (PricingCard)
    ↓
POST /api/checkout
    ↓
验证用户身份 (Supabase Auth)
    ↓
调用 Creem API
    ↓
保存到数据库 (Drizzle)
    ↓
返回 checkout_url
    ↓
前端跳转到支付页面
    ↓
用户完成支付
    ↓
Creem 回调 success_url
    ↓
显示支付成功页面
```

## 📦 产品信息

### 订阅模式产品
- **名称**: Subscription Test
- **Product ID**: `prod_1HIs6NA3cea1ajFAbnIenB`
- **价格**: $20 USD / 月
- **类型**: 订阅（recurring）

### 一次性支付产品
- **名称**: Lifetime Test
- **Product ID**: `prod_4DyrEtGeouJt82CR7tMiYx`
- **价格**: $20 USD
- **类型**: 一次性（onetime）

## 🔧 API 端点

### Creem API（测试环境）
- **Base URL**: `https://test-api.creem.io`
- **创建 Checkout**: `POST /v1/checkouts`

### 项目 API
- **创建支付会话**: `POST /api/checkout`
  - 请求体: `{ product_id: string }`
  - 响应: `{ checkout_url: string, checkout_id: string, request_id: string }`

## 📝 数据库表说明

### customers 表
存储客户基本信息，使用 Creem 的 customer ID 作为主键。

### checkouts 表
存储每次支付会话的信息，包括：
- checkout ID
- 产品 ID
- 支付链接
- 状态（pending/processing/completed）
- 元数据（用户 ID、邮箱等）

### orders 表
存储订单信息，包括：
- 订单 ID
- 金额信息（总额、税额、折扣等）
- 订单状态（pending/paid）
- 订单类型（recurring/onetime）

### subscriptions 表
存储订阅信息，包括：
- 订阅 ID
- 订阅状态
- 下次扣款日期
- 当前周期信息

## ⚠️ 注意事项

1. **测试环境**: 当前使用 Creem 测试环境，所有交易都是测试交易
2. **API Key**: 确保使用测试环境的 API Key
3. **数据库**: 运行 `pnpm db:push` 前确保 DATABASE_URL 配置正确
4. **认证**: 支付功能需要用户登录，未登录用户会被重定向到登录页
5. **Webhook**: 当前未实现 webhook 回调，仅实现了基本的支付跳转流程

## 🔜 后续扩展

如果需要完整的支付系统，可以考虑添加：

1. **Webhook 处理**
   - 接收 Creem 的支付状态通知
   - 自动更新数据库中的订单状态
   - 处理订阅续费、取消等事件

2. **订单管理页面**
   - 显示用户的所有订单
   - 查看订阅状态
   - 管理订阅（取消、恢复等）

3. **支付验证**
   - 验证 Creem 返回的签名
   - 确保支付数据的真实性

4. **错误处理**
   - 支付失败页面
   - 更详细的错误提示
   - 重试机制

## 📚 相关文档

- [Creem API 文档](https://docs.creem.io)
- [Drizzle ORM 文档](https://orm.drizzle.team)
- [Supabase 文档](https://supabase.com/docs)
- 项目内文档：
  - `DRIZZLE_SETUP.md` - Drizzle ORM 配置说明
  - `lib/db/README.md` - 数据库使用文档
  - `docs/creem-api.md` - Creem API 参考

## 🐛 故障排查

### 支付按钮点击无反应
- 检查浏览器控制台是否有错误
- 确认 API Key 是否正确配置
- 检查网络请求是否成功

### 数据库连接失败
- 确认 DATABASE_URL 配置正确
- 检查 Supabase 数据库是否可访问
- 运行 `pnpm db:push` 确保表已创建

### API 返回 401 错误
- 确认用户已登录
- 检查 Supabase Auth 配置

### API 返回 500 错误
- 检查服务器日志
- 确认 CREEM_API_KEY 已设置
- 验证 Creem API 是否可访问

---

如有问题，请查看相关文档或联系技术支持。

