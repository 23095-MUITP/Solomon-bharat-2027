import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
const db = new PrismaClient();
const slugify = (s: string) => s.toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
let seedN = 42; const rnd = () => (seedN = (seedN * 1664525 + 1013904223) % 4294967296) / 4294967296;
const pick = <T,>(a: T[]) => a[Math.floor(rnd() * a.length)];
const DAY = 86400000; const ago = (d: number, jitter = true) => new Date(Date.now() - d * DAY - (jitter ? rnd() * DAY : 0));
const DEMO = process.env.SEED_DEMO !== '0';

const STATES: [string, string, number, string][] = [
  ['Rajasthan', 'West', 18, 'Block prints, blue pottery, miniature paintings and the jewellery capital of Jaipur.'],
  ['Gujarat', 'West', 32, 'Kutch embroidery, bandhani tie-dye, rogan art and patola weaving.'],
  ['Uttar Pradesh', 'North', 12, 'Banarasi brocade, Lucknowi chikankari, Moradabad brass and Khurja ceramics.'],
  ['Jammu & Kashmir', 'North', 205, 'Pashmina, papier-mâché, walnut wood carving and crewel embroidery.'],
  ['Punjab', 'North', 45, 'Phulkari embroidery, juttis and handwoven cotton durries.'],
  ['Himachal Pradesh', 'North', 150, 'Kullu shawls, Chamba rumals and hand-knit woollens.'],
  ['Uttarakhand', 'North', 120, 'Aipan art, ringal bamboo craft and hand-spun wool.'],
  ['West Bengal', 'East', 8, 'Kantha stitch, terracotta, dokra and Santiniketan leather.'],
  ['Odisha', 'East', 25, 'Pattachitra, Cuttack silver filigree, applique and ikat.'],
  ['Bihar', 'East', 355, 'Madhubani paintings, sikki grass craft and Bhagalpuri silk.'],
  ['Assam', 'North-East', 100, 'Muga silk, cane & bamboo and Majuli masks.'],
  ['Nagaland', 'North-East', 340, 'Naga shawls, bamboo craft and beadwork.'],
  ['Manipur', 'North-East', 170, 'Kauna grass, Moirang phee weaving and black pottery.'],
  ['Tamil Nadu', 'South', 350, 'Thanjavur paintings, bronze casting, Kanchipuram silk and Pattamadai mats.'],
  ['Kerala', 'South', 140, 'Aranmula mirrors, coir, coconut-shell craft and kasavu weaving.'],
  ['Karnataka', 'South', 280, 'Channapatna toys, Bidriware, Mysore sandalwood and Ilkal weaving.'],
  ['Andhra Pradesh', 'South', 15, 'Kalamkari, Kondapalli toys and Uppada silk.'],
  ['Telangana', 'South', 260, 'Pochampally ikat, Cheriyal scrolls and Nirmal paintings.'],
  ['Maharashtra', 'West', 30, 'Warli art, Paithani weaving, Kolhapuri chappals and Sawantwadi lacquerware.'],
  ['Madhya Pradesh', 'Central', 38, 'Chanderi and Maheshwari weaves, Gond art and Bagh prints.'],
  ['Chhattisgarh', 'Central', 95, 'Bastar dhokra, tribal ironwork and kosa silk.'],
  ['Jharkhand', 'East', 130, 'Sohrai art, tussar silk and bamboo craft.'],
  ['Goa', 'West', 190, 'Azulejo-inspired tiles, shell craft and cane furniture.'],
  ['Haryana', 'North', 60, 'Phulkari, pottery and hand-knotted rugs from Panipat.'],
  ['Delhi', 'North', 22, 'Zardozi, miniature art and the capital’s craft emporia.'],
];
const ARTS: [string, number, boolean][] = [['Block Printing', 18, false], ['Blue Pottery', 215, true], ['Bandhani', 350, true], ['Kantha', 8, true], ['Chikankari', 40, true], ['Pashmina Weaving', 205, true], ['Papier-mâché', 355, true], ['Dhokra', 28, true],
  ['Pattachitra', 20, true], ['Madhubani', 12, true], ['Warli Art', 30, true], ['Channapatna Toys', 280, true], ['Kalamkari', 15, true], ['Banarasi Weaving', 335, true], ['Ikat', 25, true], ['Bidriware', 270, true],
  ['Moradabad Brassware', 40, true], ['Thanjavur Painting', 350, true], ['Terracotta', 14, false], ['Kutch Embroidery', 330, true], ['Phulkari', 45, true], ['Sikki Grass Craft', 50, false], ['Cane & Bamboo', 90, false],
  ['Jute Craft', 80, false], ['Crochet', 345, false], ['Lac Bangles', 345, true], ['Meenakari', 195, false], ['Filigree (Tarakasi)', 210, true], ['Sandalwood Carving', 35, true], ['Rogan Art', 240, true], ['Lippan Art', 25, false], ['Dokra Casting', 28, true]];
const CATS = ['Home Décor', 'Textiles & Soft Furnishings', 'Kitchen & Dining', 'Jewellery & Accessories', 'Gifting & Festive', 'Wall Art', 'Toys & Games', 'Bags & Lifestyle', 'Furniture', 'Stationery & Paper'];

// name, category, state, art, base wholesale USD, moq, desc
const P: [string, string, string, string, number, number, string][] = [
  ['Hand Block Printed Cushion Cover Set (Indigo Lotus)', 'Textiles & Soft Furnishings', 'Rajasthan', 'Block Printing', 6.2, 12, 'Set of two 16" cushion covers, hand block-printed with natural indigo and mud-resist (dabu) on soft cotton. Concealed zip, prewashed.'],
  ['Jaipur Blue Pottery Serving Bowl', 'Kitchen & Dining', 'Rajasthan', 'Blue Pottery', 9.8, 12, 'Quartz-and-glass body, hand-painted cobalt floral motifs, food-safe glaze. The signature craft of Jaipur.'],
  ['Bagru Dabu Table Runner', 'Home Décor', 'Rajasthan', 'Block Printing', 7.4, 12, 'Earthy mud-resist printed cotton runner, 14" × 72", with hand-tied tassels.'],
  ['Bandhani Silk Dupatta (Marigold)', 'Bags & Lifestyle', 'Gujarat', 'Bandhani', 14.5, 10, 'Thousands of hand-tied dots in kesar yellow on pure gajji silk. Each piece is unique.'],
  ['Kutch Mirror-Work Wall Hanging', 'Wall Art', 'Gujarat', 'Kutch Embroidery', 11.9, 8, 'Hand-embroidered with tiny mirrors by Rabari women artisans of Kutch. 24" drop.'],
  ['Rogan Art Tree of Life Panel', 'Wall Art', 'Gujarat', 'Rogan Art', 38, 4, 'One of the last practising rogan families paints castor-oil paste with a metal stylus. Framed, 12" × 12".'],
  ['Chikankari Cotton Kurta Fabric Set', 'Textiles & Soft Furnishings', 'Uttar Pradesh', 'Chikankari', 17.5, 8, 'Delicate shadow-work and jaali embroidery on mulmul cotton from Lucknow. Unstitched 2.5m.'],
  ['Banarasi Brocade Table Mats (Set of 6)', 'Kitchen & Dining', 'Uttar Pradesh', 'Banarasi Weaving', 16.8, 8, 'Zari-woven brocade mats from the looms of Varanasi, with matching napkin rings.'],
  ['Moradabad Brass Candle Stand Pair', 'Home Décor', 'Uttar Pradesh', 'Moradabad Brassware', 12.4, 12, 'Hand-cast and engraved brass, antique finish. 8" tall pair.'],
  ['Pure Pashmina Stole (Natural Dye)', 'Bags & Lifestyle', 'Jammu & Kashmir', 'Pashmina Weaving', 58, 4, 'Handspun, handwoven Changthangi pashmina, dyed with walnut and madder. GI-tagged, 70" × 28".'],
  ['Papier-mâché Christmas Bauble Set', 'Gifting & Festive', 'Jammu & Kashmir', 'Papier-mâché', 8.6, 12, 'Six hand-painted baubles with gold-leaf detailing; every bauble in a different Kashmiri pattern.'],
  ['Phulkari Embroidered Cushion', 'Textiles & Soft Furnishings', 'Punjab', 'Phulkari', 8.9, 10, 'Silk-floss flower embroidery on handloom khaddar, the classic Punjabi “flower work”.'],
  ['Kantha Stitch Throw (Reversible)', 'Textiles & Soft Furnishings', 'West Bengal', 'Kantha', 24, 6, 'Recycled sari layers hand-stitched in running stitch by women collectives in Bengal. 60" × 90".'],
  ['Terracotta Bankura Horse (Medium)', 'Home Décor', 'West Bengal', 'Terracotta', 10.5, 8, 'The famous Bankura horse, hand-modelled and fired by Panchmura potters. 14" tall.'],
  ['Dhokra Brass Elephant Figurine', 'Home Décor', 'West Bengal', 'Dhokra', 13.2, 10, 'Lost-wax cast brass, 4,000-year-old tribal technique. 5" tall.'],
  ['Pattachitra Scroll Painting (Krishna Leela)', 'Wall Art', 'Odisha', 'Pattachitra', 26, 4, 'Natural mineral pigments on treated cloth by a master chitrakar of Raghurajpur.'],
  ['Silver Filigree Earrings (Tarakasi)', 'Jewellery & Accessories', 'Odisha', 'Filigree (Tarakasi)', 15.5, 12, '92.5 silver wire worked by Cuttack filigree artisans. Gift-boxed.'],
  ['Madhubani Hand-painted Coaster Set', 'Kitchen & Dining', 'Bihar', 'Madhubani', 7.9, 12, 'Set of 4 coasters in Mithila fish-and-peacock motifs, sealed for everyday use.'],
  ['Sikki Grass Storage Basket Trio', 'Home Décor', 'Bihar', 'Sikki Grass Craft', 11.2, 10, 'Golden sikki grass coiled by women of Madhubani district. Nested set of three.'],
  ['Assam Cane Fruit Basket', 'Home Décor', 'Assam', 'Cane & Bamboo', 12.8, 10, 'Hand-woven cane with a natural finish. 12" diameter.'],
  ['Thanjavur Gold-leaf Ganesha Plaque', 'Wall Art', 'Tamil Nadu', 'Thanjavur Painting', 44, 3, 'Gesso relief, 22k gold leaf and semi-precious stones on teak. 9" × 12".'],
  ['Aranmula-style Metal Mirror (Small)', 'Home Décor', 'Kerala', 'Dokra Casting', 31, 6, 'Handcrafted bell-metal reflective mirror in a traditional frame.'],
  ['Channapatna Stacking Rattle Toys', 'Toys & Games', 'Karnataka', 'Channapatna Toys', 6.9, 24, 'Non-toxic lacquered wood toys turned by the “toy town” artisans. Set of 5.'],
  ['Bidriware Inlay Pen Stand', 'Stationery & Paper', 'Karnataka', 'Bidriware', 21, 8, 'Silver inlay on blackened zinc-copper alloy, GI-tagged craft of Bidar.'],
  ['Kalamkari Block Print Tote', 'Bags & Lifestyle', 'Andhra Pradesh', 'Kalamkari', 5.9, 20, 'Natural-dye Kalamkari on heavy cotton canvas with zip pocket.'],
  ['Pochampally Ikat Cushion Cover', 'Textiles & Soft Furnishings', 'Telangana', 'Ikat', 7.2, 12, 'Double-ikat pattern, tie-dyed warp and weft before weaving.'],
  ['Warli Art Hand-painted Tray', 'Kitchen & Dining', 'Maharashtra', 'Warli Art', 12.1, 10, 'Tribal Warli village scenes in white rice-paste on terracotta ground. Serving tray.'],
  ['Maheshwari Silk-Cotton Stole', 'Bags & Lifestyle', 'Madhya Pradesh', 'Ikat', 13.6, 10, 'Reversible handwoven stole from Maheshwar, with the signature “bugdi” border.'],
  ['Bastar Dhokra Tribal Lamp', 'Home Décor', 'Chhattisgarh', 'Dhokra Casting', 19.8, 6, 'Lost-wax cast tribal lamp, hand-finished.'],
  ['Kauna Grass Woven Placemats (Set of 6)', 'Kitchen & Dining', 'Manipur', 'Cane & Bamboo', 10.4, 10, 'Water-hyacinth-like kauna grass, handwoven by Manipuri women, heat resistant.'],
  ['Lac Bangles Stack of 12', 'Jewellery & Accessories', 'Rajasthan', 'Lac Bangles', 6.4, 24, 'Jaipur lac-and-glitter bangles, hand-set with stones. Assorted colours.'],
  ['Meenakari Brass Trinket Box', 'Gifting & Festive', 'Rajasthan', 'Meenakari', 9.9, 12, 'Hand-enamelled brass box, a classic Jaipur wedding favour.'],
  ['Sandalwood Carved Ganesha (4")', 'Gifting & Festive', 'Karnataka', 'Sandalwood Carving', 22, 8, 'Hand-carved Mysore sandalwood, naturally fragrant.'],
  ['Jute Crochet Storage Bin', 'Home Décor', 'West Bengal', 'Jute Craft', 8.3, 12, 'Hand-crocheted jute and cotton bin, 12" × 12".'],
  ['Hand-knotted Panipat Kilim Runner', 'Textiles & Soft Furnishings', 'Haryana', 'Ikat', 46, 4, 'Flatweave cotton kilim, 2.5 × 8 ft, natural-dyed.'],
  ['Lippan Mirror Art Wall Plaque', 'Wall Art', 'Gujarat', 'Lippan Art', 18.5, 6, 'Clay-and-mirror mural craft from the Kutch desert. 10" round.'],
];
const BRANDS: [string, string, string, string, string, string][] = [
  ['Kala Ghar Studio', 'Rajasthan', 'Jaipur', 'Block-printed homeware and table linen', 'Third-generation printers working with natural dyes from our own Sanganer workshop.', 'kala-ghar'],
  ['Teeja Textiles', 'Gujarat', 'Bhuj', 'Kutch embroidery and bandhani', 'A collective of 60 Kutchi women artisans, fair-wage certified.', 'teeja'],
  ['Mitti Aur Hum', 'West Bengal', 'Bankura', 'Terracotta and dhokra homeware', 'Contemporary forms from heritage terracotta and dokra techniques.', 'mitti'],
  ['Riwaz Brass', 'Uttar Pradesh', 'Moradabad', 'Brass and metal craft', 'Export-ready brassware with antique and lacquered finishes.', 'riwaz'],
  ['Sutr Handloom', 'Telangana', 'Pochampally', 'Ikat and handloom home textiles', 'Pochampally weavers’ cooperative, 40 looms.', 'sutr'],
  ['Neel & Co.', 'Rajasthan', 'Jaipur', 'Blue pottery and ceramics', 'Cobalt and turquoise blue pottery for modern tables.', 'neel'],
];
const BUYER_COUNTRIES = ['United States', 'United Kingdom', 'Canada', 'Australia', 'Germany', 'United Arab Emirates', 'Netherlands', 'France', 'Singapore', 'Sweden'];
const SOURCES = ['instagram', 'instagram', 'google', 'direct', 'linkedin', 'whatsapp', 'pinterest', 'newsletter'];

async function main() {
  const pw = await bcrypt.hash('demo12345', 8);
  console.log('Seeding taxonomy…');
  const states: Record<string, string> = {}, arts: Record<string, string> = {}, cats: Record<string, string> = {};
  for (const [name, region, hue, blurb] of STATES) states[name] = (await db.state.upsert({ where: { slug: slugify(name) }, update: {}, create: { name, slug: slugify(name), region, hue, blurb } })).id;
  for (const [name, hue, gi] of ARTS) arts[name] = (await db.artForm.upsert({ where: { slug: slugify(name) }, update: {}, create: { name, slug: slugify(name), hue, gi, blurb: `${name}: a living Indian craft tradition.` } })).id;
  for (const [i, name] of CATS.entries()) cats[name] = (await db.category.upsert({ where: { slug: slugify(name) }, update: {}, create: { name, slug: slugify(name), sort: i } })).id;

  const adminEmail = process.env.ADMIN_EMAIL || 'admin@solomonbharat.com';
  const adminPw = process.env.ADMIN_PASSWORD || (DEMO ? 'admin12345' : Math.random().toString(36).slice(2, 12) + 'A9!');
  await db.user.upsert({ where: { email: adminEmail }, update: {}, create: { email: adminEmail, passwordHash: await bcrypt.hash(adminPw, 10), name: 'Solomon Admin', role: 'ADMIN', country: 'India' } });
  console.log(`Admin login: ${adminEmail} / ${adminPw}`);
  if (!DEMO) { console.log('Base seed done (no demo data).'); return; }

  console.log('Seeding demo brands…');
  const sellers: { id: string; name: string; state: string }[] = [];
  for (const [brandName, state, city, makes, story, slug] of BRANDS) {
    const email = `${slug}@demo.sb.test`;
    const u = await db.user.upsert({ where: { email }, update: {}, create: { email, passwordHash: pw, name: brandName + ' Owner', role: 'SELLER', country: 'India', phone: '+91 98' + Math.floor(rnd() * 1e8), createdAt: ago(100),
      seller: { create: { brandName, slug, city, stateId: states[state], makes, story, tagline: makes, standsOutFor: 'Heritage technique, contemporary design, dependable export packing.', exportsTo: 'UK, USA, UAE', isExporting: true, iec: '05' + Math.floor(rnd() * 1e8), gst: '08ABCDE1234F1Z5', pan: 'ABCDE1234F', status: 'APPROVED', referralCode: slug + '-' + Math.floor(rnd() * 9000 + 1000), samplePhotos: [] } } }, include: { seller: true } });
    sellers.push({ id: u.seller!.id, name: brandName, state });
  }

  console.log('Seeding products…');
  const mkTiers = (p: number, moq: number) => [{ minQty: moq, unitPrice: p }, { minQty: moq * 4, unitPrice: Math.round(p * 92) / 100 }, { minQty: moq * 12, unitPrice: Math.round(p * 85) / 100 }];
  const prods: { id: string; sellerId: string | null; price: number }[] = [];
  for (const [i, [name, cat, state, art, price, moq, description]] of P.entries()) {
    const seller = i % 3 === 0 ? sellers.find(s => s.state === state) : undefined;   // some belong to brands, the rest are Solomon-curated
    const slug = slugify(name);
    const p = await db.product.upsert({ where: { slug }, update: {}, create: { slug, name, description, categoryId: cats[cat], stateId: states[state], artFormId: arts[art], curated: !seller, sellerId: seller?.id, moq, srp: Math.round(price * 2.5), costPrice: Math.round(price * 0.52 * 100) / 100,
      materials: 'Natural, handmade materials', tags: ['demo', slugify(art), slugify(state)], weightGrams: 200 + Math.floor(rnd() * 900), leadTimeDays: 14 + Math.floor(rnd() * 21), customizable: rnd() > 0.5, sampleAvailable: true, samplePrice: Math.round(price * 1.2 * 100) / 100,
      status: 'LIVE', featured: i % 4 === 0, tiers: { create: mkTiers(price, moq) }, variants: { create: rnd() > 0.5 ? [{ label: 'Indigo', kind: 'Colour' }, { label: 'Terracotta', kind: 'Colour' }, { label: 'Ochre', kind: 'Colour' }] : [] } } });
    prods.push({ id: p.id, sellerId: seller?.id ?? null, price });
  }
  await db.product.create({ data: { slug: 'demo-pending-brass-bell', name: 'Hand-cast Brass Temple Bell (awaiting review)', description: 'Demo listing awaiting admin approval.', categoryId: cats['Home Décor'], stateId: states['Uttar Pradesh'], artFormId: arts['Moradabad Brassware'], sellerId: sellers[3].id, moq: 12, tags: ['demo'], status: 'PENDING_REVIEW', tiers: { create: mkTiers(7.5, 12) } } }).catch(() => {});

  console.log('Seeding buyers, orders, events…');
  const buyers: { id: string; created: Date; country: string }[] = [];
  const names = ['Hannah Cole', 'Priya Nair', 'Marcus Webb', 'Elena Rossi', 'Sofia Lindqvist', 'Tom Hendricks', 'Aisha Khan', 'Claire Dubois', 'Liam Murphy', 'Yuki Tanaka', 'Olivia Grant', 'Noah Fischer', 'Mia Patel', 'Lucas Meyer', 'Zara Ahmed', 'Ethan Brooks', 'Chloe Martin', 'Isla Reid', 'Arjun Mehta', 'Grace Kim', 'Jack Turner', 'Ruby Evans', 'Omar Haddad', 'Freya Olsen', 'Daniel Cruz', 'Nina Petrova', 'Leo Garcia', 'Maya Singh', 'Ben Walker', 'Alice Ward'];
  const shops = ['Willow & Thread', 'The Gifted Home', 'Maison Rose', 'Little India Co.', 'Sage & Stone', 'Hearth Collective', 'Dune Boutique', 'Kasa Living', 'The Curio Shop', 'Bloom Atelier'];
  for (const [i, name] of names.entries()) {
    const created = ago(Math.floor(rnd() * 110)); const country = pick(BUYER_COUNTRIES); const src = pick(SOURCES);
    const refSeller = rnd() > 0.82 ? pick(sellers) : null;
    const u = await db.user.upsert({ where: { email: `buyer${i + 1}@demo.sb.test` }, update: {}, create: { email: `buyer${i + 1}@demo.sb.test`, passwordHash: pw, name, role: 'BUYER', country, createdAt: created, lastSeenAt: ago(Math.floor(rnd() * 20)), signupSource: refSeller ? `brand:${refSeller.name}` : src, referredBySellerId: refSeller?.id,
      buyer: { create: { companyName: pick(shops), website: 'https://example.com', isNewBusiness: rnd() > 0.7, verificationCountry: country, verificationLabel: 'Business registration', verificationId: 'REG' + Math.floor(rnd() * 1e7), verified: rnd() > 0.3 } } } });
    buyers.push({ id: u.id, created, country });
  }
  let on = 1000;
  for (const b of buyers) {
    const n = rnd() > 0.45 ? 1 + Math.floor(rnd() * 3.5) : 0;
    for (let k = 0; k < n; k++) {
      const placed = new Date(b.created.getTime() + (k + 1) * (6 + rnd() * 20) * DAY); if (placed > new Date()) continue;
      const p = pick(prods); const qty = 12 + Math.floor(rnd() * 5) * 12; const unit = Math.round(p.price * 100) / 100; const subtotal = Math.round(unit * qty * 100) / 100; const shipping = subtotal > 1500 ? 0 : 35 + Math.round(rnd() * 40);
      const seller = sellers.find(s => s.id === p.sellerId); const ref = false;
      const prior = await db.order.count({ where: { buyerId: b.id, sellerId: p.sellerId, paymentStatus: 'PAID' } });
      const rate = !p.sellerId ? 0 : prior === 0 ? 25 : 15; const comm = Math.round(subtotal * rate) / 100;
      const age = (Date.now() - placed.getTime()) / DAY; const status = age > 40 ? 'DELIVERED' : age > 30 ? 'SHIPPED' : age > 22 ? 'QC_PASSED' : age > 16 ? 'AT_HUB' : age > 8 ? 'WITH_SELLER' : age > 3 ? 'CONFIRMED' : 'PAID';
      const prod = await db.product.findUnique({ where: { id: p.id } });
      const o = await db.order.create({ data: { number: `SB-D${on++}`, checkoutId: 'CH-DEMO' + on, buyerId: b.id, sellerId: p.sellerId, type: 'BULK', status: status as any, subtotal, shipping, total: subtotal + shipping, paymentStatus: 'PAID', paymentProvider: 'DEMO', paymentRef: 'demo', placedAt: placed, paidAt: placed,
        shippedAt: ['SHIPPED', 'DELIVERED'].includes(status) ? new Date(placed.getTime() + 12 * DAY) : null, deliveredAt: status === 'DELIVERED' ? new Date(placed.getTime() + 22 * DAY) : null,
        shipTo: { name: 'Demo Buyer', line1: '1 High Street', city: 'Demo City', postal: '10001', country: b.country, phone: '+1 555 0100' }, isReferral: ref, isFirstWithSeller: prior === 0, commissionRate: rate, commissionAmount: comm, sellerNet: p.sellerId ? subtotal - comm : 0, costOfGoods: p.sellerId ? 0 : Math.round(subtotal * 0.52 * 100) / 100,
        items: { create: [{ productId: p.id, name: prod!.name, qty, unitPrice: unit, lineTotal: subtotal }] }, timeline: { create: [{ status: 'PLACED', actor: 'system', createdAt: placed }, { status: 'PAID', actor: 'system', createdAt: placed }] } } });
      if (p.sellerId) await db.payout.create({ data: { orderId: o.id, sellerId: p.sellerId, amount: subtotal - comm, status: status === 'DELIVERED' ? 'PAID' : ['SHIPPED', 'QC_PASSED'].includes(status) ? 'ELIGIBLE' : 'PENDING', paidAt: status === 'DELIVERED' ? new Date() : null } });
    }
  }
  // RFQs
  const rfqs: [string, string, number, string][] = [['Hand-painted wooden Christmas ornaments, Santa & reindeer', 'Home Décor', 500, 'United Kingdom'], ['Organic cotton baby quilts with Kantha stitch', 'Textiles & Soft Furnishings', 120, 'United States'], ['Brass incense holders with custom logo', 'Gifting & Festive', 300, 'Germany'], ['Recycled sari tote bags', 'Bags & Lifestyle', 200, 'Australia']];
  for (const [i, [title, category, quantity, destination]] of rfqs.entries()) await db.rfq.create({ data: { number: `RFQ-D${i + 1}00`, buyerId: buyers[i].id, title, description: 'Looking for a reliable maker. Samples first, then a bulk order if quality is right.', categoryName: category, quantity, targetPrice: 6 + i * 2, destination, status: i === 0 ? 'NEW' : i === 1 ? 'SOURCING' : 'QUOTED', customization: i === 2, createdAt: ago(i * 3 + 1) } });
  // Agent
  await db.user.upsert({ where: { email: 'agent@demo.sb.test' }, update: {}, create: { email: 'agent@demo.sb.test', passwordHash: pw, name: 'Rahul Verma', role: 'AGENT', country: 'United Arab Emirates', createdAt: ago(40), agent: { create: { companyName: 'Gulf Gifting Partners', basedIn: 'Dubai, UAE', whyInterested: 'We supply gifting boutiques and corporate gifting teams across the GCC.', connections: '30+ boutiques and 5 hotel groups', status: 'APPROVED', defaultMarkup: 40 } } } });
  await db.user.upsert({ where: { email: 'newagent@demo.sb.test' }, update: {}, create: { email: 'newagent@demo.sb.test', passwordHash: pw, name: 'Sara Ahmed', role: 'AGENT', status: 'PENDING', country: 'Qatar', agent: { create: { companyName: 'Doha Decor Link', basedIn: 'Doha, Qatar', whyInterested: 'Interior designers ask me for Indian handmade pieces.', connections: 'Network of 12 interior design studios', status: 'APPLIED' } } } });
  await db.user.upsert({ where: { email: 'newbrand@demo.sb.test' }, update: {}, create: { email: 'newbrand@demo.sb.test', passwordHash: pw, name: 'Anita Rao', role: 'SELLER', status: 'PENDING', country: 'India', seller: { create: { brandName: 'Dhaga Stories', slug: 'dhaga-stories', city: 'Udaipur', stateId: states['Rajasthan'], makes: 'Hand-embroidered pouches and cushion covers', standsOutFor: 'Women-led, zero-waste fabric scraps turned into keepsakes.', status: 'APPLIED', isExporting: false, referralCode: 'dhaga-4821' } } } });

  // Events: 60 days of traffic
  const ev: any[] = []; const cs = ['United States', 'United Kingdom', 'Canada', 'Australia', 'Germany', 'United Arab Emirates', 'India'];
  for (let d = 59; d >= 0; d--) {
    const sessions = Math.floor(35 + (60 - d) * 0.9 + rnd() * 40);
    for (let s = 0; s < sessions; s++) {
      const sid = `demo-${d}-${s}`; const t = ago(d); const src = pick(SOURCES); const country = pick(cs); const device = rnd() > 0.45 ? 'mobile' : 'desktop';
      const base = { sessionId: sid, source: src === 'direct' ? null : src, referrer: src === 'direct' ? null : src + '.com', country, device, createdAt: t };
      ev.push({ ...base, name: 'page_view', path: '/' });
      if (rnd() < 0.55) { const p = pick(P); ev.push({ ...base, name: 'product_view', path: '/product', props: { name: p[0] } });
        if (rnd() < 0.18) { ev.push({ ...base, name: 'add_to_cart' }); if (rnd() < 0.45) { ev.push({ ...base, name: 'checkout_start' }); if (rnd() < 0.5) ev.push({ ...base, name: 'order_placed' }); } } }
      if (rnd() < 0.05) ev.push({ ...base, name: 'signup' });
      if (rnd() < 0.08) ev.push({ ...base, name: 'search', props: { q: pick(['block print', 'brass diya', 'pashmina', 'crochet toys', 'handmade soap', 'wooden toys', 'kantha']), results: rnd() > 0.2 ? 5 : 0 } });
    }
  }
  for (let i = 0; i < ev.length; i += 1000) await db.event.createMany({ data: ev.slice(i, i + 1000) });
  for (const [m, ch, amt] of [['2026-10', 'Instagram ads', 450], ['2026-11', 'Instagram ads', 600], ['2026-12', 'Instagram ads', 700], ['2026-12', 'LinkedIn outreach', 250]] as const) await db.spendEntry.create({ data: { month: m, channel: ch, amount: amt, note: 'demo', createdAt: ago(10) } });
  console.log('Demo seed complete. Demo logins use password: demo12345 (emails end with @demo.sb.test)');
}
main().then(() => db.$disconnect()).catch(async e => { console.error(e); await db.$disconnect(); process.exit(1); });
