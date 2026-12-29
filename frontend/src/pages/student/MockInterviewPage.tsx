import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronLeft,
  ExternalLink,
  CheckCircle2,
  Circle,
  RotateCcw,
  Sparkles,
  Briefcase,
  Building2,
  Video,
  Brain,
  Users,
  ShieldCheck,
  AlertTriangle,
  ThumbsDown,
  HelpCircle,
  UserX,
  Scale,
  Mail,
  Send,
  Copy,
  Check,
  Shirt,
  Monitor,
  Camera,
  Lightbulb,
  Flame,
  Quote,
  Target,
  ArrowRight,
  Search,
  CheckSquare,
  GraduationCap,
  Clock,
  Mic,
  Smile,
  BookOpen,
  Laptop,
} from 'lucide-react';
import { usePageMeta } from '../../components/common/PageMeta';
import toast from 'react-hot-toast';

interface Platform {
  id: string;
  name: string;
  domain: string;
  url: string;
  tagline: string;
  category: 'ai' | 'peer' | 'expert' | 'video';
  categoryLabel: string;
  badgeColor: string;
  pricing: string;
  highlights: string[];
  description: string;
  icon: typeof Brain;
}

interface ChecklistItem {
  id: string;
  task: string;
  category: 'Preparation' | 'Technical' | 'Logistics' | 'Mindset';
  tip: string;
}

const CHECKLIST_ITEMS: ChecklistItem[] = [
  {
    id: 'chk-1',
    task: 'Research the company (products, culture, recent news)',
    category: 'Preparation',
    tip: 'Browse their engineering blog, latest press releases, and key leadership updates on LinkedIn.',
  },
  {
    id: 'chk-2',
    task: 'Review the job description thoroughly',
    category: 'Preparation',
    tip: 'Align your top 3 projects with the required qualifications and primary responsibilities listed.',
  },
  {
    id: 'chk-3',
    task: 'Prepare your "Tell me about yourself" answer',
    category: 'Preparation',
    tip: 'Keep it to 90 seconds using the Present-Past-Future framework: Current focus, key accomplishments, why this role.',
  },
  {
    id: 'chk-4',
    task: 'Revise your resume - know every line',
    category: 'Technical',
    tip: 'Be ready to explain the architecture, tech stack decisions, and metrics for every single project mentioned.',
  },
  {
    id: 'chk-5',
    task: 'Practice 2-3 coding problems',
    category: 'Technical',
    tip: 'Solve medium-level DSA problems focusing on arrays, trees, or graphs without looking at solutions.',
  },
  {
    id: 'chk-6',
    task: 'Prepare questions to ask the interviewer',
    category: 'Preparation',
    tip: 'Have 2-3 thoughtful questions about team engineering culture, mentorship, and sprint workflows.',
  },
  {
    id: 'chk-7',
    task: 'Iron your formal outfit',
    category: 'Logistics',
    tip: 'Ensure your shirt, blazer, or formal wear is freshly pressed, lint-free, and hung up the night before.',
  },
  {
    id: 'chk-8',
    task: 'Charge your laptop (for online interviews)',
    category: 'Logistics',
    tip: 'Keep your charger plugged in, test webcam and mic audio levels, and close unnecessary browser tabs.',
  },
  {
    id: 'chk-9',
    task: 'Keep copies of resume, certificates',
    category: 'Logistics',
    tip: 'Print 3-4 crisp copies of your resume and keep academic ID and portfolio links in a neat folder.',
  },
  {
    id: 'chk-10',
    task: 'Sleep early - be well rested',
    category: 'Mindset',
    tip: 'Aim for at least 7-8 hours of uninterrupted sleep. Cognitive sharpness beats late-night cramming.',
  },
];

const PLATFORMS: Platform[] = [
  {
    id: 'pramp',
    name: 'Pramp',
    domain: 'pramp.com',
    url: 'https://www.pramp.com',
    tagline: 'Free peer-to-peer mock interviews, coding + system design',
    category: 'peer',
    categoryLabel: 'Peer-to-Peer',
    badgeColor: 'bg-teal-50 text-teal-700 border-teal-200',
    pricing: '100% Free',
    highlights: ['Two-way peer mock interviews', 'Live collaborative code editor', 'System design & behavioral options'],
    description:
      'Practice live technical interviews with fellow engineers around the globe. Take turns being the candidate and the interviewer with automated matching and rubrics.',
    icon: Users,
  },
  {
    id: 'interviewbuddy',
    name: 'InterviewBuddy',
    domain: 'interviewbuddy.in',
    url: 'https://interviewbuddy.in',
    tagline: 'Mock interviews with industry experts',
    category: 'expert',
    categoryLabel: 'Expert 1-on-1',
    badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    pricing: 'Curated Mentors',
    highlights: ['Sessions with FAANG & MNC veterans', 'Detailed scorecards & feedback', 'Domain-specific tracks'],
    description:
      'Connect with real industry practitioners for comprehensive mock rounds. Receive an in-depth performance scorecard highlighting strengths and blind spots.',
    icon: Briefcase,
  },
  {
    id: 'interviewing-io',
    name: 'Interviewing.io',
    domain: 'interviewing.io',
    url: 'https://interviewing.io',
    tagline: 'Anonymous technical interviews with engineers',
    category: 'expert',
    categoryLabel: 'Anonymous Mock',
    badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    pricing: 'Freemium',
    highlights: ['100% anonymous audio + code', 'Engineers from Google, Meta & Amazon', 'Direct hiring unlock on high scores'],
    description:
      'Experience zero-bias, real-world technical pressure tests. Interview anonymously with senior FAANG engineers and turn strong performance directly into job intros.',
    icon: ShieldCheck,
  },
  {
    id: 'google-warmup',
    name: 'Google Interview Warmup',
    domain: 'grow.google/certificates/interview-warmup',
    url: 'https://grow.google/certificates/interview-warmup/',
    tagline: 'Interactive interview practice by Google',
    category: 'ai',
    categoryLabel: 'Speech & Audio Drills',
    badgeColor: 'bg-blue-50 text-blue-700 border-blue-200',
    pricing: 'Free by Google',
    highlights: ['Voice answer transcription', 'Key job-related term detection', 'Real-time talking points insights'],
    description:
      'A powerful free tool from Grow with Google. Speak your answers aloud to analyze your talking points, vocabulary diversity, and industry keyword alignment.',
    icon: Brain,
  },
  {
    id: 'myinterviewpractice',
    name: 'MyInterview Practice',
    domain: 'myinterviewpractice.com',
    url: 'https://myinterviewpractice.com',
    tagline: 'Video interview practice simulator',
    category: 'video',
    categoryLabel: 'Video Simulator',
    badgeColor: 'bg-purple-50 text-purple-700 border-purple-200',
    pricing: 'Free & Premium',
    highlights: ['Realistic webcam simulations', '7,000+ industry-specific questions', 'Self-recording playback review'],
    description:
      'Simulate high-stakes video interviews with dynamic timer prompts. Record yourself via webcam to polish posture, pacing, speech modulation, and eye contact.',
    icon: Video,
  },
  {
    id: 'big-interview',
    name: 'Big Interview',
    domain: 'biginterview.com',
    url: 'https://biginterview.com',
    tagline: 'AI mock interview tool & training system',
    category: 'ai',
    categoryLabel: 'AI Video Coach',
    badgeColor: 'bg-amber-50 text-amber-700 border-amber-200',
    pricing: 'Interactive Platform',
    highlights: ['AI eye contact & pacing analysis', 'STAR framework behavioral builder', 'Comprehensive interview curricula'],
    description:
      'An enterprise-grade training system combining AI video scoring with step-by-step masterclasses to conquer tough behavioral and competency questions.',
    icon: Monitor,
  },
];

const COMMON_MISTAKES = [
  {
    title: 'Not researching the company',
    icon: Building2,
    badge: 'Preparation Error',
    impact: 'High Impact',
    whyItHurts:
      'Candidates who cannot name the company’s flagship products, primary competitors, or recent initiatives appear indifferent and uncommitted.',
    solution:
      'Spend 30 minutes reading their official website, news releases, engineering blogs, and Glassdoor candidate reviews before speaking to anyone.',
  },
  {
    title: 'Arriving late / joining late',
    icon: Clock,
    badge: 'Discipline Error',
    impact: 'Critical Impact',
    whyItHurts:
      'Lateness instantly signals poor time management, unreliability, and a disregard for the interviewer’s tight schedule.',
    solution:
      'Join virtual meetings 5–10 minutes early to test mic/camera. For on-campus interviews, arrive at the venue 20 minutes prior to buffer unexpected security or room checks.',
  },
  {
    title: 'Negative talk about previous experiences',
    icon: ThumbsDown,
    badge: 'Attitude Error',
    impact: 'Red Flag',
    whyItHurts:
      'Complaining about professors, college team members, or past managers portrays you as combative, difficult to collaborate with, and lacking accountability.',
    solution:
      'Frame every past hurdle through a constructive lens: focus on what you learned, how you resolved tension, and how it shaped your resilience.',
  },
  {
    title: 'Not asking questions back',
    icon: HelpCircle,
    badge: 'Engagement Error',
    impact: 'Missed Opportunity',
    whyItHurts:
      'Replying "No, you covered everything" suggests passivity, shallow curiosity, or a lack of genuine enthusiasm for the role.',
    solution:
      'Prepare at least 3 thoughtful questions: ask about team deployment cycles, architectural challenges, mentorship programs, or what success looks like in month one.',
  },
  {
    title: 'Poor body language',
    icon: UserX,
    badge: 'Presence Error',
    impact: 'First Impression',
    whyItHurts:
      'Slouching, darting eyes, resting your chin on hands, or staring away from the camera conveys nervousness, disinterest, or low confidence.',
    solution:
      'Sit tall with shoulders relaxed, look directly into the camera lens when speaking, smile warmly, and maintain open, expressive hand gestures.',
  },
  {
    title: 'Overconfidence or under-confidence',
    icon: Scale,
    badge: 'Mindset Error',
    impact: 'Interpersonal Fit',
    whyItHurts:
      'Acting like you know everything alienates senior team members, while excessive self-doubt ("I am probably wrong") makes them question your technical competence.',
    solution:
      'Embrace humble confidence: demonstrate strong mastery of your core skills, and openly embrace unknowns by verbalizing your logical troubleshooting process.',
  },
  {
    title: 'Not following up after interview',
    icon: Mail,
    badge: 'Etiquette Error',
    impact: 'Retention Impact',
    whyItHurts:
      'Failing to send a concise note leaves the conversation hanging and misses an easy chance to leave a memorable, courteous final impression.',
    solution:
      'Send a personalized thank-you email within 24 hours to the recruiter or interviewer, mentioning a specific topic or problem you enjoyed discussing.',
  },
];

const SUCCESS_QUOTES = [
  {
    quote: 'Success is where preparation and opportunity meet.',
    author: 'Bobby Unser',
    role: 'American Champion',
  },
  {
    quote:
      'An interview is not an interrogation; it is a conversation between two future colleagues discovering if they can create impact together.',
    author: 'Placement Dean Advice',
    role: 'Campus360 Career Cell',
  },
  {
    quote:
      'Every rejection is just redirection and free practice for the offer that will truly celebrate your talents.',
    author: 'Alumni Tech Lead',
    role: 'FAANG Senior Software Engineer',
  },
  {
    quote:
      'Don’t practice until you get it right. Practice until you can’t get it wrong.',
    author: 'Performance Psychology Axiom',
    role: 'Campus Excellence Framework',
  },
];

const THANK_YOU_TEMPLATE = `Subject: Thank You - [Your Name] - [Position Name] Interview

Dear [Interviewer Name / Hiring Team],

Thank you very much for your time today discussing the [Position Name] role with [Company Name]. I thoroughly enjoyed our conversation, especially learning more about [mention a specific project, technology stack, or engineering problem discussed during the interview].

Our discussion reinforced my excitement about the opportunity to contribute to [Company Name]'s mission. I am confident that my technical skills in [Key Skills / e.g. Full-Stack Development, React, Python] and passion for building scalable solutions make me a great addition to your team.

Please let me know if you need any additional code samples, documents, or information from my end. I look forward to hearing about the next steps.

Best regards,

[Your Name]
[Your Phone Number]
[Your LinkedIn Profile URL / Portfolio Link]`;

const FOLLOW_UP_TEMPLATE = `Subject: Following up on [Position Name] Interview - [Your Name]

Dear [Recruiter / Interviewer Name],

I hope you are having a productive week!

I am following up regarding the [Position Name] role I interviewed for on [Date of Interview]. I remain very enthusiastic about the opportunity to join [Company Name] and contribute to [mention a team priority or goal].

Could you please share any updates on the interview timeline or decision status? Please feel free to reach out if any further details are needed on my background.

Thank you once again for your time and guidance throughout this placement process.

Warm regards,

[Your Name]
[Your Contact Information]`;

export function MockInterviewPage() {
  usePageMeta(
    'Mock Interviews & Readiness Hub | Campus360',
    'AI mock interview simulator, day-before countdown checklist, and professional follow-up templates.'
  );

  // Checklist state persisted to localStorage
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem('campus360_interview_checklist');
      if (saved) return JSON.parse(saved);
    } catch {
      // fallback
    }
    return {};
  });

  // Platforms filter & search
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Dress code tab
  const [dressCodeTab, setDressCodeTab] = useState<'in-person' | 'virtual'>('in-person');

  // Copy feedback state
  const [copiedType, setCopiedType] = useState<'thank-you' | 'follow-up' | null>(null);

  // Active quote index
  const [activeQuoteIdx, setActiveQuoteIdx] = useState(0);

  // Auto-rotate quotes
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveQuoteIdx((prev) => (prev + 1) % SUCCESS_QUOTES.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  // Save checklist to localStorage
  const toggleChecklist = (id: string) => {
    setCheckedItems((prev) => {
      const updated = { ...prev, [id]: !prev[id] };
      try {
        localStorage.setItem('campus360_interview_checklist', JSON.stringify(updated));
      } catch {
        // ignore storage errors
      }
      return updated;
    });
  };

  const handleSelectAllChecklist = () => {
    const allChecked: Record<string, boolean> = {};
    CHECKLIST_ITEMS.forEach((item) => {
      allChecked[item.id] = true;
    });
    setCheckedItems(allChecked);
    try {
      localStorage.setItem('campus360_interview_checklist', JSON.stringify(allChecked));
    } catch {
      // ignore
    }
    toast.success('All readiness checklist items completed!');
  };

  const handleResetChecklist = () => {
    setCheckedItems({});
    try {
      localStorage.removeItem('campus360_interview_checklist');
    } catch {
      // ignore
    }
    toast.success('Checklist reset.');
  };

  const completedCount = CHECKLIST_ITEMS.filter((item) => checkedItems[item.id]).length;
  const progressPercent = Math.round((completedCount / CHECKLIST_ITEMS.length) * 100);

  // Filtered platforms
  const filteredPlatforms = PLATFORMS.filter((platform) => {
    const matchesCategory = selectedCategory === 'all' || platform.category === selectedCategory;
    const matchesSearch =
      platform.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      platform.tagline.toLowerCase().includes(searchQuery.toLowerCase()) ||
      platform.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleCopyText = async (text: string, type: 'thank-you' | 'follow-up') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedType(type);
      toast.success('Email template copied to clipboard!');
      setTimeout(() => setCopiedType(null), 2500);
    } catch {
      toast.error('Failed to copy to clipboard');
    }
  };

  return (
    <div className="space-y-10 pb-16">
      {/* 1. Header Section */}
      <div className="bg-white rounded-2xl border border-emerald-100 p-6 sm:p-8 shadow-xs relative overflow-hidden">
        {/* Subtle decorative emerald blur background */}
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-emerald-100/40 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 -mb-20 w-72 h-72 bg-teal-100/30 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
            <Link
              to="/placements"
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-sm font-medium text-emerald-800 bg-emerald-50 hover:bg-emerald-100 active:bg-emerald-200 border border-emerald-200/80 transition-all duration-150 group cursor-pointer shadow-xs"
            >
              <ChevronLeft className="w-4 h-4 text-emerald-700 transition-transform group-hover:-translate-x-1" />
              <span>Back to Placements</span>
            </Link>

            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100/70 text-emerald-800 text-xs font-semibold tracking-wide uppercase">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              Placement Readiness Toolkit
            </div>
          </div>

          <div className="max-w-3xl">
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-gray-900 tracking-tight">
              Mock Interviews & <span className="text-emerald-600">Placement Tips</span>
            </h1>
            <p className="mt-2 text-base sm:text-lg text-gray-600 font-normal leading-relaxed">
              Practice with real interview simulators and expert guidance
            </p>
          </div>

          {/* Quick jump anchor pill nav */}
          <div className="mt-6 pt-5 border-t border-gray-100 flex flex-wrap items-center gap-2 text-xs sm:text-sm">
            <span className="text-gray-400 font-medium mr-1">Quick Jump:</span>
            <a
              href="#platforms"
              className="px-3 py-1.5 rounded-lg bg-gray-50 hover:bg-emerald-50 text-gray-700 hover:text-emerald-700 font-medium transition-colors border border-gray-200/60"
            >
              Practice Platforms
            </a>
            <a
              href="#checklist"
              className="px-3 py-1.5 rounded-lg bg-gray-50 hover:bg-emerald-50 text-gray-700 hover:text-emerald-700 font-medium transition-colors border border-gray-200/60"
            >
              Day-Before Checklist
            </a>
            <a
              href="#mistakes"
              className="px-3 py-1.5 rounded-lg bg-gray-50 hover:bg-emerald-50 text-gray-700 hover:text-emerald-700 font-medium transition-colors border border-gray-200/60"
            >
              Mistakes to Avoid
            </a>
            <a
              href="#dresscode"
              className="px-3 py-1.5 rounded-lg bg-gray-50 hover:bg-emerald-50 text-gray-700 hover:text-emerald-700 font-medium transition-colors border border-gray-200/60"
            >
              Dress Code Guide
            </a>
            <a
              href="#post-interview"
              className="px-3 py-1.5 rounded-lg bg-gray-50 hover:bg-emerald-50 text-gray-700 hover:text-emerald-700 font-medium transition-colors border border-gray-200/60"
            >
              Post-Interview Tips
            </a>
            <a
              href="#motivation"
              className="px-3 py-1.5 rounded-lg bg-gray-50 hover:bg-emerald-50 text-gray-700 hover:text-emerald-700 font-medium transition-colors border border-gray-200/60"
            >
              Motivation & Quotes
            </a>
          </div>
        </div>
      </div>

      {/* 2. Mock Interview Platforms Section */}
      <section id="platforms" className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md mb-2">
              <Laptop className="w-3.5 h-3.5" />
              Interactive Simulators
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 tracking-tight">
              Mock Interview Platforms
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              Top curated simulators to practice peer-to-peer coding, expert panels, and AI evaluations.
            </p>
          </div>

          {/* Search & Filter Bar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">
            <div className="relative min-w-[220px]">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search platforms..."
                className="w-full pl-9 pr-3 py-2 text-sm bg-white rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all"
              />
            </div>

            <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-xl text-xs font-medium overflow-x-auto">
              <button
                type="button"
                onClick={() => setSelectedCategory('all')}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                  selectedCategory === 'all'
                    ? 'bg-white text-emerald-800 shadow-xs font-semibold'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                All ({PLATFORMS.length})
              </button>
              <button
                type="button"
                onClick={() => setSelectedCategory('ai')}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                  selectedCategory === 'ai'
                    ? 'bg-white text-emerald-800 shadow-xs font-semibold'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                AI Simulators
              </button>
              <button
                type="button"
                onClick={() => setSelectedCategory('peer')}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                  selectedCategory === 'peer'
                    ? 'bg-white text-emerald-800 shadow-xs font-semibold'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Peer-to-Peer
              </button>
              <button
                type="button"
                onClick={() => setSelectedCategory('expert')}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                  selectedCategory === 'expert'
                    ? 'bg-white text-emerald-800 shadow-xs font-semibold'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Expert 1-on-1
              </button>
            </div>
          </div>
        </div>

        {/* Platforms Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPlatforms.map((platform) => {
            const IconComponent = platform.icon;
            return (
              <div
                key={platform.id}
                className="bg-white rounded-3xl border border-slate-200/90 hover:border-emerald-500 p-6 shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between group relative overflow-hidden"
              >
                {/* Visual Top Accent Rim */}
                <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-emerald-600 to-teal-600" />

                <div className="space-y-4 pt-1">
                  {/* Top Bar with Icon & Badges */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-800 to-teal-900 text-white flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform duration-200">
                      <IconComponent className="w-6 h-6" />
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <span className={`text-[11px] font-black px-2.5 py-0.5 rounded-full border ${platform.badgeColor}`}>
                        {platform.categoryLabel}
                      </span>
                      <span className="text-xs font-bold text-slate-800 bg-slate-100 px-2 py-0.5 rounded-md border border-slate-200">
                        {platform.pricing}
                      </span>
                    </div>
                  </div>

                  {/* Title & Domain */}
                  <div>
                    <h3 className="text-lg font-black text-slate-900 group-hover:text-emerald-900 transition-colors">
                      {platform.name}
                    </h3>
                    <p className="text-xs text-slate-700 font-mono mt-0.5 font-semibold">
                      {platform.domain}
                    </p>
                  </div>

                  {/* Tagline & Description */}
                  <p className="text-xs font-bold text-emerald-950 bg-emerald-50 p-2.5 rounded-xl border border-emerald-300">
                    {platform.tagline}
                  </p>
                  <p className="text-xs text-slate-700 leading-relaxed font-medium">
                    {platform.description}
                  </p>

                  {/* Feature Highlights */}
                  <div className="space-y-1.5 pt-2 border-t border-slate-200">
                    <p className="text-xs font-black text-slate-950 uppercase tracking-wider">
                      Key Highlights:
                    </p>
                    <ul className="space-y-1 text-xs text-slate-700 font-medium">
                      {platform.highlights.map((item, idx) => (
                        <li key={idx} className="flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Launch External Link Button */}
                <div className="pt-5 mt-5 border-t border-slate-200">
                  <a
                    href={platform.url}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full inline-flex items-center justify-between px-4 py-2.5 rounded-xl bg-emerald-900 hover:bg-emerald-950 active:bg-black text-white font-extrabold text-xs shadow-xs transition-all duration-150 cursor-pointer"
                  >
                    <span>Visit {platform.name}</span>
                    <ExternalLink className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>

        {filteredPlatforms.length === 0 && (
          <div className="bg-white rounded-2xl border border-dashed border-gray-300 p-12 text-center">
            <Brain className="w-10 h-10 text-gray-400 mx-auto mb-3" />
            <h3 className="text-base font-semibold text-gray-800">No platforms found</h3>
            <p className="text-sm text-gray-500 mt-1">
              Try adjusting your search query or switching categories.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
              }}
              className="mt-4 px-4 py-2 text-xs font-semibold text-emerald-700 bg-emerald-50 rounded-lg hover:bg-emerald-100 cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        )}
      </section>

      {/* 3. Day-Before-Interview Checklist Section */}
      <section id="checklist" className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-gray-100">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md mb-2">
              <CheckSquare className="w-3.5 h-3.5" />
              Countdown Readiness
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 tracking-tight">
              Day-Before-Interview Checklist
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              Tick off these 10 vital steps the evening before to walk into your interview poised and confident.
            </p>
          </div>

          {/* Progress Tracker Card */}
          <div className="bg-emerald-50/70 border border-emerald-200/80 rounded-2xl p-4 sm:p-5 min-w-[280px] lg:min-w-[320px]">
            <div className="flex items-center justify-between text-sm font-semibold text-emerald-950 mb-2">
              <span>Readiness Progress</span>
              <span className="text-emerald-700 font-bold">
                {completedCount} of {CHECKLIST_ITEMS.length} ({progressPercent}%)
              </span>
            </div>

            {/* Progress bar */}
            <div className="w-full h-2.5 bg-emerald-200/70 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-600 rounded-full transition-all duration-300 ease-out"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            <div className="flex items-center justify-between mt-3 text-xs">
              <span className="text-emerald-800/80 font-medium">
                {progressPercent === 100
                  ? '🎉 Fully prepared! Rest well.'
                  : `${CHECKLIST_ITEMS.length - completedCount} tasks remaining`}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleSelectAllChecklist}
                  className="text-emerald-700 hover:text-emerald-900 font-medium hover:underline cursor-pointer"
                >
                  Check all
                </button>
                <span className="text-gray-300">|</span>
                <button
                  type="button"
                  onClick={handleResetChecklist}
                  className="text-gray-500 hover:text-gray-700 font-medium hover:underline cursor-pointer inline-flex items-center gap-1"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reset
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Checklist Items Interactive List */}
        <div className="mt-6 divide-y divide-gray-100">
          {CHECKLIST_ITEMS.map((item, index) => {
            const isChecked = Boolean(checkedItems[item.id]);
            return (
              <div
                key={item.id}
                onClick={() => toggleChecklist(item.id)}
                className={`py-3.5 px-3 rounded-xl transition-all duration-150 cursor-pointer flex items-start gap-3.5 group select-none ${
                  isChecked ? 'bg-emerald-50/40' : 'hover:bg-gray-50'
                }`}
              >
                <button
                  type="button"
                  aria-label={item.task}
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleChecklist(item.id);
                  }}
                  className={`mt-0.5 w-5 h-5 rounded-md flex items-center justify-center transition-all shrink-0 cursor-pointer ${
                    isChecked
                      ? 'bg-emerald-600 text-white'
                      : 'border-2 border-gray-300 group-hover:border-emerald-500 text-transparent'
                  }`}
                >
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </button>

                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-mono font-medium text-gray-400">
                      {String(index + 1).padStart(2, '0')}.
                    </span>
                    <span
                      className={`text-sm sm:text-base font-medium transition-all ${
                        isChecked
                          ? 'line-through text-gray-400 font-normal'
                          : 'text-gray-900 group-hover:text-emerald-800'
                      }`}
                    >
                      {item.task}
                    </span>
                    <span className="text-[10px] uppercase font-semibold px-2 py-0.5 rounded-full bg-gray-100 text-gray-600 border border-gray-200">
                      {item.category}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1 pl-6">
                    {item.tip}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. Common Mistakes to Avoid Section */}
      <section id="mistakes" className="space-y-6">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-rose-700 bg-rose-50 px-2.5 py-1 rounded-md mb-2">
            <AlertTriangle className="w-3.5 h-3.5" />
            Interview Pitfalls
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 tracking-tight">
            Common Mistakes to Avoid
          </h2>
          <p className="text-sm text-gray-600 mt-1">
            Steer clear of these frequent errors that cost talented students placement offers.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {COMMON_MISTAKES.map((mistake, idx) => {
            const IconComponent = mistake.icon;
            return (
              <div
                key={idx}
                className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs hover:shadow-md transition-all duration-200 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 border border-rose-100 flex items-center justify-center">
                      <IconComponent className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200">
                      {mistake.impact}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-gray-900 leading-snug">
                    {mistake.title}
                  </h3>

                  <div className="mt-3 space-y-2.5 text-xs">
                    <div className="bg-gray-50 p-2.5 rounded-xl border border-gray-100">
                      <span className="font-semibold text-rose-600 block mb-0.5">
                        Why it hurts:
                      </span>
                      <p className="text-gray-600 leading-relaxed">
                        {mistake.whyItHurts}
                      </p>
                    </div>

                    <div className="bg-emerald-50/60 p-2.5 rounded-xl border border-emerald-100/70">
                      <span className="font-semibold text-emerald-800 block mb-0.5">
                        Winning fix:
                      </span>
                      <p className="text-emerald-950 leading-relaxed font-normal">
                        {mistake.solution}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. Dress Code Guide Section */}
      <section id="dresscode" className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-100">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md mb-2">
              <Shirt className="w-3.5 h-3.5" />
              Professional Presence
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 tracking-tight">
              Dress Code & Appearance Guide
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              Curated attire recommendations for on-campus drives and virtual video screenings.
            </p>
          </div>

          {/* Tab switcher */}
          <div className="flex items-center p-1 bg-gray-100 rounded-xl text-xs font-medium self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setDressCodeTab('in-person')}
              className={`px-4 py-2 rounded-lg transition-all cursor-pointer flex items-center gap-2 ${
                dressCodeTab === 'in-person'
                  ? 'bg-white text-emerald-800 shadow-xs font-semibold'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Briefcase className="w-3.5 h-3.5" />
              In-Person Interview
            </button>
            <button
              type="button"
              onClick={() => setDressCodeTab('virtual')}
              className={`px-4 py-2 rounded-lg transition-all cursor-pointer flex items-center gap-2 ${
                dressCodeTab === 'virtual'
                  ? 'bg-white text-emerald-800 shadow-xs font-semibold'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Video className="w-3.5 h-3.5" />
              Video / Virtual
            </button>
          </div>
        </div>

        {/* Tab Content */}
        {dressCodeTab === 'in-person' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Men's Guide */}
            <div className="rounded-2xl border border-emerald-100 bg-emerald-50/30 p-5 space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-sm">
                  M
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 text-base">Gentlemen Attire</h3>
                  <span className="text-xs text-emerald-700 font-medium">Formal Business Standards</span>
                </div>
              </div>

              <ul className="space-y-2.5 text-xs text-gray-700">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>Shirt:</strong> Crisp formal collared shirt (solid white, sky blue, or subtle pastel). Neatly ironed and tucked in.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>Trousers:</strong> Tailored formal trousers in dark tones (navy blue, charcoal grey, or black).</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>Footwear:</strong> Clean polished leather formal shoes (oxfords/derbys) with matching dark formal socks.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>Accessories:</strong> Simple leather belt matching shoe color, minimal classic watch, clean shave or neatly trimmed beard.</span>
                </li>
              </ul>

              <div className="p-3 bg-white rounded-xl border border-emerald-200/60 text-xs text-gray-600">
                <strong className="text-emerald-800">Pro Tip:</strong> For consulting or finance companies, a complementary formal blazer or tie adds an edge. For tech startups, smart formal shirts without a tie work well.
              </div>
            </div>

            {/* Women's Guide */}
            <div className="rounded-2xl border border-teal-100 bg-teal-50/30 p-5 space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-teal-100 text-teal-800 flex items-center justify-center font-bold text-sm">
                  W
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 text-base">Ladies Attire</h3>
                  <span className="text-xs text-teal-700 font-medium">Graceful & Professional Attire</span>
                </div>
              </div>

              <ul className="space-y-2.5 text-xs text-gray-700">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                  <span><strong>Western Formals:</strong> Crisp formal shirt/blouse paired with tailored trousers or formal blazer.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                  <span><strong>Indian Formals:</strong> Elegant, subtle salwar suit or neat formal kurti in modest solid or pastel colors.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                  <span><strong>Footwear:</strong> Closed-toe formal flats or comfortable low-heeled formal shoes in black, brown, or nude.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                  <span><strong>Grooming:</strong> Hair neatly pinned or tied back, minimal non-distracting jewelry, and natural makeup.</span>
                </li>
              </ul>

              <div className="p-3 bg-white rounded-xl border border-teal-200/60 text-xs text-gray-600">
                <strong className="text-teal-800">Essential Carry-On:</strong> Carry a professional hard leather portfolio folder containing 3 resume copies, college ID, notepad, and a black pen.
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Virtual Attire */}
            <div className="rounded-2xl border border-emerald-100 bg-emerald-50/30 p-5 space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center">
                  <Camera className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 text-base">On-Camera Attire</h3>
                  <span className="text-xs text-emerald-700 font-medium">Camera Optics & Visual Impact</span>
                </div>
              </div>

              <ul className="space-y-2.5 text-xs text-gray-700">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>Color Selection:</strong> Solid jewel tones (navy, emerald, royal blue, burgundy) look vibrant on camera. Avoid pure white (overexposes) or pure black (looks like a silhouette).</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>Avoid Patterns:</strong> Do not wear tight stripes, houndstooth, or micro-checks; webcams create a disorienting "moiré" optical flicker.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>Wear Full Attire:</strong> Always wear formal bottoms as well. Dressing head-to-toe primes your psychological posture and prevents embarrassment if you must stand up.</span>
                </li>
              </ul>
            </div>

            {/* Virtual Setup & Tech */}
            <div className="rounded-2xl border border-emerald-100 bg-emerald-50/30 p-5 space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center">
                  <Monitor className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 text-base">Lighting & Environment</h3>
                  <span className="text-xs text-emerald-700 font-medium">Studio-Grade Setup at Home</span>
                </div>
              </div>

              <ul className="space-y-2.5 text-xs text-gray-700">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>Camera Height:</strong> Place your laptop on a stand or stack of books so the camera is level with your eyes. Never have the camera looking up from your lap.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>Face the Light:</strong> Position your desk facing a window or desk lamp. Never sit with a bright window behind you, which casts you into dark shadow.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>Dedicated Audio:</strong> Use a wired earphone or good noise-canceling headset so your voice sounds clear and room echo is eliminated.</span>
                </li>
              </ul>
            </div>
          </div>
        )}
      </section>

      {/* 6. Post-Interview Tips Section */}
      <section id="post-interview" className="space-y-6">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md mb-2">
            <Send className="w-3.5 h-3.5" />
            Follow-Through Strategy
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 tracking-tight">
            Post-Interview Tips & Email Templates
          </h2>
          <p className="text-sm text-gray-600 mt-1">
            Master the post-interview timeline: leave a memorable impression and convert discussions into offers.
          </p>
        </div>

        {/* 4 Post-Interview Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs hover:border-emerald-300 transition-all">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center mb-3">
              <Mail className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
              Within 24 Hours
            </span>
            <h3 className="font-bold text-gray-900 text-sm mt-2">
              Send a Thank You Email
            </h3>
            <p className="text-xs text-gray-600 mt-1.5 leading-relaxed">
              Express gratitude to the interviewer, mention a specific technical topic discussed, and reiterate your excitement for the role.
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs hover:border-emerald-300 transition-all">
            <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center mb-3">
              <Clock className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-semibold text-teal-700 bg-teal-50 px-2 py-0.5 rounded-full">
              After 1 Week
            </span>
            <h3 className="font-bold text-gray-900 text-sm mt-2">
              Follow Up Politely
            </h3>
            <p className="text-xs text-gray-600 mt-1.5 leading-relaxed">
              If the team hasn't reached out by their promised date, send a gentle follow-up checking on the timeline while reaffirming your strong interest.
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs hover:border-emerald-300 transition-all">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center mb-3">
              <BookOpen className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full">
              Immediately After
            </span>
            <h3 className="font-bold text-gray-900 text-sm mt-2">
              Reflect & Document
            </h3>
            <p className="text-xs text-gray-600 mt-1.5 leading-relaxed">
              Jot down every technical question, edge case, and behavioral prompt while your memory is fresh to pinpoint exact areas for growth.
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs hover:border-emerald-300 transition-all">
            <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center mb-3">
              <Flame className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-semibold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full">
              Continuous
            </span>
            <h3 className="font-bold text-gray-900 text-sm mt-2">
              Keep Practicing Daily
            </h3>
            <p className="text-xs text-gray-600 mt-1.5 leading-relaxed">
              Never pause your interview preparation waiting on one outcome. Maintain momentum across coding, projects, and pipeline applications.
            </p>
          </div>
        </div>

        {/* Ready-to-use Email Templates */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
          {/* Template 1: 24h Thank You */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-3 mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-gray-900">24-Hour Thank You Email</h4>
                    <span className="text-[11px] text-gray-500">Send within 12–24h after interview</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleCopyText(THANK_YOU_TEMPLATE, 'thank-you')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition-all cursor-pointer border border-emerald-200/80 active:scale-95"
                >
                  {copiedType === 'thank-you' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Template</span>
                    </>
                  )}
                </button>
              </div>

              <pre className="mt-3 p-4 bg-gray-50 rounded-xl text-xs text-gray-700 font-sans whitespace-pre-wrap leading-relaxed border border-gray-200/60 max-h-64 overflow-y-auto">
                {THANK_YOU_TEMPLATE}
              </pre>
            </div>
            <p className="text-[11px] text-gray-400 mt-3 italic">
              Tip: Replace all bracketed text with authentic details from your session.
            </p>
          </div>

          {/* Template 2: 1-Week Follow Up */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-3 mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center">
                    <Send className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-gray-900">1-Week Follow-Up Email</h4>
                    <span className="text-[11px] text-gray-500">Send 5–7 days after promised date</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleCopyText(FOLLOW_UP_TEMPLATE, 'follow-up')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-teal-50 text-teal-700 hover:bg-teal-100 transition-all cursor-pointer border border-teal-200/80 active:scale-95"
                >
                  {copiedType === 'follow-up' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-teal-600" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Template</span>
                    </>
                  )}
                </button>
              </div>

              <pre className="mt-3 p-4 bg-gray-50 rounded-xl text-xs text-gray-700 font-sans whitespace-pre-wrap leading-relaxed border border-gray-200/60 max-h-64 overflow-y-auto">
                {FOLLOW_UP_TEMPLATE}
              </pre>
            </div>
            <p className="text-[11px] text-gray-400 mt-3 italic">
              Tip: Keep follow-up emails brief, courteous, and respectful of recruiters' time.
            </p>
          </div>
        </div>
      </section>

      {/* 7. Placement Success Stories / Motivation Section */}
      <section id="motivation" className="bg-gradient-to-br from-emerald-900 via-emerald-800 to-teal-900 text-white rounded-3xl p-8 sm:p-10 shadow-lg relative overflow-hidden">
        {/* Background glow effects */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-teal-400/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-4xl mx-auto space-y-8">
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-700/50 border border-emerald-500/30 text-emerald-200 text-xs font-semibold tracking-wide uppercase">
              <GraduationCap className="w-4 h-4 text-emerald-300" />
              Success Mindset & Inspiration
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Placement Motivation & Mindset Shifts
            </h2>
            <p className="text-sm sm:text-base text-emerald-100/80 max-w-2xl mx-auto">
              Interviews test your resilience and communication as much as your code. Remember these core truths.
            </p>
          </div>

          {/* Featured Quote Box with Interactive Indicator */}
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 sm:p-8 border border-white/15 relative">
            <Quote className="w-10 h-10 text-emerald-300/40 absolute top-4 left-4 -z-0" />
            <div className="relative z-10 text-center space-y-4">
              <p className="text-lg sm:text-xl md:text-2xl font-serif italic text-white leading-relaxed px-4 sm:px-8">
                "{SUCCESS_QUOTES[activeQuoteIdx].quote}"
              </p>
              <div>
                <h4 className="font-bold text-emerald-200 text-base">
                  {SUCCESS_QUOTES[activeQuoteIdx].author}
                </h4>
                <p className="text-xs text-emerald-300/80 font-medium">
                  {SUCCESS_QUOTES[activeQuoteIdx].role}
                </p>
              </div>
            </div>

            {/* Quote navigation dots */}
            <div className="flex items-center justify-center gap-2 mt-6">
              {SUCCESS_QUOTES.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveQuoteIdx(idx)}
                  className={`w-2.5 h-2.5 rounded-full transition-all cursor-pointer ${
                    activeQuoteIdx === idx ? 'w-8 bg-emerald-300' : 'bg-white/30 hover:bg-white/50'
                  }`}
                  aria-label={`Jump to quote ${idx + 1}`}
                />
              ))}
            </div>
          </div>

          {/* 3 Pillars of Placement Success */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            <div className="bg-white/5 border border-white/10 rounded-2xl p-4.5 space-y-2">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-300 flex items-center justify-center">
                <Target className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-white text-sm">Control The Controllables</h3>
              <p className="text-xs text-emerald-100/70 leading-relaxed">
                You cannot control company hiring quotas or market macro factors. Focus 100% on your preparation, consistency, and attitude.
              </p>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-2xl p-4.5 space-y-2">
              <div className="w-9 h-9 rounded-xl bg-teal-500/20 text-teal-300 flex items-center justify-center">
                <Mic className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-white text-sm">Think Out Loud</h3>
              <p className="text-xs text-emerald-100/70 leading-relaxed">
                Interviewers want to see how you solve ambiguous problems. Verbalize your reasoning, edge cases, and architectural tradeoffs.
              </p>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-2xl p-4.5 space-y-2">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-300 flex items-center justify-center">
                <Smile className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-white text-sm">The 24-Hour Rule</h3>
              <p className="text-xs text-emerald-100/70 leading-relaxed">
                Whether you receive an offer or a rejection, celebrate or reflect for 24 hours. Then return to continuous learning and mock practice.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default MockInterviewPage;
