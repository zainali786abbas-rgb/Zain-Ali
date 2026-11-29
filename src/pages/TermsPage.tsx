import { Link } from 'react-router-dom';
import { FileText } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { ContactPhoneLogoIcon, GmailLogoIcon } from '../components/ContactIcons';

const TERMS_SECTIONS = [
  {
    heading: '1. Informational Purpose Only',
    body: 'ZI Daily Life Helper provides general news links, live public market figures, weather forecasts, educational guides, and browser-side calculation tools strictly for everyday informational and educational use. Content on this platform does not constitute financial, investment, legal, tax, medical, or emergency dispatch advice.',
  },
  {
    heading: '2. Data Accuracy & Third-Party Sources',
    body: 'Weather forecasts, exchange rates, commodity/index quotes, job listings, and public news headlines are retrieved from identifiable third-party public APIs and RSS publishers (such as Open-Meteo, ExchangeRate-API, Frankfurter, Yahoo Finance public market endpoints, USGS, GDACS, and official news outlets). Market data may be delayed, temporarily unavailable, or subject to revision by the originating provider. Always verify critical financial or travel decisions against an official exchange, bank, or authority.',
  },
  {
    heading: '3. External Websites & Publisher Ownership',
    body: 'News summaries and reference directories link directly to original publishers and official portals. Trademarks, headlines, and linked external articles belong to their respective owners and publishers. ZI Daily Life Helper is not responsible for the availability, accuracy, or privacy policies of external third-party websites.',
  },
  {
    heading: '4. Browser Tools, Alerts & AI Assistant',
    body: 'Browser calculators and personal workspace planners run locally in your browser using your own device storage. Smart price alerts monitor supported public feeds when the server is active; delivery of optional email alerts depends on configured mail credentials and cannot be guaranteed against network outages. AI assistant replies are informational summaries and should be cross-checked against primary sources.',
  },
  {
    heading: '5. Acceptable Use',
    body: 'You agree not to abuse, overload, scrape at excessive rates, or attempt unauthorized disruption of our API routes or hosting infrastructure. Automated requests may be rate-limited to protect service reliability for everyday visitors.',
  },
  {
    heading: '6. Changes & Contact',
    body: 'We may update these Terms & Disclaimers as platform features evolve. If you notice an editorial correction or have questions regarding these terms, contact us at zainali786abbas@gmail.com or 03078378871.',
  },
];

export function TermsPage() {
  return (
    <>
      <SeoHead
        title="Terms of Use & Content Disclaimer | ZI Daily Life Helper"
        description="Read the Terms of Use, source attribution standards, and informational disclaimers for ZI Daily Life Helper."
        path="/terms"
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <header className="space-y-3 border-b border-zinc-800 pb-6">
          <div className="inline-flex items-center gap-2 text-xs font-bold text-[#3B82F6]">
            <FileText className="w-4 h-4 text-[#22C55E]" aria-hidden="true" />
            <span>Terms &amp; Disclaimers</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#22C55E]">
            Terms of Use &amp; Content Disclaimer
          </h1>
          <p className="text-sm text-[#FFFFFF]">
            Last updated: November 28, 2026 · ZI Daily Life Helper
          </p>
        </header>

        <div className="space-y-5">
          {TERMS_SECTIONS.map((sec) => (
            <section
              key={sec.heading}
              className="rounded-xl bg-zinc-900 border border-zinc-800 p-6 space-y-2"
            >
              <h2 className="text-lg font-bold text-[#3B82F6]">{sec.heading}</h2>
              <p className="text-sm sm:text-base text-[#FFFFFF] leading-relaxed">{sec.body}</p>
            </section>
          ))}
        </div>

        <section aria-label="Platform Contact" className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <a
            href="tel:03078378871"
            className="rounded-xl bg-zinc-900 border border-zinc-800 hover:border-[#22C55E] transition-colors p-6 flex items-center gap-4"
          >
            <ContactPhoneLogoIcon className="w-10 h-10 shrink-0" />
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-[#3B82F6]">Contact</div>
              <div className="text-base font-bold font-mono tabular-nums text-[#22C55E]">03078378871</div>
            </div>
          </a>
          <a
            href="mailto:zainali786abbas@gmail.com"
            className="rounded-xl bg-zinc-900 border border-zinc-800 hover:border-[#22C55E] transition-colors p-6 flex items-center gap-4"
          >
            <GmailLogoIcon className="w-10 h-10 shrink-0" />
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-[#3B82F6]">Gmail</div>
              <div className="text-sm font-semibold text-[#FFFFFF] break-all">zainali786abbas@gmail.com</div>
            </div>
          </a>
        </section>

        <div className="pt-4 border-t border-zinc-800 flex flex-wrap items-center justify-between gap-4 text-sm">
          <Link to="/privacy" className="font-semibold text-[#22C55E] hover:text-[#3B82F6] hover:underline">
            Privacy Policy
          </Link>
          <Link to="/contact" className="font-semibold text-[#22C55E] hover:text-[#3B82F6] hover:underline">
            Contact Us
          </Link>
        </div>
      </div>
    </>
  );
}
