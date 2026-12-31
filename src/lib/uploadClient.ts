// Browser-side: shrink a photo (max 2000px, JPEG/WebP ~85%) then upload it. Keeps files small, pages fast, and under Vercel's 4.5 MB body limit.
async function shrink(file: File): Promise<File> {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return file;
  try {
    const bmp = await createImageBitmap(file); const max = 2000, k = Math.min(1, max / Math.max(bmp.width, bmp.height));
    if (k === 1 && file.type === 'image/webp' && file.size < 1_500_000) return file;
    const c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
    const g = c.getContext('2d'); if (!g) return file; g.drawImage(bmp, 0, 0, c.width, c.height);
    const blob: Blob | null = await new Promise(r => c.toBlob(r, 'image/webp', 0.85));
    return blob && (blob.size < file.size || file.type !== 'image/webp') ? new File([blob], file.name.replace(/\.\w+$/, '') + '.webp', { type: 'image/webp' }) : file;
  } catch { return file; }
}
export async function uploadImage(file: File): Promise<string> {
  const f = await shrink(file); const fd = new FormData(); fd.append('file', f);
  const r = await fetch('/api/upload', { method: 'POST', body: fd });
  const j = await r.json().catch(() => ({})); if (!r.ok || !j.url) throw new Error(j.error || 'Upload failed');
  return j.url as string;
}
export const MIN_PHOTO_PX = 800;
