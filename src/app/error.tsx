'use client';
export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (<main className="container-x grid min-h-[60vh] place-items-center py-16 text-center"><div><p className="eyebrow">Something went wrong</p><h1 className="mt-2 text-4xl">We hit a snag</h1><p className="mx-auto mt-4 max-w-md text-muted">Please try again. If it keeps happening, write to us from the contact page and we’ll sort it out.</p><div className="mt-6 flex justify-center gap-3"><button onClick={reset} className="btn-primary">Try again</button><a href="/contact" className="btn-outline">Contact us</a></div></div></main>);
}
