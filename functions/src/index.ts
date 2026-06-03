import { onRequest } from "firebase-functions/v2/https";
import { logger } from "firebase-functions";
import express, { Request, Response, NextFunction } from "express";
import { google, drive_v3 } from "googleapis";
import { Readable } from "stream";
import multer from "multer";
import fs from "fs-extra";
import path from "path";
import os from "os";

const FOLDER_ID = process.env.GOOGLE_DRIVE_FOLDER_ID || "1DTG_vfD2vCFFdhy14C3lG2wcwxqGnWb8";

const initialData = {
  settings: {
    hero: {
      badge: "Best Event Planner in Bandung",
      titlePart1: "Plan Your Next",
      titlePart2: "Event Today",
      description:
        "Spektrum Production adalah mitra kreatif Anda dalam merencanakan dan mengeksekusi pengalaman tak terlupakan dengan detail sempurna dan inovasi tanpa batas.",
      videoUrl:
        "https://assets.mixkit.co/videos/preview/mixkit-audience-raising-their-arms-at-a-music-concert-4475-large.mp4",
      whyUsImage: "",
      stats: [
        { value: "500+", label: "Events Managed" },
        { value: "100+", label: "Global Clients" },
      ],
    },
    contact: {
      phone: "+62-8212-1009-683",
      email: "spektrumproduction0@gmail.com",
      address: "Wisma Graha Putra, Jl. H. Wasid No. 29, Bandung",
      instagram: "@spektrumproduction.id",
      whatsapp: "6282121009683",
    },
  },
  banners: [],
  services: [],
  portfolio: [],
  productionServices: [],
  clients: [],
  members: [],
  gallery: [],
};

let driveClient: drive_v3.Drive | null = null;
let dbFileId: string | null = null;

async function getDrive(): Promise<drive_v3.Drive> {
  if (driveClient) return driveClient;
  // Application Default Credentials — automatically provided by Firebase Functions runtime
  // The default service account already has Drive folder share (firebase-adminsdk-fbsvc@...)
  const auth = new google.auth.GoogleAuth({
    scopes: ["https://www.googleapis.com/auth/drive"],
  });
  driveClient = google.drive({ version: "v3", auth });
  return driveClient;
}

async function findOrCreateDbFile(): Promise<string | null> {
  if (dbFileId) return dbFileId;
  try {
    const drive = await getDrive();
    const res = await drive.files.list({
      q: `'${FOLDER_ID}' in parents and name = 'db.json' and trashed = false`,
      fields: "files(id, name)",
    });

    if (res.data.files && res.data.files.length > 0) {
      dbFileId = res.data.files[0].id!;
      return dbFileId;
    }

    const newFile = await drive.files.create({
      requestBody: { name: "db.json", parents: [FOLDER_ID] },
      media: {
        mimeType: "application/json",
        body: Readable.from(JSON.stringify(initialData, null, 2)),
      },
      fields: "id",
    });
    dbFileId = newFile.data.id!;
    return dbFileId;
  } catch (error) {
    logger.error("findOrCreateDbFile failed", error);
    return null;
  }
}

async function readDb(): Promise<any> {
  try {
    const drive = await getDrive();
    const id = await findOrCreateDbFile();
    if (!id) return initialData;
    const res = await drive.files.get({ fileId: id, alt: "media" });
    if (typeof res.data === "string") return JSON.parse(res.data);
    if (typeof res.data === "object" && res.data !== null) return res.data;
    return initialData;
  } catch (error) {
    logger.error("readDb failed", error);
    return initialData;
  }
}

async function writeDb(data: any): Promise<void> {
  const drive = await getDrive();
  const id = await findOrCreateDbFile();
  if (!id) throw new Error("Drive db file not available");
  await drive.files.update({
    fileId: id,
    media: {
      mimeType: "application/json",
      body: Readable.from(JSON.stringify(data, null, 2)),
    },
  });
}

const app = express();

app.use((req: Request, res: Response, next: NextFunction) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,DELETE,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  if (req.method === "OPTIONS") {
    res.sendStatus(204);
    return;
  }
  next();
});

app.use(express.json({ limit: "10mb" }));

const upload = multer({ dest: os.tmpdir() });

app.get("/api/health", async (_req, res) => {
  try {
    await getDrive();
    res.json({ status: "ok", driveConnected: true, folderId: FOLDER_ID });
  } catch (e: any) {
    res.json({ status: "ok", driveConnected: false, error: e.message });
  }
});

app.get("/api/data", async (_req, res) => {
  try {
    const data = await readDb();
    res.json(data);
  } catch (error) {
    logger.error("GET /api/data failed", error);
    res.status(500).json({ error: "Failed to read data" });
  }
});

app.post("/api/data/settings/:key", async (req, res) => {
  try {
    const { key } = req.params;
    const data = await readDb();
    data.settings = data.settings || {};
    data.settings[key] = req.body;
    await writeDb(data);
    res.json({ success: true });
  } catch (error) {
    logger.error("POST settings failed", error);
    res.status(500).json({ error: "Failed to update settings" });
  }
});

app.post("/api/data/collection/:collection", async (req, res) => {
  try {
    const { collection } = req.params;
    const data = await readDb();
    const item = req.body;
    if (!data[collection]) data[collection] = [];

    if (item.id) {
      const idx = data[collection].findIndex((i: any) => i.id === item.id);
      if (idx !== -1) data[collection][idx] = item;
      else data[collection].push(item);
    } else {
      item.id = Date.now().toString(36) + Math.random().toString(36).substring(2);
      data[collection].push(item);
    }

    await writeDb(data);
    res.json(item);
  } catch (error) {
    logger.error("POST collection failed", error);
    res.status(500).json({ error: "Failed to update collection" });
  }
});

app.delete("/api/data/collection/:collection/:id", async (req, res) => {
  try {
    const { collection, id } = req.params;
    const data = await readDb();
    if (data[collection]) {
      data[collection] = data[collection].filter((i: any) => i.id !== id);
    }
    await writeDb(data);
    res.json({ success: true });
  } catch (error) {
    logger.error("DELETE collection failed", error);
    res.status(500).json({ error: "Failed to delete item" });
  }
});

app.post("/api/upload", upload.single("file"), async (req, res) => {
  if (!req.file) {
    res.status(400).json({ error: "No file uploaded" });
    return;
  }
  try {
    const drive = await getDrive();
    const safeName = req.file.originalname.replace(/[^a-zA-Z0-9.]/g, "_");
    const driveFile = await drive.files.create({
      requestBody: {
        name: `${Date.now()}_${safeName}`,
        parents: [FOLDER_ID],
      },
      media: {
        mimeType: req.file.mimetype,
        body: fs.createReadStream(req.file.path),
      },
      fields: "id",
    });
    await fs.remove(req.file.path).catch(() => {});
    const url = `/api/drive-file/${driveFile.data.id}?mimeType=${encodeURIComponent(req.file.mimetype)}`;
    res.json({ url });
  } catch (error: any) {
    logger.error("upload failed", error);
    await fs.remove(req.file.path).catch(() => {});
    res.status(500).json({ error: `Upload failed: ${error.message}` });
  }
});

app.get("/api/drive-file/:fileId", async (req, res) => {
  try {
    const drive = await getDrive();
    const { fileId } = req.params;

    const fileInfo = await drive.files
      .get({ fileId, fields: "mimeType" })
      .catch(() => null);
    if (fileInfo && fileInfo.data.mimeType) {
      res.setHeader("Content-Type", fileInfo.data.mimeType);
    }
    res.setHeader("Cache-Control", "public, max-age=86400");

    const streamRes = await drive.files.get(
      { fileId, alt: "media" },
      { responseType: "stream" },
    );
    (streamRes.data as any).pipe(res);
  } catch (error) {
    logger.error("drive-file proxy failed", error);
    res.status(404).send("File not found");
  }
});

app.all("/api/*", (_req, res) => {
  res.status(404).json({ error: "API route not found" });
});

export const api = onRequest(
  {
    region: "asia-southeast1",
    memory: "256MiB",
    timeoutSeconds: 60,
    maxInstances: 10,
  },
  app,
);
