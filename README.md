# Eshop 🏡

Интернет-магазин на Next.js, TypeScript и Medusa с ручной оплатой по СБП.

## 🌿 Функции магазина

- 🔎 Удобный search по товарам и категориям.
- 🧭 Фильтры по цене, цвету, материалу, длине, типу товара и способу крепления.
- 🎨 Понятный выбор variant/SKU прямо на product detail page.
- 🛒 Guest cart, который можно собрать до регистрации.
- 🔐 Вход через Google OAuth или VK ID только тогда, когда он действительно нужен: перед оплатой.
- 🚚 Простые delivery methods с фиксированными тарифами.
- 💳 Покупатель переводит точную сумму с доставкой по телефону магазина в приложении своего банка.
- 📩 Email-уведомления о важных изменениях заказа.

## ✨ Killer Features

### 🧵 Variant-first shopping

Карниз, крепление или другой товар для дома редко бывает "одним вариантом". Eshop делает выбор аккуратным: покупатель видит доступные параметры и выбирает именно тот variant/SKU, который можно добавить в cart.

### 🛒 Cart без давления

Можно спокойно собрать guest cart без регистрации. Login появляется не в начале пути, а перед payment, когда покупатель уже готов оформить заказ.

### 🔁 Умное объединение cart

Если покупатель вошел в аккаунт, guest cart объединяется с customer cart. Одинаковые variant/SKU суммируются, а не превращаются в дубли и путаницу.

### ⏳ Честный `pending_payment`

Заказ создаётся в статусе `pending_payment`. Товар резервируется на 72 часа. До истечения резерва владелец может снова открыть `/orders/:id` и посмотреть сохранённые реквизиты. Если реквизиты недоступны, витрина предлагает уточнить их у магазина.

### 👀 Medusa Admin для оператора

Оператор видит contacts, products, delivery data, payment status, order status, total amount и payment method в Medusa Admin. Без отдельной самодельной admin panel.

## 🧭 Как выглядит покупка

1. Покупатель открывает storefront и смотрит товары для дома.
2. Использует категории, search и filters.
3. Открывает product detail page.
4. Выбирает цвет, размер, длину, материал или другой важный параметр.
5. Добавляет товар в cart.
6. Перед payment входит через Google OAuth или VK ID.
7. Заполняет checkout: имя, email, телефон, город, адрес, comment и delivery method.
8. Получает `pending_payment` order с резервом inventory.
9. Переводит указанную сумму по СБП в приложении банка.
10. Оператор проверяет поступление и выбирает `Mark as paid` в Medusa Admin. Покупатель видит «Оплачено» по ссылке на заказ и получает отдельное письмо при настроенной доставке почты.

## 🏗️ Технологический характер

Под капотом Eshop держится на понятной modular monolith architecture:

- **Storefront**: Next.js + TypeScript
- **Backend**: Medusa v2 + TypeScript
- **Database**: PostgreSQL
- **Оплата** — ручной перевод по СБП. ЮKassa запланирована как отдельная альтернативная интеграция.
- **Auth**: Google OAuth, VK ID
- **Operations**: Medusa Admin
- **Local runtime**: Windows 10 native Node.js/npm + local PostgreSQL

Главный принцип backend: **API -> Workflows -> Modules**. Medusa Core остается чистым, а external integrations живут в своих boundaries.

## 🖥️ Local development on Windows 10

Локальная разработка запускается нативно на Windows 10: Node.js/npm processes
для backend и storefront, плюс локальный PostgreSQL service. Docker containers
не обязательны для этого сценария. Дополнительный запуск собранного приложения
в Docker Desktop описан в [DEPLOYMENT-WINDOWS.md](DEPLOYMENT-WINDOWS.md).
Серверный сценарий: [DEPLOYMENT.md](DEPLOYMENT.md).

```bash
npm run check:local-env
npm run dev:local
npm run smoke:local
```

Для интерактивного запуска сервисов можно использовать:

```bash
npm run dev:local:watch
```

В Windows можно также запустить `start-local.bat` из корня проекта. Если батник
запущен из Windows Terminal, команды выполняются в текущей вкладке; при запуске
двойным кликом открывается новая вкладка Windows Terminal. Батник выводит ссылки
на storefront, backend и Medusa Admin, затем запускает оба локальных Node.js-процесса.

Шаблоны конфигурации лежат в `.env.example`, `apps/backend/.env.example` и
`apps/storefront/.env.example`. Реальные `.env` файлы игнорируются git и должны
содержать только local/non-production значения.

Полный локальный runbook: `.memory-bank/runbooks/local-development.md`.

Для проверки backend-owned catalog seed:

```bash
npm --workspace apps/backend run db:migrate:medusa
npm --workspace apps/backend run seed:medusa:catalog
npm --workspace apps/backend run smoke:catalog
npm --workspace apps/backend run smoke:product-detail
npm --workspace apps/storefront run test:e2e -- catalog product-detail
```

## 🔒 Что делает магазин надежным

- Оператор задаёт телефон в Medusa Admin → Settings → Store → Metadata: ключ `manual_sbp_phone`, формат `+7` и десять цифр. При оформлении заказа backend сохраняет номер и сумму. Изменение настройки относится к новым заказам.
- Страница статуса доступна владельцу после входа. Состояние оплаты меняется после ручной сверки поступления в Medusa Admin.
- При возврате оператор отправляет деньги покупателю через банк и фиксирует сумму возврата в Admin.
- Inventory резервируется для `pending_payment` order.
- Unpaid order отменяется или истекает через 72 часа.
- Customer data, cart, order, payment и inventory state защищены от потери.
