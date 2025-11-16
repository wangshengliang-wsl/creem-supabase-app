# Creem Webhook 集成完成文档

## ✅ 已完成的功能

### 1. Webhook API 接口

**文件**: `app/api/payment/webhook/route.ts`

- ✅ 接收 Creem webhook 请求
- ✅ 验证 webhook 签名（使用 HMAC-SHA256）
- ✅ 处理多种事件类型：
  - `checkout.completed` - 支付完成
  - `subscription.active` - 订阅激活
  - `subscription.paid` - 订阅支付
  - `subscription.canceled` - 订阅取消
  - `subscription.expired` - 订阅过期
- ✅ 自动更新数据库订单状态
- ✅ 防止重复插入订单

### 2. 支付状态查询 API

**文件**: `app/api/payment/checkout-status/route.ts`

- ✅ 查询 Creem checkout 会话状态
- ✅ 用户身份验证
- ✅ 返回完整的支付信息

### 3. 支付成功页面

**文件**: `app/payment/success/page.tsx`

- ✅ Loading 状态显示
- ✅ 自动轮询支付状态（最多 5 次重试）
- ✅ 显示订单详情
- ✅ 支持多种状态：
  - Loading - 正在确认
  - Completed - 支付成功
  - Pending/Processing - 处理中
  - Failed - 失败
- ✅ 智能跳转逻辑

### 4. 支付失败页面

**文件**: `app/payment/fail/page.tsx`

- ✅ 友好的错误提示
- ✅ 根据错误类型显示不同图标和消息
- ✅ 常见问题和解决方案
- ✅ 重新购买和返回首页按钮

### 5. 更新的文件

- ✅ `app/api/checkout/route.ts` - 更新 success_url 指向新页面

## ⚙️ 环境变量配置

**请在 `.env.local` 文件中添加以下环境变量：**

```env
# Creem Webhook Secret（必需）
CREEM_WEBHOOK_SECRET=your-webhook-secret

# 其他已有的环境变量
CREEM_API_KEY=your-creem-test-api-key
NEXT_PUBLIC_SITE_URL=http://localhost:3000
DATABASE_URL=postgresql://...
```

### 如何获取 Webhook Secret

1. 登录 [Creem Dashboard](https://creem.io/dashboard)
2. 进入 **Developers** → **Webhooks**
3. 找到或创建 webhook 端点
4. 复制 **Webhook Secret**
5. 粘贴到 `.env.local` 中

## 🔗 Webhook 端点配置

### 开发环境

使用 ngrok 或类似工具创建公网隧道：

```bash
ngrok http 3000
```

然后在 Creem Dashboard 中配置 webhook URL：

```
https://your-ngrok-url.ngrok.io/api/payment/webhook
```

### 生产环境

在 Creem Dashboard 中配置生产环境的 webhook URL：

```
https://yourdomain.com/api/payment/webhook
```

## 📊 数据流程

### 支付流程

```
1. 用户点击购买
   ↓
2. 创建 checkout session
   ↓
3. 跳转到 Creem 支付页面
   ↓
4. 用户完成支付
   ↓
5. Creem 发送 webhook 到后端
   ↓
6. 后端验证签名并更新数据库
   ↓
7. Creem 重定向用户到 /payment/success
   ↓
8. 前端轮询检查支付状态
   ↓
9. 显示支付结果
```

### Webhook 处理流程

```
Creem 发送 webhook
   ↓
验证签名 (HMAC-SHA256)
   ↓
解析事件类型
   ↓
根据事件类型处理：
   ├─ checkout.completed → 更新 checkout、创建 order、创建 subscription
   ├─ subscription.active → 创建或更新 subscription
   ├─ subscription.paid → 更新 subscription 支付信息
   ├─ subscription.canceled → 标记 subscription 为已取消
   └─ subscription.expired → 更新 subscription 状态
   ↓
返回 200 OK
```

## 🧪 测试方法

### 1. 测试 Webhook 签名验证

```typescript
// 测试脚本
import * as crypto from 'crypto';

const payload = JSON.stringify({
  id: "evt_test",
  eventType: "checkout.completed",
  object: { /* ... */ }
});

const secret = "your-webhook-secret";
const signature = crypto
  .createHmac('sha256', secret)
  .update(payload)
  .digest('hex');

console.log('Signature:', signature);
```

### 2. 测试支付流程

1. 启动开发服务器：`pnpm dev`
2. 访问 `/protected` 页面
3. 点击"立即购买"
4. 使用测试卡号完成支付
5. 观察是否正确跳转到 `/payment/success`
6. 检查数据库是否正确更新

### 3. 测试 Webhook

在 Creem Dashboard 中可以手动触发测试 webhook：

1. 进入 **Developers** → **Webhooks**
2. 选择你的 webhook 端点
3. 点击 "Send test webhook"
4. 检查服务器日志

## 📝 Webhook 事件说明

### checkout.completed

支付会话完成时触发，包含：
- Checkout 信息
- Order 信息
- Customer 信息
- Subscription 信息（如果是订阅）

**处理逻辑**：
- 更新 checkout 状态为 completed
- 创建或更新 customer
- 创建 order（防重复）
- 创建 subscription（如果存在）

### subscription.active

新订阅创建时触发。

**处理逻辑**：
- 创建或更新 subscription
- 设置状态为 active

### subscription.paid

订阅支付成功时触发。

**处理逻辑**：
- 更新 subscription 支付信息
- 更新下次扣款日期

### subscription.canceled

订阅被取消时触发。

**处理逻辑**：
- 更新 subscription 状态为 canceled
- 记录取消时间

### subscription.expired

订阅过期时触发。

**处理逻辑**：
- 更新 subscription 状态

## 🔒 安全性

### 签名验证

所有 webhook 请求都必须通过签名验证：

```typescript
function verifySignature(payload: string, signature: string, secret: string): boolean {
  const computedSignature = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("hex");
  return computedSignature === signature;
}
```

### 防重复插入

使用数据库主键约束和查询检查防止重复插入订单：

```typescript
const existingOrder = await db
  .select()
  .from(orders)
  .where(eq(orders.id, data.order.id))
  .limit(1);

if (existingOrder.length === 0) {
  // 插入新订单
}
```

## 🐛 故障排查

### Webhook 未收到

1. 检查 webhook URL 是否正确配置
2. 确认服务器可以从公网访问
3. 检查防火墙设置
4. 查看 Creem Dashboard 中的 webhook 日志

### 签名验证失败

1. 确认 `CREEM_WEBHOOK_SECRET` 配置正确
2. 检查 webhook secret 是否与 Dashboard 中一致
3. 确保使用原始请求体进行验证

### 数据库更新失败

1. 检查数据库连接
2. 确认表结构正确
3. 查看服务器日志中的错误信息
4. 验证数据格式是否匹配

### 支付状态检查失败

1. 确认 `CREEM_API_KEY` 配置正确
2. 检查网络连接
3. 验证 checkout_id 是否有效
4. 查看 API 响应错误信息

## 📈 监控建议

### 日志记录

所有 webhook 事件都会记录到控制台：

```typescript
console.log("Webhook 事件类型:", payload.eventType);
console.log("Webhook 数据:", JSON.stringify(payload, null, 2));
```

### 建议监控指标

- Webhook 接收成功率
- 签名验证失败次数
- 数据库更新失败次数
- 支付状态查询响应时间
- 订单创建成功率

## 🔜 后续优化建议

1. **添加 webhook 重试机制**
   - 记录失败的 webhook
   - 实现自动重试逻辑

2. **添加 webhook 日志表**
   - 记录所有收到的 webhook
   - 便于调试和审计

3. **实现幂等性**
   - 使用事务确保数据一致性
   - 添加更完善的重复检测

4. **添加通知功能**
   - 支付成功发送邮件
   - 订阅状态变更通知

5. **性能优化**
   - 使用队列处理 webhook
   - 批量更新数据库

## 📚 相关文档

- [Creem Webhook 文档](https://docs.creem.io/webhooks)
- [Creem API 文档](https://docs.creem.io/api)
- 项目内文档：
  - `CREEM_INTEGRATION.md` - Creem 支付集成说明
  - `DRIZZLE_SETUP.md` - Drizzle ORM 配置说明
  - `docs/creem-webhook.md` - Webhook 参考文档
  - `docs/creem-api.md` - API 参考文档

---

如有问题，请查看相关文档或联系技术支持。

