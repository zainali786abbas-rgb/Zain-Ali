import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Calculator,
  CheckCircle2,
  CloudSun,
  Coins,
  Cpu,
  Globe,
  GraduationCap,
  Newspaper,
  Plane,
} from 'lucide-react';
import { motion } from 'motion/react';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { EASE_OUT_EXPO, FadeInSection, StaggerGrid, StaggerItem } from '../components/MotionPrimitives';
import { SeoHead } from '../components/SeoHead';

const INTERNATIONAL_TOPICS = [
  'Breaking International News',
  'World News & Current Affairs',
  'Global Business & Economy',
  'International Financial Markets',
  'Gold, Silver & Oil Prices',
  'Global Weather Updates',
  'Technology & AI Developments',
  'Science & Innovation',
  'Education & Career Information',
  'Travel & Lifestyle Updates',
];

const WHAT_WE_COVER = [
  {
    title: 'World News',
    desc: 'Curated international and regional headlines linked directly to respected global publishers.',
    to: '/news',
    icon: Newspaper,
    image: '/src/assets/images/poster_global_news_connectivity_1795782225318.jpg',
    imageAlt: 'Digital world globe with international news connectivity arcs',
  },
  {
    title: 'Business & Economy',
    desc: 'Clear insights into global trade, inflation, interest rates, banking, and entrepreneurship.',
    to: '/business',
    icon: Briefcase,
    image: '/src/assets/images/poster_global_business_finance_1795782224544.jpg',
    imageAlt: 'International financial city skyline and market trend lines',
  },
  {
    title: 'Global Markets',
    desc: 'Gold and silver rates in Pakistan and USD, crude oil benchmarks, commodities, stock indices, and FX.',
    to: '/markets',
    icon: Coins,
    image: '/src/assets/images/category_markets_finance_1795780655156.jpg',
    imageAlt: 'Gold bullion bars and financial columns',
  },
  {
    title: 'Weather & Climate',
    desc: 'Live city-personalized conditions, hourly outlooks, UV index, wind speed, and 7-day forecasts.',
    to: '/weather',
    icon: CloudSun,
    image: '/src/assets/images/category_weather_earth_1795780654801.jpg',
    imageAlt: 'Atmospheric clouds over coastal mountain ridges',
  },
  {
    title: 'Technology & Artificial Intelligence',
    desc: 'AI explainers, practical digital tools, hardware buying checklists, and cybersecurity habits.',
    to: '/technology',
    icon: Cpu,
    image: '/src/assets/images/poster_tech_future_info_1795782225612.jpg',
    imageAlt: 'Modern digital glass prism and micro-architecture',
  },
  {
    title: 'Education & Careers',
    desc: 'Free open university portals, official scholarship directories, programming paths, and CV prep.',
    to: '/education',
    icon: GraduationCap,
    image: '/src/assets/images/category_education_travel_1795780656380.jpg',
    imageAlt: 'Modern international library study hall',
  },
  {
    title: 'Travel & Lifestyle',
    desc: 'Official visa verification links, destination guides, nutrition fundamentals, and daily habits.',
    to: '/travel',
    icon: Plane,
    image: '/src/assets/images/poster_info_for_everyone_1795782225086.jpg',
    imageAlt: 'Person working on a laptop beside an illuminated world map',
  },
  {
    title: 'Daily Life Tools',
    desc: '24 fast browser utilities for arithmetic, currency, units, time zones, world clock, BMI, and loans.',
    to: '/tools',
    icon: Calculator,
    image: '/src/assets/images/category_tech_ai_1795780656237.jpg',
    imageAlt: 'Precision silicon engineering surface',
  },
  {
    title: 'Articles & Guides',
    desc: 'Original, easy-to-read explainers answering practical everyday questions across every category.',
    to: '/articles',
    icon: BookOpen,
    image: '/src/assets/images/hero_global_hub_1795780654277.jpg',
    imageAlt: 'International waterfront skyline at dawn',
  },
];

const WHY_POINTS = [
  'Global Information in One Place.',
  'Easy-to-Understand Information.',
  'Multiple Information Categories.',
  'Helpful Daily Life Tools.',
  'Attractive Information Cards.',
  'Mobile-Friendly Experience.',
  'Continuously Improving Platform.',
];

export function AboutPage() {
  return (
    <>
      <SeoHead
        title="About Daily Life Helper | Global News & Information Platform"
        description="Discover Daily Life Helper, your destination for international news, global information, business updates, financial markets, weather, technology, and everyday knowledge."
        path="/about"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
        {/* HERO SECTION */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch rounded-2xl bg-zinc-900 border border-zinc-800 overflow-hidden"
        >
          <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#3B82F6]">
              <Globe className="w-4 h-4" aria-hidden="true" />
              <span>About Daily Life Helper</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-[#22C55E] leading-[1.14]">
              Your Global Gateway to News, Information &amp; Everyday Knowledge
            </h1>
            <p className="text-base sm:text-lg font-semibold text-[#EF4444]">
              Stay informed. Stay connected. Stay ahead.
            </p>
            <div className="space-y-3 text-sm sm:text-base text-[#FFFFFF] leading-relaxed pt-1">
              <p>
                Welcome to Daily Life Helper, your digital destination for discovering important information, international developments, daily updates, and useful knowledge from around the world.
              </p>
              <p>
                We aim to bring global news, business developments, financial information, weather updates, technology trends, educational resources, and everyday information together in one convenient platform.
              </p>
              <p>
                Our goal is to make the world easier to understand by presenting important information in a simple, accessible, and engaging way.
              </p>
            </div>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                to="/news"
                className="px-4 py-2.5 text-sm font-semibold text-[#FFFFFF] bg-[#15803D] hover:bg-[#166534] rounded-lg transition-colors"
              >
                Explore World News
              </Link>
              <Link
                to="/markets"
                className="px-4 py-2.5 text-sm font-semibold text-[#FFFFFF] bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 rounded-lg transition-colors"
              >
                View Global Markets
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 min-h-[280px] bg-black overflow-hidden">
            <ImageWithFallback
              src="/src/assets/images/poster_global_news_connectivity_1795782225318.jpg"
              alt="Poster 1: Digital globe surrounded by international connectivity arcs and world map elements"
              eager
              className="w-full h-full object-cover"
            />
          </div>
        </motion.section>

        {/* INTERNATIONAL NEWS & GLOBAL INFORMATION + POSTER 2 */}
        <FadeInSection>
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-5">
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#3B82F6]">
                Connecting You With What&apos;s Happening Around the World
              </h2>
              <div className="space-y-3 text-sm sm:text-base text-[#FFFFFF] leading-relaxed">
                <p>
                  The world is constantly changing, and staying informed has never been more important.
                </p>
                <p>
                  Daily Life Helper aims to help visitors explore important developments from different countries and industries.
                </p>
                <p>
                  From international headlines and global business trends to technology innovations, financial markets, weather developments, and important economic updates, our platform brings different areas of information together.
                </p>
              </div>

              <div className="pt-2">
                <h3 className="text-sm font-semibold text-[#22C55E] mb-3">
                  Our international coverage aims to help users discover:
                </h3>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm text-[#FFFFFF]">
                  {INTERNATIONAL_TOPICS.map((topic) => (
                    <li key={topic} className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#22C55E] shrink-0" aria-hidden="true" />
                      <span>{topic}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="interactive-lift rounded-2xl overflow-hidden border border-zinc-800 bg-zinc-900">
                <ImageWithFallback
                  src="/src/assets/images/poster_global_business_finance_1795782224544.jpg"
                  alt="Poster 2: Modern international financial city skyline with glowing economic chart lines"
                  className="w-full aspect-[4/3] object-cover"
                />
                <div className="px-4 py-3 text-xs text-[#FFFFFF] border-t border-zinc-800">
                  Global Business &amp; Financial Information
                </div>
              </div>
            </div>
          </section>
        </FadeInSection>

        {/* OUR MISSION & OUR VISION */}
        <FadeInSection>
          <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="interactive-lift rounded-2xl bg-zinc-900 border border-zinc-800 hover:border-[#22C55E] p-7 space-y-3">
              <h2 className="font-serif text-2xl font-bold text-[#22C55E]">Our Mission</h2>
              <p className="text-sm sm:text-base text-[#FFFFFF] leading-relaxed">
                Our mission is to make important global and everyday information accessible to everyone.
              </p>
              <p className="text-sm sm:text-base text-[#FFFFFF] leading-relaxed">
                We aim to simplify the way people discover news, understand market developments, explore technology, and access useful knowledge.
              </p>
              <p className="text-sm sm:text-base text-[#FFFFFF] leading-relaxed">
                We believe that reliable information should be easy to find, easy to understand, and available in one convenient place.
              </p>
            </div>

            <div className="interactive-lift rounded-2xl bg-zinc-900 border border-zinc-800 hover:border-[#22C55E] p-7 space-y-3">
              <h2 className="font-serif text-2xl font-bold text-[#3B82F6]">Our Vision</h2>
              <p className="text-sm sm:text-base text-[#FFFFFF] leading-relaxed">
                Our vision is to develop Daily Life Helper into a trusted international information destination that connects people with useful knowledge and important developments from around the world.
              </p>
              <p className="text-sm sm:text-base text-[#FFFFFF] leading-relaxed">
                We continuously aim to improve our platform through better technology, informative content, helpful tools, and an improved user experience.
              </p>
            </div>
          </section>
        </FadeInSection>

        {/* WHAT WE COVER (9 CARDS) */}
        <section className="space-y-6">
          <FadeInSection>
            <div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#3B82F6]">What We Cover</h2>
              <p className="text-sm text-[#FFFFFF] mt-1">
                Explore every dedicated category and utility across the Daily Life Helper platform.
              </p>
            </div>
          </FadeInSection>

          <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {WHAT_WE_COVER.map((item) => {
              const Icon = item.icon;
              return (
                <StaggerItem key={item.title} className="h-full">
                  <motion.div
                    whileHover={{ y: -3 }}
                    transition={{ duration: 0.16, ease: EASE_OUT_EXPO }}
                    className="group h-full rounded-xl bg-zinc-900 border border-zinc-800 overflow-hidden flex flex-col hover:border-[#22C55E] transition-colors"
                  >
                    <div className="aspect-[16/10] bg-zinc-950 overflow-hidden">
                      <ImageWithFallback
                        src={item.image}
                        alt={item.imageAlt}
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300 ease-out"
                      />
                    </div>
                    <div className="p-5 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center gap-2 text-[#3B82F6] font-semibold text-base mb-1.5">
                          <Icon className="w-4 h-4 text-[#22C55E] shrink-0" aria-hidden="true" />
                          <h3>{item.title}</h3>
                        </div>
                        <p className="text-sm text-[#FFFFFF] leading-relaxed">{item.desc}</p>
                      </div>
                      <Link
                        to={item.to}
                        className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#22C55E] hover:underline"
                      >
                        <span>Open Section</span>
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform duration-150" aria-hidden="true" />
                      </Link>
                    </div>
                  </motion.div>
                </StaggerItem>
              );
            })}
          </StaggerGrid>
        </section>

        {/* WHY DAILY LIFE HELPER? + POSTERS 3 & 4 */}
        <section className="space-y-8 pt-4 border-t border-zinc-800">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 order-2 lg:order-1">
              <div className="rounded-2xl overflow-hidden border border-zinc-800 bg-zinc-900">
                <ImageWithFallback
                  src="/src/assets/images/poster_tech_future_info_1795782225612.jpg"
                  alt="Poster 3: Optical glass pathways and micro-architecture representing technology and future information"
                  className="w-full aspect-[4/3] object-cover"
                />
                <div className="px-4 py-3 text-xs text-[#FFFFFF] border-t border-zinc-800">
                  Technology &amp; Future Information
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 order-1 lg:order-2 space-y-5">
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#22C55E]">
                Why Daily Life Helper?
              </h2>
              <p className="text-sm sm:text-base text-[#FFFFFF] leading-relaxed">
                Whether you are checking morning weather before commuting, comparing live currency exchange rates, reviewing global bullion benchmarks, or reading practical explainers, Daily Life Helper keeps every essential tool organized cleanly.
              </p>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-[#FFFFFF]">
                {WHY_POINTS.map((point) => (
                  <li
                    key={point}
                    className="flex items-center gap-2.5 p-3 rounded-lg bg-zinc-900 border border-zinc-800"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#22C55E] shrink-0" aria-hidden="true" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center rounded-2xl bg-zinc-900 border border-zinc-800 overflow-hidden">
            <div className="lg:col-span-6 p-6 sm:p-10 space-y-4">
              <h3 className="font-serif text-2xl font-bold text-[#3B82F6]">
                Information Designed for Everyday Visitors Worldwide
              </h3>
              <p className="text-sm sm:text-base text-[#FFFFFF] leading-relaxed">
                From international travelers and students to small business owners and families, Daily Life Helper presents transparent data sources alongside practical explanations you can apply immediately.
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <Link
                  to="/contact"
                  className="px-4 py-2 text-sm font-semibold text-[#FFFFFF] bg-[#15803D] hover:bg-[#166534] rounded-lg transition-colors"
                >
                  Contact Us
                </Link>
                <Link
                  to="/privacy"
                  className="px-4 py-2 text-sm font-semibold text-[#FFFFFF] bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 rounded-lg transition-colors"
                >
                  Read Privacy Policy
                </Link>
              </div>
            </div>
            <div className="lg:col-span-6 bg-black">
              <ImageWithFallback
                src="/src/assets/images/poster_info_for_everyone_1795782225086.jpg"
                alt="Poster 4: Person using a laptop in front of an illuminated world map representing information for everyone"
                className="w-full aspect-[4/3] object-cover"
              />
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
