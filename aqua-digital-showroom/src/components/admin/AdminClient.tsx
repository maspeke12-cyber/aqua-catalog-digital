'use client';
import React, { useState, useEffect } from 'react';
import cmsData from '@/data/showroom-cms.json';
import { HERO_DATA, SHOWROOM_CATEGORIES } from '@/data/homepageData';
import { ProductItem, PromoItem, StoreSettings } from '@/types/showroom';
type HeroData = Omit<typeof HERO_DATA, "bannerImageUrl"> & { bannerImageUrl?: string };
import { compressImageFile, PreparedUpload } from '@/lib/imageCompressor';
import { AnnouncementBar } from '@/components/layout/AnnouncementBar';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Container } from '@/components/ui/Container';
import { Badge } from '@/components/ui/Badge';

export function AdminClient({ initialData }: { initialData?: { products?: ProductItem[]; settings?: Partial<StoreSettings> } }) {
  const [tab, setTab] = useState<'products' | 'banners'>('products');
  const [extraImages, setExtraImages] = useState<string[]>(["", "", ""]);
  const [uploadingSlot, setUploadingSlot] = useState<number | null>(null);
  const [pin, setPin] = useState('2026');
  const [settings, setSettings] = useState<StoreSettings>(initialData?.settings ? { ...cmsData.settings as StoreSettings, ...initialData.settings } : cmsData.settings as StoreSettings);
  const [hero, setHero] = useState<HeroData>(cmsData.hero as HeroData);
  const [products, setProducts] = useState<ProductItem[]>(Array.isArray(initialData?.products) ? initialData.products : cmsData.products as ProductItem[]);
  const [promos, setPromos] = useState<PromoItem[]>(cmsData.promos as PromoItem[]);
  const [uploads, setUploads] = useState<PreparedUpload[]>([]);
  const [previews, setPreviews] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
    const [statusMsg, setStatusMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [syncing, setSyncing] = useState(true);

  useEffect(() => {
    let active = true;
    fetch(`/api/admin/cms?t=${Date.now()}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((json) => {
        if (!active || !json?.ok || !json?.data) return;
        if (json.data.settings) setSettings((prev) => ({ ...prev, ...json.data.settings }));
        if (json.data.hero) setHero(json.data.hero);
        if (Array.isArray(json.data.products)) setProducts(json.data.products);
        if (Array.isArray(json.data.promos)) setPromos(json.data.promos);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setSyncing(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const [editId, setEditId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [model, setModel] = useState('');
  const [category, setCategory] = useState(SHOWROOM_CATEGORIES[0]?.name || 'TV');
  const [badge, setBadge] = useState('Unit Showroom');
  const [shortInfo, setShortInfo] = useState('');
  const [highlightsText, setHighlightsText] = useState('');
  const [reasonsText, setReasonsText] = useState('');
  const [priceText, setPriceText] = useState('');
  const [originalPriceText, setOriginalPriceText] = useState('');
  const [monthlyInstallmentText, setMonthlyInstallmentText] = useState('');
  const [installmentTenorText, setInstallmentTenorText] = useState('');
  const [financingNote, setFinancingNote] = useState('');
  const [featured, setFeatured] = useState(false);
  const [specsText, setSpecsText] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [galleryUrls, setGalleryUrls] = useState<string[]>(['', '', '']);
  const setGallerySlot = (idx: number, url: string) => setGalleryUrls((prev) => { const next = [...prev]; next[idx] = url; return next; });
  const queueUpload = async (file: File | undefined, folder: 'banners' | 'products' | 'promos', onDone: (url: string) => void) => {
    if (!file) return;
    try {
      const prepared = await compressImageFile(file, folder);
      setUploads((prev) => [...prev, prepared]);
      setPreviews((prev) => ({ ...prev, [prepared.publicUrl]: prepared.previewUrl }));
      onDone(prepared.publicUrl);
    } catch (err) {
      setStatusMsg({ ok: false, text: err instanceof Error ? err.message : 'Gagal memproses foto.' });
    }
  };

  const resetForm = () => {
    setEditId(null);
    setPriceText('');
    setOriginalPriceText('');
    setMonthlyInstallmentText('');
    setInstallmentTenorText('');
    setFinancingNote('');
    setExtraImages(["", "", ""]); setName(''); setModel(''); setBadge('Unit Showroom');
    setShortInfo(''); setHighlightsText(''); setReasonsText('');
    setFeatured(false); setSpecsText(''); setImageUrl(''); setGalleryUrls(['', '', '']);
  };

  const startEdit = (p: ProductItem) => {
    setEditId(p.id);
    const _imgs = (p as { images?: string[] }).images || [];
    setExtraImages([_imgs[1] || "", _imgs[2] || "", _imgs[3] || ""]); setName(p.name); setModel(p.model); setCategory(p.categoryName);
    setBadge(p.badge || 'Unit Showroom'); setShortInfo(p.shortInfo);
    setHighlightsText((p.highlights || []).join(', '));
    setReasonsText((p.reasons || []).join('\n'));
    setFeatured(Boolean(p.featured));
    setPriceText(p.price != null ? String(p.price) : '');
    setOriginalPriceText(p.originalPrice != null ? String(p.originalPrice) : '');
    setMonthlyInstallmentText(p.monthlyInstallment != null ? String(p.monthlyInstallment) : '');
    setInstallmentTenorText(p.installmentTenor != null ? String(p.installmentTenor) : '');
    setFinancingNote(p.financingNote || '');
    setSpecsText((p.specifications || []).map((s) => `${s.label}: ${s.value}`).join('\n'));
    const existingPhotos = p.galleryImages?.length ? p.galleryImages : p.imageUrl ? [p.imageUrl] : [];
    setImageUrl(existingPhotos[0] || '');
    setGalleryUrls([existingPhotos[1] || '', existingPhotos[2] || '', existingPhotos[3] || '']);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !model.trim()) return;
    const slug = `${name}-${model}`.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const highlights = highlightsText.split(',').map((s) => s.trim()).filter(Boolean);
    const specifications = specsText.split('\n').map((line) => {
      const [k, ...v] = line.split(':');
      return k && v.length ? { label: k.trim(), value: v.join(':').trim() } : null;
    }).filter((x): x is { label: string; value: string } => Boolean(x));

    const item: ProductItem = {
      id: editId || `prod-${Date.now()}`, name: name.trim(), model: model.trim().toUpperCase(), slug, categoryName: category,
      shortInfo: shortInfo.trim() || `Unit resmi ${name.trim()} di ${settings.storeName}.`,
      description: shortInfo.trim() || `Perangkat elektronik AQUA model ${model.trim().toUpperCase()} tersedia di ${settings.storeName}.`,
      badge: badge.trim() || 'Unit Showroom',
      featured, imageUrl: [imageUrl.trim(), ...galleryUrls.map((u) => u.trim())].filter(Boolean)[0] || undefined,
      galleryImages: (() => { const all = [imageUrl.trim(), ...galleryUrls.map((u) => u.trim())].filter(Boolean); return all.length > 0 ? all : undefined; })(),
      highlights: highlights.length ? highlights : ['Unit resmi AQUA Elektronik', `Tersedia di ${settings.storeName}`], specifications,
      reasons: (() => {
        const r = reasonsText.split('\n').map((x) => x.trim()).filter(Boolean);
        return r.length > 0 ? r : undefined;
      })(),
      price: (() => { const c = priceText.trim().replace(/^rp\s*/i, '').replace(/[.\s]/g, ''); if (!c) return undefined; if (/^\d+$/.test(c)) return Number(c) > 0 ? Number(c) : undefined; if (/^[\dxX]+$/.test(c) && /[1-9]/.test(c)) return c.toLowerCase(); return undefined; })(),
      originalPrice: (() => { const c = originalPriceText.trim().replace(/^rp\s*/i, '').replace(/[.\s]/g, ''); if (!c) return undefined; if (/^\d+$/.test(c)) return Number(c) > 0 ? Number(c) : undefined; if (/^[\dxX]+$/.test(c) && /[1-9]/.test(c)) return c.toLowerCase(); return undefined; })(),
      monthlyInstallment: (() => { const c = monthlyInstallmentText.trim().replace(/^rp\s*/i, '').replace(/[.\s]/g, ''); if (!c) return undefined; if (/^\d+$/.test(c)) return Number(c) > 0 ? Number(c) : undefined; if (/^[\dxX]+$/.test(c) && /[1-9]/.test(c)) return c.toLowerCase(); return undefined; })(),
      installmentTenor: (() => { const n = Number(installmentTenorText.replace(/[^\d]/g, '')); return n > 0 ? n : undefined; })(),
      financingNote: financingNote.trim() || undefined,
    };
    setProducts((prev) => (editId ? prev.map((p) => (p.id === editId ? item : p)) : [item, ...prev]));
    resetForm();
  };
  const handlePublish = async () => {
    setSaving(true); setStatusMsg(null);
    try {
      const res = await fetch('/api/admin/publish', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pin,
          payload: { settings, hero, products, promos },
          uploads: uploads.filter((u) =>
            new Set([
              hero.bannerImageUrl || '',
              ...products.flatMap((p) => [p.imageUrl || '', ...(p.galleryImages || [])]),
              ...promos.flatMap((pr) => Object.values(pr).filter((v): v is string => typeof v === 'string')),
            ]).has(u.publicUrl)
          ),
        }),
      });
      const rawText = await res.text();
      let data: { ok?: boolean; error?: string } = {};
      try {
        data = rawText ? JSON.parse(rawText) : {};
      } catch {
        throw new Error(
          res.status === 413
            ? 'Ukuran total foto masih terlalu besar. Simpan 2 foto dulu, lalu klik Edit untuk tambah 2 foto sisanya.'
            : rawText.slice(0, 120) || 'Gagal menyimpan ke server.'
        );
      }
      if (!res.ok) throw new Error(data.error || 'Gagal menyimpan.');
      setUploads([]);
      setStatusMsg({ ok: true, text: 'Berhasil disimpan! Website publik otomatis ter-update dalam ±30 detik.' });
    } catch (err) {
      setStatusMsg({ ok: false, text: err instanceof Error ? err.message : 'Terjadi kesalahan.' });
    } finally { setSaving(false); }
  };

  
  const handleExtraPhotoUpload = async (slotIndex: number, file?: File) => {
    if (!file) return;
    setUploadingSlot(slotIndex);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", "products");
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      const url = data.url || data.path || data.fileUrl || "";
      if (url) {
        setExtraImages((prev) => {
          const next = [...prev];
          next[slotIndex] = url;
          return next;
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setUploadingSlot(null);
    }
  };

  
  const featuredList = [...products]
    .filter((p) => p.featured)
    .sort((a, b) => (a.featuredOrder ?? 999) - (b.featuredOrder ?? 999));

  const moveFeatured = (id: string, dir: -1 | 1) => {
    const list = [...featuredList];
    const idx = list.findIndex((item) => item.id === id);
    const target = idx + dir;
    if (idx < 0 || target < 0 || target >= list.length) return;
    [list[idx], list[target]] = [list[target], list[idx]];
    const orderMap = new Map(list.map((item, i) => [item.id, i + 1]));
    setProducts((prev) =>
      prev.map((item) =>
        orderMap.has(item.id)
          ? { ...item, featuredOrder: orderMap.get(item.id) }
          : { ...item, featuredOrder: undefined }
      )
    );
  };

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#111111]">
      <AnnouncementBar /><Header />
      <main className="flex-1 py-8">
        <Container>
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E5E5] pb-5">
            <div>
              <Badge variant="aqua">Web Admin &bull; {settings.storeTagline}</Badge>
              <h1 className="mt-2 text-2xl font-bold text-[#111111]">Kelola Katalog &amp; Banner</h1>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <input type="password" value={pin} onChange={(e) => setPin(e.target.value)} placeholder="PIN" className="min-h-[42px] w-24 rounded-[4px] border border-[#E5E5E5] px-3 text-center text-sm" />
              <button type="button" onClick={handlePublish} disabled={saving || syncing} className="min-h-[42px] rounded-[4px] bg-[#1F7A4C] px-4 text-sm font-semibold text-white disabled:opacity-50">
                {saving ? 'Menyimpan...' : 'Simpan & Tayangkan Online'}
              </button>
            </div>
          </div>

          {statusMsg && (
            <div className={`mt-4 rounded-[6px] border p-3.5 text-sm ${statusMsg.ok ? 'border-green-300 bg-green-50 text-green-800' : 'border-red-300 bg-red-50 text-red-700'}`}>
              {statusMsg.text}
            </div>
          )}

          <div className="mt-6 flex gap-2">
            <button type="button" onClick={() => setTab('products')} className={`min-h-[40px] rounded-[4px] px-4 text-sm font-semibold ${tab === 'products' ? 'bg-[#111111] text-white' : 'border border-[#E5E5E5] text-[#111111]'}`}>
              Produk ({products.length})
            </button>
            <button type="button" onClick={() => setTab('banners')} className={`min-h-[40px] rounded-[4px] px-4 text-sm font-semibold ${tab === 'banners' ? 'bg-[#111111] text-white' : 'border border-[#E5E5E5] text-[#111111]'}`}>
              Banner &amp; Promo ({promos.length})
            </button>
          </div>
          {tab === 'products' ? (
            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
              <form onSubmit={handleSaveProduct} className="space-y-3 rounded-[8px] border border-[#E5E5E5] bg-[#FAFAFA] p-5 lg:col-span-5">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold">{editId ? 'Edit Unit Produk' : 'Tambah Unit Baru'}</h2>
                  {editId && <button type="button" onClick={resetForm} className="text-xs font-semibold text-[#6B6B6B] underline">Batal Edit</button>}
                </div>
                <input type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Nama Produk (misal: AQUA Kulkas 2 Pintu 220L)" className="min-h-[40px] w-full rounded-[4px] border border-[#E5E5E5] bg-white px-3 text-sm" />
                <input type="text" required value={model} onChange={(e) => setModel(e.target.value)} placeholder="Kode Model (misal: AQR-D275R)" className="min-h-[40px] w-full rounded-[4px] border border-[#E5E5E5] bg-white px-3 text-sm" />
                <div className="grid grid-cols-2 gap-2">
                  <select value={category} onChange={(e) => setCategory(e.target.value)} className="min-h-[40px] rounded-[4px] border border-[#E5E5E5] bg-white px-3 text-sm">
                    {SHOWROOM_CATEGORIES.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
                  </select>
                  <input type="text" value={badge} onChange={(e) => setBadge(e.target.value)} placeholder="Label (Best Seller)" className="min-h-[40px] rounded-[4px] border border-[#E5E5E5] bg-white px-3 text-sm" />
                </div>
                <input type="text" value={shortInfo} onChange={(e) => setShortInfo(e.target.value)} placeholder="Ringkasan fitur singkat" className="min-h-[40px] w-full rounded-[4px] border border-[#E5E5E5] bg-white px-3 text-sm" />
                <input type="text" value={highlightsText} onChange={(e) => setHighlightsText(e.target.value)} placeholder="Keunggulan (pisahkan dengan koma)" className="min-h-[40px] w-full rounded-[4px] border border-[#E5E5E5] bg-white px-3 text-sm" />
                <textarea rows={2} value={specsText} onChange={(e) => setSpecsText(e.target.value)} placeholder="Spesifikasi (contoh: Kapasitas: 220L)" className="w-full rounded-[4px] border border-[#E5E5E5] bg-white p-3 text-sm" />
                <div className="space-y-1">
          <label className="text-xs font-semibold text-[#111111]">
            Alasan Memilih Produk (Opsional — otomatis dibuat dari spesifikasi jika kosong)
          </label>
          <textarea
            rows={3}
            value={reasonsText}
            onChange={(e) => setReasonsText(e.target.value)}
            placeholder={"Contoh (1 baris = 1 poin):\nKapasitas 180L Lega: Memudahkan stok sayur, buah, dan lauk beku keluarga.\nHemat Listrik 38,8W: Tagihan bulanan lebih ringan dan aman untuk daya rumah."}
            className="w-full rounded-[4px] border border-[#E5E5E5] bg-white px-3 py-2 text-xs"
          />
        </div>
          <div className="space-y-2 rounded-[6px] border border-[#E5E5E5] bg-white p-3">
            <p className="text-xs font-semibold text-[#111111]">
              Estimasi Harga &amp; Simulasi Cicilan (Opsional)
            </p>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                inputMode="text"
                value={priceText}
                onChange={(e) => setPriceText(e.target.value)}
                placeholder="Harga (3500000 / 35xxxxx)"
                className="min-h-[40px] w-full rounded-[4px] border border-[#E5E5E5] bg-white px-3 text-xs"
              />
              <input
                type="text"
                inputMode="text"
                value={originalPriceText}
                onChange={(e) => setOriginalPriceText(e.target.value)}
                placeholder="Harga Coret (opsional)"
                className="min-h-[40px] w-full rounded-[4px] border border-[#E5E5E5] bg-white px-3 text-xs"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                inputMode="text"
                value={monthlyInstallmentText}
                onChange={(e) => setMonthlyInstallmentText(e.target.value)}
                placeholder="Cicilan/bln (misal: 350000)"
                className="min-h-[40px] w-full rounded-[4px] border border-[#E5E5E5] bg-white px-3 text-xs"
              />
              <input
                type="text"
                inputMode="numeric"
                value={installmentTenorText}
                onChange={(e) => setInstallmentTenorText(e.target.value)}
                placeholder="Tenor bulan (misal: 12)"
                className="min-h-[40px] w-full rounded-[4px] border border-[#E5E5E5] bg-white px-3 text-xs"
              />
            </div>
            <input
              type="text"
              value={financingNote}
              onChange={(e) => setFinancingNote(e.target.value)}
              placeholder="Catatan cicilan (misal: Home Credit, Kredivo, Kredit Plus)"
              className="min-h-[40px] w-full rounded-[4px] border border-[#E5E5E5] bg-white px-3 text-xs"
            />
          </div>
        <label className="flex cursor-pointer items-center gap-2.5 rounded-[6px] border border-[#E5E5E5] bg-[#FAFAFA] px-3 py-2.5 text-xs font-semibold text-[#111111]">
          <input
            type="checkbox"
            checked={featured}
            onChange={(e) => setFeatured(e.target.checked)}
            className="h-4 w-4 accent-[#0066B3]"
          />
          <span>Tampilkan di Katalog Pilihan (Halaman Utama)</span>
        </label>
        <div className="rounded-xl border border-dashed border-black/15 p-3 space-y-3">
          <div className="text-xs font-semibold text-[#111111]">Upload Foto Produk dari Tablet (Maks. 4 Foto)</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { label: "Foto 1 (Utama)", val: imageUrl, onSet: (u: string) => setImageUrl(u) },
              { label: "Foto 2 (Galeri)", val: galleryUrls[0], onSet: (u: string) => setGallerySlot(0, u) },
              { label: "Foto 3 (Galeri)", val: galleryUrls[1], onSet: (u: string) => setGallerySlot(1, u) },
              { label: "Foto 4 (Galeri)", val: galleryUrls[2], onSet: (u: string) => setGallerySlot(2, u) },
            ].map((slot, i) => (
              <div key={i} className="rounded-lg border border-black/10 bg-neutral-50 p-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-[#111111]">{slot.label}</span>
                  {slot.val && (
                    <button type="button" onClick={() => slot.onSet("")} className="text-[11px] font-medium text-red-600 hover:underline">
                      Hapus
                    </button>
                  )}
                </div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => queueUpload(e.target.files?.[0], "products", slot.onSet)}
                  className="mt-1.5 w-full text-[11px]"
                />
                {slot.val && (
                  <div className="mt-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={previews[slot.val] || slot.val} alt={slot.label} className="h-20 w-20 rounded border bg-white object-cover" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
                <button type="submit" className="min-h-[44px] w-full rounded-[4px] bg-[#111111] text-sm font-semibold text-white">
                  {editId ? 'Simpan Perubahan Unit' : '+ Tambahkan ke Daftar'}
                </button>
              </form>

              <div className="rounded-[8px] border border-[#E5E5E5] bg-white p-5 lg:col-span-7">
                <h2 className="text-base font-bold">Daftar Produk Katalog ({products.length}) • {products.filter((p) => p.featured).length} Pilihan</h2>
                {/* Pengaturan Tata Letak & Urutan Katalog Pilihan */}
              <div className="mt-3 rounded-[8px] border border-[#E5E5E5] bg-[#FAFAFA] p-3.5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold text-[#111111]">
                      Tata Letak & Urutan Katalog Pilihan
                    </p>
                    <p className="text-[11px] text-[#6B6B6B]">
                      Atur posisi kartu (#1 tampil paling awal) dan jumlah kolom di halaman utama.
                    </p>
                  </div>
                  <select
                    value={settings.featuredColumns || 3}
                    onChange={(e) =>
                      setSettings((prev) => ({
                        ...prev,
                        featuredColumns: Number(e.target.value) as 2 | 3 | 4,
                      }))
                    }
                    className="min-h-[34px] rounded-[4px] border border-[#E5E5E5] bg-white px-2.5 text-xs font-medium text-[#111111]"
                  >
                    <option value={3}>Tata Letak: 3 Kolom (Standar)</option>
                    <option value={4}>Tata Letak: 4 Kolom (Padat)</option>
                    <option value={2}>Tata Letak: 2 Kolom (Kartu Besar)</option>
                  </select>
                </div>

                {featuredList.length === 0 ? (
                  <p className="rounded-[4px] border border-dashed border-[#D4D4D4] bg-white px-3 py-2 text-xs text-[#6B6B6B]">
                    Belum ada produk pilihan. Ketuk <strong>☆ Jadikan Pilihan</strong> pada daftar di bawah untuk memilih unit.
                  </p>
                ) : (
                  <div className="space-y-1.5">
                    {featuredList.map((fp, idx) => (
                      <div
                        key={fp.id}
                        className="flex items-center justify-between gap-2 rounded-[6px] border border-[#E5E5E5] bg-white px-3 py-2"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#111111] text-[11px] font-bold text-white">
                            {idx + 1}
                          </span>
                          <p className="truncate text-xs font-semibold text-[#111111]">
                            {fp.name}{' '}
                            <span className="font-normal text-[#6B6B6B]">({fp.model})</span>
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-1">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => moveFeatured(fp.id, -1)}
                            title="Geser Naik"
                            className="rounded border border-[#E5E5E5] px-2 py-0.5 text-xs font-bold text-[#111111] hover:bg-neutral-100 disabled:opacity-30"
                          >
                            ↑
                          </button>
                          <button
                            type="button"
                            disabled={idx === featuredList.length - 1}
                            onClick={() => moveFeatured(fp.id, 1)}
                            title="Geser Turun"
                            className="rounded border border-[#E5E5E5] px-2 py-0.5 text-xs font-bold text-[#111111] hover:bg-neutral-100 disabled:opacity-30"
                          >
                            ↓
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setProducts((prev) =>
                                prev.map((i) =>
                                  i.id === fp.id
                                    ? { ...i, featured: false, featuredOrder: undefined }
                                    : i
                                )
                              )
                            }
                            title="Hapus dari Katalog Pilihan"
                            className="ml-1 rounded px-1.5 py-0.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                          >
                            ✕
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <ul className="mt-3 divide-y divide-[#E5E5E5]">
                  {products.map((p) => (
                    <li key={p.id} className="flex items-center justify-between gap-3 py-3">
                      <div className="flex items-center gap-3">
                        {p.imageUrl && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={previews[p.imageUrl] || p.imageUrl} alt={p.name} className="h-12 w-12 rounded border object-cover" />
                        )}
                        <div>
                          <p className="text-sm font-semibold text-[#111111]">{p.name}</p>
                          <p className="text-xs text-[#6B6B6B]">{p.categoryName} &bull; {p.model}</p>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() =>
                            setProducts((prev) =>
                              prev.map((i) => (i.id === p.id ? { ...i, featured: !i.featured, featuredOrder: !i.featured ? featuredList.length + 1 : undefined } : i))
                            )
                          }
                          className={
                            p.featured
                              ? 'rounded-full border border-amber-300 bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800'
                              : 'rounded-full bg-neutral-100 px-2.5 py-0.5 text-xs font-medium text-neutral-600 hover:bg-neutral-200'
                          }
                        >
                          {p.featured ? '★ Katalog Pilihan' : '☆ Jadikan Pilihan'}
                        </button>
                        <button type="button" onClick={() => startEdit(p)} className="text-xs font-semibold text-[#0066B3] hover:underline">Edit</button>
                        <button type="button" onClick={() => setProducts((prev) => prev.filter((i) => i.id !== p.id))} className="text-xs font-semibold text-red-600 hover:underline">Hapus</button>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div className="space-y-4 rounded-[8px] border border-[#E5E5E5] p-5">
                <h2 className="text-base font-bold">Banner Utama &amp; Konsultasi</h2>
                <div>
                  <label className="text-xs font-semibold">Judul Utama Beranda</label>
                  <input type="text" value={hero.headline} onChange={(e) => setHero({ ...hero, headline: e.target.value })} className="mt-1 min-h-[40px] w-full rounded-[4px] border border-[#E5E5E5] px-3 text-sm" />
                </div>
                <div>
                  <label className="text-xs font-semibold">Ganti Foto Banner Utama (Hero 16:10)</label>
                  <input type="file" accept="image/*" onChange={(e) => queueUpload(e.target.files?.[0], 'banners', (url) => setHero({ ...hero, bannerImageUrl: url }))} className="mt-1 w-full text-xs" />
                  {hero.bannerImageUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={previews[hero.bannerImageUrl] || hero.bannerImageUrl} alt="Hero" className="mt-2 h-28 w-full rounded border object-cover" />
                  )}
                </div>
                <div>
                  <label className="text-xs font-semibold">Ganti Foto Banner Konsultasi</label>
                  <input type="file" accept="image/*" onChange={(e) => queueUpload(e.target.files?.[0], 'banners', (url) => setSettings({ ...settings, consultationBannerUrl: url }))} className="mt-1 w-full text-xs" />
                  {settings.consultationBannerUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={previews[settings.consultationBannerUrl] || settings.consultationBannerUrl} alt="Konsultasi" className="mt-2 h-28 w-full rounded border object-cover" />
                  )}
                </div>
                <div>
                  <label className="text-xs font-semibold">Nomor WhatsApp Sales AQUA (Ridwan)</label>
                  <input type="text" value={settings.whatsappNumber} onChange={(e) => setSettings({ ...settings, whatsappNumber: e.target.value })} className="mt-1 min-h-[40px] w-full rounded-[4px] border border-[#E5E5E5] px-3 text-sm" />
                </div>
              </div>

              <div className="space-y-4 rounded-[8px] border border-[#E5E5E5] p-5">
                <h2 className="text-base font-bold">Banner Program Promo</h2>
                {promos.map((pr, idx) => (
                  <div key={pr.id} className="space-y-2 rounded-[6px] border border-[#E5E5E5] bg-[#FAFAFA] p-3.5">
                    <input type="text" value={pr.title} onChange={(e) => setPromos((prev) => prev.map((x, i) => (i === idx ? { ...x, title: e.target.value } : x)))} className="min-h-[38px] w-full rounded-[4px] border border-[#E5E5E5] bg-white px-3 text-sm font-semibold" />
                    <input type="text" value={pr.period} onChange={(e) => setPromos((prev) => prev.map((x, i) => (i === idx ? { ...x, period: e.target.value } : x)))} className="min-h-[36px] w-full rounded-[4px] border border-[#E5E5E5] bg-white px-3 text-xs" />
                    <input type="file" accept="image/*" onChange={(e) => queueUpload(e.target.files?.[0], 'promos', (url) => setPromos((prev) => prev.map((x, i) => (i === idx ? { ...x, posterUrl: url } : x))))} className="w-full text-xs" />
                    {pr.posterUrl && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={previews[pr.posterUrl] || pr.posterUrl} alt={pr.title} className="h-24 w-full rounded border object-cover" />
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </Container>
      </main>
      <Footer />
    </div>
  );
}
