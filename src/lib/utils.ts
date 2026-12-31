export const cn = (...a: (string | false | null | undefined)[]) => a.filter(Boolean).join(' ');
export const usd = (n: number | null | undefined, d = 2) => n == null ? '—' : new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: d, maximumFractionDigits: d }).format(n);
export const num = (n: number) => new Intl.NumberFormat('en-US').format(Math.round(n));
export const pct = (n: number, d = 1) => `${(n * 100).toFixed(d)}%`;
export const slugify = (s: string) => s.toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
export const dateFmt = (d: Date | string | null | undefined) => d ? new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(d)) : '—';
export const dateTimeFmt = (d: Date | string) => new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(d));
export const rand = (n = 6) => Math.random().toString(36).slice(2, 2 + n).toUpperCase();
export const orderNumber = () => `SB-${new Date().getFullYear().toString().slice(2)}${String(new Date().getMonth() + 1).padStart(2, '0')}-${rand(5)}`;
export const lines = (s: string | null | undefined) => (s ?? '').split(/\n|,/).map(x => x.trim()).filter(Boolean);
export const str = (f: FormData, k: string) => String(f.get(k) ?? '').trim();
// Mobile numbers must include the country code (e.g. +91 98765 43210) and have 8–15 digits.
export const phoneOk = (p: string) => /^\+?[0-9 ()\-]{8,20}$/.test(p.trim()) && p.replace(/\D/g, '').length >= 8 && p.replace(/\D/g, '').length <= 15;
export const urlOk = (u: string) => /^https?:\/\/\S+\.\S+/i.test(u.trim());
export const PHONE_MSG = 'Please enter a valid mobile number with country code, for example +91 98765 43210.';
export const numOr = (f: FormData, k: string, d = 0) => { const v = Number(f.get(k)); return Number.isFinite(v) && f.get(k) !== '' && f.get(k) !== null ? v : d; };
export const COUNTRIES = ['United States','United Kingdom','Canada','Australia','Germany','France','Netherlands','Italy','Spain','Sweden','Denmark','Switzerland','United Arab Emirates','Singapore','Japan','New Zealand','Ireland','Saudi Arabia','Qatar','India','Other'];
// Business registration number label by country
export const BIZ_ID: Record<string, string> = {
  'United States': 'EIN / State business licence number', 'United Kingdom': 'Companies House number / UTR / VAT number', 'Canada': 'Business Number (BN)',
  'Australia': 'ABN', 'Germany': 'Handelsregister number / USt-IdNr', 'France': 'SIRET / SIREN', 'Netherlands': 'KVK number', 'Italy': 'Partita IVA',
  'Spain': 'NIF / CIF', 'Sweden': 'Organisationsnummer', 'Denmark': 'CVR number', 'Switzerland': 'UID number', 'United Arab Emirates': 'Trade licence number',
  'Singapore': 'UEN', 'Japan': 'Corporate number', 'New Zealand': 'NZBN', 'Ireland': 'CRO number / VAT number', 'Saudi Arabia': 'Commercial registration (CR) number',
  'Qatar': 'Commercial registration number', 'India': 'GSTIN / Udyam number', 'Other': 'Business registration / tax number',
};
export const ORDER_FLOW = ['PLACED','PAID','CONFIRMED','WITH_SELLER','AT_HUB','QC_PASSED','SHIPPED','DELIVERED'] as const;
export const ORDER_LABEL: Record<string, string> = { PLACED: 'Placed', PAID: 'Paid', CONFIRMED: 'Confirmed', WITH_SELLER: 'Being made / packed', AT_HUB: 'Received at our hub', QC_PASSED: 'Quality checked', SHIPPED: 'Shipped (DDP)', DELIVERED: 'Delivered', CANCELLED: 'Cancelled' };
