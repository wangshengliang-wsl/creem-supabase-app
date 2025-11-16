import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const CREEM_API_URL = "https://test-api.creem.io";

export async function GET(request: NextRequest) {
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

    // 获取 checkout_id 参数
    const searchParams = request.nextUrl.searchParams;
    const checkoutId = searchParams.get("checkout_id");

    if (!checkoutId) {
      return NextResponse.json(
        { error: "缺少 checkout_id 参数" },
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

    // 调用 Creem API 获取 checkout 状态
    const creemResponse = await fetch(
      `${CREEM_API_URL}/v1/checkouts?checkout_id=${checkoutId}`,
      {
        method: "GET",
        headers: {
          "x-api-key": apiKey,
        },
      }
    );

    if (!creemResponse.ok) {
      const errorText = await creemResponse.text();
      console.error("Creem API 错误:", errorText);
      return NextResponse.json(
        { error: "获取支付状态失败" },
        { status: creemResponse.status }
      );
    }

    const checkoutData = await creemResponse.json();

    // 返回 checkout 数据
    return NextResponse.json({
      checkout: checkoutData,
      status: checkoutData.status,
      order: checkoutData.order,
      subscription: checkoutData.subscription,
      customer: checkoutData.customer,
    });

  } catch (error) {
    console.error("获取 checkout 状态失败:", error);
    return NextResponse.json(
      { error: "服务器内部错误" },
      { status: 500 }
    );
  }
}

