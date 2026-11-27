import { FormEvent, useState } from 'react';
import { CheckCircle2, Info, Mail, Phone, Send } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';

interface ContactResult {
  ok: boolean;
  delivered?: boolean;
  message?: string;
  error?: string;
}

export function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<ContactResult | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setResult(null);

    if (name.trim().length < 2) {
      setResult({ ok: false, error: 'Please enter your full name (at least 2 characters).' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setResult({ ok: false, error: 'Please enter a valid email address.' });
      return;
    }
    if (subject.trim().length < 3) {
      setResult({ ok: false, error: 'Please enter a subject.' });
      return;
    }
    if (message.trim().length < 10) {
      setResult({ ok: false, error: 'Please write a message of at least 10 characters.' });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          subject: subject.trim(),
          message: message.trim(),
        }),
      });
      const data = (await res.json()) as ContactResult;
      setResult(data);
      if (data.ok && data.delivered) {
        setName('');
        setEmail('');
        setSubject('');
        setMessage('');
      }
    } catch {
      setResult({
        ok: false,
        error: 'Network error while reaching the contact endpoint. Please email zainali786abbas@gmail.com directly.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <SeoHead
        title="Contact Us – Daily Life Helper"
        description="Get in touch with Daily Life Helper via email at zainali786abbas@gmail.com, phone 0340735858568, or our validated contact form."
        path="/contact"
      />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
        <header className="space-y-3">
          <div className="text-xs font-semibold text-emerald-400">Contact Us</div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-white">
            Get in Touch with Daily Life Helper
          </h1>
          <p className="text-base text-zinc-300 max-w-2xl">
            Have feedback, a data source suggestion, or an editorial question? Reach us directly or send a message below.
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <a
            href="mailto:zainali786abbas@gmail.com"
            className="rounded-xl bg-zinc-900 border border-zinc-800 p-6 hover:border-emerald-500 transition-colors flex items-start gap-4"
          >
            <div className="p-3 rounded-lg bg-emerald-950/70 text-emerald-400 border border-emerald-800/50">
              <Mail className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <div className="text-xs font-semibold text-zinc-400">Email Contact</div>
              <div className="text-base font-semibold text-white mt-1 break-all">
                zainali786abbas@gmail.com
              </div>
              <p className="text-xs text-zinc-400 mt-1">Click to open your default email client</p>
            </div>
          </a>

          <a
            href="tel:0340735858568"
            className="rounded-xl bg-zinc-900 border border-zinc-800 p-6 hover:border-emerald-500 transition-colors flex items-start gap-4"
          >
            <div className="p-3 rounded-lg bg-emerald-950/70 text-emerald-400 border border-emerald-800/50">
              <Phone className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <div className="text-xs font-semibold text-zinc-400">Phone Contact</div>
              <div className="text-base font-semibold font-mono tabular-nums text-white mt-1">
                0340735858568
              </div>
              <p className="text-xs text-zinc-400 mt-1">Direct telephone contact</p>
            </div>
          </a>
        </div>

        <section className="rounded-xl bg-zinc-900 border border-zinc-800 p-6 sm:p-8 space-y-6">
          <div>
            <h2 className="font-serif text-2xl font-bold text-white">Send a Message</h2>
            <p className="text-xs text-zinc-400 mt-1">
              Connected to our server-side contact handler (`/api/contact`). Outbound email dispatch uses configured server secrets (`RESEND_API_KEY` or `CONTACT_WEBHOOK_URL`).
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="contact-name" className="block text-xs font-semibold text-zinc-300 mb-1.5">
                  Full Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full px-3.5 py-2.5 text-sm text-white bg-zinc-950 rounded-lg border border-zinc-700 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label htmlFor="contact-email" className="block text-xs font-semibold text-zinc-300 mb-1.5">
                  Email
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3.5 py-2.5 text-sm text-white bg-zinc-950 rounded-lg border border-zinc-700 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            <div>
              <label htmlFor="contact-subject" className="block text-xs font-semibold text-zinc-300 mb-1.5">
                Subject
              </label>
              <input
                id="contact-subject"
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="How can we help?"
                className="w-full px-3.5 py-2.5 text-sm text-white bg-zinc-950 rounded-lg border border-zinc-700 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label htmlFor="contact-message" className="block text-xs font-semibold text-zinc-300 mb-1.5">
                Message
              </label>
              <textarea
                id="contact-message"
                rows={5}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write your message here..."
                className="w-full px-3.5 py-2.5 text-sm text-white bg-zinc-950 rounded-lg border border-zinc-700 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            {result && (
              <div
                role="status"
                className={`p-4 rounded-lg border text-sm flex items-start gap-2.5 ${
                  !result.ok
                    ? 'bg-rose-950/50 border-rose-500/40 text-rose-200'
                    : result.delivered
                      ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-200'
                      : 'bg-amber-950/50 border-amber-500/40 text-amber-200'
                }`}
              >
                {result.delivered ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
                ) : (
                  <Info className="w-4 h-4 shrink-0 mt-0.5" />
                )}
                <span>{result.error || result.message}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-zinc-950 bg-emerald-400 hover:bg-emerald-300 disabled:opacity-60 rounded-lg transition-colors"
            >
              <Send className="w-4 h-4" />
              <span>{submitting ? 'Sending...' : 'Send Message'}</span>
            </button>
          </form>
        </section>
      </div>
    </>
  );
}
