'use client';

import React, { useState } from 'react';

export function NewsletterBand() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'done' | 'error'>(
    'idle'
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus('submitting');
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      });
      if (!res.ok) throw new Error('Failed');
      setStatus('done');
      setEmail('');
    } catch {
      setStatus('error');
    }
  };

  return (
    <section className="bg-cream-surface py-8 md:py-12">
      <div className="mx-auto max-w-7xl px-4 md:px-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4 md:gap-6">
        <div>
          <h2 className="font-headline text-[24px] leading-[30px] text-on-cream-surface">
            Stay in the know
          </h2>
          <p className="font-body text-[13px] md:text-[14px] leading-[21px] text-on-surface-variant">
            Subscribe for new arrivals, exclusive offers, and seasonal home edits.
          </p>
        </div>

        <div className="w-full max-w-md flex flex-col gap-2">
          <form
            onSubmit={handleSubmit}
            className="flex w-full items-center gap-2 rounded-[10px] bg-surface p-1.5 border border-outline-variant"
          >
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              aria-label="Email address"
              className="w-full border-0 bg-transparent px-3 font-body text-[14px] text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:ring-0"
            />
            <button
              type="submit"
              disabled={status === 'submitting'}
              className="shrink-0 cursor-pointer rounded-[10px] bg-primary px-5 py-2 font-label text-[12px] font-semibold text-on-primary hover:bg-primary-container transition-colors disabled:opacity-60"
            >
              {status === 'submitting' ? 'Saving...' : 'Subscribe'}
            </button>
          </form>
          {status === 'done' && (
            <p className="font-body text-[12px] text-success">
              You are subscribed to seasonal Homeware &amp; Living edits.
            </p>
          )}
          {status === 'error' && (
            <p className="font-body text-[12px] text-error">
              Please enter a valid email address.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
