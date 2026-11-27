import { Link } from 'react-router-dom';
import { Mail, Phone } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-white dark:bg-zinc-950 text-slate-600 dark:text-zinc-300 border-t border-slate-200 dark:border-zinc-800 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Column 1: Zain Glob */}
          <div className="space-y-4">
            <Link to="/" aria-label="Zain Glob Home" className="inline-flex items-center">
              <BrandLogo size="sm" />
            </Link>
            <p className="text-sm text-slate-500 dark:text-zinc-400 leading-relaxed">
              Your Everyday Information Companion. Live weather, global markets, news, AI research, world explorer, price alerts, knowledge &amp; quiz, planners, and browser tools.
            </p>
            <div className="space-y-2 pt-1 text-sm">
              <a
                href="mailto:zainali786abbas@gmail.com"
                className="flex items-center gap-2 text-slate-700 dark:text-zinc-300 hover:text-emerald-500 transition-colors"
              >
                <Mail className="w-4 h-4 text-emerald-500 shrink-0" aria-hidden="true" />
                <span>zainali786abbas@gmail.com</span>
              </a>
              <a
                href="tel:0340735858568"
                className="flex items-center gap-2 text-slate-700 dark:text-zinc-300 hover:text-emerald-500 transition-colors tabular-nums"
              >
                <Phone className="w-4 h-4 text-emerald-500 shrink-0" aria-hidden="true" />
                <span>0340735858568</span>
              </a>
            </div>
          </div>

          {/* Column 2: Intelligence & Trackers */}
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">Intelligence &amp; Trackers</h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/feed" className="hover:text-emerald-500 transition-colors">Intelligence Feed</Link></li>
              <li><Link to="/ai-assistant" className="hover:text-emerald-500 transition-colors">AI Daily Assistant</Link></li>
              <li><Link to="/world-explorer" className="hover:text-emerald-500 transition-colors">World Explorer</Link></li>
              <li><Link to="/price-alerts" className="hover:text-emerald-500 transition-colors">Smart Price Alerts</Link></li>
              <li><Link to="/flights" className="hover:text-emerald-500 transition-colors">Live Flight Tracker</Link></li>
              <li><Link to="/shipping" className="hover:text-emerald-500 transition-colors">Shipping &amp; Cargo Ports</Link></li>
              <li><Link to="/fuel-prices" className="hover:text-emerald-500 transition-colors">Fuel Price Explorer</Link></li>
              <li><Link to="/agriculture" className="hover:text-emerald-500 transition-colors">Agriculture &amp; Mandis</Link></li>
            </ul>
          </div>

          {/* Column 3: Live Centers & Productivity */}
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">Live Centers &amp; Workspace</h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/news" className="hover:text-emerald-500 transition-colors">Global News Center</Link></li>
              <li><Link to="/markets" className="hover:text-emerald-500 transition-colors">Financial Markets &amp; Crypto</Link></li>
              <li><Link to="/weather" className="hover:text-emerald-500 transition-colors">Local &amp; Global Weather</Link></li>
              <li><Link to="/knowledge" className="hover:text-emerald-500 transition-colors">Knowledge &amp; Quiz Center</Link></li>
              <li><Link to="/infographics" className="hover:text-emerald-500 transition-colors">Daily Infographics</Link></li>
              <li><Link to="/events" className="hover:text-emerald-500 transition-colors">Global Events &amp; Holidays</Link></li>
              <li><Link to="/planner" className="hover:text-emerald-500 transition-colors">Personal Daily Planner</Link></li>
              <li><Link to="/dashboard" className="hover:text-emerald-500 transition-colors">My Personal Dashboard</Link></li>
            </ul>
          </div>

          {/* Column 4: Resources & Company */}
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">Guides, Tools &amp; Company</h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/jobs" className="hover:text-emerald-500 transition-colors">Jobs &amp; Career Portals</Link></li>
              <li><Link to="/companies" className="hover:text-emerald-500 transition-colors">Company Profiles</Link></li>
              <li><Link to="/property" className="hover:text-emerald-500 transition-colors">Property &amp; Real Estate</Link></li>
              <li><Link to="/tools" className="hover:text-emerald-500 transition-colors">24 Daily Calculators &amp; Tools</Link></li>
              <li><Link to="/articles" className="hover:text-emerald-500 transition-colors">Articles Hub</Link></li>
              <li><Link to="/about" className="hover:text-emerald-500 transition-colors">About Us</Link></li>
              <li><Link to="/privacy" className="hover:text-emerald-500 transition-colors">Privacy Policy</Link></li>
              <li><Link to="/contact" className="hover:text-emerald-500 transition-colors">Contact Us</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-200 dark:border-zinc-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-zinc-400">
          <p>&copy; {currentYear} Daily Life Helper. All rights reserved.</p>
          <p className="text-emerald-600 dark:text-emerald-400">Your Everyday Information Companion</p>
        </div>
      </div>
    </footer>
  );
}
