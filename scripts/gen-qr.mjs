// Генератор ЕДИНЫХ QR-кодов промоутеров (Etemia + nolabel в одном QR).
//
// Запуск:  npm i            (один раз — поставит qrcode)
//          npm run qr       → PNG лягут в  ~/Desktop/promo-qr
//          node scripts/gen-qr.mjs <папка>   → в указанную папку
//
// Каждый QR ведёт на хаб  go.nolabel.kz/?ref=<слаг>. На хабе человек выбирает
// магазин, и метка ?ref= прокидывается дальше — в etemia.kz или nolabel.kz.
// Там middleware кладёт её в куку, а при заказе пишет в заказ. Один QR = один
// промоутер = оба магазина.
//
// ВАЖНО: слаг внутри QR менять НЕЛЬЗЯ — иначе старые распечатки перестанут
// засчитываться. Слаги ДОЛЖНЫ совпадать в трёх местах:
//   1) здесь (PROMOTERS ниже)
//   2) etemia-shop/lib/promoters.ts
//   3) numero-shop/lib/promoters.ts
// Имена правятся свободно — на QR они не влияют (в QR только слаг).

import QRCode from "qrcode";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const HUB = "https://go.nolabel.kz";
const CAMPAIGN = "promo_2026_06"; // метка кампании для аналитики (UTM)

// Промоутеры. Слаги — общие для Etemia и nolabel.
const PROMOTERS = [
  { ref: "p1", name: "Промоутер 1" },
  { ref: "p2", name: "Промоутер 2" },
];

const OUT =
  process.argv[2] ||
  path.join(process.env.USERPROFILE || process.env.HOME || ".", "Desktop", "promo-qr");

await mkdir(OUT, { recursive: true });

for (const p of PROMOTERS) {
  const url =
    `${HUB}/?ref=${p.ref}` +
    `&utm_source=promoter&utm_medium=qr&utm_campaign=${CAMPAIGN}&utm_content=${p.ref}`;
  const file = path.join(OUT, `qr-${p.ref}.png`);
  await QRCode.toFile(file, url, {
    errorCorrectionLevel: "M",
    width: 1200, // крупно — хватит для печати на A5/A4
    margin: 2,
    color: { dark: "#000000", light: "#ffffff" },
  });
  console.log(`OK  ${p.ref}  (${p.name})  ->  ${file}`);
  console.log(`    ${url}`);
}

// Легенда: какой файл кому и как всё считается.
const legend = [
  "Единый QR промоутеров — Etemia + nolabel",
  "========================================",
  "",
  "Какой файл кому отдать (метка зашита в QR):",
  ...PROMOTERS.map((p) => `  qr-${p.ref}.png   ->   ${p.name}   (метка: ${p.ref})`),
  "",
  "Как это работает:",
  "  1. Человек сканирует QR -> попадает на go.nolabel.kz/?ref=<метка> (хаб-развилка).",
  "  2. Выбирает магазин: Etemia или nolabel — метка ?ref= едет с ним дальше.",
  "  3. В магазине метка кладётся в куку на 60 дней (даже если закажет не сразу).",
  "  4. При оформлении заказа метка пишется в сам заказ.",
  "  5. Промоутер виден в Telegram-уведомлении продавцам (строка «📣 Промоутер»).",
  "  6. Итог к выплате — в админке КАЖДОГО магазина: /admin/orders,",
  "     блок «Промоутеры — к выплате». Сумма по двум магазинам = просто сложить.",
  "",
  "Один QR на промоутера покрывает ОБА магазина. Новый промоутер = добавить",
  "одинаковую строку в трёх местах (см. шапку этого файла) и перегенерить QR.",
  "Поменять имя промоутера: в lib/promoters.ts магазинов (на QR не влияет).",
  "",
].join("\n");
await writeFile(path.join(OUT, "LEGEND.txt"), legend, "utf8");

console.log(`\nГотово. Папка: ${OUT}`);
console.log("Легенда: LEGEND.txt (кто есть кто + как считается).");
