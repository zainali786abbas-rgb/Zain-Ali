export interface OfficialCareerPortal {
  id: string;
  name: string;
  organization: string;
  country: string;
  category:
    | 'Pakistan Government'
    | 'Scholarships'
    | 'Banking & Public Sector'
    | 'International & UN'
    | 'Remote & Tech Boards';
  description: string;
  url: string;
  howToApply: string;
}

export const OFFICIAL_CAREER_PORTALS: OfficialCareerPortal[] = [
  {
    id: 'fpsc',
    name: 'Federal Public Service Commission (FPSC)',
    organization: 'Government of Pakistan',
    country: 'Pakistan',
    category: 'Pakistan Government',
    description:
      'Official federal recruitment portal for CSS competitive examinations, federal ministry officers, lecturers, medical officers, and BS-16+ government vacancies.',
    url: 'https://www.fpsc.gov.pk/',
    howToApply: 'Review consolidated monthly advertisements and submit applications strictly through FPSC online portal and challan guidelines.',
  },
  {
    id: 'ppsc',
    name: 'Punjab Public Service Commission (PPSC)',
    organization: 'Government of Punjab',
    country: 'Pakistan',
    category: 'Pakistan Government',
    description:
      'Official provincial portal for Punjab administrative services, education lecturers, police, irrigation, agriculture, and healthcare appointments.',
    url: 'https://www.ppsc.gop.pk/',
    howToApply: 'Apply directly via the PPSC Online Planner using verified CNIC and official bank challan procedures.',
  },
  {
    id: 'njp',
    name: 'National Job Portal Pakistan (NJP)',
    organization: 'Ministry of Information Technology & Telecom',
    country: 'Pakistan',
    category: 'Pakistan Government',
    description:
      'Centralized federal government e-recruitment portal listing active public sector openings across ministries and attached departments.',
    url: 'https://njp.gov.pk/',
    howToApply: 'Register a verified profile once with academic credentials and submit applications without third-party agents.',
  },
  {
    id: 'hec-scholarships',
    name: 'HEC Scholarships & International Grants',
    organization: 'Higher Education Commission Pakistan',
    country: 'Pakistan / International',
    category: 'Scholarships',
    description:
      'Verified gateway for Commonwealth, Fulbright, Chinese Government, Stipendium Hungaricum, and domestic Ehsaas/HEC undergraduate and PhD scholarships.',
    url: 'https://www.hec.gov.pk/english/scholarshipsgrants/Pages/default.aspx',
    howToApply: 'Check eligibility, HAT/USAT test deadlines, and submit directly on the HEC e-portal before closing dates.',
  },
  {
    id: 'chevening-fulbright',
    name: 'UK Chevening & USEFP Fulbright Portals',
    organization: 'FCDO / USEFP',
    country: 'United Kingdom / United States',
    category: 'Scholarships',
    description:
      'Fully funded postgraduate scholarships covering tuition, airfare, and living stipends for international leaders and researchers.',
    url: 'https://www.chevening.org/',
    howToApply: 'Apply strictly during annual official windows with genuine essays, academic transcripts, and work/volunteer history.',
  },
  {
    id: 'sbp-careers',
    name: 'State Bank of Pakistan & NBP Careers',
    organization: 'Central & Commercial Banking',
    country: 'Pakistan',
    category: 'Banking & Public Sector',
    description:
      'Official central bank trainee officer programs (SBOTS), banking technology roles, and management associate intakes.',
    url: 'https://www.sbp.org.pk/careers/',
    howToApply: 'Follow official SBP or National Testing Service announcements published on sbp.org.pk.',
  },
  {
    id: 'un-careers',
    name: 'United Nations Careers Portal',
    organization: 'United Nations Secretariat & Agencies',
    country: 'Worldwide',
    category: 'International & UN',
    description:
      'Verified international postings, Young Professionals Programme (YPP), internships, and field roles across UN agencies worldwide.',
    url: 'https://careers.un.org/',
    howToApply: 'Create an Inspira applicant profile directly at careers.un.org. The UN never charges application or processing fees.',
  },
  {
    id: 'eures-eu',
    name: 'EURES – European Job Mobility Portal',
    organization: 'European Labour Authority',
    country: 'Europe (EU/EEA)',
    category: 'International & UN',
    description:
      'Official European Commission cooperation network connecting international applicants with verified employers across European Union member states.',
    url: 'https://eures.europa.eu/',
    howToApply: 'Search country-specific vacancies and verified employer contacts directly through EURES.',
  },
];
