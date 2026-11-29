import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { ContactPhoneLogoIcon, GmailLogoIcon } from '../components/ContactIcons';
import { useSiteConfig } from '../context/SiteConfigContext';

const POLICY_SECTIONS = [
  {
    heading: '1. Introduction',
    body: 'Daily Life Helper values your privacy and aims to be transparent about how information is handled when you browse our website, read articles, check live feeds, use browser-side tools, or contact our team.',
  },
  {
    heading: '2. Information We Collect',
    body: 'You can browse articles, news links, weather forecasts, market tables, and daily tools without registering an account. When you voluntarily submit our Contact Us form, we collect only the full name, email address, subject, and message text you submit. Preferences such as your selected weather city are saved locally in your own browser.',
  },
  {
    heading: '3. How We Use Information',
    body: 'City preferences saved in your browser are used strictly to personalize the weather and local snapshot displayed to you. Contact form submissions are used exclusively to review and respond to your inquiries or feedback.',
  },
  {
    heading: '4. Cookies and Similar Technologies',
    body: 'Daily Life Helper uses browser localStorage to remember your chosen city (such as Faisalabad, Lahore, or London) across visits. Standard session or technical storage may also be used by your browser to load pages reliably. You can clear or block cookies and localStorage at any time through your browser settings.',
  },
  {
    heading: '5. Analytics and Website Performance',
    body: 'Basic server logs and hosting infrastructure may record standard technical request information—such as requested page paths, response status codes, and timestamps—to monitor uptime, diagnose errors, and protect against abuse. If privacy-respecting performance analytics are enabled, they are used only to understand overall traffic patterns and improve site speed.',
  },
  {
    heading: '6. Third-Party Services',
    body: 'To deliver live weather forecasts, currency exchange rates, market data, and public news summaries, our server queries third-party information providers including Open-Meteo, ExchangeRate-API, Frankfurter, Yahoo Finance public market endpoints, and public news RSS publishers. Embedded fonts may also be served via Google Fonts.',
  },
  {
    heading: '7. Advertising',
    body: 'Daily Life Helper does not currently run third-party behavioral advertising networks. Should advertising partners be added in the future, this Privacy Policy will be updated before activation to explain what cookies or identifiers those partners use and how you can manage your preferences.',
  },
  {
    heading: '8. External Links',
    body: 'Our News section, educational portals, scholarship directories, and regulatory notices contain direct links to external publishers and official government websites. Daily Life Helper is not responsible for the content or privacy practices of external sites once you leave our domain.',
  },
  {
    heading: '9. Data Security',
    body: 'We validate user inputs, sanitize external feed content, and keep server configuration keys out of public client code. While we take reasonable technical steps to protect information handled by our server, no internet service can guarantee absolute security.',
  },
  {
    heading: '10. User Rights',
    body: 'Depending on your jurisdiction, you may request access to, correction of, or deletion of personal contact inquiry details you have voluntarily sent to us. You can also clear locally stored city preferences directly inside your browser at any time.',
  },
  {
    heading: "11. Children's Privacy",
    body: 'Daily Life Helper provides general informational content and educational guides intended for a broad audience and does not knowingly collect personal registration data from children under 13. If you believe a child has submitted personal contact details to us, please email us so we can remove that submission promptly.',
  },
  {
    heading: '12. Privacy Policy Updates',
    body: 'We may update this Privacy Policy from time to time as new tools, data providers, or platform features are introduced. Any changes will be published on this page with an updated revision date.',
  },
  {
    heading: '13. Contact Information',
    body: 'If you have any questions about this Privacy Policy or how website data is handled, please contact us directly by phone at 03078378871, by Gmail at zainali786abbas@gmail.com, or visit our Contact Us page.',
  },
];

export function PrivacyPolicyPage() {
  const { siteConfig } = useSiteConfig();
  const contactEmail = siteConfig.contactEmail || 'zainali786abbas@gmail.com';
  const contactPhone = siteConfig.contactPhone || '03078378871';

  return (
    <>
      <SeoHead
        title="Privacy Policy | Daily Life Helper"
        description="Read the Daily Life Helper Privacy Policy to understand how website information, cookies, analytics, and third-party services are handled."
        path="/privacy"
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <header className="space-y-3 border-b border-zinc-800 pb-6">
          <div className="inline-flex items-center gap-2 text-xs font-bold text-[#3B82F6]">
            <ShieldCheck className="w-4 h-4 text-[#22C55E]" aria-hidden="true" />
            <span>Legal &amp; Transparency</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#22C55E]">
            Privacy Policy – Daily Life Helper
          </h1>
          <p className="text-sm text-[#FFFFFF] flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>Last updated: November 27, 2026</span>
            <span>·</span>
            <span>
              Gmail:{' '}
              <a href={`mailto:${contactEmail}`} className="text-[#22C55E] hover:text-[#3B82F6] hover:underline">
                {contactEmail}
              </a>
            </span>
            <span>·</span>
            <span>
              Contact:{' '}
              <a href={`tel:${contactPhone}`} className="text-[#22C55E] hover:text-[#3B82F6] hover:underline font-mono tabular-nums">
                {contactPhone}
              </a>
            </span>
          </p>
        </header>

        <div className="space-y-5">
          {POLICY_SECTIONS.map((sec) => (
            <section key={sec.heading} className="rounded-xl bg-zinc-900 border border-zinc-800 p-6 space-y-2">
              <h2 className="text-lg font-bold text-[#3B82F6]">{sec.heading}</h2>
              <p className="text-sm sm:text-base text-[#FFFFFF] leading-relaxed">
                {sec.heading.startsWith('13.')
                  ? `If you have any questions about this Privacy Policy or how website data is handled, please contact us directly by phone at ${contactPhone}, by Gmail at ${contactEmail}, or visit our Contact Us page.`
                  : sec.body}
              </p>
            </section>
          ))}
        </div>

        {/* Dedicated Privacy Contact & Gmail Logo Cards */}
        <section aria-label="Direct Privacy Contact" className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <a
            href={`tel:${contactPhone}`}
            className="rounded-xl bg-zinc-900 border border-zinc-800 hover:border-[#22C55E] transition-colors p-6 flex flex-col items-center text-center gap-3"
          >
            <ContactPhoneLogoIcon className="w-11 h-11" />
            <div className="space-y-1">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#3B82F6]">Contact</div>
              <div className="text-lg font-bold font-mono tabular-nums text-[#22C55E]">{contactPhone}</div>
            </div>
          </a>

          <a
            href={`mailto:${contactEmail}`}
            className="rounded-xl bg-zinc-900 border border-zinc-800 hover:border-[#22C55E] transition-colors p-6 flex flex-col items-center text-center gap-3"
          >
            <GmailLogoIcon className="w-11 h-11" />
            <div className="space-y-1">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#3B82F6]">Gmail</div>
              <div className="text-base font-semibold text-[#FFFFFF] break-all">{contactEmail}</div>
            </div>
          </a>
        </section>

        <div className="pt-4 border-t border-zinc-800 flex flex-wrap items-center justify-between gap-4 text-sm">
          <Link to="/about" className="font-semibold text-[#22C55E] hover:text-[#3B82F6] hover:underline">
            About Daily Life Helper
          </Link>
          <div className="flex items-center gap-5">
            <Link to="/terms" className="font-semibold text-[#22C55E] hover:text-[#3B82F6] hover:underline">
              Terms &amp; Disclaimer
            </Link>
            <Link to="/contact" className="font-semibold text-[#22C55E] hover:text-[#3B82F6] hover:underline">
              Contact Us
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
