import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { CheckCircle2, XCircle } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default async function PaymentSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const supabase = await createClient();

  const { data, error } = await supabase.auth.getClaims();
  if (error || !data?.claims) {
    redirect("/auth/login");
  }

  const params = await searchParams;
  const checkoutId = params.checkout_id as string;
  const orderId = params.order_id as string;
  const customerId = params.customer_id as string;
  const subscriptionId = params.subscription_id as string;
  const productId = params.product_id as string;
  const signature = params.signature as string;

  const isSuccess = checkoutId && orderId;

  return (
    <div className="flex-1 w-full flex flex-col items-center justify-center py-12 px-4">
      <div className="max-w-2xl w-full">
        <Card className="p-8">
          <div className="text-center">
            {isSuccess ? (
              <>
                <div className="flex justify-center mb-6">
                  <div className="w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/20 flex items-center justify-center">
                    <CheckCircle2 className="w-10 h-10 text-green-600 dark:text-green-400" />
                  </div>
                </div>
                <h1 className="text-3xl font-bold mb-4">支付成功！</h1>
                <p className="text-muted-foreground mb-8">
                  感谢您的购买，您的订单已成功处理。
                </p>

                <div className="bg-muted/50 rounded-lg p-6 mb-8 text-left">
                  <h2 className="font-semibold mb-4">订单详情</h2>
                  <div className="space-y-2 text-sm">
                    {checkoutId && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Checkout ID:</span>
                        <span className="font-mono">{checkoutId}</span>
                      </div>
                    )}
                    {orderId && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Order ID:</span>
                        <span className="font-mono">{orderId}</span>
                      </div>
                    )}
                    {customerId && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Customer ID:</span>
                        <span className="font-mono">{customerId}</span>
                      </div>
                    )}
                    {subscriptionId && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Subscription ID:</span>
                        <span className="font-mono">{subscriptionId}</span>
                      </div>
                    )}
                    {productId && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Product ID:</span>
                        <span className="font-mono">{productId}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex gap-4 justify-center">
                  <Button asChild>
                    <Link href="/protected">返回首页</Link>
                  </Button>
                </div>
              </>
            ) : (
              <>
                <div className="flex justify-center mb-6">
                  <div className="w-16 h-16 rounded-full bg-red-100 dark:bg-red-900/20 flex items-center justify-center">
                    <XCircle className="w-10 h-10 text-red-600 dark:text-red-400" />
                  </div>
                </div>
                <h1 className="text-3xl font-bold mb-4">支付信息缺失</h1>
                <p className="text-muted-foreground mb-8">
                  未能获取到支付信息，请联系客服或重试。
                </p>

                <div className="flex gap-4 justify-center">
                  <Button asChild variant="outline">
                    <Link href="/protected">返回首页</Link>
                  </Button>
                </div>
              </>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}

