import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Clock, Package } from "lucide-react";

interface Order {
  id: string;
  mode: string;
  productId: string;
  amount: number;
  currency: string;
  status: string;
  type: string;
  createdAt: Date;
  amountPaid: number | null;
}

interface OrderListProps {
  orders: Order[];
}

export function OrderList({ orders }: OrderListProps) {
  if (orders.length === 0) {
    return (
      <Card className="p-8">
        <div className="text-center text-muted-foreground">
          <Package className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p className="text-lg font-medium mb-2">暂无订单记录</p>
          <p className="text-sm">完成首次购买后，订单将显示在这里</p>
        </div>
      </Card>
    );
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "paid":
        return (
          <Badge variant="default" className="bg-green-500 hover:bg-green-600">
            <CheckCircle2 className="w-3 h-3 mr-1" />
            已支付
          </Badge>
        );
      case "pending":
        return (
          <Badge variant="secondary">
            <Clock className="w-3 h-3 mr-1" />
            待支付
          </Badge>
        );
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getTypeBadge = (type: string) => {
    switch (type) {
      case "recurring":
        return <Badge variant="outline">订阅</Badge>;
      case "onetime":
        return <Badge variant="outline">一次性</Badge>;
      default:
        return <Badge variant="outline">{type}</Badge>;
    }
  };

  const formatAmount = (amount: number, currency: string) => {
    const value = (amount / 100).toFixed(2);
    return `${currency} $${value}`;
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleString("zh-CN", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="space-y-4">
      {orders.map((order) => (
        <Card key={order.id} className="p-6 hover:shadow-md transition-shadow">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            {/* 左侧：订单信息 */}
            <div className="flex-1 space-y-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-mono text-sm text-muted-foreground">
                  {order.id}
                </span>
                {getStatusBadge(order.status)}
                {getTypeBadge(order.type)}
                {order.mode === "test" && (
                  <Badge variant="secondary" className="text-xs">
                    测试
                  </Badge>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                <div>
                  <span className="text-muted-foreground">产品 ID:</span>
                  <span className="ml-2 font-mono text-xs">
                    {order.productId}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground">创建时间:</span>
                  <span className="ml-2">{formatDate(order.createdAt)}</span>
                </div>
              </div>
            </div>

            {/* 右侧：金额信息 */}
            <div className="text-right">
              <div className="text-2xl font-bold">
                {formatAmount(order.amount, order.currency)}
              </div>
              {order.amountPaid !== null && order.amountPaid !== order.amount && (
                <div className="text-sm text-muted-foreground">
                  实付: {formatAmount(order.amountPaid, order.currency)}
                </div>
              )}
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}

