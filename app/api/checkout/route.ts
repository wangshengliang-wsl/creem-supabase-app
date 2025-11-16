import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db/drizzle";
import { checkouts } from "@/lib/db/schema";
import { createClient } from "@/lib/supabase/server";

const CREEM_API_URL = "https://test-api.creem.io";

export async function POST(request: NextRequest) {
  try {
    // 验证用户身份
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "未授权访问" },
        { status: 401 }
      );
    }

    // 获取请求参数
    const body = await request.json();
    const { product_id } = body;

    if (!product_id) {
      return NextResponse.json(
        { error: "缺少 product_id 参数" },
        { status: 400 }
      );
    }

    // 检查环境变量
    const apiKey = process.env.CREEM_API_KEY;
    if (!apiKey) {
      console.error("CREEM_API_KEY 未设置");
      return NextResponse.json(
        { error: "服务器配置错误" },
        { status: 500 }
      );
    }

    // 生成 request_id 用于追踪
    const requestId = `req_${Date.now()}_${user.id.substring(0, 8)}`;

    // 设置成功回调 URL
    const successUrl = `${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/protected/payment-success`;

    // 调用 Creem API 创建 checkout session
    const creemResponse = await fetch(`${CREEM_API_URL}/v1/checkouts`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
      },
      body: JSON.stringify({
        product_id,
        request_id: requestId,
        success_url: successUrl,
        customer: {
          email: user.email,
        },
        metadata: {
          user_id: user.id,
          user_email: user.email,
        },
      }),
    });

    if (!creemResponse.ok) {
      const errorText = await creemResponse.text();
      console.error("Creem API 错误:", errorText);
      return NextResponse.json(
        { error: "创建支付会话失败" },
        { status: creemResponse.status }
      );
    }

    const checkoutData = await creemResponse.json();

    // 将 checkout 信息保存到数据库
    try {
      await db.insert(checkouts).values({
        id: checkoutData.id,
        mode: checkoutData.mode || "test",
        status: checkoutData.status || "pending",
        requestId: requestId,
        productId: product_id,
        units: checkoutData.units || 1,
        customerId: checkoutData.customer || null,
        orderId: checkoutData.order?.id || null,
        subscriptionId: checkoutData.subscription || null,
        checkoutUrl: checkoutData.checkout_url,
        successUrl: successUrl,
        metadata: {
          user_id: user.id,
          user_email: user.email,
        },
      });
    } catch (dbError) {
      console.error("数据库保存错误:", dbError);
      // 即使数据库保存失败，仍然返回 checkout_url
      // 这样用户可以继续支付流程
    }

    // 返回 checkout URL
    return NextResponse.json({
      checkout_url: checkoutData.checkout_url,
      checkout_id: checkoutData.id,
      request_id: requestId,
    });

  } catch (error) {
    console.error("创建 checkout 失败:", error);
    return NextResponse.json(
      { error: "服务器内部错误" },
      { status: 500 }
    );
  }
}

