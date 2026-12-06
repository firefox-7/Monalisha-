export type WorkCategory = 'PR & Campaigns' | 'Stories' | 'Articles';
export type WorkFilter = 'All' | WorkCategory;

export interface ExperienceEntry {
  id: string;
  organization: string;
  role: string;
  dates: string;
  bullets: readonly string[];
}

export interface EducationEntry {
  id: string;
  degree: string;
  institute: string;
  year: string;
  specialization: string;
}

export interface WritingSample {
  id: string;
  category: WorkCategory;
  title: string;
  summary: string;
  fullText: string;
  externalUrl: string;
}

export interface ResumeData {
  /**
   * Set to `false` once you replace [placeholders] with real details.
   * When `false`, every unfilled placeholder field and empty section hides automatically,
   * and the recruiter AI assistant + JD matcher activate.
   */
  showPlaceholders: boolean;
  name: string;
  statusBadge: string;
  subtitle: string;
  summary: string;
  copyright: string;
  seo: {
    title: string;
    description: string;
    siteName: string;
  };
  navLinks: readonly { id: 'experience' | 'education' | 'work' | 'contact'; label: string }[];
  hero: {
    primaryCta: string;
    secondaryCta: string;
    quickViewCta: string;
    deskHint: string;
    notebookMessage: string;
  };
  snapshot: {
    experience: string;
    currentRole: string;
    focus: string;
    availability: string;
  };
  experienceSection: {
    heading: string;
    items: readonly ExperienceEntry[];
  };
  educationSection: {
    heading: string;
    skillsHeading: string;
    photoUrl: string;
    photoCaption: string;
    items: readonly EducationEntry[];
    skills: readonly string[];
  };
  workSection: {
    heading: string;
    filters: readonly WorkFilter[];
    items: readonly WritingSample[];
  };
  contactSection: {
    heading: string;
    subline: string;
    email: string;
    phone: string;
    linkedin: string;
    location: string;
    relocation: string;
    formHeading: string;
  };
  recruiterTools: {
    heading: string;
    subline: string;
    askHeading: string;
    askPlaceholder: string;
    suggestedQuestions: readonly string[];
    matcherHeading: string;
    matcherPlaceholder: string;
  };
}

/**
 * Uploaded artwork files matched by visual content.
 * Do not substitute, generate, or delete any file.
 */
export const IMAGES = {
  logo: '/assets/aistudio/file_00000000f480821189f0d2fc8f7dd684_69863cdb.png',
  paperTexture: '/assets/aistudio/file_00000000176481f89cfe17031a6bfb8e_63985401.png',
  heroDesk: '/assets/aistudio/file_0000000036e082119260f188151bc671_b5a1d972.png',
  doodles: '/assets/aistudio/file_000000000ee081f8838d680c11fde38f_329479b3.png',
  prCard: '/assets/aistudio/file_000000005c088211a48ffea2bb28aec4_af987cce.png',
  storyCard: '/assets/aistudio/file_00000000efe0820bb2209a4920d551ef_72758b96.png',
  articleCard: '/assets/aistudio/file_00000000e35c82119bdd0f3b516c66f4_e8a165f7.png',
  aboutBanner: '/assets/aistudio/file_000000001248821180a6fbb987b659f2_cf2ab869.png',
  contactEnvelope: '/assets/aistudio/file_0000000013d081faa0cb92058518d1bd_ec7f65c8.png',
} as const;

/**
 * Single typed source of truth for Monalisha's job-seeking portfolio,
 * interactive résumé, A4 PDF export, SEO structured data, and Gemini recruiter tools.
 */
export const resume: ResumeData = {
  showPlaceholders: true,
  name: 'Monalisha',
  statusBadge: 'Open to Full-Time Opportunities',
  subtitle: 'Content Writer | PR & Government Communication | Storyteller',
  summary:
    'Seeking a full-time role in content writing, brand storytelling, or corporate/public communication. Experienced in government PR campaigns and editorial writing.',
  copyright: '© 2026 Monalisha',
  seo: {
    title: 'Monalisha — Content Writer, PR & Government Communication',
    description:
      'Portfolio and interactive résumé of Monalisha, Content Writer, PR & Government Communication specialist, and Storyteller based in Patna, Bihar. Open to full-time roles.',
    siteName: 'Monalisha — Portfolio & Résumé',
  },
  navLinks: [
    { id: 'experience', label: 'Experience' },
    { id: 'education', label: 'Education' },
    { id: 'work', label: 'Work' },
    { id: 'contact', label: 'Contact' },
  ],
  hero: {
    primaryCta: 'Download Résumé',
    secondaryCta: 'Contact for Hiring',
    quickViewCta: '30-Second View',
    deskHint: 'Tap the desk',
    notebookMessage: 'Open to full-time roles',
  },
  snapshot: {
    experience: '[X+ Years]',
    currentRole: 'Akhya India, Patna',
    focus: 'Content, PR & Storytelling',
    availability: '[Notice Period / Immediate]',
  },
  experienceSection: {
    heading: 'Experience',
    items: [
      {
        id: 'akhya-india',
        organization: 'Akhya India — Soochna Bhavan, Patna',
        role: '[Role Title]',
        dates: '[Start – Present]',
        bullets: [
          '[Responsibility/campaign]',
          '[Content delivered]',
          '[Outcome]',
        ],
      },
      {
        id: 'govt-pr-team',
        organization: '[Company] — Government PR Team',
        role: '[Role]',
        dates: '[Start – End]',
        bullets: [
          'Managed advertising and public communication highlighting government initiatives and projects.',
          '[Responsibility]',
          '[Outcome]',
        ],
      },
    ],
  },
  educationSection: {
    heading: 'Education & Qualifications',
    skillsHeading: 'Core Skills',
    photoUrl: '',
    photoCaption: 'Monalisha — Content Writer & Storyteller',
    items: [
      {
        id: 'pg-degree',
        degree: '[PG Degree/Diploma]',
        institute: '[Institute]',
        year: '[Year]',
        specialization: '[Specialization]',
      },
      {
        id: 'ug-degree',
        degree: '[UG Degree]',
        institute: '[Institute]',
        year: '[Year]',
        specialization: '',
      },
      {
        id: 'certification',
        degree: '[Certification]',
        institute: '[Institute]',
        year: '[Year]',
        specialization: '',
      },
    ],
    skills: [
      'Content Writing',
      'Government PR & Advertising',
      'Story Creation',
      'Editorial & Articles',
      'Public Communication',
      '[Skill]',
      '[Skill]',
    ],
  },
  workSection: {
    heading: 'Writing Samples',
    filters: ['All', 'PR & Campaigns', 'Stories', 'Articles'],
    items: [
      {
        id: 'pr-sample-1',
        category: 'PR & Campaigns',
        title: '[Title]',
        summary: '[Client/topic + what was written]',
        fullText: '[Full writing sample or campaign excerpt]',
        externalUrl: '',
      },
      {
        id: 'pr-sample-2',
        category: 'PR & Campaigns',
        title: '[Title]',
        summary: '[Client/topic + what was written]',
        fullText: '[Full writing sample or campaign excerpt]',
        externalUrl: '',
      },
      {
        id: 'story-sample-1',
        category: 'Stories',
        title: '[Title]',
        summary: '[Client/topic + what was written]',
        fullText: '[Full story excerpt or narrative sample]',
        externalUrl: '',
      },
      {
        id: 'story-sample-2',
        category: 'Stories',
        title: '[Title]',
        summary: '[Client/topic + what was written]',
        fullText: '[Full story excerpt or narrative sample]',
        externalUrl: '',
      },
      {
        id: 'article-sample-1',
        category: 'Articles',
        title: '[Title]',
        summary: '[Client/topic + what was written]',
        fullText: '[Full editorial article excerpt]',
        externalUrl: '',
      },
      {
        id: 'article-sample-2',
        category: 'Articles',
        title: '[Title]',
        summary: '[Client/topic + what was written]',
        fullText: '[Full editorial article excerpt]',
        externalUrl: '',
      },
    ],
  },
  contactSection: {
    heading: 'Contact & Hiring Details',
    subline: 'Reach out for interviews, writing tests, or full-time opportunities.',
    email: '[Email]',
    phone: '[Phone]',
    linkedin: '[LinkedIn]',
    location: 'Patna, Bihar',
    relocation: '[Open to Relocate?]',
    formHeading: 'Send a Hiring Inquiry',
  },
  recruiterTools: {
    heading: 'Recruiter Assistant & JD Check',
    subline:
      'Grounded strictly in Monalisha’s résumé data — no guesswork, no scores.',
    askHeading: 'Ask about Monalisha',
    askPlaceholder: 'Ask about roles, PR campaigns, availability, or skills…',
    suggestedQuestions: [
      'What roles is Monalisha looking for?',
      'What is her experience in government PR?',
      'Which core writing skills are listed?',
      'What is her current location and availability?',
    ],
    matcherHeading: 'Match a job description',
    matcherPlaceholder:
      'Paste a job description here to see which requirements are supported by Monalisha’s résumé…',
  },
};
