import { contactUs } from '@/app/actions/commerce';
import { Field, Notice } from '@/components/ui';
export const metadata = { title: 'Contact us' };
export default function Contact({ searchParams }: { searchParams: { sent?: string } }) {
  return (<div className="container-x max-w-2xl py-14"><p className="eyebrow">Say hello</p><h1 className="text-4xl md:text-5xl">Contact us</h1><p className="mt-3 text-muted">Questions about an order, a product or becoming a partner? We reply within one working day.</p>
    {searchParams.sent && <div className="mt-6"><Notice kind="ok">Thank you — we’ve received your message.</Notice></div>}
    <form action={contactUs} className="card stitch mt-8 grid gap-4 p-6 md:p-8"><Field label="Name"><input name="name" required className="input" /></Field><Field label="Email"><input name="email" type="email" required className="input" /></Field><Field label="Message"><textarea name="message" required className="input" /></Field><button className="btn-primary w-fit">Send</button></form></div>);
}
