import { ImageResponse } from 'next/og';
export const size = { width: 64, height: 64 };
export const contentType = 'image/png';
export default function Icon() {
  return new ImageResponse(<div style={{ width: '100%', height: '100%', background: '#B5543A', borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><div style={{ width: 28, height: 28, background: '#F3EBDD', transform: 'rotate(45deg)', borderRadius: 4 }} /></div>, size);
}
