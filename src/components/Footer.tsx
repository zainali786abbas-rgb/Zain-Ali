import { Link } from 'react-router-dom';
import { useSiteConfig } from '../context/SiteConfigContext';
import { BrandLogo } from './BrandLogo';
import { ContactPhoneLogoIcon, GmailLogoIcon } from './ContactIcons';

export function Footer() {
  const currentYear = new Date().getFullYear();
  const { siteConfig } = useSiteConfig();
  const contactEmail = siteConfig.contactEmail || 'zainali786abbas@gmail.com';
  const contactPhone = siteConfig.contactPhone || '03078378871';
  const socials = [
    { label: 'Facebook', url: siteConfig.socialLinks?.facebook },
    { label: 'X / Twitter', url: siteConfig.socialLinks?.twitter },
    { label: 'YouTube', url: siteConfig.socialLinks?.youtube },
    { label: 'LinkedIn', url: siteConfig.socialLinks?.linkedin },
    { label: 'Instagram', url: siteConfig.socialLinks?.instagram },
    { label: 'WhatsApp', url: siteConfig.socialLinks?.whatsapp },
  ].filter((s) => s.url && (s.url.startsWith('https://') || s.url.startsWith('http://')));
  const customFooter = siteConfig.customFooterLinks || [];

  return (
    <footer className="bg-zinc-950 text-[#FFFFFF] border-t border-zinc-800 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Column 1: ZI Daily Life Helper */}
          <div className="space-y-4">
            <Link to="/" aria-label="ZI Daily Life Helper Home" className="inline-flex items-center">
              <BrandLogo size="sm" />
            </Link>
            <p className="text-sm text-[#FFFFFF] leading-relaxed">
              {siteConfig.siteDescription ||
                'Your Everyday Information Companion. Live weather, global markets, news, AI research, world explorer, price alerts, knowledge & quiz, planners, and browser tools.'}
            </p>
            <div className="space-y-2.5 pt-1 text-sm">
              <a
                href={`mailto:${contactEmail}`}
                className="flex items-center gap-2.5 text-[#FFFFFF] hover:text-[#22C55E] transition-colors"
              >
                <GmailLogoIcon className="w-5 h-5 shrink-0" />
                <span>{contactEmail}</span>
              </a>
              <a
                href={`tel:${contactPhone}`}
                className="flex items-center gap-2.5 text-[#FFFFFF] hover:text-[#22C55E] transition-colors tabular-nums"
              >
                <ContactPhoneLogoIcon className="w-5 h-5 shrink-0" />
                <span>{contactPhone}</span>
              </a>
            </div>
            {socials.length > 0 && (
              <div className="flex flex-wrap items-center gap-3 pt-1 text-xs">
                {socials.map((s) => (
                  <a
                    key={s.label}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#3B82F6] hover:text-[#22C55E] hover:underline underline-offset-4 font-semibold"
                  >
                    {s.label}
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Column 2: Intelligence & Trackers */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#3B82F6] mb-4">Intelligence &amp; Trackers</h3>
            <ul className="space-y-2 text-sm text-[#FFFFFF]">
              <li><Link to="/feed" className="hover:text-[#22C55E] transition-colors">Intelligence Feed</Link></li>
              <li><Link to="/ai-assistant" className="hover:text-[#22C55E] transition-colors">AI Daily Assistant</Link></li>
              <li><Link to="/world-explorer" className="hover:text-[#22C55E] transition-colors">World Explorer</Link></li>
              <li><Link to="/price-alerts" className="hover:text-[#22C55E] transition-colors">Smart Price Alerts</Link></li>
              <li><Link to="/flights" className="hover:text-[#22C55E] transition-colors">Live Flight Tracker</Link></li>
              <li><Link to="/shipping" className="hover:text-[#22C55E] transition-colors">Shipping &amp; Cargo Ports</Link></li>
              <li><Link to="/fuel-prices" className="hover:text-[#22C55E] transition-colors">Fuel Price Explorer</Link></li>
              <li><Link to="/agriculture" className="hover:text-[#22C55E] transition-colors">Agriculture &amp; Mandis</Link></li>
            </ul>
          </div>

          {/* Column 3: Live Centers & Productivity */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#3B82F6] mb-4">Live Centers &amp; Workspace</h3>
            <ul className="space-y-2 text-sm text-[#FFFFFF]">
              <li><Link to="/news" className="hover:text-[#22C55E] transition-colors">Global News Center</Link></li>
              <li><Link to="/markets" className="hover:text-[#22C55E] transition-colors">Financial Markets &amp; Crypto</Link></li>
              <li><Link to="/weather" className="hover:text-[#22C55E] transition-colors">Local &amp; Global Weather</Link></li>
              <li><Link to="/knowledge" className="hover:text-[#22C55E] transition-colors">Knowledge &amp; Quiz Center</Link></li>
              <li><Link to="/infographics" className="hover:text-[#22C55E] transition-colors">Daily Infographics</Link></li>
              <li><Link to="/events" className="hover:text-[#22C55E] transition-colors">Global Events &amp; Holidays</Link></li>
              <li><Link to="/planner" className="hover:text-[#22C55E] transition-colors">Personal Daily Planner</Link></li>
              <li><Link to="/dashboard" className="hover:text-[#22C55E] transition-colors">My Personal Dashboard</Link></li>
            </ul>
          </div>

          {/* Column 4: Resources & Company */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#3B82F6] mb-4">Guides, Tools &amp; Company</h3>
            <ul className="space-y-2 text-sm text-[#FFFFFF]">
              <li><Link to="/jobs" className="hover:text-[#22C55E] transition-colors">Jobs &amp; Career Portals</Link></li>
              <li><Link to="/companies" className="hover:text-[#22C55E] transition-colors">Company Profiles</Link></li>
              <li><Link to="/property" className="hover:text-[#22C55E] transition-colors">Property &amp; Real Estate</Link></li>
              <li><Link to="/tools" className="hover:text-[#22C55E] transition-colors">24 Daily Calculators &amp; Tools</Link></li>
              <li><Link to="/articles" className="hover:text-[#22C55E] transition-colors">Articles Hub</Link></li>
              <li><Link to="/about" className="hover:text-[#22C55E] transition-colors">About Us</Link></li>
              <li><Link to="/privacy" className="hover:text-[#22C55E] transition-colors">Privacy Policy</Link></li>
              <li><Link to="/contact" className="hover:text-[#22C55E] transition-colors">Contact Us</Link></li>
              {customFooter.map((item, idx) => (
                <li key={`${item.url}-${idx}`}>
                  {item.url.startsWith('/') ? (
                    <Link to={item.url} className="hover:text-[#22C55E] transition-colors">
                      {item.label}
                    </Link>
                  ) : (
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-[#22C55E] transition-colors"
                    >
                      {item.label}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-zinc-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#FFFFFF]">
          <p>&copy; {currentYear} {siteConfig.siteTitle}. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-4">
            <Link to="/privacy" className="hover:text-[#22C55E] transition-colors">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-[#22C55E] transition-colors">Terms &amp; Disclaimer</Link>
            <Link to="/admin" className="hover:text-[#22C55E] transition-colors">Admin Panel</Link>
            <span className="font-semibold text-[#22C55E]">{siteConfig.siteTagline || 'Your Everyday Information Companion'}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
