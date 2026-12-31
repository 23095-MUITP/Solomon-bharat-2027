import { replyApplication } from '@/app/actions/account';
export function ReplyForm() {
  return (<form action={replyApplication} className="mt-4 space-y-2"><textarea name="reply" required className="input" placeholder="Type your reply to our team…" /><button className="btn-primary btn-sm">Send reply</button></form>);
}
