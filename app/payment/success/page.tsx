"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, CheckCircle2, XCircle, AlertCircle } from "lucide-react";

type CheckoutStatus = "loading" | "completed" | "pending" | "processing" | "failed";

interface CheckoutData {
  status: string;
  order?: any;
  subscription?: any;
  customer?: any;
}

export default function PaymentSuccessPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [status, setStatus] = useState<CheckoutStatus>("loading");
  const [checkoutData, setCheckoutData] = useState<CheckoutData | null>(null);
  const [error, setError] = useState<string>("");
  const [retryCount, setRetryCount] = useState(0);

  const checkoutId = searchParams.get("checkout_id");
  const orderId = searchParams.get("order_id");
  const customerId = searchParams.get("customer_id");
  const subscriptionId = searchParams.get("subscription_id");

  useEffect(() => {
    if (!checkoutId) {
      setStatus("failed");
      setError("缺少支付会话 ID");
      return;
    }

    checkPaymentStatus();
  }, [checkoutId, retryCount]);

  const checkPaymentStatus = async () => {
    try {
      setStatus("loading");

      const response = await fetch(
        `/api/payment/checkout-status?checkout_id=${checkoutId}`
      );

      if (!response.ok) {
        throw new Error("获取支付状态失败");
      }

      const data = await response.json();
      setCheckoutData(data);

      // 根据状态判断
      if (data.status === "completed") {
        setStatus("completed");
      } else if (data.status === "pending" || data.status === "processing") {
        // 如果还在处理中，等待一段时间后重试
        if (retryCount < 5) {
          setTimeout(() => {
            setRetryCount(retryCount + 1);
          }, 2000); // 2秒后重试
        } else {
          setStatus("pending");
        }
      } else {
        setStatus("failed");
        setError("支付未完成");
      }
    } catch (err) {
      console.error("检查支付状态失败:", err);
      setStatus("failed");
      setError(err instanceof Error ? err.message : "未知错误");
    }
  };

  const handleRetry = () => {
    setRetryCount(0);
    checkPaymentStatus();
  };

  const handleGoToProtected = () => {
    router.push("/protected");
  };

  const handleGoToFail = () => {
    router.push(`/payment/fail?error=${encodeURIComponent(error)}`);
  };

  // Loading 状态
  if (status === "loading") {
    return (
      <div className="flex-1 w-full flex flex-col items-center justify-center py-12 px-4 min-h-screen">
        <Card className="p-8 max-w-md w-full">
          <div className="text-center">
            <div className="flex justify-center mb-6">
              <Loader2 className="w-16 h-16 text-primary animate-spin" />
            </div>
            <h1 className="text-2xl font-bold mb-4">正在确认支付状态...</h1>
            <p className="text-muted-foreground mb-4">
              请稍候，我们正在验证您的支付信息
            </p>
            {retryCount > 0 && (
              <p className="text-sm text-muted-foreground">
                重试次数: {retryCount}/5
              </p>
            )}
          </div>
        </Card>
      </div>
    );
  }

  // 支付成功状态
  if (status === "completed") {
    return (
      <div className="flex-1 w-full flex flex-col items-center justify-center py-12 px-4 min-h-screen">
        <Card className="p-8 max-w-2xl w-full">
          <div className="text-center">
            <div className="flex justify-center mb-6">
              <div className="w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/20 flex items-center justify-center">
                <CheckCircle2 className="w-10 h-10 text-green-600 dark:text-green-400" />
              </div>
            </div>
            <h1 className="text-3xl font-bold mb-4">支付成功！</h1>
            <p className="text-muted-foreground mb-8">
              感谢您的购买，您的订单已成功处理。
            </p>

            {checkoutData && (
              <div className="bg-muted/50 rounded-lg p-6 mb-8 text-left">
                <h2 className="font-semibold mb-4">订单详情</h2>
                <div className="space-y-2 text-sm">
                  {checkoutId && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Checkout ID:</span>
                      <span className="font-mono text-xs">{checkoutId}</span>
                    </div>
                  )}
                  {(orderId || checkoutData.order?.id) && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Order ID:</span>
                      <span className="font-mono text-xs">
                        {orderId || checkoutData.order?.id}
                      </span>
                    </div>
                  )}
                  {(customerId || checkoutData.customer?.id) && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Customer ID:</span>
                      <span className="font-mono text-xs">
                        {customerId || checkoutData.customer?.id}
                      </span>
                    </div>
                  )}
                  {(subscriptionId || checkoutData.subscription?.id) && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Subscription ID:</span>
                      <span className="font-mono text-xs">
                        {subscriptionId || checkoutData.subscription?.id}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between pt-2 border-t">
                    <span className="text-muted-foreground">状态:</span>
                    <span className="font-semibold text-green-600 dark:text-green-400">
                      已完成
                    </span>
                  </div>
                </div>
              </div>
            )}

            <Button onClick={handleGoToProtected} size="lg" className="w-full">
              返回首页
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  // 处理中状态
  if (status === "pending" || status === "processing") {
    return (
      <div className="flex-1 w-full flex flex-col items-center justify-center py-12 px-4 min-h-screen">
        <Card className="p-8 max-w-md w-full">
          <div className="text-center">
            <div className="flex justify-center mb-6">
              <div className="w-16 h-16 rounded-full bg-yellow-100 dark:bg-yellow-900/20 flex items-center justify-center">
                <AlertCircle className="w-10 h-10 text-yellow-600 dark:text-yellow-400" />
              </div>
            </div>
            <h1 className="text-2xl font-bold mb-4">支付处理中</h1>
            <p className="text-muted-foreground mb-8">
              您的支付正在处理中，请稍后再查看订单状态。
            </p>

            <div className="space-y-3">
              <Button onClick={handleRetry} variant="outline" className="w-full">
                重新检查状态
              </Button>
              <Button
                onClick={handleGoToProtected}
                variant="ghost"
                className="w-full"
              >
                返回首页
              </Button>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  // 失败状态
  return (
    <div className="flex-1 w-full flex flex-col items-center justify-center py-12 px-4 min-h-screen">
      <Card className="p-8 max-w-md w-full">
        <div className="text-center">
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 rounded-full bg-red-100 dark:bg-red-900/20 flex items-center justify-center">
              <XCircle className="w-10 h-10 text-red-600 dark:text-red-400" />
            </div>
          </div>
          <h1 className="text-2xl font-bold mb-4">支付验证失败</h1>
          <p className="text-muted-foreground mb-4">
            无法验证您的支付状态，请稍后重试或联系客服。
          </p>
          {error && (
            <div className="bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800 rounded-lg p-4 mb-6">
              <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
            </div>
          )}

          <div className="space-y-3">
            <Button onClick={handleRetry} variant="outline" className="w-full">
              重试
            </Button>
            <Button
              onClick={handleGoToFail}
              variant="destructive"
              className="w-full"
            >
              查看错误详情
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}

