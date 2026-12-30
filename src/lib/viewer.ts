import { getUser } from './auth';
export type Viewer = 'ANON' | 'BUYER' | 'AGENT' | 'OTHER';
export async function viewer() {
  const user = await getUser();
  const kind: Viewer = !user ? 'ANON' : user.role === 'AGENT' && user.agent?.status === 'APPROVED' ? 'AGENT' : user.role === 'BUYER' || user.role === 'AGENT' ? 'BUYER' : 'OTHER';
  return { user, kind };
}
