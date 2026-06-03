import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  deleteDoc,
  writeBatch,
} from 'firebase/firestore';
import { db } from './firebase';

const CLOUDINARY_CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || '';
const CLOUDINARY_UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || '';

export interface DbData {
  settings: {
    hero: any;
    contact: any;
    [key: string]: any;
  };
  banners: any[];
  services: any[];
  portfolio: any[];
  productionServices: any[];
  clients: any[];
  members: any[];
  gallery: any[];
  [key: string]: any;
}

export const COLLECTION_NAMES = [
  'banners',
  'services',
  'portfolio',
  'productionServices',
  'clients',
  'members',
  'gallery',
] as const;

export const SETTINGS_KEYS = ['hero', 'contact'] as const;

export function resolveMediaUrl(url: string | undefined | null): string {
  if (!url) return '';
  if (/^(https?:|data:|blob:)/i.test(url)) return url;
  return url;
}

const SEED_DATA: DbData = {
  settings: {
    hero: {
      badge: 'Best Event Planner in Bandung',
      titlePart1: 'Plan Your Next',
      titlePart2: 'Event Today',
      description:
        'Spektrum Production adalah mitra kreatif Anda dalam merencanakan dan mengeksekusi pengalaman tak terlupakan dengan detail sempurna dan inovasi tanpa batas.',
      videoUrl:
        'https://assets.mixkit.co/videos/preview/mixkit-audience-raising-their-arms-at-a-music-concert-4475-large.mp4',
      whyUsImage: '',
      stats: [
        { value: '500+', label: 'Events Managed' },
        { value: '100+', label: 'Global Clients' },
      ],
    },
    contact: {
      phone: '+62-8212-1009-683',
      email: 'spektrumproduction0@gmail.com',
      address: 'Wisma Graha Putra, Jl. H. Wasid No. 29, Bandung',
      instagram: '@spektrumproduction.id',
      whatsapp: '6282121009683',
    },
  },
  banners: [],
  services: [
    { id: 's1', title: 'MICE & Corporate', description: 'Formal affairs with professional touch.', color: 'bg-[#004094]', image: 'https://images.unsplash.com/photo-1511578314322-379afb476865?q=80&w=2669&auto=format&fit=crop', order: 0 },
    { id: 's2', title: 'Wedding Planner', description: 'Your magical day, perfectly managed.', color: 'bg-[#FF9F1C]', image: 'https://images.unsplash.com/photo-1519741497674-611481863552?q=80&w=2670&auto=format&fit=crop', order: 1 },
    { id: 's3', title: 'Music Concert', description: 'Epic stages for legendary sounds.', color: 'bg-[#FF5D5D]', image: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?q=80&w=2670&auto=format&fit=crop', order: 2 },
    { id: 's4', title: 'Private Party', description: 'Intimate and exclusive gatherings.', color: 'bg-[#2EC4B6]', image: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?q=80&w=2670&auto=format&fit=crop', order: 3 },
  ],
  portfolio: [],
  productionServices: [
    { id: 'p1', name: 'Concert Sound & Stage', icon: 'sparkles', description: 'Layanan panggung konser megah kelas dunia dengan kekuatan rigging kokoh, sistem tata suara line-array berkualitas premium, serta tata pencahayaan profesional.', image: 'https://images.unsplash.com/photo-1459749411177-042180ce673c?q=80&w=2670&auto=format&fit=crop', categoryTag: 'Concert', order: 0 },
    { id: 'p2', name: 'Corporate Exhibition Booth', icon: 'layers', description: 'Desain, instalasi, dan fabrikasi booth pameran korporat custom yang merepresentasikan identitas brand Anda secara modern, interaktif, dan berkelas tinggi.', image: 'https://images.unsplash.com/photo-1540575861501-7c9111292c3b?q=80&w=2670&auto=format&fit=crop', categoryTag: 'Corporate', order: 1 },
    { id: 'p3', name: 'Wedding Stage Styling', icon: 'target', description: 'Estetika panggung pelaminan romantis mewah dengan perpaduan elemen dekorasi floral art modern, curtain lights, dan tata panggung terstruktur rapi.', image: 'https://images.unsplash.com/photo-1519225495810-751bd511ccf7?q=80&w=2670&auto=format&fit=crop', categoryTag: 'Wedding', order: 2 },
    { id: 'p4', name: 'MICE Conference Setup', icon: 'users', description: 'Penyusunan ruang konfrensi terintegrasi meliputi videowall LED Screen raksasa, lighting panggung warm-white, mic delegasi, dan operator ahli.', image: 'https://images.unsplash.com/photo-1511578314322-379afb476865?q=80&w=2669&auto=format&fit=crop', categoryTag: 'MICE', order: 3 },
    { id: 'p5', name: 'Lighting & Show Effects', icon: 'box', description: 'Instalasi laser beam multicolor, dry ice smoke machine, lighting sorot sky-tracker, dan kembang api panggung untuk dramatisasi puncak acara.', image: 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?q=80&w=2670&auto=format&fit=crop', categoryTag: 'Private', order: 4 },
  ],
  clients: [],
  members: [
    { id: 'm1', name: 'John Doe', role: 'Creative Director', image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=2574&auto=format&fit=crop', order: 0 },
    { id: 'm2', name: 'Jane Smith', role: 'Project Manager', image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=2574&auto=format&fit=crop', order: 1 },
    { id: 'm3', name: 'Mike Johnson', role: 'Technical Lead', image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=2574&auto=format&fit=crop', order: 2 },
  ],
  gallery: [
    { id: 'g1', title: 'International Music Festival', image: 'https://images.unsplash.com/photo-1459749411177-042180ce673c?q=80&w=2670&auto=format&fit=crop', category: 'Concert', order: 0 },
    { id: 'g2', title: 'Corporate Annual Gala', image: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?q=80&w=2669&auto=format&fit=crop', category: 'Corporate', order: 1 },
    { id: 'g3', title: 'Luxury Garden Wedding', image: 'https://images.unsplash.com/photo-1519225495810-751bd511ccf7?q=80&w=2670&auto=format&fit=crop', category: 'Wedding', order: 2 },
    { id: 'g4', title: 'Tech Innovation Summit', image: 'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?q=80&w=2612&auto=format&fit=crop', category: 'MICE', order: 3 },
    { id: 'g5', title: 'Private Beach Party', image: 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?q=80&w=2670&auto=format&fit=crop', category: 'Private', order: 4 },
    { id: 'g6', title: 'Product Launch Event', image: 'https://images.unsplash.com/photo-1540575861501-7c9111292c3b?q=80&w=2670&auto=format&fit=crop', category: 'Marketing', order: 5 },
    { id: 'g7', title: 'Award Night Ceremony', image: 'https://images.unsplash.com/photo-1516280440614-37939bbacd81?q=80&w=2670&auto=format&fit=crop', category: 'Awards', order: 6 },
    { id: 'g8', title: 'Exhibition Showcase', image: 'https://images.unsplash.com/photo-1531058020387-3be344556be6?q=80&w=2670&auto=format&fit=crop', category: 'Exhibition', order: 7 },
  ],
};

function genId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 8);
}

export const localApi = {
  async getData(): Promise<DbData> {
    const result: DbData = {
      settings: { hero: SEED_DATA.settings.hero, contact: SEED_DATA.settings.contact },
      banners: [], services: [], portfolio: [], productionServices: [],
      clients: [], members: [], gallery: [],
    };

    for (const key of SETTINGS_KEYS) {
      const snap = await getDoc(doc(db, 'settings', key));
      if (snap.exists()) {
        result.settings[key] = snap.data();
      }
    }

    for (const name of COLLECTION_NAMES) {
      const snap = await getDocs(collection(db, name));
      result[name] = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    }

    return result;
  },

  async updateSettings(key: string, data: any) {
    await setDoc(doc(db, 'settings', key), data, { merge: true });
    return { success: true };
  },

  async updateCollectionItem(collectionName: string, item: any) {
    const id: string = item.id || genId();
    const { id: _ignored, ...payload } = item;
    await setDoc(doc(db, collectionName, id), payload, { merge: true });
    return { id, ...payload };
  },

  async deleteCollectionItem(collectionName: string, id: string) {
    await deleteDoc(doc(db, collectionName, id));
    return { success: true };
  },

  async uploadFile(file: File): Promise<string> {
    if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_UPLOAD_PRESET) {
      throw new Error(
        'Cloudinary belum dikonfigurasi. Set VITE_CLOUDINARY_CLOUD_NAME dan VITE_CLOUDINARY_UPLOAD_PRESET di .env.production, lalu redeploy. Sementara, paste URL gambar/video dari source eksternal.',
      );
    }
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);
    // Cloudinary auto-detects image vs video by file type
    const isVideo = file.type.startsWith('video/');
    const resource = isVideo ? 'video' : 'image';
    const url = `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/${resource}/upload`;
    const res = await fetch(url, { method: 'POST', body: formData });
    if (!res.ok) {
      const txt = await res.text().catch(() => '');
      throw new Error(`Cloudinary upload failed (${res.status}): ${txt.substring(0, 200)}`);
    }
    const data = await res.json();
    return data.secure_url as string;
  },

  async seedIfEmpty(): Promise<{ seeded: boolean; details: string }> {
    const checks = await Promise.all(
      COLLECTION_NAMES.map(async (name) => {
        const snap = await getDocs(collection(db, name));
        return { name, empty: snap.empty };
      }),
    );
    const heroSnap = await getDoc(doc(db, 'settings', 'hero'));
    const allEmpty = checks.every((c) => c.empty) && !heroSnap.exists();
    if (!allEmpty) {
      return { seeded: false, details: 'Database already has data' };
    }

    const batch = writeBatch(db);
    for (const key of SETTINGS_KEYS) {
      batch.set(doc(db, 'settings', key), (SEED_DATA.settings as any)[key]);
    }
    for (const name of COLLECTION_NAMES) {
      const items = SEED_DATA[name] || [];
      for (const item of items) {
        const id = item.id || genId();
        const { id: _ignored, ...payload } = item;
        batch.set(doc(db, name, id), payload);
      }
    }
    await batch.commit();
    return { seeded: true, details: 'Seeded settings + ' + COLLECTION_NAMES.length + ' collections' };
  },
};
