'use client';

import React, { useState } from 'react';
import { LuMail as Mail } from 'react-icons/lu';

export function ContactFormClient() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [orderNumber, setOrderNumber] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    setSubmitted(false);
    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim(),
          orderNumber: orderNumber.trim(),
          message: message.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not send message.');
        return;
      }
      setSubmitted(true);
      setFullName('');
      setEmail('');
      setOrderNumber('');
      setMessage('');
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <label className="flex flex-col gap-1 w-full">
          <span className="font-label text-[12px] font-semibold text-on-surface">
            Full name
          </span>
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Ayesha Khan"
            className="w-full rounded-[10px] border border-outline-variant bg-surface px-4 py-3 font-body text-[14px] text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </label>

        <label className="flex flex-col gap-1 w-full">
          <span className="font-label text-[12px] font-semibold text-on-surface">
            Email address
          </span>
          <div className="relative flex items-center">
            <Mail
              className="h-4 w-4 absolute left-3 text-on-surface-variant"
              aria-hidden="true"
            />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ayesha@example.com"
              inputMode="email"
              className="w-full rounded-[10px] border border-outline-variant bg-surface pl-10 pr-4 py-3 font-body text-[14px] text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
        </label>
      </div>

      <label className="flex flex-col gap-1 w-full">
        <span className="font-label text-[12px] font-semibold text-on-surface">
          Order number (optional)
        </span>
        <input
          type="text"
          value={orderNumber}
          onChange={(e) => setOrderNumber(e.target.value)}
          placeholder="HL-10482"
          className="w-full rounded-[10px] border border-outline-variant bg-surface px-4 py-3 font-mono text-[12px] text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
        />
      </label>

      <label className="flex flex-col gap-1 w-full">
        <span className="font-label text-[12px] font-semibold text-on-surface">
          How can we help?
        </span>
        <textarea
          rows={4}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us about your order, exchange, or product question..."
          className="w-full rounded-[10px] border border-outline-variant bg-surface px-4 py-3 font-body text-[14px] text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
        />
      </label>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex w-full md:w-auto shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-on-primary font-label text-[14px] font-semibold transition-colors hover:bg-primary-container disabled:opacity-60"
        >
          <span>{submitting ? 'Sending...' : 'Send Message'}</span>
        </button>

        {submitted && (
          <p className="font-body text-[13px] text-success">
            Thank you! Your message has been received by our care team.
          </p>
        )}
        {error && (
          <p className="font-body text-[13px] text-error">{error}</p>
        )}
      </div>
    </form>
  );
}
