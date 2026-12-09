"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { writeReturnPath } from "../lib/auth";
import { readManualTransfer, type ManualTransfer } from "../lib/checkout";
import { useAuth } from "./auth-provider";
import { OrderTransferInstructions } from "./order-transfer-instructions";

const labels = {
  pending_payment: "Ожидает оплаты",
  paid: "Оплачено",
  processing: "В обработке",
  completed: "Завершён",
  canceled: "Отменён",
  expired: "Срок оплаты истёк",
  refunded: "Возврат оформлен",
};

type OrderStatus = keyof typeof labels;
type Result = { status: OrderStatus; transfer: ManualTransfer | null; expiresAt: string | null };

function LoginLink({ orderId }: { orderId: string }) {
  return <Link href="/login" onClick={() => writeReturnPath("/orders/" + encodeURIComponent(orderId))}>Войти, чтобы посмотреть заказ</Link>;
}

export function OrderStatusView({ orderId }: { orderId: string }) {
  const { state } = useAuth();
  if (state.status === "session_established" && state.customer) {
    return <CustomerOrder key={state.customer.id + "/" + orderId} orderId={orderId} />;
  }
  if (state.status === "customer_resolving") return <p role="status">Проверяем вход…</p>;
  return <LoginLink orderId={orderId} />;
}

function CustomerOrder({ orderId }: { orderId: string }) {
  const [result, setResult] = useState<Result | "loading" | "missing" | "login" | "error">("loading");
  const [version, setVersion] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    const origin = process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL || "http://localhost:9000";
    async function load() {
      try {
        const res = await fetch(origin.replace(/\/$/, "") + "/store/checkout/orders/" + encodeURIComponent(orderId), {
          credentials: "include",
          cache: "no-store",
          headers: { "x-publishable-api-key": process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY || "" },
          signal: controller.signal,
        });
        if (controller.signal.aborted) return;
        if (res.status === 401) return setResult("login");
        if (res.status === 404) return setResult("missing");
        if (!res.ok) throw new Error();
        const data = await res.json();
        if (data.order_id !== orderId || typeof data.status !== "string" || !Object.hasOwn(labels, data.status)) throw new Error();
        const expiresAt = typeof data.expires_at === "string" && Number.isFinite(Date.parse(data.expires_at)) ? data.expires_at : null;
        if (!controller.signal.aborted) setResult({ status: data.status, transfer: readManualTransfer(data.manual_transfer), expiresAt });
      } catch {
        if (!controller.signal.aborted) setResult("error");
      }
    }
    void load();
    return () => controller.abort();
  }, [orderId, version]);

  if (result === "loading") return <p role="status">Загружаем заказ…</p>;
  if (result === "login") return <LoginLink orderId={orderId} />;
  if (result === "missing") return <p>Заказ не найден в вашем аккаунте.</p>;
  return (
    <>
      {result === "error" ? <p role="alert">Не удалось получить статус заказа.</p> : (
        <>
          <p>Заказ {orderId}</p>
          <h2>{labels[result.status]}</h2>
          {result.status === "pending_payment" && result.expiresAt && (
            <OrderTransferInstructions transfer={result.transfer} expiresAt={result.expiresAt} />
          )}
        </>
      )}
      <button type="button" onClick={() => { setResult("loading"); setVersion(version + 1); }}>Обновить статус</button>
    </>
  );
}
