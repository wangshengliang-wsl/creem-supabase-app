"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { XCircle, AlertTriangle, Home, RefreshCw } from "lucide-react";

export default function PaymentFailPage() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const error = searchParams.get("error") || "支付失败";
  const checkoutId = searchParams.get("checkout_id");
  const reason = searchParams.get("reason");

  const handleGoToProtected = () => {
    router.push("/protected");
  };

  const handleRetryPayment = () => {
    router.push("/protected");
  };

  // 根据错误类型显示不同的图标和消息
  const getErrorInfo = () => {
    const errorLower = error.toLowerCase();
    
    if (errorLower.includes("canceled") || errorLower.includes("取消")) {
      return {
        icon: <AlertTriangle className="w-10 h-10 text-yellow-600 dark:text-yellow-400" />,
        bgColor: "bg-yellow-100 dark:bg-yellow-900/20",
        title: "支付已取消",
        description: "您已取消了本次支付，可以随时返回重新购买。",
      };
    }

    if (errorLower.includes("timeout") || errorLower.includes("超时")) {
      return {
        icon: <AlertTriangle className="w-10 h-10 text-orange-600 dark:text-orange-400" />,
        bgColor: "bg-orange-100 dark:bg-orange-900/20",
        title: "支付超时",
        description: "支付会话已超时，请重新发起支付。",
      };
    }

    return {
      icon: <XCircle className="w-10 h-10 text-red-600 dark:text-red-400" />,
      bgColor: "bg-red-100 dark:bg-red-900/20",
      title: "支付失败",
      description: "很抱歉，您的支付未能成功完成。",
    };
  };

  const errorInfo = getErrorInfo();

  return (
    <div className="flex-1 w-full flex flex-col items-center justify-center py-12 px-4 min-h-screen">
      <Card className="p-8 max-w-2xl w-full">
        <div className="text-center">
          {/* 错误图标 */}
          <div className="flex justify-center mb-6">
            <div className={`w-16 h-16 rounded-full ${errorInfo.bgColor} flex items-center justify-center`}>
              {errorInfo.icon}
            </div>
          </div>

          {/* 标题和描述 */}
          <h1 className="text-3xl font-bold mb-4">{errorInfo.title}</h1>
          <p className="text-muted-foreground mb-8">
            {errorInfo.description}
          </p>

          {/* 错误详情 */}
          {(error || reason || checkoutId) && (
            <div className="bg-muted/50 rounded-lg p-6 mb-8 text-left">
              <h2 className="font-semibold mb-4 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" />
                错误详情
              </h2>
              <div className="space-y-3 text-sm">
                {error && error !== "支付失败" && (
                  <div>
                    <span className="text-muted-foreground">错误信息:</span>
                    <div className="mt-1 p-3 bg-background rounded border">
                      <code className="text-xs break-all">{error}</code>
                    </div>
                  </div>
                )}
                {reason && (
                  <div>
                    <span className="text-muted-foreground">失败原因:</span>
                    <div className="mt-1 p-3 bg-background rounded border">
                      <code className="text-xs break-all">{reason}</code>
                    </div>
                  </div>
                )}
                {checkoutId && (
                  <div className="flex justify-between items-center pt-2 border-t">
                    <span className="text-muted-foreground">Checkout ID:</span>
                    <span className="font-mono text-xs">{checkoutId}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 常见问题和解决方案 */}
          <div className="bg-blue-50 dark:bg-blue-900/10 border border-blue-200 dark:border-blue-800 rounded-lg p-6 mb-8 text-left">
            <h3 className="font-semibold mb-3 text-blue-900 dark:text-blue-100">
              可能的原因和解决方案
            </h3>
            <ul className="space-y-2 text-sm text-blue-800 dark:text-blue-200">
              <li className="flex items-start gap-2">
                <span className="mt-1">•</span>
                <span>支付信息输入错误 - 请检查卡号、有效期和 CVV 码</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1">•</span>
                <span>银行卡余额不足 - 请确保账户有足够余额</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1">•</span>
                <span>银行拒绝交易 - 请联系您的银行了解详情</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1">•</span>
                <span>网络连接问题 - 请检查网络连接后重试</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1">•</span>
                <span>支付会话超时 - 请重新发起支付</span>
              </li>
            </ul>
          </div>

          {/* 操作按钮 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Button
              onClick={handleRetryPayment}
              size="lg"
              className="w-full"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              重新购买
            </Button>
            <Button
              onClick={handleGoToProtected}
              variant="outline"
              size="lg"
              className="w-full"
            >
              <Home className="w-4 h-4 mr-2" />
              返回首页
            </Button>
          </div>

          {/* 客服信息 */}
          <div className="mt-8 pt-6 border-t">
            <p className="text-sm text-muted-foreground">
              如果问题持续存在，请联系我们的客服团队
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              我们会尽快帮助您解决问题
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}

