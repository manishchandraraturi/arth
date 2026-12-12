'use client';

import { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Field } from '@/components/ui/Field';
import { Button } from '@/components/ui/Button';

export interface FeedbackModalProps {
  open: boolean;
  onClose: () => void;
}

export function FeedbackModal({ open, onClose }: FeedbackModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, message, website }),
      });
      const json = await res.json();
      if (!json.ok) {
        setError(
          json.error?.code === 'NOT_CONFIGURED'
            ? 'Feedback is not set up on this server yet.'
            : (json.error?.message ?? 'Could not send feedback.'),
        );
        return;
      }
      setSubmitted(true);
    } catch {
      setError('Could not send feedback.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Feedback" edgeFrame>
      <div className="flex items-center justify-between">
        <span className="text-[16px] font-semibold uppercase tracking-[0.28em] text-ink">
          ARTH
        </span>
        <button
          type="button"
          onClick={onClose}
          className="cursor-pointer text-[12px] font-medium uppercase tracking-[0.02em] text-ink-nav hover:underline"
        >
          CLOSE
        </button>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-[48%_52%] md:items-end">
        <div className="md:border-r md:border-dotted md:border-grid-line md:pr-8">
          <h2 className="text-[clamp(56px,9vw,128px)] font-medium leading-[0.9] tracking-[-0.04em] text-accent-strong">
            Feedback
          </h2>
        </div>

        <div>
          {submitted ? (
            <p className="text-2xl font-medium text-ink">Thank you.</p>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-6">
              <Field
                id="feedback-name"
                label="First name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <Field
                id="feedback-email"
                label="Email (optional)"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <Field
                id="feedback-message"
                label="Message"
                required
                multiline
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                error={error ?? undefined}
              />
              <input
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                className="sr-only"
                aria-hidden="true"
              />
              <div className="flex justify-end">
                <Button
                  type="submit"
                  variant="link"
                  loading={submitting}
                  className="text-[28px] uppercase text-ink"
                >
                  SUBMIT
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>
    </Modal>
  );
}
