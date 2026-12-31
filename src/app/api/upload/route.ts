import { writeFile, mkdir } from 'fs/promises';
import path from 'path';
import { randomBytes } from 'crypto';
import { AwsClient } from 'aws4fetch';
import { getUser } from '@/lib/auth';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Image upload for sellers/admins. Stores in public/uploads (fine for a single server / VPS).
// Storage, in order of preference: Cloudflare R2 (R2_* keys) -> Cloudinary (CLOUDINARY_* keys) -> local disk (not available on Vercel).
// Vercel limits request bodies to ~4.5 MB; the browser shrinks photos before sending (see src/lib/uploadClient.ts).
export async function POST(req: Request) {
  const u = await getUser();
  if (!u || !['ADMIN', 'SELLER', 'AGENT'].includes(u.role)) return Response.json({ error: 'Not allowed' }, { status: 403 });
  const form = await req.formData();
  const file = form.get('file');
  if (!(file instanceof File)) return Response.json({ error: 'No file' }, { status: 400 });
  if (file.size > 4 * 1024 * 1024) return Response.json({ error: 'Photo is too large (max 4 MB). Try a smaller one.' }, { status: 400 });
  // Work out the real type from the file's first bytes: some browsers/phones report .jpg files as "" or "image/jpg" or "image/pjpeg".
  const buf = new Uint8Array(await file.arrayBuffer());
  const type = buf[0] === 0xff && buf[1] === 0xd8 ? 'image/jpeg' : buf[0] === 0x89 && buf[1] === 0x50 ? 'image/png' : buf[0] === 0x52 && buf[1] === 0x49 && buf[8] === 0x57 ? 'image/webp' : '';
  const ext = ({ 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' } as Record<string, string>)[type];
  if (!ext) return Response.json({ error: 'Use a JPG, PNG or WebP photo (HEIC/iPhone-only formats are not supported).' }, { status: 400 });
  const { R2_ACCOUNT_ID: acct, R2_ACCESS_KEY_ID: key, R2_SECRET_ACCESS_KEY: secret, R2_BUCKET: bucket, R2_PUBLIC_URL: pub } = process.env;
  if (acct && key && secret && bucket && pub) {
    const name = `products/${new Date().toISOString().slice(0, 7)}/${randomBytes(10).toString('hex')}.${ext}`;
    const r2 = new AwsClient({ accessKeyId: key, secretAccessKey: secret, service: 's3', region: 'auto' });
    let r: Response | null = null, detail = '';
    for (let i = 0; i < 2 && !r?.ok; i++) {
      try { r = await r2.fetch(`https://${acct}.r2.cloudflarestorage.com/${bucket}/${name}`, { method: 'PUT', body: Buffer.from(buf), headers: { 'Content-Type': type, 'Content-Length': String(buf.length), 'Cache-Control': 'public, max-age=31536000, immutable' } }); if (!r.ok) detail = `${r.status} ${(await r.text()).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').slice(0, 160)}`; }
      catch (e: any) { detail = String(e?.message ?? e).slice(0, 160); }
    }
    if (r?.ok) return Response.json({ url: `${pub.replace(/\/$/, '')}/${name}` });
    console.error('R2 upload failed', { type, size: buf.length, detail });
    return Response.json({ error: `Upload failed (storage said: ${detail || 'no answer'}). Please try again.` }, { status: 502 });
  }
  const cloud = process.env.CLOUDINARY_CLOUD_NAME, preset = process.env.CLOUDINARY_UPLOAD_PRESET;
  if (cloud && preset) {
    const fd = new FormData(); fd.append('file', new Blob([buf], { type })); fd.append('upload_preset', preset);
    const r = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/image/upload`, { method: 'POST', body: fd });
    const j = await r.json().catch(() => ({}));
    return j.secure_url ? Response.json({ url: j.secure_url }) : Response.json({ error: 'Upload failed' }, { status: 502 });
  }
  try {
    const name = `${Date.now()}-${randomBytes(4).toString('hex')}.${ext}`;
    const dir = path.join(process.cwd(), 'public', 'uploads');
    await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, name), Buffer.from(buf));
    return Response.json({ url: `/uploads/${name}` });
  } catch {
    return Response.json({ error: 'Storage not available. Paste an image link instead, or connect photo storage (see README).' }, { status: 501 });
  }
}
