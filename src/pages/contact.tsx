import { useState, type FormEvent } from 'react';
import { Check, CheckCircle2, Clock, Copy, Mail, MessageSquare, Send, Shield } from 'lucide-react';
import Link from 'next/link';
import Layout from '@/components/layout/Layout';
import SeoHead from '@/components/layout/SeoHead';
import { siteConfig } from '@/lib/config';
import { copyToClipboard } from '@/lib/format';

interface ContactFormState {
  name: string;
  email: string;
  topic: string;
  message: string;
  companyWebsite: string; // honeypot
}

const INITIAL_STATE: ContactFormState = {
  name: '',
  email: '',
  topic: 'Report Fee Schedule Update',
  message: '',
  companyWebsite: '',
};

export default function ContactPage() {
  const [form, setForm] = useState<ContactFormState>(INITIAL_STATE);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleCopyEmail = async () => {
    const ok = await copyToClipboard(siteConfig.contactEmail);
    if (ok) {
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    }
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    if (form.companyWebsite.trim() !== '') {
      setSubmitted(true);
      return;
    }

    if (form.name.trim().length < 2) {
      setError('Please enter your name (at least 2 characters).');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(form.email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    if (form.message.trim().length < 10) {
      setError('Please include a brief message (at least 10 characters).');
      return;
    }

    setSubmitted(true);
  };

  const mailtoHref = `mailto:${siteConfig.contactEmail}?subject=${encodeURIComponent(
    `[${siteConfig.brandName}] ${form.topic} — ${form.name || 'Reader'}`
  )}&body=${encodeURIComponent(
    `Name: ${form.name}\nReply Email: ${form.email}\nTopic: ${form.topic}\n\n${form.message}`
  )}`;

  return (
    <Layout>
      <SeoHead
        title={`Contact Support | ${siteConfig.brandName}`}
        description={`Contact the ${siteConfig.brandName} editorial and support desk to report a US fee schedule change, request a calculator, or ask a privacy question.`}
        canonicalPath="/contact"
      />

      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="border-b border-slate-200 pb-8">
          <p className="text-xs font-bold uppercase tracking-wider text-sky-700">
            Support &amp; Editorial Desk
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Contact {siteConfig.brandName}
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-600">
            Spotted a marketplace fee update, found an edge case in a formula, or have a privacy or
            advertising question? Reach our team directly by email or prepare a message below.
          </p>
        </div>

        <div className="mt-10 grid gap-8 md:grid-cols-12">
          {/* Contact Form */}
          <div className="min-w-0 md:col-span-7">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
              {submitted ? (
                <div className="space-y-4 py-3">
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                    <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <h2 className="text-xl font-bold text-slate-900">
                    Your Message Is Formatted &amp; Ready
                  </h2>
                  <p className="text-sm leading-relaxed text-slate-600">
                    Thanks, <strong>{form.name}</strong>. Because {siteConfig.brandName} operates
                    without a server database to keep visitor data private, click below to send this
                    pre-addressed message through your default mail app—or send it straight to{' '}
                    <a
                      href={`mailto:${siteConfig.contactEmail}`}
                      className="font-semibold text-sky-700 underline"
                    >
                      {siteConfig.contactEmail}
                    </a>
                    .
                  </p>
                  <div className="flex flex-wrap gap-3 pt-2">
                    <a
                      href={mailtoHref}
                      className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
                    >
                      <Mail className="h-4 w-4" aria-hidden="true" />
                      Open in Email App
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                    >
                      {copiedEmail ? (
                        <>
                          <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                          Email Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4" aria-hidden="true" />
                          Copy Address
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setForm(INITIAL_STATE);
                        setSubmitted(false);
                      }}
                      className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600 hover:text-slate-900"
                    >
                      Edit Message
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div className="hidden" aria-hidden="true">
                    <label htmlFor="company-website">Website</label>
                    <input
                      id="company-website"
                      name="companyWebsite"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={form.companyWebsite}
                      onChange={(e) => setForm((p) => ({ ...p, companyWebsite: e.target.value }))}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      Your Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                      placeholder="Jordan Miller"
                      className="mt-1.5 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-sky-600 focus:ring-3 focus:ring-sky-600/15 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      Work or Reply Email
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                      placeholder="jordan@yourcompany.com"
                      className="mt-1.5 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-sky-600 focus:ring-3 focus:ring-sky-600/15 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-topic"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      Inquiry Type
                    </label>
                    <select
                      id="contact-topic"
                      value={form.topic}
                      onChange={(e) => setForm((p) => ({ ...p, topic: e.target.value }))}
                      className="ui-select mt-1.5 min-h-[42px] w-full truncate rounded-lg border border-slate-300 bg-white py-2.5 pl-3.5 text-sm text-slate-900 focus:border-sky-600 focus:ring-3 focus:ring-sky-600/15 focus:outline-none"
                    >
                      <option value="Report Fee Schedule Update">Report Fee Schedule Update</option>
                      <option value="Calculator Formula Question">
                        Calculator Formula Question
                      </option>
                      <option value="Request a New Calculator">Request a New Calculator</option>
                      <option value="Advertising & Partnerships">
                        Advertising &amp; Partnerships
                      </option>
                      <option value="Privacy, GDPR or CCPA Request">
                        Privacy, GDPR or CCPA Request
                      </option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      Details
                    </label>
                    <textarea
                      id="contact-message"
                      rows={5}
                      required
                      value={form.message}
                      onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
                      placeholder="Include the calculator URL, example inputs, or official fee announcement link..."
                      className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm leading-relaxed text-slate-900 focus:border-sky-600 focus:ring-3 focus:ring-sky-600/15 focus:outline-none"
                    />
                  </div>

                  {error && (
                    <p
                      role="alert"
                      className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
                    >
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
                  >
                    <Send className="h-4 w-4" aria-hidden="true" />
                    Continue to Send Email
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Direct Support Details */}
          <aside className="min-w-0 space-y-5 md:col-span-5">
            <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-6">
              <div className="flex items-center gap-2.5">
                <Mail className="h-5 w-5 text-sky-600" aria-hidden="true" />
                <h2 className="text-base font-bold text-slate-900">Support Email</h2>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Write directly from any email client to our support and editorial inbox:
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2.5">
                <a
                  href={`mailto:${siteConfig.contactEmail}`}
                  className="break-all font-mono text-sm font-semibold text-slate-900 underline decoration-slate-300 underline-offset-4 hover:text-sky-700"
                >
                  {siteConfig.contactEmail}
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  {copiedEmail ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      Copy
                    </>
                  )}
                </button>
              </div>
              <div className="mt-4 flex items-center gap-2 border-t border-slate-200/80 pt-3.5 text-xs font-medium text-slate-600">
                <Clock className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                <span>Response timeframe: Within 1–2 US business days (Mon–Fri).</span>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="flex items-center gap-2.5">
                <MessageSquare className="h-5 w-5 text-emerald-600" aria-hidden="true" />
                <h2 className="text-base font-bold text-slate-900">Rate &amp; Tax Formula Audits</h2>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                When reporting a US fee change on Amazon, Shopify, TikTok Shop, Etsy, Stripe, or
                PayPal, please share a link to the official merchant bulletin so we can verify and
                push an update rapidly.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="flex items-center gap-2.5">
                <Shield className="h-5 w-5 text-indigo-600" aria-hidden="true" />
                <h2 className="text-base font-bold text-slate-900">Privacy &amp; Data Notices</h2>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                For cookie opt-out links or CCPA/GDPR inquiries, review our{' '}
                <Link href="/privacy-policy" className="font-semibold text-sky-700 underline">
                  Privacy Policy
                </Link>{' '}
                or email us with &ldquo;Privacy Inquiry&rdquo; as the subject.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </Layout>
  );
}
