const http = require("http");
const fs = require("fs");
const path = require("path");

const rootDir = __dirname;
const uploadsDir = path.join(rootDir, "uploads");

// Read the OpenAI key from the .env file.
// The key never goes in the code or to the browser.
let openaiKey = "";
try {
  const envText = fs.readFileSync(path.join(rootDir, ".env"), "utf8");
  const lines = envText.split("\n");
  for (const line of lines) {
    if (line.startsWith("OPENAI_API_KEY=")) {
      openaiKey = line.slice("OPENAI_API_KEY=".length).trim();
    }
  }
} catch (err) {
  console.log("No .env file found yet.");
}

const contentTypes = {
  ".html": "text/html",
  ".css": "text/css",
  ".js": "text/javascript"
};

// Helper: read the whole body of a request before using it.
function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => (body += chunk));
    req.on("end", () => resolve(body));
    req.on("error", reject);
  });
}

// Helper: ask OpenAI to clean and explain the code.
async function askOpenAI(code, language) {
  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": "Bearer " + openaiKey
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content:
            "You are a code cleaning assistant. The user gives you a code snippet." +
            " Return ONLY valid JSON with these exact keys:" +
            ' "cleanedCode" (the rewritten, cleaned-up code),' +
            ' "explanation" (plain English explanation of what the code does),' +
            ' "tips" (tips for cleaner syntax),' +
            ' "securityOld" (security problems in the original code, or "None found"),' +
            ' "securityNew" (security problems remaining or newly introduced in the cleaned code, or "None found").' +
            " Do not include markdown or code fences, just the JSON object."
        },
        {
          role: "user",
          content: "Language: " + language + "\n\nCode:\n" + code
        }
      ],
      temperature: 0.2
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error("OpenAI request failed: " + response.status + " " + errorText);
  }

  const data = await response.json();
  return data.choices[0].message.content;
}

const server = http.createServer(async (req, res) => {

  // POST /api/clean: send the code to OpenAI and return the result.
  if (req.method === "POST" && req.url === "/api/clean") {
    try {
      const body = await readBody(req);
      const { code, language } = JSON.parse(body);

      if (!code || !code.trim()) {
        res.writeHead(400, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: "No code was sent." }));
        return;
      }

      if (!openaiKey || openaiKey === "your-key-here") {
        res.writeHead(500, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: "No OpenAI API key set. Put your key in the .env file." }));
        return;
      }

      console.log("Asking OpenAI to clean " + language + " code...");
      const aiText = await askOpenAI(code, language);

      // The AI should return JSON. Try to parse it.
      let result;
      try {
        result = JSON.parse(aiText);
      } catch (err) {
        // If the AI wrapped it in code fences, strip them and try again.
        const cleaned = aiText.replace(/```json|```/g, "").trim();
        try {
          result = JSON.parse(cleaned);
        } catch (err2) {
          // Give up on parsing, just send the raw text as the explanation.
          result = {
            cleanedCode: code,
            explanation: aiText,
            tips: "The AI did not return clean JSON.",
            securityOld: "Unknown",
            securityNew: "Unknown"
          };
        }
      }

      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify(result));
    } catch (err) {
      console.log("Error:", err.message);
      res.writeHead(500, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: err.message }));
    }
    return;
  }

  // POST /upload: save one file into the uploads folder.
  if (req.method === "POST" && req.url === "/upload") {
    const originalName = decodeURIComponent(req.headers["x-file-name"] || "");
    const fileName = path.basename(originalName);
    if (!fileName) {
      res.statusCode = 400;
      res.end("Missing file name");
      return;
    }
    fs.mkdirSync(uploadsDir, { recursive: true });
    const out = fs.createWriteStream(path.join(uploadsDir, Date.now() + "-" + fileName));
    req.pipe(out);
    out.on("finish", () => res.end("File received"));
    out.on("error", () => {
      res.statusCode = 500;
      res.end("Could not save file");
    });
    return;
  }

  // GET: serve the files in the project folder.
  const fileName = req.url === "/" ? "index.html" : req.url;
  const filePath = path.join(rootDir, fileName);

  // Stop requests that try to escape the folder, like /../server.js
  if (!filePath.startsWith(rootDir)) {
    res.writeHead(403);
    res.end("Not allowed");
    return;
  }

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404);
      res.end("File Not Found");
      return;
    }
    res.writeHead(200, {
      "Content-Type": contentTypes[path.extname(filePath)] || "application/octet-stream"
    });
    res.end(data);
  });
});

server.listen(3000, () => {
  console.log("Server running on port 3000");
});
