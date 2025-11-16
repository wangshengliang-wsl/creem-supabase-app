// 数据库 schema 定义
import { pgTable, text, timestamp, integer, jsonb, pgEnum } from "drizzle-orm/pg-core";

// 枚举类型定义
export const modeEnum = pgEnum("mode", ["test", "prod", "sandbox"]);
export const checkoutStatusEnum = pgEnum("checkout_status", ["pending", "processing", "completed"]);
export const orderStatusEnum = pgEnum("order_status", ["pending", "paid"]);
export const orderTypeEnum = pgEnum("order_type", ["recurring", "onetime"]);

// Customers 表 - 存储客户信息
export const customers = pgTable("customers", {
  id: text("id").primaryKey(), // Creem customer ID (cust_xxx)
  mode: modeEnum("mode").notNull(),
  email: text("email").notNull(),
  name: text("name"),
  country: text("country"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Checkouts 表 - 存储支付会话信息
export const checkouts = pgTable("checkouts", {
  id: text("id").primaryKey(), // Creem checkout ID (ch_xxx)
  mode: modeEnum("mode").notNull(),
  status: checkoutStatusEnum("status").notNull().default("pending"),
  requestId: text("request_id"), // 我们自己的追踪 ID
  productId: text("product_id").notNull(),
  units: integer("units").default(1),
  customerId: text("customer_id").references(() => customers.id),
  orderId: text("order_id"),
  subscriptionId: text("subscription_id"),
  checkoutUrl: text("checkout_url").notNull(),
  successUrl: text("success_url"),
  metadata: jsonb("metadata"), // 存储额外的元数据
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Orders 表 - 存储订单信息
export const orders = pgTable("orders", {
  id: text("id").primaryKey(), // Creem order ID (ord_xxx)
  mode: modeEnum("mode").notNull(),
  customerId: text("customer_id").notNull().references(() => customers.id),
  productId: text("product_id").notNull(),
  transactionId: text("transaction_id"),
  discountId: text("discount_id"),
  amount: integer("amount").notNull(), // 金额（分）
  subTotal: integer("sub_total"),
  taxAmount: integer("tax_amount"),
  discountAmount: integer("discount_amount"),
  amountDue: integer("amount_due"),
  amountPaid: integer("amount_paid"),
  currency: text("currency").notNull(),
  status: orderStatusEnum("status").notNull().default("pending"),
  type: orderTypeEnum("type").notNull(),
  checkoutId: text("checkout_id").references(() => checkouts.id),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Subscriptions 表 - 存储订阅信息
export const subscriptions = pgTable("subscriptions", {
  id: text("id").primaryKey(), // Creem subscription ID (sub_xxx)
  mode: modeEnum("mode").notNull(),
  customerId: text("customer_id").notNull().references(() => customers.id),
  productId: text("product_id").notNull(),
  status: text("status").notNull(), // active, canceled, unpaid, paused, trialing
  lastTransactionId: text("last_transaction_id"),
  lastTransactionDate: timestamp("last_transaction_date"),
  nextTransactionDate: timestamp("next_transaction_date"),
  currentPeriodStartDate: timestamp("current_period_start_date"),
  currentPeriodEndDate: timestamp("current_period_end_date"),
  canceledAt: timestamp("canceled_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

