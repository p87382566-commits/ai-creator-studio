const http = require("http");
const fs = require("fs");
const path = require("path");

const port = process.env.PORT || 3000;

const server = http.createServer((req, res) => {
  if (req.url === "/api/health") {
    res.writeHead(200, {
      "Content-Type": "application/json"
    });
    return res.end(JSON.stringify({
      ok: true,
      app: "AI Creator Studio"
    }));
  }

  let file = req.url.split("?")[0];
  if (file === "/") file = "/index.html";

  const allowed = ["/index.html", "/style.css", "/app.js"];

  if (!allowed.includes(file)) {
    res.writeHead(404);
    return res.end("Not found");
  }

  const types = {
    ".html": "text/html",
    ".css": "text/css",
    ".js": "text/javascript"
  };

  fs.readFile(path.join(__dirname, file), (err, data) => {
    if (err) {
      res.writeHead(404);
      return res.end("File not found");
    }

    res.writeHead(200, {
      "Content-Type": types[path.extname(file)]
    });
    res.end(data);
  });
});

server.listen(port, "0.0.0.0", () => {
  console.log("AI Creator Studio is running");
});
