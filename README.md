# promo-hub — единый QR промоутера (Etemia + nolabel)

Одна страница-развилка на `go.nolabel.kz`. Промоутер раздаёт **один** QR; человек
сканирует → попадает на хаб → выбирает магазин (Etemia или nolabel) → метка
`?ref=` едет с ним и засчитывается в заказ. Один QR = один промоутер = оба магазина.

```
        ┌─────────────┐  выбор магазина
 QR ─►  │ go.nolabel  │ ───────────────►  etemia.kz/?ref=p1   ─► кука et_ref ─► заказ.referrer
 ?ref=p1│   .kz хаб   │ ───────────────►  nolabel.kz/?ref=p1  ─► кука nl_ref ─► заказ.referrer
        └─────────────┘
```

## Локально
```
npm i           # один раз (для генератора QR)
npm start       # хаб на http://localhost:3000  (зеро-деп статика)
```
Проверка метки: открой `http://localhost:3000/?ref=p1` — внизу появится
«промо-метка: p1», а кнопки поведут на `…/?ref=p1`.

## Деплой (Railway + Cloudflare)
1. **Railway** → New Service → Deploy from repo (этой папки). Сборки нет, старт `npm start`
   (`server.js` слушает `$PORT`). Зависимостей в рантайме нет.
2. Railway → Settings → **Networking → Custom Domain** → `go.nolabel.kz`. Railway даст
   CNAME-таргет (`…up.railway.app`).
3. **Cloudflare** (зона nolabel.kz) → DNS → добавить запись:
   `CNAME  go  →  <таргет от Railway>`, Proxy **DNS only** (серое облако) на время
   выдачи сертификата, потом можно включить прокси.
4. Готово: `https://go.nolabel.kz/?ref=p1`.

## QR-коды
```
npm run qr            # PNG + LEGEND.txt в ~/Desktop/promo-qr
```
Каждый QR ведёт на `go.nolabel.kz/?ref=<слаг>`. Слаг внутри QR менять нельзя.

## Добавить промоутера
Одинаковый слаг в **трёх** местах, затем перегенерить QR:
1. `promo-hub/scripts/gen-qr.mjs` → массив `PROMOTERS`
2. `etemia-shop/lib/promoters.ts` → `PROMOTERS`
3. `numero-shop/lib/promoters.ts` → `PROMOTERS`

Имена правятся свободно (на QR не влияют — в QR только слаг).

## Где смотреть выплаты
Админка каждого магазина → `/admin/orders` → блок «📣 Промоутеры — к выплате»
(кол-во заказов + сумма, без отменённых). Итог по промоутеру за оба магазина —
сложить две цифры.

## ⚠️ Перед запуском в Etemia (один раз)
В Etemia добавлено поле `Order.referrer`. Его нужно прокатить на прод-БД:
```
cd etemia-shop
# DATABASE_URL = прод-строка (Railway → Variables)
npx prisma db push
```
Поле nullable — изменение безопасное и обратимое, существующие заказы не трогает.
В nolabel механика уже на проде, ничего катить не надо.
