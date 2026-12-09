import { OrderStatusView } from "../../../components/order-status-view";

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <main className="catalogShell">
      <h1>Статус заказа</h1>
      <OrderStatusView orderId={id} />
    </main>
  );
}
