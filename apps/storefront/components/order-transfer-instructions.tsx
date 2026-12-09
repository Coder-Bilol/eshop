"use client";

import { useEffect, useState } from "react";
import { formatTransferAmount, type ManualTransfer } from "../lib/checkout";

export function OrderTransferInstructions({
  transfer, expiresAt,
}: {
  transfer: ManualTransfer | null;
  expiresAt: string;
}) {
  const deadline = Date.parse(expiresAt);
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const remaining = deadline - Date.now();
    if (remaining <= 0) return;
    const timer = window.setTimeout(() => setNow(Date.now()), remaining);
    return () => window.clearTimeout(timer);
  }, [deadline]);

  const time = new Intl.DateTimeFormat("ru-RU", {
    day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit",
    timeZone: "Europe/Moscow",
  }).format(deadline);
  return (
    <>
      <p>Срок резерва — до <time dateTime={expiresAt}>{time} МСК</time>.</p>
      {deadline <= now ? (
        <p>Срок перевода истёк. Уточните у магазина, можно ли оплатить заказ.</p>
      ) : transfer ? (
        <>
          <p>В приложении банка выберите перевод по СБП по номеру телефона. Сверьте реквизиты и сумму перед отправкой.</p>
          <dl>
            <dt>Телефон для перевода</dt><dd>{transfer.phone}</dd>
            <dt>Сумма к переводу</dt><dd>{formatTransferAmount(transfer.amount)}</dd>
          </dl>
          <p>Магазин подтвердит оплату после поступления денег. Если вы уже перевели деньги, повторять перевод не нужно.</p>
        </>
      ) : (
        <p>Запросите у магазина реквизиты и сумму для перевода по СБП. Укажите номер заказа.</p>
      )}
    </>
  );
}

