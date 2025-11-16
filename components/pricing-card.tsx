"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, Loader2 } from "lucide-react";

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  billingType: "recurring" | "onetime";
  billingPeriod: string;
}

interface PricingCardProps {
  product: Product;
}

export function PricingCard({ product }: PricingCardProps) {
  const [isLoading, setIsLoading] = useState(false);

  const handlePurchase = async () => {
    try {
      setIsLoading(true);

      // 调用 API 创建 checkout session
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          product_id: product.id,
        }),
      });

      if (!response.ok) {
        throw new Error("创建支付会话失败");
      }

      const data = await response.json();

      // 跳转到 Creem 支付页面
      if (data.checkout_url) {
        window.location.href = data.checkout_url;
      }
    } catch (error) {
      console.error("购买失败:", error);
      alert("创建支付会话失败，请稍后重试");
      setIsLoading(false);
    }
  };

  const features = [
    "完整功能访问",
    "24/7 客户支持",
    "定期更新",
    product.billingType === "onetime" ? "终身访问" : "随时取消",
  ];

  return (
    <Card className="relative overflow-hidden">
      {product.billingType === "recurring" && (
        <div className="absolute top-4 right-4">
          <Badge variant="default">推荐</Badge>
        </div>
      )}

      <div className="p-8">
        <div className="mb-6">
          <h3 className="text-2xl font-bold mb-2">{product.name}</h3>
          <p className="text-muted-foreground">{product.description}</p>
        </div>

        <div className="mb-6">
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-bold">
              ${product.price}
            </span>
            <span className="text-muted-foreground">
              {product.currency}
            </span>
            {product.billingType === "recurring" && (
              <span className="text-muted-foreground">/ {product.billingPeriod}</span>
            )}
            {product.billingType === "onetime" && (
              <span className="text-muted-foreground">
                一次性支付
              </span>
            )}
          </div>
        </div>

        <Button
          onClick={handlePurchase}
          disabled={isLoading}
          className="w-full mb-6"
          size="lg"
        >
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              处理中...
            </>
          ) : (
            "立即购买"
          )}
        </Button>

        <div className="space-y-3">
          {features.map((feature, index) => (
            <div key={index} className="flex items-center gap-3">
              <div className="flex-shrink-0 w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center">
                <Check className="w-3 h-3 text-primary" />
              </div>
              <span className="text-sm">{feature}</span>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}

