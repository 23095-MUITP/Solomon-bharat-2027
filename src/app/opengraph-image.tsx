import { ImageResponse } from 'next/og';
export const alt = 'Solomon Bharat — handmade India, wholesale';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export default function Og() {
  return new ImageResponse(<div style={{ width: '100%', height: '100%', background: '#F3EBDD', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: 90, borderLeft: '24px solid #B5543A' }}><div style={{ fontSize: 30, letterSpacing: 6, color: '#B5543A', textTransform: 'uppercase' }}>Wholesale · Handmade · From India</div><div style={{ fontSize: 96, color: '#2B2118', marginTop: 24, lineHeight: 1.05 }}>Solomon Bharat</div><div style={{ fontSize: 40, color: '#6b5a48', marginTop: 28 }}>Real craft from every state of India, delivered duty-paid.</div></div>, size);
}
