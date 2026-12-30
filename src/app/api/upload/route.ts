import { writeFile, mkdir } from 'fs/promises';
import path from 'path';
import { randomBytes } from 'crypto';
import { getUser } from '@/lib/auth';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Image upload for sellers/admins. Stores in public/uploads (fine for a single server / VPS).
// On Vercel the filesystem is read-only: set CLOUDINARY_CLOUD_NAME + CLOUDINARY_UPLOAD_PRESET and uploads go there instead.
export async function POST(req: Request) {
  const u = await getUser();
  if (!u || !['ADMIN', 'SELLER', 'AGENT'].includes(u.role)) return Response.json({ error: 'Not allowed' }, { status: 403 });
  const form = await req.formData();
  const file = form.get('file');
  if (!(file instanceof File)) return Response.json({ error: 'No file' }, { status: 400 });
  if (file.size > 6 * 1024 * 1024) return Response.json({ error: 'Max 6 MB' }, { status: 400 });
  const ext = ({ 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' } as Record<string, string>)[file.type];
  if (!ext) return Response.json({ error: 'Use JPG, PNG or WebP' }, { status: 400 });
  const cloud = process.env.CLOUDINARY_CLOUD_NAME, preset = process.env.CLOUDINARY_UPLOAD_PRESET;
  if (cloud && preset) {
    const fd = new FormData(); fd.append('file', file); fd.append('upload_preset', preset);
    const r = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/image/upload`, { method: 'POST', body: fd });
    const j = await r.json().catch(() => ({}));
    return j.secure_url ? Response.json({ url: j.secure_url }) : Response.json({ error: 'Upload failed' }, { status: 502 });
  }
  try {
    const name = `${Date.now()}-${randomBytes(4).toString('hex')}.${ext}`;
    const dir = path.join(process.cwd(), 'public', 'uploads');
    await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, name), Buffer.from(await file.arrayBuffer()));
    return Response.json({ url: `/uploads/${name}` });
  } catch {
    return Response.json({ error: 'Storage not available. Paste an image link instead, or set up Cloudinary (see README).' }, { status: 501 });
  }
}
