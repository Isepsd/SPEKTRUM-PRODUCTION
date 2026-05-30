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

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

const apiUrl = (path: string) => `${API_BASE}${path}`;

export function resolveMediaUrl(url: string | undefined | null): string {
  if (!url) return '';
  if (/^(https?:|data:|blob:)/i.test(url)) return url;
  if (url.startsWith('/api/') || url.startsWith('/uploads/')) {
    return `${API_BASE}${url}`;
  }
  return url;
}

export const localApi = {
  async getData(): Promise<DbData> {
    const res = await fetch(apiUrl('/api/data'));
    if (!res.ok) throw new Error('Failed to fetch data');
    const contentType = res.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      const text = await res.text();
      console.error('Expected JSON but got:', text.substring(0, 100));
      throw new Error(`Expected JSON but received ${contentType || 'unknown content type'}`);
    }
    return res.json();
  },

  async updateSettings(key: string, data: any) {
    const res = await fetch(apiUrl(`/api/data/settings/${key}`), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to update settings');
    return res.json();
  },

  async updateCollectionItem(collection: string, item: any) {
    const res = await fetch(apiUrl(`/api/data/collection/${collection}`), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(item),
    });
    if (!res.ok) throw new Error('Failed to update collection');
    return res.json();
  },

  async deleteCollectionItem(collection: string, id: string) {
    const res = await fetch(apiUrl(`/api/data/collection/${collection}/${id}`), {
      method: 'DELETE',
    });
    if (!res.ok) throw new Error('Failed to delete item');
    return res.json();
  },

  async uploadFile(file: File): Promise<string> {
    const formData = new FormData();
    formData.append('file', file);

    try {
      const resp = await fetch(apiUrl('/api/upload'), {
        method: 'POST',
        body: formData,
      });

      if (!resp.ok) {
        const errorData = await resp.json().catch(() => ({}));
        throw new Error(errorData.error || `Upload failed with status ${resp.status}`);
      }
      const data = await resp.json();
      return data.url;
    } catch (error: any) {
      console.error('API Upload error:', error);
      throw error;
    }
  }
};
