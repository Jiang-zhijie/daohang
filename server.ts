import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import Database from "better-sqlite3";

const db = new Database('shop.db');

db.exec(`
  CREATE TABLE IF NOT EXISTS shop (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    name TEXT,
    description TEXT,
    address TEXT,
    phone TEXT,
    guideText TEXT,
    photos TEXT,
    latitude REAL,
    longitude REAL
  )
`);

// Initialize default row if not exists
const stmt = db.prepare(`INSERT OR IGNORE INTO shop (id, name, description, address, phone, guideText, photos, latitude, longitude) VALUES (1, '', '', '', '', '', '[]', 39.9042, 116.4074)`);
stmt.run();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  app.get("/api/shop", (req, res) => {
    try {
      const row = db.prepare('SELECT * FROM shop WHERE id = 1').get() as any;
      if (row) {
        row.photos = JSON.parse(row.photos || '[]');
      }
      res.json(row);
    } catch (e) {
      res.status(500).json({ error: String(e) });
    }
  });

  app.post("/api/shop", (req, res) => {
    try {
      const { name, description, address, phone, guideText, photos, latitude, longitude } = req.body;
      const stmt = db.prepare(`
        UPDATE shop SET 
          name = ?, description = ?, address = ?, phone = ?, guideText = ?, photos = ?, latitude = ?, longitude = ?
        WHERE id = 1
      `);
      stmt.run(name, description, address, phone, guideText, JSON.stringify(photos || []), latitude, longitude);
      res.json({ success: true });
    } catch (e) {
      res.status(500).json({ error: String(e) });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
