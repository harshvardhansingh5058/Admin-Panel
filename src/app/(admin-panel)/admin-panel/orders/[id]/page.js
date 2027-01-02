import { Suspense } from "react";
import OrderDetailPage from "@/app/Components/admin/orders/OrderDetailPage";

export default async function Page({ params }) {
  const resolved = await params;
  const orderId = decodeURIComponent(resolved?.id || "");

  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-sm text-text-muted">
          Loading order details...
        </div>
      }
    >
      <OrderDetailPage orderId={orderId} />
    </Suspense>
  );
}
