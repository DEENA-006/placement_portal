import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronLeft,
  MessageSquare,
  Users,
  ThumbsUp,
  Eye,
  Brain,
  Target,
  CheckCircle2,
  XCircle,
  ExternalLink,
  Lightbulb,
  Search,
  BookOpen,
  Video,
  Award,
  Clock,
  Sparkles,
  Filter,
  Check,
  Play,
  Pause,
  RotateCcw,
  Share2,
} from 'lucide-react';
import { DepartmentBanner } from '../../components/common/DepartmentBanner';
import { usePageMeta } from '../../components/common/PageMeta';
import toast from 'react-hot-toast';

interface EvaluationCriterion {
  id: string;
  title: string;
  subtitle: string;
  weight: string;
  icon: typeof MessageSquare;
  description: string;
  keyAspects: string[];
  evaluatorFocus: string;
}

interface GDTopic {
  id: string;
  title: string;
  category: 'Technology' | 'Economy & Business' | 'Social Issues' | 'Current Affairs' | 'Abstract Topics';
  frequency: 'High Frequency' | 'Trending' | 'MNC Favorite';
  summary: string;
  pointsFor: string[];
  pointsAgainst: string[];
  frameworkTip: string;
}

interface ChecklistItem {
  id: string;
  category: string;
  text: string;
  detail: string;
}

export function GDPracticePage() {
  usePageMeta(
    'Group Discussion (GD) Masterclass & Simulator | Campus360',
    'Curated GD topics, for/against arguments, evaluation rubric, and live round practice.'
  );

  // Search & Filter state for Topics
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [expandedTopicId, setExpandedTopicId] = useState<string | null>(null);

  // Self-assessment checklist state
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({
    'c1': true,
    'c3': true,
    'c6': true,
  });

  // Practice Timer State (10 or 15 mins default)
  const [timerSeconds, setTimerSeconds] = useState<number>(600);
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false);
  const [initialDuration, setInitialDuration] = useState<number>(600);

  // Copied alert feedback
  const [copiedTopic, setCopiedTopic] = useState<string | null>(null);

  // Timer effect
  useEffect(() => {
    if (!isTimerRunning) return;
    const interval = setInterval(() => {
      setTimerSeconds((prev) => {
        if (prev <= 1) {
          setIsTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isTimerRunning]);

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainingSecs = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${remainingSecs.toString().padStart(2, '0')}`;
  };

  const handleTimerReset = (duration = initialDuration) => {
    setIsTimerRunning(false);
    setTimerSeconds(duration);
    setInitialDuration(duration);
  };

  // Evaluation criteria data
  const evaluationCriteria: EvaluationCriterion[] = [
    {
      id: 'comm',
      title: 'Communication Skills',
      subtitle: 'Clarity, Fluency & Articulation',
      weight: '25% Weightage',
      icon: MessageSquare,
      description: 'Your ability to convey complex ideas in simple, persuasive language without vocal fillers or grammatical slip-ups.',
      keyAspects: [
        'Precise vocabulary without excessive technical jargon',
        'Controlled voice modulation, pace, and audibility',
        'Structured thought expression (Headline → Elaboration → Implication)',
        'Zero conversational fillers ("um", "like", "you know")',
      ],
      evaluatorFocus: 'Are the arguments easy to follow, cohesive, and delivered with professional maturity?',
    },
    {
      id: 'lead',
      title: 'Leadership & Initiative',
      subtitle: 'Initiating, Moderating & Summarizing',
      weight: '20% Weightage',
      icon: Target,
      description: 'The ability to steer the conversation constructively, manage time, and keep the team focused on core solutions.',
      keyAspects: [
        'Breaking the ice with a thoughtful definition of the topic',
        'Guiding chaotic, straying arguments back on track',
        'Encouraging quieter candidates to present their view',
        'Summarizing discussions with an objective, well-rounded consensus',
      ],
      evaluatorFocus: 'Does the candidate facilitate collective progress or just battle for individual airtime?',
    },
    {
      id: 'knowledge',
      title: 'Subject Knowledge',
      subtitle: 'Facts, Data & Real-world Examples',
      weight: '20% Weightage',
      icon: Brain,
      description: 'Demonstrating depth and holistic understanding by quoting credible research, policy milestones, and industry metrics.',
      keyAspects: [
        'Referencing credible stats, government reports, or case studies',
        'Awareness of macroeconomic trends and tech advancements',
        'Multifaceted analysis (Social, Economic, and Global implications)',
        'Avoiding vague generalities and unverified hearsay',
      ],
      evaluatorFocus: 'Are statements substantiated by verifiable facts or merely emotional conjecture?',
    },
    {
      id: 'listening',
      title: 'Listening Skills',
      subtitle: "Acknowledging Others' Points",
      weight: '15% Weightage',
      icon: Users,
      description: 'Attentive, active listening that enables you to build upon peers’ viewpoints and construct synergistic conclusions.',
      keyAspects: [
        'Taking brief mental or scratchpad notes while others speak',
        'Validating valid viewpoints before presenting counterpoints',
        'Paraphrasing peers accurately ("As Rahul pointed out regarding cost...")',
        'Refraining from interrupting or displaying impatient gestures',
      ],
      evaluatorFocus: 'Does the speaker absorb what others say or simply rehearse their own next speech?',
    },
    {
      id: 'body_language',
      title: 'Body Language',
      subtitle: 'Eye Contact, Posture & Gestures',
      weight: '10% Weightage',
      icon: Eye,
      description: 'Non-verbal cues projecting poise, mutual respect, composure under pressure, and genuine approachability.',
      keyAspects: [
        'Maintaining 180° panoramic eye contact with all participants',
        'Upright, receptive posture leaning slightly forward',
        'Open-palm hand gestures and calm facial expressions',
        'Avoiding defensive postures (crossed arms, pen-clicking, frowning)',
      ],
      evaluatorFocus: 'Does non-verbal demeanor signal calm confidence, openness, or defensiveness?',
    },
    {
      id: 'team_spirit',
      title: 'Team Spirit & Collaboration',
      subtitle: 'Building Ideas, Not Dominating',
      weight: '10% Weightage',
      icon: ThumbsUp,
      description: 'Prioritizing group output over individual ego; synthesizing fragmented opinions into viable common ground.',
      keyAspects: [
        'Building upon teammate ideas using "Yes, and..." momentum',
        'Respectful disagreement ("I see your perspective, however...")',
        'Ensuring equal distribution of speaking opportunities',
        'Displaying genuine humility and collaborative sportsmanship',
      ],
      evaluatorFocus: 'Can this candidate thrive in cross-functional engineering and product teams?',
    },
  ];

  // Current Trending GD Topics (2024-2025)
  const gdTopics: GDTopic[] = [
    // Technology
    {
      id: 'tech-1',
      title: 'AI Replacing Jobs: Threat or Inevitable Evolution?',
      category: 'Technology',
      frequency: 'High Frequency',
      summary: 'Evaluating the impact of generative AI on entry-level software, content, and operations roles versus the birth of new prompt engineering and oversight professions.',
      pointsFor: [
        'Generative AI automates repetitive boilerplate code, customer support, and administrative workloads, enhancing efficiency.',
        'Historical precedent shows technological transitions (automobiles, computers) destroy legacy roles but create higher-value industries.',
        'Empowers solo developers and small teams to build software at enterprise scale with lower capital expenditure.',
      ],
      pointsAgainst: [
        'Disproportionately threatens white-collar entry-level roles, reducing hiring pipelines for fresh graduates.',
        'Pace of AI advancement may outstrip the retraining and upskilling bandwidth of traditional educational institutions.',
        'Socioeconomic concentration of wealth and IP in a handful of frontier tech giants.',
      ],
      frameworkTip: 'Structure your stance with the PREP rule: Acknowledge short-term dislocation, then emphasize the critical need for curriculum overhaul and adaptive problem solving.',
    },
    {
      id: 'tech-2',
      title: 'Data Privacy vs National Security',
      category: 'Technology',
      frequency: 'MNC Favorite',
      summary: 'Striking a constitutional and operational balance between end-to-end user encryption and law enforcement surveillance to counter cyber threats.',
      pointsFor: [
        'National security agencies require targeted metadata and threat intelligence to prevent terrorism and organized cyber warfare.',
        'Sovereignty mandates clear government oversight over foreign tech monopolies storing citizen biometric and financial records.',
      ],
      pointsAgainst: [
        'Backdoors in encryption protocols inherently compromise safety for innocent citizens, banking, and confidential trade secrets.',
        'Risk of unauthorized state surveillance, chilled dissent, and misuse without judicial warrant frameworks.',
      ],
      frameworkTip: 'Quote the landmark Puttaswamy verdict (Right to Privacy) and reference India’s Digital Personal Data Protection (DPDP) Act.',
    },
    {
      id: 'tech-3',
      title: "Social Media's Impact on Youth: Connection or Addiction?",
      category: 'Technology',
      frequency: 'Trending',
      summary: 'Examining dopamine-driven algorithmic loops, attention span contraction, and social comparison versus grassroots networking and creator economy monetization.',
      pointsFor: [
        'Democratized education, portfolio visibility, freelance client acquisition, and youth entrepreneurship via social channels.',
        'Provides peer support communities and global exposure for students in tier-2 and tier-3 college ecosystems.',
      ],
      pointsAgainst: [
        'Short-form vertical video feeds are clinically correlated with reduced attention spans, sleep deficits, and anxiety.',
        'Algorithmic rabbit holes promote radicalization, cyberbullying, and synthetic perfection standards.',
      ],
      frameworkTip: 'Offer a balanced remedy: algorithmic accountability, digital well-being features, and digital hygiene curriculum in universities.',
    },
    {
      id: 'tech-4',
      title: '5G and Digital India: Revolutionizing Industry & Rural Reach',
      category: 'Technology',
      frequency: 'Trending',
      summary: 'Assessing how hyper-low latency 5G rollouts enable smart agriculture, tele-medicine, robotic manufacturing, and remote university education across India.',
      pointsFor: [
        'Enables high-resolution remote healthcare diagnostics and virtual specialized surgeries in rural district hospitals.',
        'Supports IoT-driven smart agriculture (automated irrigation, drone soil analysis) and smart power grids.',
      ],
      pointsAgainst: [
        'High capital expenditure for telecom infrastructure may widen the rural-urban accessibility divide if fiberization lags.',
        'Device affordability hurdles for bottom-of-the-pyramid rural households.',
      ],
      frameworkTip: 'Cite India’s record-breaking 5G rollout speed and the integration of indigenous telecom stacks.',
    },
    {
      id: 'tech-5',
      title: 'Cryptocurrency Regulation: Innovation vs Financial Stability',
      category: 'Technology',
      frequency: 'MNC Favorite',
      summary: 'Analyzing the dilemma between embracing decentralized blockchain finance and shielding retail investors from volatility, tax evasion, and illicit transactions.',
      pointsFor: [
        'Underlying blockchain technology eliminates cross-border remittance overheads and enables smart contracts for supply chains.',
        'Institutional adoption can position India as a global Web3 innovation hub if supported by predictable regulatory guidelines.',
      ],
      pointsAgainst: [
        'Extreme volatility, speculative bubbles, and lack of sovereign asset backing risk retail savings.',
        'Potential misuse in illicit illicit money laundering and challenges posed to central bank monetary sovereignty.',
      ],
      frameworkTip: 'Differentiate clearly between speculative cryptocurrencies and sovereign Central Bank Digital Currencies (CBDC / e-Rupee).',
    },

    // Economy & Business
    {
      id: 'eco-1',
      title: 'Startup India vs Job India: Entrepreneurship vs Corporate Stability',
      category: 'Economy & Business',
      frequency: 'High Frequency',
      summary: 'Debating whether fresh graduates should chase startup ventures and unicorn building or seek established corporate career paths.',
      pointsFor: [
        'Startups generate job multipliers, domestic intellectual property, and inject dynamic competition into stagnant legacy sectors.',
        'Young founders gain steep learning curves across sales, product, and leadership early in their careers.',
      ],
      pointsAgainst: [
        'Over 90% of early-stage startups fail within 3 years, leading to emotional burnout and financial vulnerability.',
        'Stable core corporate jobs provide systematic mentorship, structured work-life balance, and reliable family safety nets.',
      ],
      frameworkTip: 'Synthesize the view: Encourage students to spend 2-3 years building foundational execution skills in stable enterprises before founding or joining early ventures.',
    },
    {
      id: 'eco-2',
      title: 'Make in India Success: Reality or Work-in-Progress?',
      category: 'Economy & Business',
      frequency: 'Trending',
      summary: 'Evaluating the tangible outcomes of Production Linked Incentive (PLI) schemes in smartphone exports, defense indigenous manufacturing, and supply chain shifts.',
      pointsFor: [
        'Record mobile phone exports (e.g., Apple manufacturing expansion) and indigenous defense hardware indigenization.',
        'Reduces reliance on hostile global import corridors while creating direct factory manufacturing jobs.',
      ],
      pointsAgainst: [
        'Manufacturing as a percentage of total GDP has remained around 14-16%, falling short of the initial 25% target.',
        'High logistics costs, land acquisition hurdles, and regulatory compliance burdens continue to hinder small MSMEs.',
      ],
      frameworkTip: 'Highlight the difference between assembly-level manufacturing and deep-tier semiconductor component fabrication.',
    },
    {
      id: 'eco-3',
      title: 'Gig Economy Future: Flexibility vs Worker Protections',
      category: 'Economy & Business',
      frequency: 'MNC Favorite',
      summary: 'Examining the rapidly scaling on-demand workforce (delivery, ride-hailing, task apps), zero-hour contracts, and social safety net deficits.',
      pointsFor: [
        'Offers flexible, barrier-free livelihood opportunities for millions of semi-skilled workers and college students seeking supplementary income.',
        'Drives unmatched consumer convenience and operational elasticity for modern platform businesses.',
      ],
      pointsAgainst: [
        'Lack of employer-funded health insurance, pension funds, minimum wage guarantees, and paid sick leave.',
        'Algorithmic ratings and dynamic pay cuts leave workers vulnerable to opaque algorithmic management.',
      ],
      frameworkTip: 'Reference pioneering state gig worker welfare legislations (e.g., Rajasthan Gig Workers Act) as a model for policy balance.',
    },
    {
      id: 'eco-4',
      title: 'UPI Revolution: India’s Global Fintech Blueprint',
      category: 'Economy & Business',
      frequency: 'High Frequency',
      summary: 'How Unified Payments Interface democratized peer-to-peer and merchant payments and set a global standard for digital public infrastructure (DPI).',
      pointsFor: [
        'Zero-fee consumer payments dismantled cash friction for micro-vendors and generated billions of monthly transactions.',
        'Enabled financial inclusion, credit scoring for street vendors, and created the "India Stack" adopted internationally (France, Singapore, UAE).',
      ],
      pointsAgainst: [
        'Dependence on third-party payment apps raises cybersecurity vulnerabilities and concentration risk.',
        'The question of long-term merchant MDR sustainability and zero-fee operational costs for commercial banks.',
      ],
      frameworkTip: 'Use this as a prime case study of public digital goods where the government provides open protocol rails while private enterprise innovates on apps.',
    },
    {
      id: 'eco-5',
      title: 'India as a $5 Trillion Economy: Milestones and Hurdles',
      category: 'Economy & Business',
      frequency: 'High Frequency',
      summary: 'Assessing key economic pillars: capex infrastructure spending, digital economy, and female workforce participation against inflation and unemployment hurdles.',
      pointsFor: [
        'India remains the fastest-growing major economy with robust domestic consumption, tax collections (GST), and high infrastructure capex.',
        'Demographic dividend provides the world’s largest young working-age population over the next two decades.',
      ],
      pointsAgainst: [
        'Jobless growth concerns: high GDP growth must translate into quality formal employment for millions entering the workforce annually.',
        'Low female labor force participation and persistent rural distress can dampen consumption velocity.',
      ],
      frameworkTip: 'Break down your argument across primary (agriculture), secondary (manufacturing), and tertiary (services) sectoral contributions.',
    },

    // Social Issues
    {
      id: 'soc-1',
      title: 'Education System Reform: NEP 2020 vs Ground Realities',
      category: 'Social Issues',
      frequency: 'High Frequency',
      summary: 'Analyzing the National Education Policy’s push for multidisciplinary degrees, mother-tongue primary instruction, and skill vocationalization.',
      pointsFor: [
        'Breaks rigid academic silos (e.g., studying computer science with music or humanities) and introduces flexible entry-exit degree points.',
        'Focuses on early childhood foundational numeracy and vocational skill internships from school level.',
      ],
      pointsAgainst: [
        'Glaring infrastructure disparity between premier central institutions and underfunded state universities.',
        'Teacher training, faculty shortages, and delayed curriculum modernization pose execution challenges.',
      ],
      frameworkTip: 'Advocate for industry-academia co-designed courses to bridge the graduate employability gap.',
    },
    {
      id: 'soc-2',
      title: 'Gender Equality in the Workplace: Beyond Tokenism',
      category: 'Social Issues',
      frequency: 'MNC Favorite',
      summary: 'Moving past diversity quotas to tackle the gender wage gap, maternity career penalties, boardroom representation, and safe work culture.',
      pointsFor: [
        'Studies consistently demonstrate that diverse leadership boards yield higher profitability, empathetic governance, and lower attrition.',
        'Progressive parental leave policies and hybrid work options help retain women across mid-management stages.',
      ],
      pointsAgainst: [
        'Persistent unconscious bias in performance appraisals and subtle glass ceilings for executive CXO positions.',
        'Safety concerns in late-night shifts and lack of accessible childcare infrastructure limit career continuity.',
      ],
      frameworkTip: 'Focus on concrete institutional actions: pay equity audits, sponsor-mentorship programs, and flexible return-to-work pipelines.',
    },
    {
      id: 'soc-3',
      title: 'Mental Health Awareness in Campus & Corporate Life',
      category: 'Social Issues',
      frequency: 'Trending',
      summary: 'Destigmatizing emotional burnout, anxiety, toxic performance pressures, and creating institutional wellness support systems.',
      pointsFor: [
        'Younger generations are actively talking about burnout, seeking professional counseling, and demanding humane workplace hours.',
        'Companies introducing Employee Assistance Programs (EAP) observe tangible gains in retention and innovation.',
      ],
      pointsAgainst: [
        'Social stigma remains severe in many traditional academic environments, viewing mental distress as personal weakness.',
        'Severe shortage of licensed psychiatric counselors per capita across Indian universities and tier-2 towns.',
      ],
      frameworkTip: 'Emphasize that mental well-being is an operational asset that enhances high-performance execution, not an indulgence.',
    },
    {
      id: 'soc-4',
      title: 'Rural vs Urban Divide: Bridging the Opportunity Chasm',
      category: 'Social Issues',
      frequency: 'High Frequency',
      summary: 'Examining disparities in healthcare, quality schooling, high-speed connectivity, and economic migration toward tier-1 metropolitan hubs.',
      pointsFor: [
        'Optical fiber expansion (BharatNet) and affordable 4G/5G enable rural youth to learn programming and work remotely.',
        'Micro-entrepreneurship through Self-Help Groups (SHGs) and agricultural tech startups are breathing capital into rural economies.',
      ],
      pointsAgainst: [
        'Super-specialty medical care and quality technical colleges remain overwhelmingly concentrated in mega-cities.',
        'Urban centers face severe overcrowding, housing crises, and infrastructure breakdown due to unchecked distress migration.',
      ],
      frameworkTip: 'Suggest decentralized regional economic hubs and satellite college campuses to decentralize development.',
    },
    {
      id: 'soc-5',
      title: 'Brain Drain: National Loss vs Global Soft Power',
      category: 'Social Issues',
      frequency: 'Trending',
      summary: 'Weighing the flight of premier Indian engineering, medical, and scientific graduates abroad against remittances and diplomatic soft power.',
      pointsFor: [
        'Indian-origin professionals leading global tech giants (Google, Microsoft, Adobe) creates immense diplomatic leverage and soft power.',
        'Remittances ($100B+ annually) significantly stabilize foreign exchange reserves and domestic household purchasing power.',
      ],
      pointsAgainst: [
        'Subsidized taxpayer funds invested in premier institutes (IITs/AIIMS) yield brain wealth capitalized by foreign economies.',
        'Deprives India’s domestic research labs, universities, and healthcare systems of elite institutional leadership.',
      ],
      frameworkTip: 'Highlight the emerging "reverse brain drain" trend where seasoned overseas tech leaders return to launch deep-tech startups in India.',
    },

    // Current Affairs
    {
      id: 'ca-1',
      title: "India's G20 Presidency: Strategic Diplomatic Impact",
      category: 'Current Affairs',
      frequency: 'High Frequency',
      summary: 'Evaluating the outcomes of New Delhi’s G20 summit: inclusion of the African Union, India-Middle East-Europe Economic Corridor (IMEC), and consensus building.',
      pointsFor: [
        'Successfully championed the Global South agenda and secured unanimous consensus amidst acute geopolitical polarization.',
        'Showcased India’s cultural heritage, infrastructure capabilities, and digital public goods across 60+ host cities.',
      ],
      pointsAgainst: [
        'Global trade corridor execution faces regional geopolitical disruptions in West Asia and trade route conflicts.',
        'Translating diplomatic communiqués into enforceable climate financing pledges remains challenging.',
      ],
      frameworkTip: 'Use this topic to demonstrate international relations literacy, strategic autonomy, and multilateral diplomacy awareness.',
    },
    {
      id: 'ca-2',
      title: 'Climate Change Action: Renewable Energy vs Industrial Growth',
      category: 'Current Affairs',
      frequency: 'Trending',
      summary: 'Navigating India’s commitments toward Net-Zero by 2070 and 500 GW non-fossil capacity while powering baseline industrial electricity needs.',
      pointsFor: [
        'Rapid scaling of solar, wind, and National Green Hydrogen Mission reduces long-term crude oil import bills.',
        'Attracts international green climate funds and drives domestic innovation in electric mobility (EVs) and battery storage.',
      ],
      pointsAgainst: [
        'Coal remains indispensable for 24/7 baseline grid stability; sudden phase-outs would trigger industrial blackouts.',
        'High capital transition costs and developed nations failing to meet their $100B annual climate financing obligations.',
      ],
      frameworkTip: 'Emphasize the concept of "Common but Differentiated Responsibilities" (CBDR) in global climate negotiations.',
    },
    {
      id: 'ca-3',
      title: 'Space Technology Advancements: ISRO & The Private Sector',
      category: 'Current Affairs',
      frequency: 'High Frequency',
      summary: 'Celebrating Chandrayaan-3 and Aditya-L1 while unlocking the commercial space ecosystem through IN-SPACe and private aerospace startups.',
      pointsFor: [
        'Frugal engineering excellence puts India in an elite league of space-faring nations at a fraction of Western budgets.',
        'Private launch vehicles (Skyroot, Agnikul) and satellite constellations position India for a major share of the $500B global space economy.',
      ],
      pointsAgainst: [
        'Public expenditure debates: critics occasionally argue that extreme poverty and primary healthcare deserve budgetary priority over deep-space missions.',
        'High technological risk, failure liabilities, and capital gestation periods in aerospace hardware.',
      ],
      frameworkTip: 'Counter public-welfare critiques by explaining how space technology directly powers cyclone warnings, crop monitoring, tele-education, and national border security.',
    },
    {
      id: 'ca-4',
      title: 'Digital Literacy Mission: Ensuring No Citizen Is Left Behind',
      category: 'Current Affairs',
      frequency: 'Trending',
      summary: 'Analyzing grassroots initiatives like PMGDISHA to empower senior citizens, rural women, and marginalized communities in using digital services safely.',
      pointsFor: [
        'Direct Benefit Transfer (DBT) via Jan Dhan-Aadhaar-Mobile (JAM) trinity plugged leakages in welfare subsidies.',
        'Empowers ordinary citizens to access land records, government certifications, and banking without middlemen extortion.',
      ],
      pointsAgainst: [
        'Cyber frauds, phishing, and biometric spoofing disproportionately prey upon digitally illiterate and elderly citizens.',
        'Language barriers persist on many state portal interfaces despite vernacular AI translation advances.',
      ],
      frameworkTip: 'Propose grassroots cyber-safety awareness drives led by National Service Scheme (NSS) and college student volunteers.',
    },

    // Abstract Topics
    {
      id: 'abs-1',
      title: 'Is Failure a Stepping Stone or a Warning Sign?',
      category: 'Abstract Topics',
      frequency: 'MNC Favorite',
      summary: 'Deconstructing failure: Is it indispensable feedback for iterative perfection, or an indicator of flawed strategy and lack of preparation?',
      pointsFor: [
        'In scientific inquiry and software development, failures provide high-entropy data that eliminates invalid hypotheses.',
        'Builds emotional resilience, humility, and agility; legendary products (e.g., Post-it notes, penicillin) emerged from botched experiments.',
      ],
      pointsAgainst: [
        'Repeated failures caused by negligence or refusal to course-correct are not stepping stones; they signify systemic failure.',
        'In critical domains (aviation, medical surgery, structural engineering), failure carries catastrophic, irreversible human costs.',
      ],
      frameworkTip: 'Distinguish between "productive failure" in low-stakes experimentation vs "careless failure" caused by lack of rigor.',
    },
    {
      id: 'abs-2',
      title: 'Quality vs Quantity: Striking the Modern Balance',
      category: 'Abstract Topics',
      frequency: 'High Frequency',
      summary: 'Exploring trade-offs in software development, content creation, education, and manufacturing: High craftsmanship vs high-velocity speed to market.',
      pointsFor: [
        'Supreme quality builds enduring brand loyalty, bulletproof security, and avoids compounding technical debt.',
        'Craftsmanship fosters deep mastery and pride in engineering work rather than burnout-inducing churn.',
      ],
      pointsAgainst: [
        'Over-indexing on perfection leads to analysis paralysis, missing critical market windows, and being outpaced by nimble competitors.',
        'High quantity provides statistical iterations; you need volume to discover what resonates with real-world users.',
      ],
      frameworkTip: 'Introduce the concept of Minimum Viable Product (MVP): Deliver baseline quality quickly, then iterate based on customer feedback loops.',
    },
    {
      id: 'abs-3',
      title: 'Is AI a Threat to Humanity or Our Greatest Opportunity?',
      category: 'Abstract Topics',
      frequency: 'High Frequency',
      summary: 'Existential and philosophical debate: Will artificial general intelligence subjugate human agency, or unlock cures for climate, cancer, and cosmic mysteries?',
      pointsFor: [
        'AI acceleration could solve protein folding (AlphaFold), reverse-engineer nuclear fusion, and personalize medicine for incurable diseases.',
        'Frees humanity from soul-crushing drudgery to focus on artistic, philosophical, and relational pursuits.',
      ],
      pointsAgainst: [
        'Alignment problem: autonomous weapon systems, deepfake-driven societal destabilization, and concentration of superhuman decision power.',
        'Erosion of critical cognitive faculties if humanity becomes intellectually dependent on predictive automated brains.',
      ],
      frameworkTip: 'Quote historical transitions (electricity, nuclear energy): technology is an amplifier of human intent; the solution lies in ethical containment and international treaties.',
    },
  ];

  // Self assessment checklist data
  const checklistItems: ChecklistItem[] = [
    {
      id: 'c1',
      category: 'Initiation & Opening',
      text: 'Did I frame the topic definition clearly if I initiated?',
      detail: 'Avoid jumping straight into heated arguments; anchor the group with clear context and defined scope.',
    },
    {
      id: 'c2',
      category: 'Initiation & Opening',
      text: 'Did I refrain from rushing in blindly just to be the first speaker?',
      detail: 'A chaotic opening damages your score. If not 100% prepared, listening for 30 seconds and speaking second is far smarter.',
    },
    {
      id: 'c3',
      category: 'Content & Logic',
      text: 'Did I back at least 2 points with verifiable facts or examples?',
      detail: 'Evaluators reward data-driven logic over emotional rhetoric or generic statements.',
    },
    {
      id: 'c4',
      category: 'Content & Logic',
      text: 'Did I view the topic from multiple stakeholder perspectives (Social/Economic/Tech)?',
      detail: 'Demonstrating 360-degree vision shows mature problem-solving suitable for leadership roles.',
    },
    {
      id: 'c5',
      category: 'Active Listening & Collaboration',
      text: 'Did I listen actively and refrain from interrupting others mid-sentence?',
      detail: 'Interrupting immediately flags poor teamwork. Wait for a natural breath pause before entering.',
    },
    {
      id: 'c6',
      category: 'Active Listening & Collaboration',
      text: 'Did I bridge or build upon a peer’s point by mentioning their name or argument?',
      detail: 'Phases like "Building on the valid point made by Ananya..." prove active listening and earn major team points.',
    },
    {
      id: 'c7',
      category: 'Active Listening & Collaboration',
      text: 'Did I encourage a quiet participant or de-escalate tension when arguments heated up?',
      detail: 'Shows corporate maturity, emotional intelligence, and natural leadership under pressure.',
    },
    {
      id: 'c8',
      category: 'Delivery & Body Language',
      text: 'Did I maintain 180° eye contact across all candidates rather than staring at the evaluator?',
      detail: 'Evaluators intentionally avoid eye contact to test if you address the group or play to the gallery.',
    },
    {
      id: 'c9',
      category: 'Delivery & Body Language',
      text: 'Was my vocal tone composed, audible, and free of aggressive shouting?',
      detail: 'Firmness comes from argument strength, not decibel levels. Maintain calm poise throughout.',
    },
    {
      id: 'c10',
      category: 'Conclusion & Summary',
      text: 'Did I contribute to a balanced synthesis of opinions toward the conclusion?',
      detail: 'Summaries must be impartial, capturing both sides of the coin without imposing personal bias.',
    },
  ];

  const handleToggleCheck = (id: string) => {
    setCheckedItems((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handleCheckAll = () => {
    const allChecked: Record<string, boolean> = {};
    checklistItems.forEach((item) => {
      allChecked[item.id] = true;
    });
    setCheckedItems(allChecked);
  };

  const handleResetChecklist = () => {
    setCheckedItems({});
  };

  const completedCount = Object.values(checkedItems).filter(Boolean).length;
  const scorePercentage = Math.round((completedCount / checklistItems.length) * 100);

  // Filter topics
  const filteredTopics = gdTopics.filter((topic) => {
    const matchesCategory = selectedCategory === 'All' || topic.category === selectedCategory;
    const matchesSearch =
      topic.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      topic.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
      topic.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const categories = ['All', 'Technology', 'Economy & Business', 'Social Issues', 'Current Affairs', 'Abstract Topics'];

  const handleCopyTopic = (title: string) => {
    navigator.clipboard.writeText(title);
    setCopiedTopic(title);
    toast.success('GD Topic copied to clipboard!');
    setTimeout(() => setCopiedTopic(null), 2500);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 pb-16">
      {/* Top Navigation & Breadcrumb */}
      <div className="bg-white border-b border-slate-200 sticky top-0 z-20 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between">
          <Link
            to="/placements"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:text-emerald-800 transition-colors bg-emerald-50 hover:bg-emerald-100/80 px-3 py-1.5 rounded-lg border border-emerald-200"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Back to Placements</span>
          </Link>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              Campus360 Placement Prep
            </span>
          </div>
        </div>
      </div>

      {/* Hero Header Section */}
      <div className="relative bg-gradient-to-br from-emerald-900 via-emerald-800 to-teal-900 text-white overflow-hidden shadow-lg">
        {/* Subtle decorative background circles */}
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 -mb-20 w-72 h-72 rounded-full bg-teal-400/10 blur-2xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-emerald-700/60 border border-emerald-500/30 text-emerald-200 text-xs font-medium tracking-wide uppercase">
                <Award className="w-3.5 h-3.5 text-emerald-400" />
                Campus Recruitment Training Series
              </div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-tight">
                Group Discussion Preparation
              </h1>
              <p className="text-base sm:text-lg text-emerald-100/90 max-w-2xl leading-relaxed">
                Develop communication, leadership, and critical thinking skills. Master the exact evaluation rubrics used by top tier tech MNCs, consulting firms, and Fortune 500 recruiters.
              </p>

              {/* Quick Summary Highlights */}
              <div className="pt-2 grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-3xl">
                <div className="bg-emerald-950/40 border border-emerald-700/40 rounded-xl p-3 backdrop-blur-xs">
                  <div className="text-emerald-300 font-bold text-xl">6 Pillars</div>
                  <div className="text-emerald-200/80 text-xs">Evaluation Rubric</div>
                </div>
                <div className="bg-emerald-950/40 border border-emerald-700/40 rounded-xl p-3 backdrop-blur-xs">
                  <div className="text-emerald-300 font-bold text-xl">20+ Topics</div>
                  <div className="text-emerald-200/80 text-xs">2024-2025 Trends</div>
                </div>
                <div className="bg-emerald-950/40 border border-emerald-700/40 rounded-xl p-3 backdrop-blur-xs">
                  <div className="text-emerald-300 font-bold text-xl">10 Rules</div>
                  <div className="text-emerald-200/80 text-xs">Do's & Don'ts</div>
                </div>
                <div className="bg-emerald-950/40 border border-emerald-700/40 rounded-xl p-3 backdrop-blur-xs">
                  <div className="text-emerald-300 font-bold text-xl">Interactive</div>
                  <div className="text-emerald-200/80 text-xs">Self Assessment</div>
                </div>
              </div>
            </div>

            {/* Quick Practice Timer Card */}
            <div className="lg:col-span-4 bg-white/10 backdrop-blur-md rounded-2xl p-5 border border-white/15 text-white shadow-xl">
              <div className="flex items-center justify-between pb-3 border-b border-white/15">
                <div className="flex items-center gap-2">
                  <Clock className="w-5 h-5 text-emerald-300" />
                  <span className="font-semibold text-sm">GD Mock Session Timer</span>
                </div>
                <span className="text-xs bg-emerald-500/30 text-emerald-200 px-2 py-0.5 rounded-full border border-emerald-400/20">
                  Live Tool
                </span>
              </div>

              <div className="py-5 text-center">
                <div className="text-4xl sm:text-5xl font-mono font-bold tracking-wider text-emerald-300">
                  {formatTime(timerSeconds)}
                </div>
                <p className="text-xs text-emerald-200/80 mt-1">
                  Standard GD time slot: 10 - 15 minutes
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 mb-3">
                <button
                  type="button"
                  onClick={() => handleTimerReset(600)}
                  className={`text-xs py-1.5 rounded-lg border font-medium transition-colors ${
                    initialDuration === 600
                      ? 'bg-emerald-500 text-white border-emerald-400'
                      : 'bg-white/5 border-white/10 hover:bg-white/15 text-emerald-100'
                  }`}
                >
                  10 Min Round
                </button>
                <button
                  type="button"
                  onClick={() => handleTimerReset(900)}
                  className={`text-xs py-1.5 rounded-lg border font-medium transition-colors ${
                    initialDuration === 900
                      ? 'bg-emerald-500 text-white border-emerald-400'
                      : 'bg-white/5 border-white/10 hover:bg-white/15 text-emerald-100'
                  }`}
                >
                  15 Min Round
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsTimerRunning(!isTimerRunning)}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-bold text-sm flex items-center justify-center gap-2 shadow-md transition-all active:scale-98"
                >
                  {isTimerRunning ? (
                    <>
                      <Pause className="w-4 h-4 fill-emerald-950" />
                      Pause Timer
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4 fill-emerald-950" />
                      Start Mock GD
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => handleTimerReset(initialDuration)}
                  title="Reset Timer"
                  className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/15 transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Layout */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 relative z-10 space-y-12">
        {/* Department Banner */}
        <DepartmentBanner sectionName="placements" />

        {/* Section 1: GD Evaluation Criteria Section */}
        <section className="bg-white rounded-2xl shadow-sm border border-slate-200/90 p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 mb-6 border-b border-slate-100 gap-2">
            <div>
              <div className="flex items-center gap-2">
                <div className="p-2 bg-emerald-100 text-emerald-800 rounded-lg">
                  <Award className="w-5 h-5 text-emerald-700" />
                </div>
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
                    GD Evaluation Criteria
                  </h2>
                  <p className="text-sm text-slate-500">
                    What corporate panelists and placement assessors score you on
                  </p>
                </div>
              </div>
            </div>
            <span className="text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-full self-start sm:self-auto">
              Scored on 100-Point Scale
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {evaluationCriteria.map((item) => {
              const IconComponent = item.icon;
              return (
                <div
                  key={item.id}
                  className="rounded-xl border border-slate-200 bg-white hover:border-emerald-300 hover:shadow-md transition-all duration-200 p-5 flex flex-col justify-between group"
                >
                  <div>
                    <div className="flex items-start justify-between mb-3.5">
                      <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-700 group-hover:bg-emerald-600 group-hover:text-white transition-colors duration-200">
                        <IconComponent className="w-5 h-5" />
                      </div>
                      <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                        {item.weight}
                      </span>
                    </div>

                    <h3 className="font-bold text-slate-900 text-base mb-0.5 group-hover:text-emerald-700 transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-xs font-medium text-emerald-600 mb-2.5">
                      {item.subtitle}
                    </p>

                    <p className="text-xs text-slate-600 leading-relaxed mb-4">
                      {item.description}
                    </p>

                    <div className="space-y-1.5 pt-2 border-t border-slate-100">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                        Key Competencies:
                      </span>
                      {item.keyAspects.map((aspect, idx) => (
                        <div key={idx} className="flex items-start gap-1.5 text-xs text-slate-700">
                          <Check className="w-3.5 h-3.5 text-emerald-600 mt-0.5 shrink-0" />
                          <span>{aspect}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-dashed border-slate-200 bg-slate-50/70 -mx-5 -mb-5 px-5 py-3 rounded-b-xl">
                    <span className="text-[11px] font-semibold text-slate-500 block mb-0.5">
                      Evaluator Lens:
                    </span>
                    <p className="text-xs italic text-slate-700 font-medium">
                      "{item.evaluatorFocus}"
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Section 2: Current Trending GD Topics (2024-2025) */}
        <section className="bg-white rounded-2xl shadow-sm border border-slate-200/90 p-6 sm:p-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 mb-6 border-b border-slate-100 gap-4">
            <div>
              <div className="flex items-center gap-2">
                <div className="p-2 bg-emerald-100 text-emerald-800 rounded-lg">
                  <Lightbulb className="w-5 h-5 text-emerald-700" />
                </div>
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
                    Current Trending GD Topics (2024–2025)
                  </h2>
                  <p className="text-sm text-slate-500">
                    Real, high-yield topics grouped by industry sector with pros, cons, and framework strategies
                  </p>
                </div>
              </div>
            </div>

            {/* Search Input */}
            <div className="relative w-full md:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="Search topics by keyword..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-6 scrollbar-thin">
            <span className="text-xs font-semibold text-slate-400 flex items-center gap-1 shrink-0 mr-1">
              <Filter className="w-3.5 h-3.5" /> Filter:
            </span>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`text-xs font-bold px-3.5 py-1.5 rounded-xl whitespace-nowrap transition-colors border cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-emerald-900 text-white border-emerald-900 shadow-xs font-black'
                    : 'bg-slate-100 text-slate-800 border-slate-300 hover:bg-slate-200 hover:text-slate-950'
                }`}
              >
                {cat}
                {cat === 'All'
                  ? ` (${gdTopics.length})`
                  : ` (${gdTopics.filter((t) => t.category === cat).length})`}
              </button>
            ))}
          </div>

          {/* Topics Grid / List */}
          {filteredTopics.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-3xl border border-dashed border-slate-300">
              <Lightbulb className="w-8 h-8 text-slate-400 mx-auto mb-2" />
              <p className="text-sm font-extrabold text-slate-900">No topics match your search criteria</p>
              <p className="text-xs text-slate-700 mt-1 font-medium">Try resetting the filter or changing your keywords</p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('All');
                  setSearchQuery('');
                }}
                className="mt-3 text-xs text-emerald-900 font-black hover:underline cursor-pointer"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredTopics.map((topic) => {
                const isExpanded = expandedTopicId === topic.id;
                return (
                  <div
                    key={topic.id}
                    className="border border-slate-200/90 rounded-3xl bg-white hover:border-emerald-500 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 overflow-hidden"
                  >
                    <div className="p-5 sm:p-6">
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex flex-wrap items-center gap-2 mb-2">
                            <span className="text-xs font-black px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-950 border border-emerald-300">
                              {topic.category}
                            </span>
                            <span
                              className={`text-xs font-black px-2.5 py-0.5 rounded-full border ${
                                topic.frequency === 'High Frequency'
                                  ? 'bg-amber-100 text-amber-950 border-amber-300'
                                  : topic.frequency === 'MNC Favorite'
                                  ? 'bg-purple-100 text-purple-950 border-purple-300'
                                  : 'bg-blue-100 text-blue-950 border-blue-300'
                              }`}
                            >
                              {topic.frequency}
                            </span>
                          </div>

                          <h3 className="text-base sm:text-lg font-black text-slate-900">
                            {topic.title}
                          </h3>
                          <p className="text-xs sm:text-sm text-slate-700 mt-1.5 leading-relaxed font-medium">
                            {topic.summary}
                          </p>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                          <button
                            type="button"
                            onClick={() => handleCopyTopic(topic.title)}
                            title="Copy Topic Title"
                            className="p-2.5 text-slate-700 hover:text-emerald-900 hover:bg-emerald-50 rounded-xl transition-colors border border-slate-300 cursor-pointer"
                          >
                            <Share2 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setExpandedTopicId(isExpanded ? null : topic.id)}
                            className="text-xs font-black px-4 py-2.5 bg-emerald-900 hover:bg-emerald-950 active:bg-black text-white rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
                          >
                            <span>{isExpanded ? 'Hide Talking Points' : 'View Talking Points'}</span>
                          </button>
                        </div>
                      </div>

                      {copiedTopic === topic.title && (
                        <div className="mt-2 text-xs text-emerald-950 bg-emerald-100 border border-emerald-300 px-2.5 py-1 rounded-xl inline-flex items-center gap-1 font-bold">
                          <Check className="w-3.5 h-3.5" /> Topic title copied to clipboard!
                        </div>
                      )}
                    </div>

                    {/* Expandable Breakdown Card */}
                    {isExpanded && (
                      <div className="bg-slate-50/80 border-t border-slate-200 p-4 sm:p-6 space-y-4 animate-in fade-in duration-150">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {/* Points For / Advantages */}
                          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
                            <div className="flex items-center gap-1.5 mb-2.5 text-xs font-bold uppercase tracking-wider text-emerald-700">
                              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                              <span>Key Arguments For / Opportunities</span>
                            </div>
                            <ul className="space-y-2">
                              {topic.pointsFor.map((pt, i) => (
                                <li key={i} className="text-xs text-slate-700 flex items-start gap-2">
                                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                                  <span>{pt}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          {/* Points Against / Challenges */}
                          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
                            <div className="flex items-center gap-1.5 mb-2.5 text-xs font-bold uppercase tracking-wider text-rose-700">
                              <XCircle className="w-4 h-4 text-rose-600" />
                              <span>Key Arguments Against / Vulnerabilities</span>
                            </div>
                            <ul className="space-y-2">
                              {topic.pointsAgainst.map((pt, i) => (
                                <li key={i} className="text-xs text-slate-700 flex items-start gap-2">
                                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-1.5 shrink-0" />
                                  <span>{pt}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>

                        {/* Evaluator Tip Box */}
                        <div className="bg-emerald-50/60 border border-emerald-200/80 rounded-xl p-3.5 text-xs text-slate-700 flex items-start gap-2.5">
                          <Lightbulb className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                          <div>
                            <span className="font-bold text-emerald-900">GD Winning Strategy Tip: </span>
                            {topic.frameworkTip}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Section 3: Do's and Don'ts Section */}
        <section className="bg-white rounded-2xl shadow-sm border border-slate-200/90 p-6 sm:p-8">
          <div className="flex items-center gap-2 pb-6 mb-6 border-b border-slate-100">
            <div className="p-2 bg-emerald-100 text-emerald-800 rounded-lg">
              <CheckCircle2 className="w-5 h-5 text-emerald-700" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
                Do's and Don'ts in a Group Discussion
              </h2>
              <p className="text-sm text-slate-500">
                Actionable etiquette guidelines to maximize your selection score and avoid elimination pitfalls
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* The DO's Column */}
            <div className="rounded-2xl border-2 border-emerald-500/30 bg-emerald-50/30 p-5 sm:p-6 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 mb-4 pb-3 border-b border-emerald-200">
                  <div className="p-1.5 bg-emerald-600 text-white rounded-lg">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-emerald-900">The DO's</h3>
                    <p className="text-xs text-emerald-700">Practices that score maximum points</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-start gap-3 bg-white p-3.5 rounded-xl border border-emerald-100 shadow-xs">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 mt-0.5 shrink-0" />
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">Enter with a smile & composed posture</h4>
                      <p className="text-xs text-slate-600 mt-0.5">
                        First impressions matter. Walk in calmly, greet the circle with a pleasant nod, and maintain an open seating posture.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 bg-white p-3.5 rounded-xl border border-emerald-100 shadow-xs">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 mt-0.5 shrink-0" />
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">Use data, verifiable facts & case studies</h4>
                      <p className="text-xs text-slate-600 mt-0.5">
                        Back arguments with numbers (e.g. GDP numbers, market surveys, historical precedents) rather than subjective feelings.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 bg-white p-3.5 rounded-xl border border-emerald-100 shadow-xs">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 mt-0.5 shrink-0" />
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">Acknowledge & build upon others' points</h4>
                      <p className="text-xs text-slate-600 mt-0.5">
                        Use collaborative bridges: <em>"I completely agree with Priyanshu’s point on supply chains, and to take that further..."</em>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 bg-white p-3.5 rounded-xl border border-emerald-100 shadow-xs">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 mt-0.5 shrink-0" />
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">Maintain inclusive 180° eye contact</h4>
                      <p className="text-xs text-slate-600 mt-0.5">
                        Look at all candidates across the semicircle. Do not fixate exclusively on the moderator or your immediate neighbor.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 bg-white p-3.5 rounded-xl border border-emerald-100 shadow-xs">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 mt-0.5 shrink-0" />
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">Conclude effectively with team consensus</h4>
                      <p className="text-xs text-slate-600 mt-0.5">
                        Synthesize both sides of the coin in a 40-second summary without inserting new personal biases.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-5 p-3 rounded-xl bg-emerald-100/70 border border-emerald-200 text-xs text-emerald-900 font-medium">
                💡 <strong>Golden Rule:</strong> Quality always beats quantity. 3 insightful, data-backed 30-second interventions carry far more weight than 5 minutes of rambling.
              </div>
            </div>

            {/* The DON'Ts Column */}
            <div className="rounded-2xl border-2 border-rose-500/30 bg-rose-50/30 p-5 sm:p-6 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 mb-4 pb-3 border-b border-rose-200">
                  <div className="p-1.5 bg-rose-600 text-white rounded-lg">
                    <XCircle className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-rose-950">The DON'Ts</h3>
                    <p className="text-xs text-rose-700">Mistakes that lead to immediate elimination</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-start gap-3 bg-white p-3.5 rounded-xl border border-rose-100 shadow-xs">
                    <XCircle className="w-5 h-5 text-rose-600 mt-0.5 shrink-0" />
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">Don't interrupt other speakers abruptly</h4>
                      <p className="text-xs text-slate-600 mt-0.5">
                        Cutting someone off mid-sentence signals hostility. Wait for a natural breath pause before stating your perspective.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 bg-white p-3.5 rounded-xl border border-rose-100 shadow-xs">
                    <XCircle className="w-5 h-5 text-rose-600 mt-0.5 shrink-0" />
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">Don't display aggression or shout</h4>
                      <p className="text-xs text-slate-600 mt-0.5">
                        A GD is a cooperative discussion, not a confrontational TV debate. Never raise your voice, point fingers, or thump tables.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 bg-white p-3.5 rounded-xl border border-rose-100 shadow-xs">
                    <XCircle className="w-5 h-5 text-rose-600 mt-0.5 shrink-0" />
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">Don't deviate into irrelevant tangents</h4>
                      <p className="text-xs text-slate-600 mt-0.5">
                        Keep strictly to the central premise. Avoid wandering into personal anecdotes or unrelated political disputes.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 bg-white p-3.5 rounded-xl border border-rose-100 shadow-xs">
                    <XCircle className="w-5 h-5 text-rose-600 mt-0.5 shrink-0" />
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">Don't use informal slang or colloquialisms</h4>
                      <p className="text-xs text-slate-600 mt-0.5">
                        Avoid casual fillers ("bro", "gonna", "ya know"). Maintain standard formal corporate English throughout.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 bg-white p-3.5 rounded-xl border border-rose-100 shadow-xs">
                    <XCircle className="w-5 h-5 text-rose-600 mt-0.5 shrink-0" />
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">Don't monopolize the discussion</h4>
                      <p className="text-xs text-slate-600 mt-0.5">
                        Speaking non-stop without yielding the floor demonstrates low emotional quotient (EQ) and lack of teamwork.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-5 p-3 rounded-xl bg-rose-100/70 border border-rose-200 text-xs text-rose-900 font-medium">
                ⚠️ <strong>Elimination Trap:</strong> Looking exclusively at the judges or asking them questions during the round is a guaranteed red flag. Treat the candidates as your sole audience.
              </div>
            </div>
          </div>
        </section>

        {/* Section 4: Mock GD Self-Assessment Checklist */}
        <section className="bg-white rounded-2xl shadow-sm border border-slate-200/90 p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 mb-6 border-b border-slate-100 gap-4">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-emerald-100 text-emerald-800 rounded-lg">
                <Brain className="w-5 h-5 text-emerald-700" />
              </div>
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
                  Mock GD Self-Assessment Checklist
                </h2>
                <p className="text-sm text-slate-500">
                  Mentally audit your performance right after each mock practice session
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 self-start sm:self-auto">
              <button
                type="button"
                onClick={handleCheckAll}
                className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 transition-colors"
              >
                Select All
              </button>
              <button
                type="button"
                onClick={handleResetChecklist}
                className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 transition-colors"
              >
                Reset
              </button>
            </div>
          </div>

          {/* Progress Tracker Card */}
          <div className="bg-gradient-to-r from-emerald-50 via-teal-50 to-emerald-50 border border-emerald-200 rounded-2xl p-5 mb-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-3">
              <div>
                <span className="text-xs font-bold text-emerald-800 uppercase tracking-wider block">
                  Readiness Scorecard
                </span>
                <div className="text-2xl font-black text-slate-900 mt-0.5">
                  {completedCount} of {checklistItems.length} Criteria Met ({scorePercentage}%)
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={`text-xs font-bold px-3 py-1 rounded-full border ${
                    scorePercentage >= 80
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : scorePercentage >= 50
                      ? 'bg-amber-100 text-amber-800 border-amber-300'
                      : 'bg-slate-200 text-slate-700 border-slate-300'
                  }`}
                >
                  {scorePercentage >= 80
                    ? '🎯 GD Master / Placement Ready!'
                    : scorePercentage >= 50
                    ? '⚡ Good Progress - Fine-tune Details'
                    : '🌱 Needs More Practice Rounds'}
                </span>
              </div>
            </div>

            {/* Visual Progress Bar */}
            <div className="w-full bg-emerald-200/60 rounded-full h-3 overflow-hidden">
              <div
                className="bg-emerald-600 h-3 rounded-full transition-all duration-500 ease-out"
                style={{ width: `${scorePercentage}%` }}
              />
            </div>
            <p className="text-xs text-slate-600 mt-2">
              Tip: Aim for at least 8 out of 10 checked competencies consistently in college mock GDs.
            </p>
          </div>

          {/* Interactive Items List */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {checklistItems.map((item) => {
              const isChecked = !!checkedItems[item.id];
              return (
                <div
                  key={item.id}
                  onClick={() => handleToggleCheck(item.id)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer flex items-start gap-3.5 select-none ${
                    isChecked
                      ? 'bg-emerald-50/60 border-emerald-300 shadow-xs'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div
                    className={`mt-0.5 w-5 h-5 rounded-md flex items-center justify-center shrink-0 border transition-colors ${
                      isChecked
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : 'border-slate-300 bg-white hover:border-emerald-400'
                    }`}
                  >
                    {isChecked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  </div>

                  <div className="flex-1">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 block mb-0.5">
                      {item.category}
                    </span>
                    <h4
                      className={`text-sm font-semibold transition-colors ${
                        isChecked ? 'text-slate-900' : 'text-slate-700'
                      }`}
                    >
                      {item.text}
                    </h4>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                      {item.detail}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Section 5: GD Practice Resources (Real External Links) */}
        <section className="bg-white rounded-2xl shadow-sm border border-slate-200/90 p-6 sm:p-8">
          <div className="flex items-center gap-2 pb-6 mb-6 border-b border-slate-100">
            <div className="p-2 bg-emerald-100 text-emerald-800 rounded-lg">
              <BookOpen className="w-5 h-5 text-emerald-700" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
                GD Practice Resources & Curated Portals
              </h2>
              <p className="text-sm text-slate-500">
                Verified high-quality video mock sessions, topic archives, and company-specific preparation guides
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* YouTube Channels Sub-section */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-800 uppercase tracking-wide">
                <Video className="w-4 h-4 text-emerald-600" />
                <span>Recommended YouTube Channels</span>
              </div>

              {/* TalentSprint */}
              <a
                href="https://www.youtube.com/@TalentSprint"
                target="_blank"
                rel="noopener noreferrer"
                className="group block p-4 rounded-xl border border-slate-200 hover:border-emerald-400 hover:shadow-md transition-all bg-white"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center font-bold text-sm shrink-0 border border-red-100">
                      YT
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 group-hover:text-emerald-700 transition-colors flex items-center gap-1.5">
                        TalentSprint Placement Prep
                        <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-600 transition-colors" />
                      </h4>
                      <p className="text-xs text-slate-500">youtube.com/@TalentSprint</p>
                    </div>
                  </div>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                    Mock Videos
                  </span>
                </div>
                <p className="text-xs text-slate-600 mt-2.5 leading-relaxed">
                  Real simulation mock group discussions with panel feedback, communication breakdown analysis, and live corporate GD recordings.
                </p>
              </a>

              {/* CareerRide */}
              <a
                href="https://www.youtube.com/@Careerride"
                target="_blank"
                rel="noopener noreferrer"
                className="group block p-4 rounded-xl border border-slate-200 hover:border-emerald-400 hover:shadow-md transition-all bg-white"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center font-bold text-sm shrink-0 border border-red-100">
                      YT
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 group-hover:text-emerald-700 transition-colors flex items-center gap-1.5">
                        CareerRide GD & Interview Tips
                        <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-600 transition-colors" />
                      </h4>
                      <p className="text-xs text-slate-500">youtube.com/@Careerride</p>
                    </div>
                  </div>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                    Topic Breakdown
                  </span>
                </div>
                <p className="text-xs text-slate-600 mt-2.5 leading-relaxed">
                  Concise 5-minute pros and cons breakdowns for current socio-economic and abstract topics, designed specifically for college placements.
                </p>
              </a>
            </div>

            {/* Articles & Portals Sub-section */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-800 uppercase tracking-wide">
                <BookOpen className="w-4 h-4 text-emerald-600" />
                <span>Authoritative Articles & Portals</span>
              </div>

              {/* GeeksforGeeks GD */}
              <a
                href="https://www.geeksforgeeks.org/group-discussion-gd-topics/"
                target="_blank"
                rel="noopener noreferrer"
                className="group block p-4 rounded-xl border border-slate-200 hover:border-emerald-400 hover:shadow-md transition-all bg-white"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold text-sm shrink-0 border border-emerald-200">
                      GFG
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 group-hover:text-emerald-700 transition-colors flex items-center gap-1.5">
                        GeeksforGeeks GD Topics
                        <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-600 transition-colors" />
                      </h4>
                      <p className="text-xs text-slate-500">geeksforgeeks.org/group-discussion-gd-topics/</p>
                    </div>
                  </div>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                    Engineering
                  </span>
                </div>
                <p className="text-xs text-slate-600 mt-2.5 leading-relaxed">
                  Extensive repository of technical, socio-political, and abstract GD topics tailored for tech campus recruitments (TCS, Infosys, Amazon).
                </p>
              </a>

              {/* PrepInsta GD */}
              <a
                href="https://prepinsta.com/group-discussion-topics/"
                target="_blank"
                rel="noopener noreferrer"
                className="group block p-4 rounded-xl border border-slate-200 hover:border-emerald-400 hover:shadow-md transition-all bg-white"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center font-bold text-sm shrink-0 border border-indigo-200">
                      PI
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 group-hover:text-emerald-700 transition-colors flex items-center gap-1.5">
                        PrepInsta Placement GD Archive
                        <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-600 transition-colors" />
                      </h4>
                      <p className="text-xs text-slate-500">prepinsta.com/group-discussion-topics/</p>
                    </div>
                  </div>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                    Company Specific
                  </span>
                </div>
                <p className="text-xs text-slate-600 mt-2.5 leading-relaxed">
                  Latest company-wise trending discussion topics with structured points for both favoring and opposing arguments.
                </p>
              </a>

              {/* MBAUniverse GD */}
              <a
                href="https://www.mbauniverse.com/group-discussion/topics"
                target="_blank"
                rel="noopener noreferrer"
                className="group block p-4 rounded-xl border border-slate-200 hover:border-emerald-400 hover:shadow-md transition-all bg-white"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center font-bold text-sm shrink-0 border border-amber-200">
                      MU
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 group-hover:text-emerald-700 transition-colors flex items-center gap-1.5">
                        MBAUniverse Management GD Guide
                        <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-600 transition-colors" />
                      </h4>
                      <p className="text-xs text-slate-500">mbauniverse.com/group-discussion/topics</p>
                    </div>
                  </div>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                    Business Case
                  </span>
                </div>
                <p className="text-xs text-slate-600 mt-2.5 leading-relaxed">
                  In-depth macroeconomic and policy case analysis curated by top B-school faculty and management consultants.
                </p>
              </a>
            </div>
          </div>
        </section>

        {/* Section 6: Proven GD Speaking Frameworks */}
        <section className="bg-gradient-to-r from-emerald-800 to-teal-900 rounded-2xl text-white p-6 sm:p-8 shadow-md">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center gap-2 mb-2">
              <span className="p-1.5 bg-emerald-500/20 text-emerald-300 rounded-lg border border-emerald-400/30">
                <Brain className="w-4 h-4" />
              </span>
              <h3 className="text-lg font-bold text-white">Structure Your Interventions with Proven Mental Models</h3>
            </div>
            <p className="text-xs sm:text-sm text-emerald-100/90 mb-6">
              When caught unprepared on an unfamiliar topic, avoid panic. Use these two battle-tested cognitive frameworks to immediately structure coherent 45-second points:
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* P.R.E.P Framework */}
              <div className="bg-white/10 backdrop-blur-sm border border-white/15 rounded-xl p-4 sm:p-5">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-bold text-base text-emerald-300">The P.R.E.P. Formula</h4>
                  <span className="text-[11px] bg-emerald-400/20 text-emerald-200 px-2 py-0.5 rounded-md font-semibold">
                    Best for 40-sec Interventions
                  </span>
                </div>
                <div className="space-y-2 text-xs text-emerald-50">
                  <p><strong className="text-white">P - Point:</strong> State your clear headline claim in one crisp sentence.</p>
                  <p><strong className="text-white">R - Reason:</strong> Explain the underlying logic or rationale.</p>
                  <p><strong className="text-white">E - Example:</strong> Provide a real-world case study, statistic, or analogy.</p>
                  <p><strong className="text-white">P - Point:</strong> Reiterate the takeaway and its consequence for the team.</p>
                </div>
              </div>

              {/* S.P.E.L.T Framework */}
              <div className="bg-white/10 backdrop-blur-sm border border-white/15 rounded-xl p-4 sm:p-5">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-bold text-base text-emerald-300">The S.P.E.L.T. Multi-Angle Lens</h4>
                  <span className="text-[11px] bg-emerald-400/20 text-emerald-200 px-2 py-0.5 rounded-md font-semibold">
                    Best for Abstract Topics
                  </span>
                </div>
                <div className="space-y-2 text-xs text-emerald-50">
                  <p><strong className="text-white">S - Social:</strong> How does it impact ordinary citizens, culture, or family life?</p>
                  <p><strong className="text-white">P - Political / Policy:</strong> Government regulation, national sovereignty, or law.</p>
                  <p><strong className="text-white">E - Economic:</strong> Financial cost, market employment, or commercial viability.</p>
                  <p><strong className="text-white">L / T - Legal & Tech:</strong> Technological innovation and constitutional boundaries.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

      </div>
    </div>
  );
}
