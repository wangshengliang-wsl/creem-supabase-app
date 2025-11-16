import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { PricingCard } from "@/components/pricing-card";

export default async function ProtectedPage() {
  const supabase = await createClient();

  const { data, error } = await supabase.auth.getClaims();
  if (error || !data?.claims) {
    redirect("/auth/login");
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
    <div className="flex-1 w-full flex flex-col items-center justify-center py-12 px-4">
      <div className="max-w-6xl w-full">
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
      </div>
    </div>
  );
}
