import { db } from './db';
export const DEFAULTS = {
  agentDiscount: 12,            // % off wholesale shown to approved agents
  samplesFlatShipping: 25,       // USD flat DDP shipping for sample orders
  shippingPerKg: 9.5,            // USD/kg DDP estimate
  shippingMin: 35,
  freeShippingOver: 1500,
  firstCommission: 25, repeatCommission: 15,
  inrPerUsd: 84,
};
export type SettingsShape = typeof DEFAULTS;
export async function getSettings(): Promise<SettingsShape> {
  const rows = await db.setting.findMany();
  const out: any = { ...DEFAULTS };
  for (const r of rows) out[r.key] = r.value;
  return out;
}
export async function setSetting(key: string, value: unknown) {
  await db.setting.upsert({ where: { key }, update: { value: value as any }, create: { key, value: value as any } });
}
