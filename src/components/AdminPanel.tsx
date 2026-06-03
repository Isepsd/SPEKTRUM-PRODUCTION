import React, { useState, useEffect, useRef } from 'react';
import { auth, signIn, logout } from '../lib/firebase';
import { localApi } from '../lib/api';
import { useAdmin } from '../hooks/useAdmin';
import { 
  X, 
  Save, 
  Plus, 
  Trash2, 
  LogIn, 
  LogOut,
  Edit2,
  Upload,
  Loader2,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const Logo = ({ className = "h-16 w-auto" }: { className?: string }) => (
  <img 
    src="https://i.ibb.co.com/HTch9zSh/Logo-Spectrum-display-2.png" 
    alt="Spektrum Production Logo" 
    className={className}
    referrerPolicy="no-referrer"
  />
);

// --- Components ---

const FileUploader = ({ onUpload, path, label, accept = "video/*,image/*", buttonLabel = "Upload File" }: { onUpload: (url: string) => Promise<void> | void, path: string, label: string, accept?: string, buttonLabel?: string }) => {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [uniqueId] = useState(() => Math.random().toString(36).substring(2, 11));

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check file size (100MB limit for browser stability)
    if (file.size > 100 * 1024 * 1024) {
      alert("File is too large. Max 100MB allowed.");
      return;
    }

    setUploading(true);
    setProgress(0);
    
    try {
      const downloadURL = await localApi.uploadFile(file);
      await onUpload(downloadURL);
    } catch (error: any) {
      console.error("Terjadi kesalahan saat upload:", error);
      alert(`Upload Gagal: ${error.message || 'Error tidak diketahui'}`);
    } finally {
      setUploading(false);
      setProgress(0);
      if (e.target) e.target.value = '';
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-[10px] font-black uppercase text-slate-400 mb-1">{label}</label>
      <div className="relative">
        <input 
          type="file" 
          accept={accept}
          onChange={handleFileChange}
          className="hidden" 
          id={`file-upload-${uniqueId}`}
          disabled={uploading}
        />
        <label 
          htmlFor={`file-upload-${uniqueId}`}
          className={`flex flex-col items-center justify-center gap-2 w-full p-4 border-2 border-dashed border-slate-200 rounded-2xl cursor-pointer hover:border-[#4FB9E6] hover:bg-slate-50 transition-all ${uploading ? 'opacity-70 pointer-events-none' : ''}`}
        >
          {uploading ? (
            <div className="flex flex-col items-center gap-2 w-full">
              <div className="flex items-center gap-2">
                <Loader2 className="animate-spin text-[#4FB9E6]" size={20} />
                <span className="text-[10px] font-black uppercase text-slate-500 tracking-widest">
                  Uploading {progress}%
                </span>
              </div>
              <div className="w-full bg-slate-100 h-1 rounded-full overflow-hidden">
                <div 
                  className="bg-[#4FB9E6] h-full transition-all duration-300" 
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          ) : (
            <>
              <Upload className="text-slate-400" size={20} />
              <span className="text-[10px] font-black uppercase text-slate-500 tracking-widest">{buttonLabel}</span>
            </>
          )}
        </label>
      </div>
    </div>
  );
};

interface AdminPanelProps {
  hero: any;
  banners: any[];
  services: any[];
  portfolio: any[];
  productionServices: any[];
  clients: any[];
  members: any[];
  gallery: any[];
  contact: any;
  isStandalone?: boolean;
}

export const AdminPanel = ({ hero, banners, services, portfolio, productionServices, clients, members, gallery, contact, isStandalone = false }: AdminPanelProps) => {
  const { user, isAdmin, loading } = useAdmin();
  const [isOpen, setIsOpen] = useState(isStandalone);
  const [activeTab, setActiveTab] = useState('hero');
  const [seedStatus, setSeedStatus] = useState<string | null>(null);

  useEffect(() => {
    if (isStandalone) setIsOpen(true);
  }, [isStandalone]);

  useEffect(() => {
    if (!isAdmin) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await localApi.seedIfEmpty();
        if (cancelled) return;
        if (res.seeded) {
          console.log('[Seed]', res.details);
          setSeedStatus('Initial data seeded to Firestore');
          setTimeout(() => setSeedStatus(null), 4000);
        }
      } catch (e) {
        console.error('Seed failed', e);
      }
    })();
    return () => { cancelled = true; };
  }, [isAdmin]);

  if (loading) return null;

  if (!user || !isAdmin) {
    if (isStandalone) {
      return (
        <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-6 text-center">
           <Logo className="h-32 mb-8" />
           <h1 className="text-3xl font-black text-white uppercase tracking-tighter mb-4">Admin Authentication Required</h1>
           <p className="text-slate-400 mb-8 max-w-md font-medium">
             You must be logged in as an administrator to access this area.
           </p>
           {user && (
             <div className="mt-4 mb-8 p-4 bg-red-500/10 border border-red-500/20 rounded-xl max-w-md">
               <p className="text-xs font-black uppercase text-red-400">Current Login:</p>
               <p className="text-white font-bold">{user.email}</p>
               <p className="text-[10px] mt-2 text-red-500/60 uppercase font-black">This account does not have admin privileges.</p>
             </div>
           )}
           <button 
             onClick={signIn}
             className="flex items-center gap-3 bg-[#4FB9E6] text-white px-10 py-5 rounded-[2rem] font-black uppercase text-xs tracking-widest hover:bg-white hover:text-slate-900 transition-all shadow-2xl"
           >
             <LogIn size={20} /> {user ? 'Switch Account' : 'Login with Google'}
           </button>
           {user && (
             <button onClick={logout} className="mt-6 text-slate-500 text-xs font-bold uppercase tracking-widest hover:text-white transition-colors">
               Sign Out
             </button>
           )}
        </div>
      );
    }
    return (
      <button 
        onClick={signIn}
        className="fixed bottom-4 left-4 z-[110] bg-slate-900 text-white p-3 rounded-full opacity-0 hover:opacity-100 transition-opacity"
        title="Admin Login"
      >
        <LogIn size={20} />
      </button>
    );
  }
  return (
    <>
      <button 
        onClick={() => setIsOpen(true)}
        className="fixed bottom-4 left-4 z-[110] bg-[#4FB9E6] text-white p-4 rounded-full shadow-2xl hover:scale-110 transition-transform flex items-center gap-2 font-black uppercase text-xs tracking-widest"
      >
        <Edit2 size={20} /> Admin Panel
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 md:p-10"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white w-full max-w-6xl h-full max-h-[90vh] rounded-[3rem] shadow-2xl overflow-hidden flex flex-col"
            >
              <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-[#f8fafc]">
                 <div>
                    <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tighter">Spektrum Admin Panel</h2>
                    <p className="text-xs font-bold text-slate-400 mt-1">Logged in as {user.email}</p>
                 </div>
                 <div className="flex gap-4">
                    <button 
                      onClick={logout}
                      className="p-3 text-slate-400 hover:text-red-500 transition-colors"
                      title="Logout"
                    >
                      <LogOut size={24} />
                    </button>
                    <button 
                      onClick={() => setIsOpen(false)}
                      className="p-3 bg-slate-900 text-white rounded-2xl hover:bg-[#4FB9E6] transition-colors"
                    >
                      <X size={24} />
                    </button>
                 </div>
              </div>

              <div className="flex-1 flex overflow-hidden">
                {/* Sidebar */}
                <div className="w-64 border-r border-slate-100 bg-[#fbfcfd] p-6 space-y-2">
                   {['hero', 'banners', 'gallery', 'services', 'members', 'portfolio', 'production', 'clients', 'contact'].map(tab => (
                     <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`w-full text-left px-4 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === tab ? 'bg-[#4FB9E6] text-white shadow-lg' : 'text-slate-400 hover:bg-slate-100'}`}
                     >
                       {tab}
                     </button>
                   ))}
                </div>

                {/* Content Area */}
                <div className="flex-1 overflow-y-auto p-10">
                   {activeTab === 'hero' && <HeroEditor data={hero} />}
                   {activeTab === 'banners' && <ListEditor collectionName="banners" initialData={banners} fields={['title', 'url', 'active']} />}
                   {activeTab === 'gallery' && <ListEditor collectionName="gallery" initialData={gallery} fields={['title', 'category', 'image', 'order']} />}
                   {activeTab === 'services' && <ListEditor collectionName="services" initialData={services} fields={['title', 'description', 'detail', 'color', 'image']} />}
                   {activeTab === 'members' && <ListEditor collectionName="members" initialData={members} fields={['name', 'role', 'image', 'instagram', 'twitter']} />}
                   {activeTab === 'portfolio' && <ListEditor collectionName="portfolio" initialData={portfolio} fields={['title', 'category', 'image', 'span']} />}
                   {activeTab === 'production' && <ListEditor collectionName="productionServices" initialData={productionServices} fields={['name', 'icon', 'description', 'image', 'categoryTag']} />}
                   {activeTab === 'clients' && <ListEditor collectionName="clients" initialData={clients} fields={['name', 'logo']} />}
                   {activeTab === 'contact' && <ContactEditor data={contact} />}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

// --- Sub Editors ---

const HeroEditor = ({ data }: { data: any }) => {
  const [formData, setFormData] = useState(data);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const dirtyRef = useRef(false);

  useEffect(() => {
    // Only sync server data into form when the user has NOT made local edits,
    // otherwise the 5s poll would clobber their in-progress changes.
    if (data && !dirtyRef.current) setFormData(data);
  }, [data]);

  const updateForm = (updater: (prev: any) => any) => {
    dirtyRef.current = true;
    setFormData(updater);
  };

  const handleSave = async () => {
    setSaving(true);
    setSuccess(false);
    try {
      await localApi.updateSettings('hero', formData);
      dirtyRef.current = false;
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (error) {
      console.error("Save hero failed:", error);
      alert("Gagal menyimpan konten Hero.");
    } finally {
      setSaving(false);
    }
  };

  const updateStat = (idx: number, key: string, value: string) => {
    const newStats = [...(formData.stats || [])];
    if (!newStats[idx]) newStats[idx] = { value: '', label: '' };
    newStats[idx] = { ...newStats[idx], [key]: value };
    updateForm(prev => ({ ...prev, stats: newStats }));
  };

  return (
    <div className="space-y-6">
      <div className="grid md:grid-cols-3 gap-6">
        <div>
           <label className="block text-[10px] font-black uppercase text-slate-400 mb-2">Badge Text</label>
           <input value={formData.badge || ''} onChange={e => updateForm(prev => ({...prev, badge: e.target.value}))} className="w-full border border-slate-100 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 ring-[#4FB9E6]" />
         </div>
         <div>
            <FileUploader 
              label="Hero Video Upload"
              path="videos/hero"
              accept="video/mp4,video/x-m4v,video/*,image/*"
              onUpload={async (url) => {
                const newData = {...formData, videoUrl: url};
                // Keep the uploaded URL in the form and mark dirty so the manual
                // Save button can retry if the auto-save to Firestore fails.
                dirtyRef.current = true;
                setFormData(newData);
                // Auto-save on upload for better UX
                try {
                  setSaving(true);
                  await localApi.updateSettings('hero', newData);
                  dirtyRef.current = false;
                  setSuccess(true);
                  setTimeout(() => setSuccess(false), 3000);
                } catch (e) {
                  console.error("Auto-save hero failed:", e);
                  alert("File berhasil diupload, tetapi gagal disimpan ke database. URL sudah terisi di form — klik 'Simpan' untuk mencoba lagi. (Pastikan akun Anda punya akses admin.)");
                } finally {
                  setSaving(false);
                }
              }}
              buttonLabel="Upload New Media"
            />
            <div className="mt-4 space-y-2">
              <label className="block text-[8px] font-black uppercase text-slate-400">Media URL (Edit Manually)</label>
              <div className="flex gap-2">
                <input
                  value={formData.videoUrl || ''}
                  onChange={e => updateForm(prev => ({...prev, videoUrl: e.target.value}))}
                  placeholder="No media URL set"
                  className="flex-1 border border-slate-200 rounded-xl px-4 py-2 text-[10px] focus:outline-none focus:ring-2 ring-[#4FB9E6]"
                />
                {formData.videoUrl && (
                  <button
                    onClick={() => {
                      if(confirm('Hapus media ini?')) {
                        updateForm(prev => ({...prev, videoUrl: ''}));
                      }
                    }}
                    className="p-2 text-slate-400 hover:text-red-500 transition-colors bg-slate-50 rounded-xl"
                    title="Delete Media"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
              {formData.videoUrl && (
                <div className="mt-2 flex items-center justify-between bg-slate-50 p-2 rounded-lg">
                   <p className="text-[8px] text-slate-400 truncate max-w-[120px]">{formData.videoUrl}</p>
                   <a href={formData.videoUrl} target="_blank" rel="noreferrer" className="text-[8px] font-black uppercase text-[#4FB9E6]">Pratinjau</a>
                </div>
              )}
            </div>
         </div>
         <div>
            <FileUploader 
              label="Why Us Section Image Upload"
              path="images/whyus"
              accept="image/*"
              onUpload={async (url) => {
                const newData = {...formData, whyUsImage: url};
                // Keep the uploaded URL and mark dirty so manual Save can retry.
                dirtyRef.current = true;
                setFormData(newData);
                // Auto-save on upload for better UX
                try {
                  setSaving(true);
                  await localApi.updateSettings('hero', newData);
                  dirtyRef.current = false;
                  setSuccess(true);
                  setTimeout(() => setSuccess(false), 3000);
                } catch (e) {
                  console.error("Auto-save hero whyus failed:", e);
                  alert("File berhasil diupload, tetapi gagal disimpan ke database. URL sudah terisi di form — klik 'Simpan' untuk mencoba lagi. (Pastikan akun Anda punya akses admin.)");
                } finally {
                  setSaving(false);
                }
              }}
              buttonLabel="Upload Photo"
            />
            <div className="mt-4 space-y-2">
              <label className="block text-[8px] font-black uppercase text-slate-400">Why Us Photo URL (Edit Manually)</label>
              <div className="flex gap-2">
                <input
                  value={formData.whyUsImage || ''}
                  onChange={e => updateForm(prev => ({...prev, whyUsImage: e.target.value}))}
                  placeholder="No image URL set"
                  className="flex-1 border border-slate-200 rounded-xl px-4 py-2 text-[10px] focus:outline-none focus:ring-2 ring-[#4FB9E6]"
                />
                {formData.whyUsImage && (
                  <button
                    onClick={() => {
                      if(confirm('Hapus foto ini?')) {
                        updateForm(prev => ({...prev, whyUsImage: ''}));
                      }
                    }}
                    className="p-2 text-slate-400 hover:text-red-500 transition-colors bg-slate-50 rounded-xl"
                    title="Delete Photo"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
              {formData.whyUsImage && (
                <div className="mt-2 flex items-center justify-between bg-slate-50 p-2 rounded-lg">
                   <p className="text-[8px] text-slate-400 truncate max-w-[120px]">{formData.whyUsImage}</p>
                   <a href={formData.whyUsImage} target="_blank" rel="noreferrer" className="text-[8px] font-black uppercase text-[#4FB9E6]">Pratinjau</a>
                </div>
              )}
            </div>
         </div>
      </div>
      <div className="grid md:grid-cols-2 gap-6">
        <div>
           <label className="block text-[10px] font-black uppercase text-slate-400 mb-2">Title 1</label>
           <input value={formData.titlePart1 || ''} onChange={e => updateForm(prev => ({...prev, titlePart1: e.target.value}))} className="w-full border border-slate-100 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 ring-[#4FB9E6]" />
        </div>
        <div>
           <label className="block text-[10px] font-black uppercase text-slate-400 mb-2">Title 2 (Highlighted)</label>
           <input value={formData.titlePart2 || ''} onChange={e => updateForm(prev => ({...prev, titlePart2: e.target.value}))} className="w-full border border-slate-100 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 ring-[#4FB9E6]" />
        </div>
      </div>
      <div>
         <label className="block text-[10px] font-black uppercase text-slate-400 mb-2">Description</label>
         <textarea rows={4} value={formData.description || ''} onChange={e => updateForm(prev => ({...prev, description: e.target.value}))} className="w-full border border-slate-100 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 ring-[#4FB9E6]" />
      </div>

      <div className="space-y-4">
        <label className="block text-[10px] font-black uppercase text-slate-400">Hero Stats</label>
        <div className="grid md:grid-cols-2 gap-8">
          {(formData.stats || [{value:'', label:''}, {value:'', label:''}]).map((stat: any, idx: number) => (
             <div key={idx} className="p-6 bg-slate-50 rounded-2xl border border-slate-100 space-y-4">
                <div className="flex justify-between items-center mb-2">
                   <span className="text-[10px] font-black uppercase text-slate-400">Stat {idx + 1}</span>
                </div>
                <div className="grid grid-cols-2 gap-4">
                   <div>
                      <label className="block text-[8px] font-black uppercase text-slate-400 mb-1">Value (e.g. 500+)</label>
                      <input 
                        value={stat.value} 
                        onChange={e => updateStat(idx, 'value', e.target.value)}
                        className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm" 
                      />
                   </div>
                   <div>
                      <label className="block text-[8px] font-black uppercase text-slate-400 mb-1">Label (e.g. Clients)</label>
                      <input 
                        value={stat.label} 
                        onChange={e => updateStat(idx, 'label', e.target.value)}
                        className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm" 
                      />
                   </div>
                </div>
             </div>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button 
          onClick={handleSave} 
          disabled={saving}
          className={`flex items-center gap-2 px-8 py-4 rounded-2xl font-black uppercase text-xs tracking-widest transition-all ${saving ? 'bg-slate-100 text-slate-400' : 'bg-[#004094] text-white hover:bg-[#4FB9E6]'}`}
        >
          {saving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
          {saving ? 'Saving...' : 'Save Hero Content'}
        </button>
        {success && (
          <span className="text-xs font-bold text-green-500 animate-pulse flex items-center gap-2">
            <CheckCircle size={16} /> Content Saved Successfully!
          </span>
        )}
      </div>
    </div>
  );
};

const ContactEditor = ({ data }: { data: any }) => {
  const [formData, setFormData] = useState(data);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const dirtyRef = useRef(false);

  useEffect(() => {
    // Only adopt server data while the user has no pending edits.
    if (data && !dirtyRef.current) setFormData(data);
  }, [data]);

  const updateForm = (updater: (prev: any) => any) => {
    dirtyRef.current = true;
    setFormData(updater);
  };

  const handleSave = async () => {
    setSaving(true);
    setSuccess(false);
    try {
      await localApi.updateSettings('contact', formData);
      dirtyRef.current = false;
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (error) {
      console.error("Save contact failed:", error);
      alert("Gagal menyimpan info kontak.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid md:grid-cols-2 gap-6">
        <div>
           <label className="block text-[10px] font-black uppercase text-slate-400 mb-2">Phone</label>
           <input value={formData.phone || ''} onChange={e => updateForm(prev => ({...prev, phone: e.target.value}))} className="w-full border border-slate-100 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 ring-[#4FB9E6]" />
        </div>
        <div>
           <label className="block text-[10px] font-black uppercase text-slate-400 mb-2">WhatsApp Number (e.g. 62812...)</label>
           <input value={formData.whatsapp || ''} onChange={e => updateForm(prev => ({...prev, whatsapp: e.target.value}))} className="w-full border border-slate-100 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 ring-[#4FB9E6]" />
        </div>
      </div>
      <div>
         <label className="block text-[10px] font-black uppercase text-slate-400 mb-2">Email</label>
         <input value={formData.email || ''} onChange={e => updateForm(prev => ({...prev, email: e.target.value}))} className="w-full border border-slate-100 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 ring-[#4FB9E6]" />
      </div>
      <div>
         <label className="block text-[10px] font-black uppercase text-slate-400 mb-2">Instagram Handle</label>
         <input value={formData.instagram || ''} onChange={e => updateForm(prev => ({...prev, instagram: e.target.value}))} className="w-full border border-slate-100 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 ring-[#4FB9E6]" />
      </div>
      <div>
         <label className="block text-[10px] font-black uppercase text-slate-400 mb-2">Address</label>
         <textarea rows={2} value={formData.address || ''} onChange={e => updateForm(prev => ({...prev, address: e.target.value}))} className="w-full border border-slate-100 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 ring-[#4FB9E6]" />
      </div>
      <div className="flex items-center gap-4">
        <button 
          onClick={handleSave} 
          disabled={saving}
          className={`flex items-center gap-2 px-8 py-4 rounded-2xl font-black uppercase text-xs tracking-widest transition-all ${saving ? 'bg-slate-100 text-slate-400' : 'bg-[#004094] text-white hover:bg-[#4FB9E6]'}`}
        >
          {saving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
          {saving ? 'Saving...' : 'Save Contact Info'}
        </button>
        {success && (
          <span className="text-xs font-bold text-green-500 animate-pulse flex items-center gap-2">
            <CheckCircle size={16} /> Contact Updated!
          </span>
        )}
      </div>
    </div>
  );
};

const ListEditor = ({ collectionName, initialData, fields }: { collectionName: string, initialData: any[], fields: string[] }) => {
  const [data, setData] = useState<any[]>(initialData);
  const [dirtyItems, setDirtyItems] = useState<Record<string, boolean>>({});
  const [savingStatus, setSavingStatus] = useState<string | null>(null);
  const initializedRef = useRef(false);
  const prevCollectionRef = useRef(collectionName);

  useEffect(() => {
    // Reset if collection changes
    if (prevCollectionRef.current !== collectionName) {
      setData(initialData);
      setDirtyItems({});
      initializedRef.current = initialData.length > 0;
      prevCollectionRef.current = collectionName;
      return;
    }

    // sync data from server ONLY if we are not saving AND identifying item is not "dirty" (being edited)
    if (!savingStatus) {
      const newData = [...data];
      let changed = false;

      initialData.forEach(remoteItem => {
        const localIndex = newData.findIndex(li => li.id === remoteItem.id);
        if (localIndex === -1) {
          // New item from server
          newData.push(remoteItem);
          changed = true;
        } else if (!dirtyItems[remoteItem.id]) {
          // Item exists locally but is not dirty, so update it if remote changed
          if (JSON.stringify(newData[localIndex]) !== JSON.stringify(remoteItem)) {
            newData[localIndex] = remoteItem;
            changed = true;
          }
        }
      });

      // Remove local items that no longer exist on the server, BUT keep items
      // that are still dirty (being edited) or were just added and haven't shown
      // up in the server snapshot yet — otherwise the user's unsaved work would
      // silently disappear during a sync.
      const filteredData = newData.filter(li =>
        initialData.find(ri => ri.id === li.id) || dirtyItems[li.id]
      );
      if (filteredData.length !== newData.length) {
        changed = true;
      }

      if (changed || (!initializedRef.current && initialData.length > 0)) {
        setData(filteredData.length > 0 ? filteredData : initialData);
        initializedRef.current = true;
      }
    }
  }, [initialData, collectionName, savingStatus, dirtyItems]);

  const getLabel = (field: string) => {
    if (field === 'instagram') return 'Instagram URL';
    if (field === 'twitter') return 'Twitter URL';
    return field.charAt(0).toUpperCase() + field.slice(1);
  };

  const handleUpdate = async (id: string, updatedDoc: any) => {
    try {
      setSavingStatus(id);
      const currentItem = data.find(i => i.id === id);
      const docToSave = { ...currentItem, ...updatedDoc };
      await localApi.updateCollectionItem(collectionName, docToSave);
      
      // Update local state and clear dirty flag
      const newData = data.map(item => item.id === id ? docToSave : item);
      setData(newData);
      setDirtyItems(prev => ({ ...prev, [id]: false }));
      
      setTimeout(() => setSavingStatus(null), 1500);
    } catch (error) {
      setSavingStatus(null);
      // Keep the item marked dirty so the "Save Changes" button stays active
      // and the user can retry — e.g. when an upload reached Cloudinary but the
      // Firestore write was rejected.
      setDirtyItems(prev => ({ ...prev, [id]: true }));
      console.error(`Update ${collectionName} failed:`, error);
      alert('Gagal menyimpan ke database. Perubahan masih tersimpan di form — klik "Save Changes" untuk mencoba lagi. (Pastikan akun Anda punya akses admin.)');
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this item?')) {
       try {
         await localApi.deleteCollectionItem(collectionName, id);
         // Update local state immediately
         setData(prev => prev.filter(item => item.id !== id));
       } catch (error) {
         console.error(`Delete ${collectionName} failed:`, error);
         alert('Gagal menghapus item.');
       }
    }
  };

  const handleAdd = async () => {
    const newDoc: any = { order: data.length };
    fields.forEach(f => {
      if (f === 'active') newDoc[f] = false;
      else if (f === 'order') newDoc[f] = data.length;
      else if (f === 'url' || f === 'image' || f === 'logo') newDoc[f] = '';
      else if (f === 'instagram' || f === 'twitter') newDoc[f] = '';
      else newDoc[f] = `New ${getLabel(f)}`;
    });
    try {
      const savedDoc = await localApi.updateCollectionItem(collectionName, newDoc);
      // Update local state immediately with the new doc (including its ID)
      setData(prev => [...prev, savedDoc]);
    } catch (error) {
      console.error(`Create ${collectionName} failed:`, error);
      alert('Gagal menambah item baru.');
    }
  };

  return (
    <div className="space-y-8 pb-20">
      <div className="flex justify-between items-center">
         <div>
            <h3 className="text-xl font-black text-slate-900 uppercase tracking-tighter">Edit {collectionName === 'members' ? 'Team Members' : collectionName}</h3>
            <p className="text-[10px] font-bold text-slate-400">Manage items in your {collectionName} collection</p>
         </div>
         <button onClick={handleAdd} className="flex items-center gap-2 bg-[#4FB9E6] text-white px-6 py-3 rounded-xl font-black uppercase text-[10px] tracking-widest shadow-lg hover:bg-[#004094] transition-all">
           <Plus size={16} /> Add New
         </button>
      </div>

      <div className="space-y-6">
        {data.map((item, idx) => (
          <div key={item.id} className="p-8 bg-[#f8fafc] rounded-3xl border border-slate-100 space-y-6 relative group transition-all hover:shadow-xl hover:bg-white">
             <div className="absolute top-6 right-6 flex gap-2">
                {savingStatus === item.id ? (
                  <div className="flex items-center gap-1.5 mr-2">
                    <Loader2 size={12} className="animate-spin text-[#4FB9E6]" />
                    <span className="text-[10px] font-black text-[#4FB9E6] uppercase">Saving...</span>
                  </div>
                ) : null}
                <button 
                  onClick={() => handleDelete(item.id)}
                  className="p-2.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                  title="Delete"
                >
                  <Trash2 size={18} />
                </button>
             </div>

             <div className="grid md:grid-cols-2 gap-x-8 gap-y-6">
               {fields.map(field => (
                 <div key={field} className={(field === 'description' || field === 'detail') ? 'md:col-span-2' : ''}>
                   <label className="block text-[10px] font-black uppercase text-slate-400 mb-2 tracking-widest">{getLabel(field)}</label>
                    {(field === 'url' || field === 'image' || field === 'logo') ? (
                     <div className="space-y-3">
                       <input 
                         value={item[field] || ''} 
                         onChange={e => {
                           const newData = [...data];
                           newData[idx] = { ...newData[idx], [field]: e.target.value };
                           setData(newData);
                           setDirtyItems(prev => ({ ...prev, [item.id]: true }));
                         }}
                         placeholder="https://..."
                         className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-[11px] focus:ring-2 ring-blue-100 outline-none transition-all font-medium" 
                       />
                       <FileUploader 
                        label={`Upload ${getLabel(field)}`}
                        path={`media/${collectionName}`}
                        accept={(collectionName === 'banners') ? 'video/*,image/*' : (field === 'url' ? 'video/*' : 'image/*')}
                        buttonLabel={(collectionName === 'banners') ? 'Upload Media' : (field === 'url' ? 'Upload Video' : 'Upload Image')}
                        onUpload={async (url) => {
                          const newData = [...data];
                          newData[idx] = { ...newData[idx], [field]: url };
                          setData(newData);
                          // Await so the uploader spinner stays until the
                          // Firestore save finishes (or surfaces an error).
                          await handleUpdate(item.id, { [field]: url });
                        }}
                       />
                     </div>
                   ) : field === 'active' ? (
                     <div className="flex items-center gap-3 py-2">
                        <input 
                          type="checkbox"
                          checked={item[field] === true || item[field] === 'true'} 
                          onChange={e => {
                            const newData = [...data];
                            newData[idx] = { ...newData[idx], [field]: e.target.checked };
                            setData(newData);
                            setDirtyItems(prev => ({ ...prev, [item.id]: true }));
                          }}
                          className="w-5 h-5 rounded border-slate-300 text-[#4FB9E6] focus:ring-[#4FB9E6]" 
                        />
                        <span className="text-xs font-bold text-slate-600 uppercase">Active / Visible</span>
                     </div>
                   ) : (field === 'description' || field === 'detail') ? (
                     <textarea 
                        value={item[field] || ''} 
                        rows={3}
                        onChange={e => {
                          const newData = [...data];
                          newData[idx] = { ...newData[idx], [field]: e.target.value };
                          setData(newData);
                          setDirtyItems(prev => ({ ...prev, [item.id]: true }));
                        }}
                        className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 ring-blue-100 outline-none transition-all font-medium" 
                      />
                   ) : (
                     <input 
                       value={item[field] || ''} 
                       onChange={e => {
                         const newData = [...data];
                         newData[idx] = { ...newData[idx], [field]: e.target.value };
                         setData(newData);
                         setDirtyItems(prev => ({ ...prev, [item.id]: true }));
                       }}
                       placeholder={`Enter ${getLabel(field)}`}
                       className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:ring-2 ring-blue-100 outline-none transition-all font-medium" 
                     />
                   )}
                 </div>
               ))}
                <div className="md:col-span-2 pt-4 border-t border-slate-50 flex items-center justify-between">
                   <div className="flex items-center gap-4">
                      <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Display Order</label>
                      <input 
                        type="number"
                        value={item.order || 0} 
                        onChange={e => {
                          const val = parseInt(e.target.value) || 0;
                          const newData = [...data];
                          newData[idx] = { ...newData[idx], order: val };
                          setData(newData);
                          setDirtyItems(prev => ({ ...prev, [item.id]: true }));
                        }}
                        className="w-20 border border-slate-200 rounded-lg px-3 py-1.5 text-sm font-bold text-[#004094] focus:ring-2 ring-blue-100 outline-none transition-all" 
                      />
                   </div>
                    <button 
                     onClick={() => handleUpdate(item.id, item)}
                     disabled={savingStatus === item.id}
                     className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-black uppercase text-[10px] tracking-widest transition-all ${savingStatus === item.id ? 'bg-slate-100 text-slate-400' : dirtyItems[item.id] ? 'bg-[#4FB9E6] text-white hover:bg-[#004094]' : 'bg-slate-100 text-slate-400 hover:bg-slate-200'}`}
                   >
                     {savingStatus === item.id ? <Loader2 size={14} className="animate-spin" /> : dirtyItems[item.id] ? <Save size={14} /> : <CheckCircle size={14} />}
                     {savingStatus === item.id ? 'Saving...' : dirtyItems[item.id] ? 'Save Changes' : 'Saved'}
                   </button>
                </div>
             </div>
          </div>
        ))}
      </div>
    </div>
  );
};
