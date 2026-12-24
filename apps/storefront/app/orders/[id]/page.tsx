import { OrderStatusView } from "../../../components/order-status-view";

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <main className="catalogShell orderInterior">
      <header className="catalogHeader"><h1>Статус заказа</h1><a className="productDetailLink" href="/">В каталог</a></header>
      <section className="catalogState orderStatusPanel"><OrderStatusView orderId={id} /></section>
    </main>
  );
}
