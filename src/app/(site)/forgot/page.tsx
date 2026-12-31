import Link from 'next/link';
import { requestReset } from '@/app/actions/account';
import { Field, Notice } from '@/components/ui';
export const metadata = { title: 'Forgot password' };
export default function Forgot({ searchParams }: { searchParams: { sent?: string } }) {
  return (<div className="container-x grid min-h-[60vh] place-items-center py-12"><div className="card stitch w-full max-w-md p-8"><h1 className="text-3xl">Forgot your password?</h1><p className="mb-6 mt-1 text-sm text-muted">Enter your email and we’ll send you a link to choose a new one.</p>
    {searchParams.sent ? <Notice kind="ok">If an account exists for that email, a reset link is on its way. It can take a minute. Still nothing? <Link href="/contact" className="link">Contact us</Link> and we’ll help.</Notice> :
    <form action={requestReset} className="space-y-4"><Field label="Email"><input name="email" type="email" required className="input" autoComplete="email" /></Field><button className="btn-primary w-full">Send reset link</button></form>}
    <p className="mt-5 text-center text-sm text-muted"><Link href="/login" className="link">Back to sign in</Link></p></div></div>);
}
