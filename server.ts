import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import fs from "fs-extra";
import multer from "multer";
import { fileURLToPath } from "url";
import { google } from "googleapis";
import { Readable } from "stream";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Google Drive configuration
const folderId = process.env.GOOGLE_DRIVE_FOLDER_ID;
let drive: any = null;

async function initDrive() {
  const serviceAccountJson = process.env.GOOGLE_SERVICE_ACCOUNT_JSON;
  if (!serviceAccountJson || !folderId) {
    console.warn("⚠️ Google Drive credentials missing. Check GOOGLE_SERVICE_ACCOUNT_JSON and GOOGLE_DRIVE_FOLDER_ID.");
    return null;
  }

  try {
    const credentials = JSON.parse(serviceAccountJson);
    const auth = new google.auth.GoogleAuth({
      credentials,
      scopes: ["https://www.googleapis.com/auth/drive"],
    });
    return google.drive({ version: "v3", auth });
  } catch (error) {
    console.error("❌ Failed to initialize Google Drive:", error);
    return null;
  }
}

const initialData = {
  settings: {
    hero: {
      badge: 'Best Event Planner in Bandung',
      titlePart1: 'Plan Your Next',
      titlePart2: 'Event Today',
      description: 'Spektrum Production adalah mitra kreatif Anda dalam merencanakan dan mengeksekusi pengalaman tak terlupakan dengan detail sempurna dan inovasi tanpa batas.',
      videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-audience-raising-their-arms-at-a-music-concert-4475-large.mp4',
      whyUsImage: '',
      stats: [
        { value: '500+', label: 'Events Managed' },
        { value: '100+', label: 'Global Clients' }
      ]
    },
    contact: {
      phone: '+62-8212-1009-683',
      email: 'spektrumproduction0@gmail.com',
      address: 'Wisma Graha Putra, Jl. H. Wasid No. 29, Bandung',
      instagram: '@spektrumproduction.id',
      whatsapp: '6282121009683'
    }
  },
  banners: [],
  services: [
    { id: '1', title: "MICE & Corporate", description: "Formal affairs with professional touch.", color: "bg-[#004094]", image: "https://images.unsplash.com/photo-1511578314322-379afb476865?q=80&w=2669&auto=format&fit=crop", order: 0 },
    { id: '2', title: "Wedding Planner", description: "Your magical day, perfectly managed.", color: "bg-[#FF9F1C]", image: "https://images.unsplash.com/photo-1519741497674-611481863552?q=80&w=2670&auto=format&fit=crop", order: 1 },
    { id: '3', title: "Music Concert", description: "Epic stages for legendary sounds.", color: "bg-[#FF5D5D]", image: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?q=80&w=2670&auto=format&fit=crop", order: 2 },
    { id: '4', title: "Private Party", description: "Intimate and exclusive gatherings.", color: "bg-[#2EC4B6]", image: "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?q=80&w=2670&auto=format&fit=crop", order: 3 }
  ],
  portfolio: [],
  productionServices: [
    { id: 'p1', name: "Concert Sound & Stage", icon: "sparkles", description: "Layanan panggung konser megah kelas dunia dengan kekuatan rigging kokoh, sistem tata suara line-array berkualitas premium, serta tata pencahayaan profesional.", image: "https://images.unsplash.com/photo-1459749411177-042180ce673c?q=80&w=2670&auto=format&fit=crop", categoryTag: "Concert", order: 0 },
    { id: 'p2', name: "Corporate Exhibition Booth", icon: "layers", description: "Desain, instalasi, dan fabrikasi booth pameran korporat custom yang merepresentasikan identitas brand Anda secara modern, interaktif, dan berkelas tinggi.", image: "https://images.unsplash.com/photo-1540575861501-7c9111292c3b?q=80&w=2670&auto=format&fit=crop", categoryTag: "Corporate", order: 1 },
    { id: 'p3', name: "Wedding Stage Styling", icon: "target", description: "Estetika panggung pelaminan romantis mewah dengan perpaduan elemen dekorasi floral art modern, curtain lights, dan tata panggung terstruktur rapi.", image: "https://images.unsplash.com/photo-1519225495810-751bd511ccf7?q=80&w=2670&auto=format&fit=crop", categoryTag: "Wedding", order: 2 },
    { id: 'p4', name: "MICE Conference Setup", icon: "users", description: "Penyusunan ruang konfrensi terintegrasi meliputi videowall LED Screen raksasa, lighting panggung warm-white, mic delegasi, dan operator ahli.", image: "https://images.unsplash.com/photo-1511578314322-379afb476865?q=80&w=2669&auto=format&fit=crop", categoryTag: "MICE", order: 3 },
    { id: 'p5', name: "Lighting & Show Effects", icon: "box", description: "Instalasi laser beam multicolor, dry ice smoke machine, lighting sorot sky-tracker, dan kembang api panggung untuk dramatisasi puncak acara.", image: "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?q=80&w=2670&auto=format&fit=crop", categoryTag: "Private", order: 4 }
  ],
  clients: [],
  members: [
    { id: 'm1', name: "John Doe", role: "Creative Director", image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=2574&auto=format&fit=crop", order: 0 },
    { id: 'm2', name: "Jane Smith", role: "Project Manager", image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=2574&auto=format&fit=crop", order: 1 },
    { id: 'm3', name: "Mike Johnson", role: "Technical Lead", image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=2574&auto=format&fit=crop", order: 2 }
  ],
  gallery: [
    { id: 'g1', title: "International Music Festival", image: "https://images.unsplash.com/photo-1459749411177-042180ce673c?q=80&w=2670&auto=format&fit=crop", category: "Concert", order: 0 },
    { id: 'g2', title: "Corporate Annual Gala", image: "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?q=80&w=2669&auto=format&fit=crop", category: "Corporate", order: 1 },
    { id: 'g3', title: "Luxury Garden Wedding", image: "https://images.unsplash.com/photo-1519225495810-751bd511ccf7?q=80&w=2670&auto=format&fit=crop", category: "Wedding", order: 2 },
    { id: 'g4', title: "Tech Innovation Summit", image: "https://images.unsplash.com/photo-1505373877841-8d25f7d46678?q=80&w=2612&auto=format&fit=crop", category: "MICE", order: 3 },
    { id: 'g5', title: "Private Beach Party", image: "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?q=80&w=2670&auto=format&fit=crop", category: "Private", order: 4 },
    { id: 'g6', title: "Product Launch Event", image: "https://images.unsplash.com/photo-1540575861501-7c9111292c3b?q=80&w=2670&auto=format&fit=crop", category: "Marketing", order: 5 },
    { id: 'g7', title: "Award Night Ceremony", image: "https://images.unsplash.com/photo-1516280440614-37939bbacd81?q=80&w=2670&auto=format&fit=crop", category: "Awards", order: 6 },
    { id: 'g8', title: "Exhibition Showcase", image: "https://images.unsplash.com/photo-1531058020387-3be344556be6?q=80&w=2670&auto=format&fit=crop", category: "Exhibition", order: 7 }
  ]
};

async function findOrCreateDbFile(driveInstance: any) {
  if (!driveInstance || !folderId) return null;

  try {
    const res = await driveInstance.files.list({
      q: `'${folderId}' in parents and name = 'db.json' and trashed = false`,
      fields: "files(id, name)",
    });

    if (res.data.files.length > 0) {
      return res.data.files[0].id;
    }

    // Create initial db.json
    const media = {
      mimeType: "application/json",
      body: Readable.from(JSON.stringify(initialData, null, 2)),
    };

    const fileMetadata = {
      name: "db.json",
      parents: [folderId],
    };

    const newFile = await driveInstance.files.create({
      resource: fileMetadata,
      media: media,
      fields: "id",
    });

    return newFile.data.id;
  } catch (error) {
    console.error("❌ Error in findOrCreateDbFile:", error);
    return null;
  }
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  // CORS: allow Firebase Hosting frontend to call this backend cross-origin.
  // Set FRONTEND_ORIGIN in production (e.g. https://spektrum-production.web.app).
  app.use((req, res, next) => {
    const allowed = process.env.FRONTEND_ORIGIN || '*';
    res.setHeader('Access-Control-Allow-Origin', allowed);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,DELETE,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    if (req.method === 'OPTIONS') {
      res.sendStatus(204);
      return;
    }
    next();
  });

  app.use(express.json());
  
  // Setup local directories as fallback/temp
  const uploadsDir = path.join(process.cwd(), "public", "uploads");
  const tempUploadsDir = path.join(process.cwd(), "temp-uploads");
  const dataDir = path.join(process.cwd(), "data");
  await fs.ensureDir(uploadsDir);
  await fs.ensureDir(tempUploadsDir);
  await fs.ensureDir(dataDir);

  const upload = multer({ dest: tempUploadsDir });

  let dbFileId: string | null = null;

  // Initialize Drive asynchronously so it doesn't block server startup
  initDrive().then(async (driveInstance) => {
    drive = driveInstance;
    if (drive) {
      dbFileId = await findOrCreateDbFile(drive);
      console.log(dbFileId ? "✅ db.json found/created on Drive" : "⚠️ db.json could not be initialized on Drive");
    }
  }).catch(err => {
    console.error("❌ Drive initialization background error:", err);
  });

  // Helper read JSON from Drive or Local
  const readDb = async () => {
    if (drive && dbFileId) {
      try {
        const res = await drive.files.get({ fileId: dbFileId, alt: "media" });
        // Handle different response types from Drive SDK
        if (typeof res.data === 'string') return JSON.parse(res.data);
        if (typeof res.data === 'object' && res.data !== null) return res.data;
        
        throw new Error("Unexpected data type from Drive");
      } catch (error) {
        console.warn("Drive read failed, falling back to local:", error);
      }
    }
    
    // Fallback to local
    const dbPath = path.join(dataDir, "db.json");
    if (await fs.pathExists(dbPath)) {
      return fs.readJson(dbPath);
    }
    
    // Default initial data if nothing exists
    return initialData;
  };

  const writeDb = async (data: any) => {
    // Always write to local as backup
    const dataDir = path.join(process.cwd(), "data");
    await fs.ensureDir(dataDir);
    const dbPath = path.join(dataDir, "db.json");
    await fs.writeJson(dbPath, data, { spaces: 2 });

    // Write to drive if available
    if (drive && dbFileId) {
      try {
        await drive.files.update({
          fileId: dbFileId,
          media: {
            mimeType: "application/json",
            body: Readable.from(JSON.stringify(data, null, 2)),
          },
        });
      } catch (error) {
        console.error("Drive write failed:", error);
      }
    }
  };

  // API Routes
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", driveConnected: !!drive });
  });

  app.get("/api/data", async (_req, res) => {
    console.log("GET /api/data requested");
    try {
      const data = await readDb();
      res.json(data);
    } catch (error) {
      console.error("Failed to read data:", error);
      res.status(500).json({ error: "Failed to read data" });
    }
  });

  app.post("/api/data/settings/:key", async (req, res) => {
    console.log(`POST /api/data/settings/${req.params.key} requested`);
    try {
      const { key } = req.params;
      const data = await readDb();
      data.settings[key] = req.body;
      await writeDb(data);
      res.json({ success: true });
    } catch (error) {
      console.error("Failed to update settings:", error);
      res.status(500).json({ error: "Failed to update settings" });
    }
  });

  app.post("/api/data/collection/:collection", async (req, res) => {
    console.log(`POST /api/data/collection/${req.params.collection} requested`);
    try {
      const { collection } = req.params;
      const data = await readDb();
      
      const item = req.body;
      if (!data[collection]) data[collection] = [];

      if (item.id) {
        const index = data[collection].findIndex((i: any) => i.id === item.id);
        if (index !== -1) {
          data[collection][index] = item;
        } else {
          data[collection].push(item);
        }
      } else {
        item.id = Date.now().toString(36) + Math.random().toString(36).substring(2);
        data[collection].push(item);
      }

      await writeDb(data);
      res.json(item);
    } catch (error) {
      console.error("Failed to update collection:", error);
      res.status(500).json({ error: "Failed to update collection" });
    }
  });

  app.delete("/api/data/collection/:collection/:id", async (req, res) => {
    console.log(`DELETE /api/data/collection/${req.params.collection}/${req.params.id} requested`);
    try {
      const { collection, id } = req.params;
      const data = await readDb();
      if (data[collection]) {
        data[collection] = data[collection].filter((i: any) => i.id !== id);
      }
      await writeDb(data);
      res.json({ success: true });
    } catch (error) {
      console.error("Failed to delete item:", error);
      res.status(500).json({ error: "Failed to delete item" });
    }
  });

  app.post("/api/upload", upload.single("file"), async (req, res) => {
    console.log("POST /api/upload requested");
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    // If drive is ready, upload to drive
    if (drive && folderId) {
      try {
        const fileMetadata = {
          name: `${Date.now()}_${req.file.originalname.replace(/[^a-zA-Z0-9.]/g, "_")}`,
          parents: [folderId],
        };
        
        const media = {
          mimeType: req.file.mimetype,
          body: fs.createReadStream(req.file.path),
        };

        const driveFile = await drive.files.create({
          resource: fileMetadata,
          media: media,
          fields: "id",
        });

        // Cleanup local temp file
        await fs.remove(req.file.path);

        const fileUrl = `/api/drive-file/${driveFile.data.id}?mimeType=${encodeURIComponent(req.file.mimetype)}`;
        return res.json({ url: fileUrl });
      } catch (error: any) {
        console.error("Drive upload error, keeping local file:", error);
      }
    }

    try {
      // Fallback/Default: Move to public/uploads
      const fileName = `${Date.now()}_${req.file.originalname.replace(/[^a-zA-Z0-9.]/g, "_")}`;
      const targetPath = path.join(uploadsDir, fileName);
      
      console.log(`Fallback: Moving ${req.file.path} to ${targetPath}`);
      
      // Ensure target directory exists
      await fs.ensureDir(path.dirname(targetPath));
      await fs.move(req.file.path, targetPath, { overwrite: true });
      
      res.json({ url: `/uploads/${fileName}?mimeType=${encodeURIComponent(req.file.mimetype)}` });
    } catch (err: any) {
      console.error("Local upload/move failure details:", err);
      // Cleanup temp file if move failed
      if (req.file && req.file.path) {
        await fs.remove(req.file.path).catch(() => {});
      }
      res.status(500).json({ error: `Upload move failed: ${err.message}` });
    }
  });

  // Serve file from Drive (Proxy with local caching for beautiful range and seek support)
  app.get("/api/drive-file/:fileId", async (req, res) => {
    try {
      if (!drive) return res.status(404).send("Drive not connected");
      const { fileId } = req.params;
      
      // Setup cache path inside data/cache directory
      const cacheDir = path.join(process.cwd(), "data", "cache");
      await fs.ensureDir(cacheDir);
      const cachePath = path.join(cacheDir, fileId);

      // Cache file locally if it's the first time requesting it
      if (!(await fs.pathExists(cachePath))) {
        console.log(`Caching file ${fileId} from Google Drive...`);
        const driveRes = await drive.files.get({ fileId, alt: "media" }, { responseType: "stream" });
        const writer = fs.createWriteStream(cachePath);
        driveRes.data.pipe(writer);
        await new Promise<void>((resolve, reject) => {
          writer.on("finish", () => resolve());
          writer.on("error", (err) => reject(err));
        });
        console.log(`File ${fileId} cached successfully.`);
      }

      // Fetch metadata for mimetype
      const fileInfo = await drive.files.get({ fileId, fields: "mimeType" }).catch(() => null);
      if (fileInfo && fileInfo.data.mimeType) {
        res.setHeader("Content-Type", fileInfo.data.mimeType);
      }

      // Use express response sendFile to natively support HTTP Range, content-length, and status 206!
      res.sendFile(cachePath);
    } catch (error) {
      console.error("Failed to proxy/serve file:", error);
      res.status(404).send("File not found");
    }
  });

  // Serve dynamically uploaded local files under /uploads path for Dev and Prod modes
  app.use("/uploads", express.static(uploadsDir));

  // Protect /api/* from falling through to Vite
  app.all("/api/*", (_req, res) => {
    res.status(404).json({ error: "API route not found" });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server Cloud ready on port ${PORT}`);
    if (!drive) {
      console.warn("⚠️ SERVER RUNNING WITHOUT GOOGLE DRIVE. Please set environment variables.");
    } else {
      console.log("✅ Google Drive Connected");
    }
  });
}

startServer();
