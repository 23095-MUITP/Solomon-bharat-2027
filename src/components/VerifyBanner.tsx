import { getUser } from '@/lib/auth';
import { emailEnabled, isEmailVerified } from '@/lib/tokens';
import { resendVerification } from '@/app/actions/account';
export async function VerifyBanner() {
  const u = await getUser(); if (!u || !emailEnabled() || (await isEmailVerified(u.id))) return null;
  return (<form action={resendVerification} className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-turmeric/50 bg-turmeric/10 px-4 py-3 text-sm"><span>Please confirm your email address (<b>{u.email}</b>) — you’ll need it to place orders. Check your inbox and spam folder.</span><button className="btn-outline btn-sm">Resend email</button></form>);
}
