import { doReset } from '@/app/actions/account';
import { Field, Notice } from '@/components/ui';
export const metadata = { title: 'Choose a new password' };
export default function Reset({ params, searchParams }: { params: { token: string }; searchParams: { error?: string } }) {
  return (<div className="container-x grid min-h-[60vh] place-items-center py-12"><div className="card stitch w-full max-w-md p-8"><h1 className="text-3xl">Choose a new password</h1>
    {searchParams.error && <div className="mt-4"><Notice kind="error">{searchParams.error}</Notice></div>}
    <form action={doReset} className="mt-6 space-y-4"><input type="hidden" name="token" value={params.token} /><Field label="New password" hint="At least 8 characters"><input name="password" type="password" required minLength={8} className="input" autoComplete="new-password" /></Field><Field label="Repeat password"><input name="confirm" type="password" required minLength={8} className="input" autoComplete="new-password" /></Field><button className="btn-primary w-full">Save new password</button></form></div></div>);
}
