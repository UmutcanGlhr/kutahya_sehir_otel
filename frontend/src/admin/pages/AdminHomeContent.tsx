import { useEffect, useRef, useState, type FormEvent, type ChangeEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, Save, Trash2, Upload, RefreshCw } from "lucide-react";
import {
  getAdminHomeContent, updateAdminHomeContent, getAdminGallery,
  getMediaUrl, uploadAdminGalleryImages, reorderAdminGalleryImages,
  deleteAdminGalleryImage, setAdminGalleryImageActive,
  type HomeContent, type AdminGalleryCategory, type AdminGalleryImage,
} from "../../lib/api";
import { homeEditorSections } from "../../data/homeEditorFields";

const fieldClass = "mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-500 disabled:bg-slate-50";
const button = "inline-flex items-center justify-center gap-2 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40";
const primary = "inline-flex items-center justify-center gap-2 rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40";
const defaults = Object.fromEntries(homeEditorSections.flatMap(s => s.fields.map(f => [f.key, f.defaultValue])));
const message = (e: unknown, fallback: string) => e instanceof Error ? e.message : fallback;

function SectionImages({ category }: { category: AdminGalleryCategory }) {
  const [images, setImages] = useState<AdminGalleryImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const lock = useRef(false);
  const input = useRef<HTMLInputElement>(null);
  const mounted = useRef(true);
  async function fetchImages() {
    const result = await getAdminGallery();
    if (mounted.current) setImages(result.filter(i => i.category === category).sort((a,b) => a.sort_order-b.sort_order));
  }
  useEffect(() => {
    mounted.current = true;
    setLoading(true);
    fetchImages().catch(e => { if (mounted.current) setError(message(e,"Görseller alınamadı.")); }).finally(() => { if (mounted.current) setLoading(false); });
    return () => { mounted.current = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category]);
  async function run(action: () => Promise<unknown>, done: string) {
    if (lock.current || loading) return;
    lock.current = true; setBusy(true); setError(""); setSuccess("");
    try {
      await action();
      await fetchImages();
      if (mounted.current) setSuccess(done);
    } catch(e) { if (mounted.current) setError(message(e,"Görsel işlemi tamamlanamadı. Yenileyerek kontrol edin.")); }
    finally { lock.current = false; if (mounted.current) setBusy(false); }
  }
  async function upload(e: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (files.length) await run(() => uploadAdminGalleryImages(category, files), "Görseller yüklendi.");
  }
  function move(index: number, delta: number) {
    const next = [...images]; const target = index + delta;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    void run(() => reorderAdminGalleryImages(next.map(i => i.id)), "Sıralama güncellendi.");
  }
  const active = images.filter(i => i.active);
  function usage(img: AdminGalleryImage) {
    if (!img.active) return "Sitede pasif";
    const n = active.findIndex(i => i.id === img.id);
    if(category === "hero") return `Slider ${n+1}`;
    if(category === "genel") return n===0 ? "Büyük tanıtım fotoğrafı" : n===1 ? "Küçük tanıtım fotoğrafı" : "Ek fotoğraf";
    if(category === "kahvalti") return n===0 ? "Ana sayfa kahvaltı fotoğrafı" : "Kahvaltı galerisi";
    if(category === "kutahya") return n===0 ? "Kütahya kapak fotoğrafı" : "Kütahya sayfasındaki diğer fotoğraflar";
    return `Fotoğraf ${n+1}`;
  }
  return <section className="rounded-md border border-slate-200 bg-white p-4">
    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
      <div><h2 className="font-semibold text-slate-900">Fotoğraflar</h2><p className="text-xs text-slate-500">{images.length} görsel · {active.length} aktif</p></div>
      <div className="flex flex-wrap gap-2">
        <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={upload} />
        <button type="button" className={button} disabled={busy || loading} onClick={()=>void run(async()=>{},"Liste yenilendi.")}><RefreshCw size={15}/> Yenile</button>
        <button type="button" className={primary} disabled={busy || loading} onClick={()=>input.current?.click()}><Upload size={15}/> Fotoğraf yükle</button>
      </div>
    </div>
    <p className="mb-3 text-xs text-slate-600">Yeni fotoğrafı yükleyin, oklarla istediğiniz sıraya taşıyın. Aktif fotoğraflar sırasına göre sitede kullanılır. Fotoğraf değişiklikleri anında kaydedilir.{category === "kutahya" ? " Bu kategori Kütahya sayfasıyla ortaktır." : ""}</p>
    {error && <p role="alert" className="mb-3 rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    {success && <p role="status" className="mb-3 rounded bg-green-50 p-3 text-sm text-green-700">{success}</p>}
    {loading ? <p className="py-4 text-sm text-slate-500">Yükleniyor...</p> : images.length===0 ? <p className="py-4 text-sm text-slate-500">Bu kategoride yüklenmiş fotoğraf yok. Site mevcut yedek görselini kullanabilir.</p> : <div className="divide-y divide-slate-200">
      {images.map((img,index)=><div key={img.id} className="flex flex-wrap items-center gap-3 py-3">
        <img src={getMediaUrl(img.image_url)} alt={usage(img)} loading="lazy" className="h-20 w-28 rounded object-cover"/>
        <div className="min-w-[150px] flex-1"><p className="text-sm font-medium text-slate-900">{index+1}. {usage(img)}</p><p className="text-xs text-slate-500">{img.active?"Aktif":"Pasif"}</p></div>
        <div className="flex flex-wrap gap-1">
          <button type="button" aria-label="Öne taşı" className={button} disabled={busy||index===0} onClick={()=>move(index,-1)}><ArrowLeft size={15}/></button>
          <button type="button" aria-label="Arkaya taşı" className={button} disabled={busy||index===images.length-1} onClick={()=>move(index,1)}><ArrowRight size={15}/></button>
          <button type="button" className={button} disabled={busy} onClick={()=>void run(()=>setAdminGalleryImageActive(img.id,!img.active),"Görünürlük güncellendi.")}>{img.active?"Gizle":"Göster"}</button>
          <button type="button" className={`${button} text-red-700`} disabled={busy} onClick={()=>{if(window.confirm("Bu fotoğraf kalıcı olarak silinsin mi?"))void run(()=>deleteAdminGalleryImage(img.id),"Fotoğraf silindi.");}}><Trash2 size={15}/> Sil</button>
        </div>
      </div>)}
    </div>}
  </section>;
}

export default function AdminHomeContent() {
  const [content,setContent] = useState<HomeContent>({});
  const [saved,setSaved] = useState<HomeContent>({});
  const [tab,setTab] = useState(0);
  const [loading,setLoading] = useState(true);
  const [loaded,setLoaded] = useState(false);
  const [saving,setSaving] = useState(false);
  const [error,setError] = useState("");
  const [success,setSuccess] = useState("");
  const lock = useRef(false);
  const dirty = Object.keys(content).some(key=>content[key]!==saved[key]);
  const section = homeEditorSections[tab];
  async function load() {
    setLoading(true); setLoaded(false); setError(""); setSuccess("");
    try { const result = await getAdminHomeContent("tr"); const next = {...defaults,...result}; setContent(next); setSaved(next); setLoaded(true); }
    catch(e) { setError(message(e,"Metinler yüklenemedi.")); }
    finally { setLoading(false); }
  }
  useEffect(()=>{void load();},[]);
  useEffect(()=>{if(!dirty)return; const warn=(e:BeforeUnloadEvent)=>{e.preventDefault();e.returnValue="";};window.addEventListener("beforeunload",warn);return()=>window.removeEventListener("beforeunload",warn);},[dirty]);
  async function save(e:FormEvent<HTMLFormElement>) {
    e.preventDefault(); if(!loaded||lock.current||!dirty)return;
    lock.current=true;setSaving(true);setError("");setSuccess("");
    try { const changes = Object.fromEntries(Object.entries(content).filter(([key,value])=>value!==saved[key])); const result = await updateAdminHomeContent(changes,"tr"); setSaved({...content});setSuccess(result); }
    catch(e){setError(message(e,"Metinler kaydedilemedi."));}
    finally{lock.current=false;setSaving(false);}
  }
  return <div className="space-y-4 text-slate-900">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><h1 className="text-2xl font-semibold">Ana Sayfa Yönetimi</h1><p className="mt-1 text-sm text-slate-500">Bir bölüm seçin, metinleri ve fotoğrafları düzenleyin.</p></div>
      <div className="flex gap-2"><Link to="/" target="_blank" rel="noreferrer" className={button}>Siteyi aç</Link><button className={button} disabled={loading||saving} onClick={()=>{if(!dirty||window.confirm("Kaydedilmemiş metinler silinsin mi?"))void load();}}><RefreshCw size={15}/> Yenile</button></div>
    </div>
    <div className="flex flex-wrap gap-1 rounded-md border border-slate-200 bg-white p-2">
      {homeEditorSections.map((item,i)=><button type="button" key={item.title} onClick={()=>setTab(i)} disabled={saving} className={`rounded px-3 py-2 text-sm ${tab===i?"bg-slate-900 text-white":"text-slate-700 hover:bg-slate-100"}`}>{item.title}</button>)}
    </div>
    {error && <p role="alert" className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    {success && <p role="status" className="rounded-md border border-green-200 bg-green-50 p-3 text-sm text-green-700">{success}</p>}
    <form onSubmit={save} className="rounded-md border border-slate-200 bg-white p-4">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2"><h2 className="font-semibold">{section.title} — Metinler</h2><span className="text-xs text-slate-500">Türkçe · {dirty?"Kaydedilmemiş değişiklik var":"Değişiklik yok"}</span></div>
      {loading ? <p className="text-sm text-slate-500">İçerikler yükleniyor...</p> : !loaded ? <p className="text-sm text-slate-500">Metinler yüklenemedi. Yenile butonunu kullanın.</p> : <>
        <div className="grid gap-3 sm:grid-cols-2">{section.fields.map(f=><label key={f.key} className={f.multiline?"sm:col-span-2":""}><span className="text-sm font-medium text-slate-700">{f.label}</span>{f.multiline?<textarea rows={3} maxLength={5000} disabled={saving} className={fieldClass} value={content[f.key]??""} onChange={e=>{setContent(c=>({...c,[f.key]:e.target.value}));setSuccess("");}}/>:<input maxLength={5000} disabled={saving} className={fieldClass} value={content[f.key]??""} onChange={e=>{setContent(c=>({...c,[f.key]:e.target.value}));setSuccess("");}}/>}</label>)}</div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3"><span className="text-xs text-slate-500">Kaydet, tüm sekmelerdeki metin değişikliklerini uygular.</span><button type="submit" className={primary} disabled={!dirty||saving}><Save size={15}/>{saving?"Kaydediliyor...":"Metinleri kaydet"}</button></div>
      </>}
    </form>
    {section.related && <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-slate-200 bg-white p-4"><p className="text-sm text-slate-600">{section.related==="/admin/odalar"?"Oda adları, kapasite, fiyat ve oda fotoğrafları":section.related==="/admin/hizmetler"?"Hizmet kartlarının başlık, açıklama ve ikonları":"Adres, harita bağlantısı ve kahvaltı saatleri"} mevcut yönetim sayfasından düzenlenir.</p><Link className={button} to={section.related} onClick={e=>{if(dirty&&!window.confirm("Kaydedilmemiş metin değişiklikleri var. Ayrılmak istiyor musunuz?"))e.preventDefault();}}>Düzenleme sayfasını aç</Link></div>}
    {section.category && <SectionImages key={section.category} category={section.category as AdminGalleryCategory}/>}
  </div>;
}
