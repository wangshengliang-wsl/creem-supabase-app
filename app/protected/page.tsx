import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { PricingCard } from "@/components/pricing-card";
import { OrderList } from "@/components/order-list";
import { db } from "@/lib/db/drizzle";
import { orders, customers } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";

export default async function ProtectedPage() {
  const supabase = await createClient();

  const { data, error } = await supabase.auth.getClaims();
  if (error || !data?.claims) {
    redirect("/auth/login");
  }

  // 获取当前用户的邮箱
  const userEmail = data.claims.email as string;

  // 查询用户的订单
  let userOrders: any[] = [];
  try {
    // 先通过邮箱查找客户 ID
    const customerRecords = await db
      .select()
      .from(customers)
      .where(eq(customers.email, userEmail))
      .limit(1);

    if (customerRecords.length > 0) {
      const customerId = customerRecords[0].id;

      // 查询该客户的所有订单
      userOrders = await db
        .select()
        .from(orders)
        .where(eq(orders.customerId, customerId))
        .orderBy(desc(orders.createdAt));
    }
  } catch (dbError) {
    console.error("查询订单失败:", dbError);
    // 如果查询失败，继续显示页面，只是订单列表为空
  }

  const products = [
    {
      id: "prod_1HIs6NA3cea1ajFAbnIenB",
      name: "Subscription Test",
      description: "订阅模式，每月自动续费",
      price: 20,
      currency: "USD",
      billingType: "recurring" as const,
      billingPeriod: "月",
    },
    {
      id: "prod_4DyrEtGeouJt82CR7tMiYx",
      name: "Lifetime Test",
      description: "一次性支付，终身使用",
      price: 20,
      currency: "USD",
      billingType: "onetime" as const,
      billingPeriod: "终身",
    },
  ];

  return (
    <div className="flex-1 w-full flex flex-col items-center py-12 px-4">
      <div className="max-w-6xl w-full space-y-16">
        {/* 价格方案部分 */}
        <section>
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold mb-4">选择您的方案</h1>
            <p className="text-muted-foreground text-lg">
              选择最适合您的付费方案
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {products.map((product) => (
              <PricingCard key={product.id} product={product} />
            ))}
          </div>
        </section>

        {/* 订单记录部分 */}
        <section>
          <div className="mb-8">
            <h2 className="text-3xl font-bold mb-2">我的订单</h2>
            <p className="text-muted-foreground">
              查看您的购买记录和订单状态
            </p>
          </div>

          <OrderList orders={userOrders} />
        </section>
      </div>
    </div>
  );
}
