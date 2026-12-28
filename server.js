const http = require("http");
const fs = require("fs");
const path = require("path");

const port = process.env.PORT || 3000;
const apiKey = process.env.GEMINI_API_KEY;
const model = "gemini-3.5-flash";

async function generateAI(prompt) {
  if (!apiKey) {
    throw new Error("Gemini API key missing on server");
  }

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey
      },
      body: JSON.stringify({
        contents: [
          { parts: [{ text: prompt }] }
        ]
      })
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.error?.message || "Gemini API error"
    );
  }

  return data.candidates?.[0]?.content?.parts
    ?.map(part => part.text || "")
    .join("\n") || "No response generated";
}

const server = http.createServer(async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader(
    "Access-Control-Allow-Methods",
    "GET, POST, OPTIONS"
  );
  res.setHeader(
    "Access-Control-Allow-Headers",
    "Content-Type"
  );

  const sendJSON = (status, data) => {
    res.writeHead(status, {
      "Content-Type": "application/json"
    });
    res.end(JSON.stringify(data));
  };

  if (req.method === "OPTIONS") {
    res.writeHead(204);
    return res.end();
  }

  const url = new URL(req.url, "http://localhost");
  const route = url.pathname;

  if (route === "/api/health" && req.method === "GET") {
    return sendJSON(200, {
      ok: true,
      app: "AI Creator Studio",
      geminiConfigured: Boolean(apiKey)
    });
  }

  if (
    req.method === "POST" &&
    [
      "/api/image-prompt",
      "/api/video-prompt"
    ].includes(route)
  ) {
    let body = "";

    req.on("data", chunk => {
      body += chunk;

      if (body.length > 100000) {
        req.destroy();
      }
    });

    req.on("end", async () => {
      try {
        const input = JSON.parse(body || "{}");
        const story = String(
          input.prompt || input.story || ""
        ).trim();

        if (!story) {
          return sendJSON(400, {
            error: "Please enter a story or prompt"
          });
        }

        const isImage = route === "/api/image-prompt";

        const instruction = isImage
          ? "Create a detailed AI image generation prompt. Describe characters, setting, lighting, camera angle, art style and visual details. Keep character appearance consistent."
          : "Create a video plan from this story. Divide it into numbered scenes. For each scene provide visual description, action, camera movement, narration and approximate duration.";

        const result = await generateAI(
          `${instruction}\n\nStory:\n${story}`
        );

        return sendJSON(200, {
          success: true,
          result
        });

      } catch (error) {
        console.error("AI error:", error.message);

        return sendJSON(500, {
          error: error.message
        });
      }
    });

    return;
  }

  if (req.method !== "GET") {
    res.writeHead(405);
    return res.end("Method not allowed");
  }

  let file = route === "/" ? "/index.html" : route;

  const allowed = [
    "/index.html",
    "/style.css",
    "/app.js"
  ];

  if (!allowed.includes(file)) {
    res.writeHead(404);
    return res.end("Not found");
  }

  const types = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "text/javascript; charset=utf-8"
  };

  fs.readFile(
    path.join(__dirname, file.slice(1)),
    (err, data) => {
      if (err) {
        res.writeHead(404);
        return res.end("File not found");
      }

      res.writeHead(200, {
        "Content-Type": types[path.extname(file)]
      });

      res.end(data);
    }
  );
});

server.listen(port, () => {
  console.log("AI Creator Studio is running on port " + port);
});
