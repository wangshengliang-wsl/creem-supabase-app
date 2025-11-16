import { NextRequest, NextResponse } from "next/server";
import * as crypto from "crypto";
import { db } from "@/lib/db/drizzle";
import { checkouts, customers, orders, subscriptions } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

// 验证 Creem 签名
function verifySignature(payload: string, signature: string, secret: string): boolean {
  const computedSignature = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("hex");
  return computedSignature === signature;
}

export async function POST(request: NextRequest) {
  try {
    // 获取 webhook secret
    const webhookSecret = process.env.CREEM_WEBHOOK_SECRET;
    if (!webhookSecret) {
      console.error("CREEM_WEBHOOK_SECRET 未设置");
      return NextResponse.json(
        { error: "服务器配置错误" },
        { status: 500 }
      );
    }

    // 获取签名
    const signature = request.headers.get("creem-signature");
    if (!signature) {
      console.error("缺少 creem-signature 头");
      return NextResponse.json(
        { error: "缺少签名" },
        { status: 401 }
      );
    }

    // 获取请求体
    const rawBody = await request.text();
    const payload = JSON.parse(rawBody);

    // 验证签名
    if (!verifySignature(rawBody, signature, webhookSecret)) {
      console.error("签名验证失败");
      return NextResponse.json(
        { error: "签名验证失败" },
        { status: 401 }
      );
    }

    console.log("Webhook 事件类型:", payload.eventType);
    console.log("Webhook 数据:", JSON.stringify(payload, null, 2));

    // 根据事件类型处理
    switch (payload.eventType) {
      case "checkout.completed":
        await handleCheckoutCompleted(payload.object);
        break;

      case "subscription.active":
        await handleSubscriptionActive(payload.object);
        break;

      case "subscription.paid":
        await handleSubscriptionPaid(payload.object);
        break;

      case "subscription.canceled":
        await handleSubscriptionCanceled(payload.object);
        break;

      case "subscription.expired":
        await handleSubscriptionExpired(payload.object);
        break;

      default:
        console.log(`未处理的事件类型: ${payload.eventType}`);
    }

    // 返回 200 OK 表示成功接收
    return NextResponse.json({ received: true });

  } catch (error) {
    console.error("Webhook 处理错误:", error);
    return NextResponse.json(
      { error: "处理 webhook 失败" },
      { status: 500 }
    );
  }
}

// 处理 checkout.completed 事件
async function handleCheckoutCompleted(data: any) {
  try {
    console.log("处理 checkout.completed 事件");

    // 步骤 1: 先保存或更新客户信息（因为其他表有外键依赖）
    if (data.customer && typeof data.customer === "object") {
      try {
        const existingCustomer = await db
          .select()
          .from(customers)
          .where(eq(customers.id, data.customer.id))
          .limit(1);

        if (existingCustomer.length === 0) {
          await db.insert(customers).values({
            id: data.customer.id,
            mode: data.customer.mode || data.mode,
            email: data.customer.email,
            name: data.customer.name || null,
            country: data.customer.country || null,
          });
          console.log(`客户 ${data.customer.id} 已创建`);
        } else {
          await db
            .update(customers)
            .set({
              email: data.customer.email,
              name: data.customer.name || null,
              country: data.customer.country || null,
              updatedAt: new Date(),
            })
            .where(eq(customers.id, data.customer.id));
          console.log(`客户 ${data.customer.id} 已更新`);
        }
      } catch (customerError) {
        console.error(`处理客户信息失败:`, customerError);
        // 继续处理，但记录错误
      }
    }

    // 步骤 2: 检查 checkout 是否存在，如果不存在则创建
    const existingCheckout = await db
      .select()
      .from(checkouts)
      .where(eq(checkouts.id, data.id))
      .limit(1);

    if (existingCheckout.length === 0) {
      // 创建新的 checkout 记录
      await db.insert(checkouts).values({
        id: data.id,
        mode: data.mode,
        status: "completed",
        requestId: data.request_id || null,
        productId: data.product?.id || null,
        units: data.units || 1,
        customerId: data.customer?.id || data.customer || null,
        orderId: data.order?.id || data.order || null,
        subscriptionId: data.subscription?.id || data.subscription || null,
        checkoutUrl: "", // webhook 中没有这个字段
        successUrl: data.success_url || null,
        metadata: data.metadata || null,
      });
      console.log(`Checkout ${data.id} 已创建`);
    } else {
      // 更新现有的 checkout 状态
      await db
        .update(checkouts)
        .set({
          status: "completed",
          customerId: data.customer?.id || data.customer,
          orderId: data.order?.id || data.order,
          subscriptionId: data.subscription?.id || data.subscription,
          updatedAt: new Date(),
        })
        .where(eq(checkouts.id, data.id));
      console.log(`Checkout ${data.id} 已更新`);
    }

    // 保存订单信息（检查是否已存在）
    if (data.order && typeof data.order === "object") {
      try {
        const existingOrder = await db
          .select()
          .from(orders)
          .where(eq(orders.id, data.order.id))
          .limit(1);

        if (existingOrder.length === 0) {
          await db.insert(orders).values({
            id: data.order.id,
            mode: data.order.mode || data.mode,
            customerId: data.order.customer,
            productId: data.order.product || data.product?.id,
            transactionId: data.order.transaction || null,
            discountId: data.order.discount || null,
            amount: data.order.amount,
            subTotal: data.order.sub_total || null,
            taxAmount: data.order.tax_amount || null,
            discountAmount: data.order.discount_amount || null,
            amountDue: data.order.amount_due || null,
            amountPaid: data.order.amount_paid || null,
            currency: data.order.currency,
            status: data.order.status,
            type: data.order.type,
            checkoutId: data.id,
          });
          console.log(`订单 ${data.order.id} 已创建`);
        } else {
          console.log(`订单 ${data.order.id} 已存在，跳过插入`);
        }
      } catch (orderError) {
        console.error(`创建订单失败:`, orderError);
        // 继续处理，不抛出错误
      }
    }

    // 保存订阅信息
    if (data.subscription && typeof data.subscription === "object") {
      try {
        const existingSubscription = await db
          .select()
          .from(subscriptions)
          .where(eq(subscriptions.id, data.subscription.id))
          .limit(1);

        if (existingSubscription.length === 0) {
          await db.insert(subscriptions).values({
            id: data.subscription.id,
            mode: data.subscription.mode || data.mode,
            customerId: data.subscription.customer,
            productId: data.subscription.product?.id || data.subscription.product,
            status: data.subscription.status,
            lastTransactionId: data.subscription.last_transaction_id || null,
            lastTransactionDate: data.subscription.last_transaction_date
              ? new Date(data.subscription.last_transaction_date)
              : null,
            nextTransactionDate: data.subscription.next_transaction_date
              ? new Date(data.subscription.next_transaction_date)
              : null,
            currentPeriodStartDate: data.subscription.current_period_start_date
              ? new Date(data.subscription.current_period_start_date)
              : null,
            currentPeriodEndDate: data.subscription.current_period_end_date
              ? new Date(data.subscription.current_period_end_date)
              : null,
            canceledAt: data.subscription.canceled_at
              ? new Date(data.subscription.canceled_at)
              : null,
          });
          console.log(`订阅 ${data.subscription.id} 已创建`);
        } else {
          console.log(`订阅 ${data.subscription.id} 已存在，跳过插入`);
        }
      } catch (subscriptionError) {
        console.error(`创建订阅失败:`, subscriptionError);
        // 继续处理，不抛出错误
      }
    }

    console.log("checkout.completed 事件处理完成");
  } catch (error) {
    console.error("处理 checkout.completed 失败:", error);
    throw error;
  }
}

// 处理 subscription.active 事件
async function handleSubscriptionActive(data: any) {
  try {
    console.log("处理 subscription.active 事件");

    const existingSubscription = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.id, data.id))
      .limit(1);

    if (existingSubscription.length === 0) {
      // 创建新订阅
      await db.insert(subscriptions).values({
        id: data.id,
        mode: data.mode,
        customerId: data.customer?.id || data.customer,
        productId: data.product?.id || data.product,
        status: data.status,
        lastTransactionId: data.last_transaction_id || null,
        lastTransactionDate: data.last_transaction_date
          ? new Date(data.last_transaction_date)
          : null,
        nextTransactionDate: data.next_transaction_date
          ? new Date(data.next_transaction_date)
          : null,
        currentPeriodStartDate: data.current_period_start_date
          ? new Date(data.current_period_start_date)
          : null,
        currentPeriodEndDate: data.current_period_end_date
          ? new Date(data.current_period_end_date)
          : null,
        canceledAt: data.canceled_at ? new Date(data.canceled_at) : null,
      });
    } else {
      // 更新订阅状态
      await db
        .update(subscriptions)
        .set({
          status: data.status,
          updatedAt: new Date(),
        })
        .where(eq(subscriptions.id, data.id));
    }

    console.log("subscription.active 事件处理完成");
  } catch (error) {
    console.error("处理 subscription.active 失败:", error);
    throw error;
  }
}

// 处理 subscription.paid 事件
async function handleSubscriptionPaid(data: any) {
  try {
    console.log("处理 subscription.paid 事件");

    await db
      .update(subscriptions)
      .set({
        status: data.status,
        lastTransactionId: data.last_transaction_id || null,
        lastTransactionDate: data.last_transaction_date
          ? new Date(data.last_transaction_date)
          : null,
        nextTransactionDate: data.next_transaction_date
          ? new Date(data.next_transaction_date)
          : null,
        currentPeriodStartDate: data.current_period_start_date
          ? new Date(data.current_period_start_date)
          : null,
        currentPeriodEndDate: data.current_period_end_date
          ? new Date(data.current_period_end_date)
          : null,
        updatedAt: new Date(),
      })
      .where(eq(subscriptions.id, data.id));

    console.log("subscription.paid 事件处理完成");
  } catch (error) {
    console.error("处理 subscription.paid 失败:", error);
    throw error;
  }
}

// 处理 subscription.canceled 事件
async function handleSubscriptionCanceled(data: any) {
  try {
    console.log("处理 subscription.canceled 事件");

    await db
      .update(subscriptions)
      .set({
        status: "canceled",
        canceledAt: data.canceled_at ? new Date(data.canceled_at) : new Date(),
        updatedAt: new Date(),
      })
      .where(eq(subscriptions.id, data.id));

    console.log("subscription.canceled 事件处理完成");
  } catch (error) {
    console.error("处理 subscription.canceled 失败:", error);
    throw error;
  }
}

// 处理 subscription.expired 事件
async function handleSubscriptionExpired(data: any) {
  try {
    console.log("处理 subscription.expired 事件");

    await db
      .update(subscriptions)
      .set({
        status: data.status,
        updatedAt: new Date(),
      })
      .where(eq(subscriptions.id, data.id));

    console.log("subscription.expired 事件处理完成");
  } catch (error) {
    console.error("处理 subscription.expired 失败:", error);
    throw error;
  }
}

