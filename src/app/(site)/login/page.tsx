import Link from 'next/link';
import { login } from '@/app/actions/auth';
import { Field, Notice } from '@/components/ui';
export const metadata = { title: 'Sign in' };
export default function Login({ searchParams }: { searchParams: { error?: string; next?: string; reset?: string } }) {
  return (<div className="container-x grid min-h-[60vh] place-items-center py-12"><div className="card stitch w-full max-w-md p-8"><h1 className="text-3xl">Welcome back</h1><p className="mb-6 mt-1 text-sm text-muted">Buyers, brands, agents and our team all sign in here.</p>
    {searchParams.reset && <Notice kind="ok">Password updated — please sign in.</Notice>}
    {searchParams.error && <Notice kind="error">{searchParams.error}</Notice>}
    <form action={login} className="space-y-4"><input type="hidden" name="next" value={searchParams.next ?? ''} /><Field label="Email"><input name="email" type="email" required className="input" autoComplete="email" /></Field><Field label="Password"><input name="password" type="password" required className="input" autoComplete="current-password" /></Field><button className="btn-primary w-full">Sign in</button></form>
    <p className="mt-4 text-center text-sm"><Link href="/forgot" className="link">Forgot your password?</Link></p>
    <p className="mt-3 text-center text-sm text-muted">New here? <Link href="/register" className="link">Create a free account</Link></p></div></div>);
}
