import PDFDocument from 'pdfkit';
import { getUser } from '@/lib/auth';
import { db } from '@/lib/db';
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

async function fetchImage(url?: string | null): Promise<Buffer | null> {
  if (!url || !/^https?:\/\//.test(url)) return null;
  try {
    const c = new AbortController();
    const t = setTimeout(() => c.abort(), 4000);
    const r = await fetch(url, { signal: c.signal });
    clearTimeout(t);
    if (!r.ok) return null;
    const b = Buffer.from(await r.arrayBuffer());
    const png = b[0] === 0x89 && b[1] === 0x50;
    const jpg = b[0] === 0xff && b[1] === 0xd8;
    return png || jpg ? b : null;
  } catch {
    return null;
  }
}
function hslToHex(h: number, s: number, l: number) {
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const v = l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(255 * v).toString(16).padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

export async function GET(_: Request, { params }: { params: { id: string } }) {
  const u = await getUser();
  if (!u) return new Response('Sign in required', { status: 401 });
  const c = await db.catalogue.findUnique({ where: { id: params.id }, include: { agent: { include: { agent: true } } } });
  if (!c || (c.agentId !== u.id && u.role !== 'ADMIN')) return new Response('Not found', { status: 404 });
  const a = c.agent.agent!;
  const items = c.items as { productId: string; resale: number; moq: number }[];
  const products = await db.product.findMany({ where: { id: { in: items.map(i => i.productId) } }, include: { state: true, artForm: true } });
  const logo = await fetchImage(a.logoUrl);
  const imgs = await Promise.all(items.map(i => fetchImage(products.find(p => p.id === i.productId)?.images[0])));

  const doc = new PDFDocument({ size: 'A4', margin: 40, info: { Title: c.title, Author: a.companyName } });
  const chunks: Buffer[] = [];
  doc.on('data', d => chunks.push(d));
  const done = new Promise<Buffer>(res => doc.on('end', () => res(Buffer.concat(chunks))));
  const W = doc.page.width;
  const H = doc.page.height;
  const INK = '#2B2118', CLAY = '#B5543A', SAND = '#E7DCC6', MUTED = '#7A6A58';

  // Cover page
  doc.rect(0, 0, W, H).fill('#F3EBDD');
  doc.rect(0, 0, W, 14).fill(CLAY);
  if (logo) { try { doc.image(logo, 60, 90, { fit: [200, 90] }); } catch { /* ignore bad image */ } }
  doc.fillColor(INK).font('Helvetica-Bold').fontSize(30).text(a.companyName, 60, logo ? 200 : 110, { width: W - 120 });
  doc.moveDown(2).font('Helvetica').fontSize(12).fillColor(CLAY).text('HANDMADE FROM INDIA · WHOLESALE CATALOGUE', { characterSpacing: 2 });
  doc.moveDown(1.2).fillColor(INK).font('Helvetica-Bold').fontSize(22).text(c.title, { width: W - 120 });
  if (c.clientCompany || c.clientName) {
    doc.moveDown(1).font('Helvetica').fontSize(13).fillColor(MUTED).text(`Prepared for ${[c.clientName, c.clientCompany].filter(Boolean).join(', ')}`);
  }
  doc.moveDown(0.4).fontSize(11).text(new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' }));
  if (c.note) doc.moveDown(1.5).fillColor(INK).fontSize(12).text(c.note, { width: W - 160 });
  doc.fontSize(10).fillColor(MUTED).text([a.website, c.agent.phone].filter(Boolean).join('   ·   '), 60, H - 90, { width: W - 120 });
  doc.text('All prices are per unit in USD and shown for the stated minimum order quantity. Delivery terms on request.', 60, H - 70, { width: W - 120 });

  // Product pages: four per page
  const cardW = (W - 80 - 20) / 2;
  const cardH = 340;
  let n = 0;
  items.forEach((it, idx) => {
    const p = products.find(x => x.id === it.productId);
    if (!p) return;
    if (n % 4 === 0) {
      doc.addPage();
      doc.rect(0, 0, W, 8).fill(CLAY);
      doc.fillColor(MUTED).font('Helvetica').fontSize(9).text(`${a.companyName}  ·  ${c.title}`, 40, 22);
    }
    const col = n % 2;
    const row = Math.floor((n % 4) / 2);
    const x = 40 + col * (cardW + 20);
    const y = 50 + row * (cardH + 14);
    doc.roundedRect(x, y, cardW, cardH, 8).lineWidth(0.8).stroke(SAND);
    const hue = p.artForm?.hue ?? p.state?.hue ?? 20;
    const b = imgs[idx];
    const ix = x + 10, iy = y + 10, iw = cardW - 20, ih = 170;
    if (b) {
      try {
        doc.save().roundedRect(ix, iy, iw, ih, 6).clip();
        doc.image(b, ix, iy, { cover: [iw, ih], align: 'center', valign: 'center' });
        doc.restore();
      } catch {
        doc.restore();
        doc.roundedRect(ix, iy, iw, ih, 6).fill('#E8DCC4');
      }
    } else {
      const rgb = hslToHex(hue, 0.38, 0.86);
      const dk = hslToHex(hue, 0.45, 0.4);
      doc.roundedRect(ix, iy, iw, ih, 6).fill(rgb);
      for (let k = 0; k < 9; k++) for (let m = 0; m < 5; m++) doc.circle(ix + 25 + k * 30 + (m % 2) * 15, iy + 20 + m * 32, m % 2 ? 4 : 7).fillOpacity(0.55).fill(dk);
      doc.fillOpacity(1);
    }
    doc.fillColor(CLAY).font('Helvetica-Bold').fontSize(8).text(`${p.state?.name ?? 'INDIA'}${p.artForm ? ' · ' + p.artForm.name : ''}`.toUpperCase(), x + 12, y + ih + 20, { width: cardW - 24, characterSpacing: 1 });
    doc.fillColor(INK).font('Helvetica-Bold').fontSize(12).text(p.name, x + 12, y + ih + 34, { width: cardW - 24, height: 34, ellipsis: true });
    doc.fillColor(MUTED).font('Helvetica').fontSize(8.5).text(p.description, x + 12, y + ih + 70, { width: cardW - 24, height: 40, ellipsis: true });
    doc.fillColor(INK).font('Helvetica-Bold').fontSize(16).text(`$${it.resale.toFixed(2)}`, x + 12, y + cardH - 44);
    doc.fillColor(MUTED).font('Helvetica').fontSize(8.5).text('per unit', x + 12, y + cardH - 24);
    doc.fillColor(INK).font('Helvetica-Bold').fontSize(10).text(`MOQ ${it.moq}`, x + cardW - 90, y + cardH - 40, { width: 78, align: 'right' });
    n++;
  });
  doc.end();
  const buf = await done;
  const name = c.title.replace(/[^\w\- ]+/g, '').trim() || 'catalogue';
  return new Response(new Uint8Array(buf), { headers: { 'Content-Type': 'application/pdf', 'Content-Disposition': `attachment; filename="${name}.pdf"` } });
}
