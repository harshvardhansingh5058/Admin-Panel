import { Suspense } from "react";
import OrdersListPage from "@/app/Components/admin/orders/OrdersListPage";

export default function Page() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-sm text-text-muted">
          Loading orders...
        </div>
      }
    >
      <OrdersListPage />
    </Suspense>
  );
}
