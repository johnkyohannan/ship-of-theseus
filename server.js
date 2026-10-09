const http = require("http");
const fs = require("fs");
const path = require("path");

const publicDir = path.join(__dirname, "screen info");
const uploadsDir = path.join(__dirname, "uploads");

const contentTypes = {
  ".html": "text/html",
  ".css": "text/css",
  ".js": "text/javascript"
};

const server = http.createServer((req, res) => {

  // POST /upload: save one file into the uploads folder.
  if (req.method === "POST" && req.url === "/upload") {
    const originalName = decodeURIComponent(req.headers["x-file-name"] || "");
    const fileName = path.basename(originalName);   // removes any folder parts
    if (!fileName) {
      res.statusCode = 400;
      res.end("Missing file name");
      return;
    }
    fs.mkdirSync(uploadsDir, { recursive: true });
    // The timestamp keeps two files with the same name from overwriting each other.
    const out = fs.createWriteStream(path.join(uploadsDir, Date.now() + "-" + fileName));
    req.pipe(out);
    out.on("finish", () => res.end("File received"));
    out.on("error", () => {
      res.statusCode = 500;
      res.end("Could not save file");
    });
    return;
  }

  // GET: serve the static files in the public folder.
  const fileName = req.url === "/" ? "home.html" : req.url;
  const filePath = path.join(publicDir, fileName);
  if (!filePath.startsWith(publicDir)) {
    res.writeHead(404);
    res.end("File Not Found");
    return;
  }
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404);
      res.end("File Not Found");
      return;
    }
    res.writeHead(200, { "Content-Type": contentTypes[path.extname(filePath)] || "application/octet-stream" });
    res.end(data);
  });
});

server.listen(3000, () => {
  console.log("Server running on port 3000");
});