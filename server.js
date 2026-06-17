// Минимальный zero-deps статический сервер для хаба-развилки go.nolabel.kz.
// Отдаёт index.html на любой путь (страница одна). Railway: npm start → node server.js.
const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = process.env.PORT || 3000;
const FILE = path.join(__dirname, "index.html");

http
  .createServer((req, res) => {
    // фавикон не держим — гасим, чтобы не отдавать html на /favicon.ico
    if (req.url === "/favicon.ico") {
      res.writeHead(204);
      return res.end();
    }
    res.writeHead(200, {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-cache",
    });
    // читаем при каждом запросе — правки видны без перезапуска, файл крошечный
    fs.createReadStream(FILE).pipe(res);
  })
  .listen(PORT, () => console.log("promo-hub слушает на :" + PORT));
