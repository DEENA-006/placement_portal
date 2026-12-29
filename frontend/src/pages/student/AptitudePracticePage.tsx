import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronLeft,
  ExternalLink,
  ArrowRight,
  Search,
  CheckCircle2,
  HelpCircle,
  Calculator,
  Brain,
  BookOpen,
  Building2,
  Sparkles,
  Award,
  Check,
  X,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Layers,
  TrendingUp,
  Target,
  FileText,
  Lightbulb,
  GraduationCap,
} from 'lucide-react';
import { DepartmentBanner } from '../../components/common/DepartmentBanner';
import { usePageMeta } from '../../components/common/PageMeta';
import toast from 'react-hot-toast';

interface TopicItem {
  id: string;
  name: string;
  category: 'Quantitative Aptitude' | 'Logical Reasoning' | 'Verbal Ability';
  difficulty: 'Easy' | 'Medium' | 'Hard';
  questionsCount: string;
  platformName: string;
  platformUrl: string;
  description: string;
}

interface CompanyPattern {
  name: string;
  code: string;
  badge: string;
  primaryFocus: string;
  quantitativeTopics: string[];
  logicalTopics: string[];
  verbalTopics: string[];
  patternSummary: string;
  examStructure: string;
  recommendedUrl: string;
  platformName: string;
  monogram?: string;
  gradient?: string;
  accentRim?: string;
}

interface PracticeQuestion {
  id: number;
  category: 'Quantitative' | 'Logical' | 'Verbal';
  topic: string;
  companyPattern: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  shortcutTip?: string;
}

const TOPICS_DATA: TopicItem[] = [
  // 1. Quantitative Aptitude (10 topics)
  {
    id: 'q-1',
    name: 'Number Systems',
    category: 'Quantitative Aptitude',
    difficulty: 'Medium',
    questionsCount: '180+ Questions',
    platformName: 'IndiaBIX Aptitude',
    platformUrl: 'https://www.indiabix.com/aptitude/questions-and-answers/',
    description: 'Divisibility rules, LCM & HCF, unit digit problems, remainders, and base systems.',
  },
  {
    id: 'q-2',
    name: 'Percentages',
    category: 'Quantitative Aptitude',
    difficulty: 'Easy',
    questionsCount: '240+ Questions',
    platformName: 'PrepInsta Aptitude',
    platformUrl: 'https://prepinsta.com/placement-papers/quantitative-aptitude/',
    description: 'Percentage change, population growth, successive percentages, and income-expenditure.',
  },
  {
    id: 'q-3',
    name: 'Profit & Loss',
    category: 'Quantitative Aptitude',
    difficulty: 'Medium',
    questionsCount: '165+ Questions',
    platformName: 'Sawaal',
    platformUrl: 'https://www.sawaal.com/aptitude-questions-and-answers/',
    description: 'Cost price, marked price, discounts, dishonest dealer tricks, and successive discounts.',
  },
  {
    id: 'q-4',
    name: 'Time & Work',
    category: 'Quantitative Aptitude',
    difficulty: 'Hard',
    questionsCount: '210+ Questions',
    platformName: 'GeeksforGeeks Aptitude',
    platformUrl: 'https://www.geeksforgeeks.org/aptitude-gq/',
    description: 'Efficiency models, alternate days, pipes & cisterns, work-and-wages problems.',
  },
  {
    id: 'q-5',
    name: 'Time Speed Distance',
    category: 'Quantitative Aptitude',
    difficulty: 'Hard',
    questionsCount: '195+ Questions',
    platformName: 'IndiaBIX Aptitude',
    platformUrl: 'https://www.indiabix.com/aptitude/questions-and-answers/',
    description: 'Relative speed, trains crossing platforms/poles, boats & streams, circular tracks.',
  },
  {
    id: 'q-6',
    name: 'Averages',
    category: 'Quantitative Aptitude',
    difficulty: 'Easy',
    questionsCount: '150+ Questions',
    platformName: 'Sawaal',
    platformUrl: 'https://www.sawaal.com/aptitude-questions-and-answers/',
    description: 'Weighted averages, replacement techniques, batting/bowling averages, age averages.',
  },
  {
    id: 'q-7',
    name: 'Ratio & Proportion',
    category: 'Quantitative Aptitude',
    difficulty: 'Easy',
    questionsCount: '175+ Questions',
    platformName: 'PrepInsta Aptitude',
    platformUrl: 'https://prepinsta.com/placement-papers/quantitative-aptitude/',
    description: 'Compound ratios, mean proportional, mixtures & alligation, division of sums.',
  },
  {
    id: 'q-8',
    name: 'Simple & Compound Interest',
    category: 'Quantitative Aptitude',
    difficulty: 'Medium',
    questionsCount: '160+ Questions',
    platformName: 'IndiaBIX Aptitude',
    platformUrl: 'https://www.indiabix.com/aptitude/questions-and-answers/',
    description: 'SI and CI formulas, compounding half-yearly/quarterly, difference between CI & SI.',
  },
  {
    id: 'q-9',
    name: 'Permutations & Combinations',
    category: 'Quantitative Aptitude',
    difficulty: 'Hard',
    questionsCount: '140+ Questions',
    platformName: 'GeeksforGeeks Aptitude',
    platformUrl: 'https://www.geeksforgeeks.org/aptitude-gq/',
    description: 'Arrangements with restrictions, word formations, handshakes, circular permutations.',
  },
  {
    id: 'q-10',
    name: 'Probability',
    category: 'Quantitative Aptitude',
    difficulty: 'Hard',
    questionsCount: '155+ Questions',
    platformName: 'IndiaBIX Aptitude',
    platformUrl: 'https://www.indiabix.com/aptitude/questions-and-answers/',
    description: 'Coins, dice, cards, ball selections, conditional probability, independent events.',
  },

  // 2. Logical Reasoning (9 topics)
  {
    id: 'l-1',
    name: 'Blood Relations',
    category: 'Logical Reasoning',
    difficulty: 'Medium',
    questionsCount: '170+ Questions',
    platformName: 'IndiaBIX Logical',
    platformUrl: 'https://www.indiabix.com/logical-reasoning/questions-and-answers/',
    description: 'Family tree diagrams, coded blood relations, pointing to portraits, generation steps.',
  },
  {
    id: 'l-2',
    name: 'Coding-Decoding',
    category: 'Logical Reasoning',
    difficulty: 'Easy',
    questionsCount: '250+ Questions',
    platformName: 'PrepInsta (TCS Specific)',
    platformUrl: 'https://prepinsta.com/tcs-placement-papers/',
    description: 'Letter shifting, number substitution, matrix coding, conditional coding patterns.',
  },
  {
    id: 'l-3',
    name: 'Seating Arrangement',
    category: 'Logical Reasoning',
    difficulty: 'Hard',
    questionsCount: '185+ Questions',
    platformName: 'IndiaBIX Logical',
    platformUrl: 'https://www.indiabix.com/logical-reasoning/questions-and-answers/',
    description: 'Linear facing north/south, circular facing centre/outside, double parallel rows.',
  },
  {
    id: 'l-4',
    name: 'Syllogisms',
    category: 'Logical Reasoning',
    difficulty: 'Medium',
    questionsCount: '190+ Questions',
    platformName: 'IndiaBIX Logical',
    platformUrl: 'https://www.indiabix.com/logical-reasoning/questions-and-answers/',
    description: 'Venn diagrams, "All / Some / None / Only a few" logic, possibility conclusions.',
  },
  {
    id: 'l-5',
    name: 'Data Sufficiency',
    category: 'Logical Reasoning',
    difficulty: 'Hard',
    questionsCount: '135+ Questions',
    platformName: 'GeeksforGeeks Aptitude',
    platformUrl: 'https://www.geeksforgeeks.org/aptitude-gq/',
    description: 'Determining if statement 1, 2, or both together are sufficient to answer without solving.',
  },
  {
    id: 'l-6',
    name: 'Puzzles',
    category: 'Logical Reasoning',
    difficulty: 'Hard',
    questionsCount: '220+ Questions',
    platformName: 'Fresherslive',
    platformUrl: 'https://www.fresherslive.com/placement-papers',
    description: 'Floor puzzles, box schedules, day/month matrix matching, cryptarithmetic problems.',
  },
  {
    id: 'l-7',
    name: 'Series Completion',
    category: 'Logical Reasoning',
    difficulty: 'Easy',
    questionsCount: '215+ Questions',
    platformName: 'IndiaBIX Logical',
    platformUrl: 'https://www.indiabix.com/logical-reasoning/questions-and-answers/',
    description: 'Arithmetic progressions, geometric series, alternate series, alphanumeric sequences.',
  },
  {
    id: 'l-8',
    name: 'Analogies',
    category: 'Logical Reasoning',
    difficulty: 'Easy',
    questionsCount: '160+ Questions',
    platformName: 'IndiaBIX Logical',
    platformUrl: 'https://www.indiabix.com/logical-reasoning/questions-and-answers/',
    description: 'Word analogies, numerical relationships, classification, symbol analogies.',
  },
  {
    id: 'l-9',
    name: 'Direction Sense',
    category: 'Logical Reasoning',
    difficulty: 'Easy',
    questionsCount: '145+ Questions',
    platformName: 'Sawaal',
    platformUrl: 'https://www.sawaal.com/aptitude-questions-and-answers/',
    description: 'Cardinal directions, shadow at sunrise/sunset, turns and Pythagoras distance.',
  },

  // 3. Verbal Ability (6 topics)
  {
    id: 'v-1',
    name: 'Reading Comprehension',
    category: 'Verbal Ability',
    difficulty: 'Hard',
    questionsCount: '150+ Questions',
    platformName: 'IndiaBIX Verbal',
    platformUrl: 'https://www.indiabix.com/verbal-ability/questions-and-answers/',
    description: 'Passage central idea, tone of author, inference questions, contextual vocabulary.',
  },
  {
    id: 'v-2',
    name: 'Sentence Correction',
    category: 'Verbal Ability',
    difficulty: 'Medium',
    questionsCount: '230+ Questions',
    platformName: 'IndiaBIX Verbal',
    platformUrl: 'https://www.indiabix.com/verbal-ability/questions-and-answers/',
    description: 'Subject-verb agreement, modifiers, parallel structure, tense consistency.',
  },
  {
    id: 'v-3',
    name: 'Para Jumbles',
    category: 'Verbal Ability',
    difficulty: 'Hard',
    questionsCount: '140+ Questions',
    platformName: 'Fresherslive',
    platformUrl: 'https://www.fresherslive.com/placement-papers',
    description: 'Sentence rearrangement, finding opening/closing sentences, transition word cues.',
  },
  {
    id: 'v-4',
    name: 'Synonyms/Antonyms',
    category: 'Verbal Ability',
    difficulty: 'Easy',
    questionsCount: '350+ Questions',
    platformName: 'IndiaBIX Verbal',
    platformUrl: 'https://www.indiabix.com/verbal-ability/questions-and-answers/',
    description: 'High-frequency GRE/Placement word lists, contextual word meanings, root words.',
  },
  {
    id: 'v-5',
    name: 'Fill in the Blanks',
    category: 'Verbal Ability',
    difficulty: 'Easy',
    questionsCount: '205+ Questions',
    platformName: 'Sawaal',
    platformUrl: 'https://www.sawaal.com/aptitude-questions-and-answers/',
    description: 'Single and double blank sentences testing precise vocabulary, prepositions & collocations.',
  },
  {
    id: 'v-6',
    name: 'Idioms & Phrases',
    category: 'Verbal Ability',
    difficulty: 'Medium',
    questionsCount: '180+ Questions',
    platformName: 'IndiaBIX Verbal',
    platformUrl: 'https://www.indiabix.com/verbal-ability/questions-and-answers/',
    description: 'Common corporate English idioms, phrasal verbs, metaphorical usage in business contexts.',
  },
];

const EXTERNAL_PLATFORMS = [
  {
    name: 'IndiaBIX Aptitude',
    tag: 'Highest Question Bank',
    tagBg: 'bg-emerald-100 text-emerald-950 border-emerald-300',
    monogram: 'IB',
    gradient: 'from-emerald-700 to-teal-800',
    accentRim: 'from-emerald-500 to-teal-600',
    stat: '12,000+ Solved Formulas & MCQs',
    url: 'https://www.indiabix.com/aptitude/questions-and-answers/',
    domain: 'Quantitative Aptitude',
    desc: 'Exhaustive formulas, step-by-step arithmetic derivations, and active peer discussion boards.',
  },
  {
    name: 'IndiaBIX Logical',
    tag: 'Standard Reasoning',
    tagBg: 'bg-indigo-100 text-indigo-950 border-indigo-300',
    monogram: 'LR',
    gradient: 'from-indigo-700 to-blue-800',
    accentRim: 'from-indigo-500 to-blue-600',
    stat: 'Deduction & Syllogism Drills',
    url: 'https://www.indiabix.com/logical-reasoning/questions-and-answers/',
    domain: 'Logical Reasoning',
    desc: 'Structured logical deduction, syllogisms, blood relations, and seating puzzles.',
  },
  {
    name: 'IndiaBIX Verbal',
    tag: 'Grammar & Vocabulary',
    tagBg: 'bg-purple-100 text-purple-950 border-purple-300',
    monogram: 'VA',
    gradient: 'from-purple-700 to-violet-800',
    accentRim: 'from-purple-500 to-violet-600',
    stat: 'Corporate Vocabulary Tests',
    url: 'https://www.indiabix.com/verbal-ability/questions-and-answers/',
    domain: 'Verbal Ability',
    desc: 'Sentence completion, error spotting, reading comprehension, and antonym/synonym drills.',
  },
  {
    name: 'PrepInsta TCS Papers',
    tag: 'TCS NQT Specialist',
    tagBg: 'bg-amber-100 text-amber-950 border-amber-300',
    monogram: 'TCS',
    gradient: 'from-blue-700 to-indigo-800',
    accentRim: 'from-blue-500 to-indigo-600',
    stat: 'Actual TCS NQT Slot Papers',
    url: 'https://prepinsta.com/tcs-placement-papers/',
    domain: 'Company Specific',
    desc: 'Actual TCS NQT previous year papers, repeated question patterns, and exact scoring breakdown.',
  },
  {
    name: 'PrepInsta Aptitude',
    tag: 'Placement Focused',
    tagBg: 'bg-rose-100 text-rose-950 border-rose-300',
    monogram: 'PI',
    gradient: 'from-rose-700 to-red-800',
    accentRim: 'from-rose-500 to-red-600',
    stat: '20-Second Shortcut Math',
    url: 'https://prepinsta.com/placement-papers/quantitative-aptitude/',
    domain: 'Quants Practice',
    desc: 'Shortcuts, fast calculation tricks, and topic-wise diagnostic tests for IT services companies.',
  },
  {
    name: 'GeeksforGeeks Aptitude',
    tag: 'Engineering Benchmark',
    tagBg: 'bg-teal-100 text-teal-950 border-teal-300',
    monogram: 'GFG',
    gradient: 'from-teal-700 to-emerald-800',
    accentRim: 'from-teal-500 to-emerald-600',
    stat: 'Technical Aptitude & Puzzles',
    url: 'https://www.geeksforgeeks.org/aptitude-gq/',
    domain: 'Math & Logic',
    desc: 'High-quality technical aptitude, combinatorics, and analytical puzzles with clean solutions.',
  },
  {
    name: 'Fresherslive',
    tag: 'Model Exam Sets',
    tagBg: 'bg-sky-100 text-sky-950 border-sky-300',
    monogram: 'FL',
    gradient: 'from-sky-700 to-blue-800',
    accentRim: 'from-sky-500 to-blue-600',
    stat: 'Full Mock Test Formats',
    url: 'https://www.fresherslive.com/placement-papers',
    domain: 'Full Length Papers',
    desc: 'Curated company placement papers, mock test formats, and recent exam pattern changes.',
  },
  {
    name: 'Sawaal',
    tag: 'Quick Drills',
    tagBg: 'bg-emerald-100 text-emerald-950 border-emerald-300',
    monogram: 'SW',
    gradient: 'from-emerald-800 to-teal-900',
    accentRim: 'from-emerald-500 to-teal-600',
    stat: 'Instant Timed Speed Drills',
    url: 'https://www.sawaal.com/aptitude-questions-and-answers/',
    domain: 'Timed Tests',
    desc: 'Diverse question bank with instant answers for Averages, Interest, and Speed & Distance.',
  },
];

const COMPANY_PATTERNS: CompanyPattern[] = [
  {
    name: 'TCS (Tata Consultancy Services)',
    code: 'TCS',
    monogram: 'TCS',
    gradient: 'from-blue-700 to-indigo-800',
    accentRim: 'from-blue-500 to-indigo-600',
    badge: 'Mass Recruiter - NQT Pattern',
    primaryFocus: 'Quantitative (Number Series, Percentages), Logical (Coding-Decoding)',
    quantitativeTopics: ['Number Series & Systems', 'Percentages & Profit/Loss', 'Time, Speed & Work', 'Elementary Statistics'],
    logicalTopics: ['Coding-Decoding', 'Data Arrangements', 'Blood Relations', 'Venn Diagrams'],
    verbalTopics: ['Reading Comprehension', 'Sentence Correction'],
    patternSummary: 'Heavy emphasis on arithmetic speed, elementary statistics, and algebraic series. Coding-Decoding is tested in virtually every slot.',
    examStructure: 'Part of TCS NQT (National Qualifier Test) • 80 Questions • 120 Mins • No negative marking',
    recommendedUrl: 'https://prepinsta.com/tcs-placement-papers/',
    platformName: 'PrepInsta TCS Placement Papers',
  },
  {
    name: 'Infosys',
    code: 'INFY',
    monogram: 'INFY',
    gradient: 'from-sky-700 to-blue-800',
    accentRim: 'from-sky-500 to-blue-600',
    badge: 'SP & DSE Assessment',
    primaryFocus: 'Quantitative (Permutations, Probability), Logical (Puzzles)',
    quantitativeTopics: ['Permutations & Combinations', 'Probability', 'Data Interpretation', 'Algebra'],
    logicalTopics: ['Complex Puzzles', 'Cryptarithmetic', 'Seating Arrangement', 'Critical Reasoning'],
    verbalTopics: ['Sentence Completion', 'Para Jumbles'],
    patternSummary: 'Known for high-difficulty math puzzles and combinatorics. Strict sectional cutoffs require balanced time allocation.',
    examStructure: 'Sectional Cutoff Model • High difficulty • ~54 Questions • 100 Mins',
    recommendedUrl: 'https://prepinsta.com/placement-papers/quantitative-aptitude/',
    platformName: 'PrepInsta Quantitative Hub',
  },
  {
    name: 'Wipro',
    code: 'WIPRO',
    monogram: 'WIPRO',
    gradient: 'from-purple-700 to-indigo-800',
    accentRim: 'from-purple-500 to-indigo-600',
    badge: 'Elite National Talent Hunt',
    primaryFocus: 'All-round aptitude, Verbal emphasis',
    quantitativeTopics: ['Averages & Ratios', 'Percentages & Interest', 'Time & Work', 'Speed & Distance'],
    logicalTopics: ['Analogies', 'Series Completion', 'Blood Relations', 'Direction Sense'],
    verbalTopics: ['Grammar & Sentence Correction', 'Vocabulary Synonyms', 'Written Communication'],
    patternSummary: 'Balanced question distribution with higher weightage on English syntax, written essay ability, and foundational math speed.',
    examStructure: 'Wipro NLTH • 52 Aptitude Questions (60 Mins) + Written Essay Evaluation',
    recommendedUrl: 'https://www.indiabix.com/verbal-ability/questions-and-answers/',
    platformName: 'IndiaBIX Verbal Ability',
  },
  {
    name: 'Cognizant',
    code: 'CTS',
    monogram: 'CTS',
    gradient: 'from-teal-700 to-cyan-800',
    accentRim: 'from-teal-500 to-cyan-600',
    badge: 'GenC & GenC Next',
    primaryFocus: 'Logical Reasoning heavy',
    quantitativeTopics: ['Basic Arithmetic', 'Logarithms & Powers', 'Divisibility Rules'],
    logicalTopics: ['Deductive & Inductive Reasoning', 'Syllogisms', 'Data Sufficiency', 'Complex Arrangement'],
    verbalTopics: ['Contextual Vocabulary', 'Error Identification'],
    patternSummary: 'Analytical logic and visual gamified reasoning test candidates on abstract thinking and deduction under tight time constraints.',
    examStructure: 'AMCAT / Platform adaptive test • Logical Reasoning dominates 40%+ of scoring weightage',
    recommendedUrl: 'https://www.indiabix.com/logical-reasoning/questions-and-answers/',
    platformName: 'IndiaBIX Logical Reasoning',
  },
  {
    name: 'Accenture',
    code: 'ACN',
    monogram: 'ACN',
    gradient: 'from-violet-800 to-purple-900',
    accentRim: 'from-violet-500 to-purple-600',
    badge: 'Cognitive Assessment',
    primaryFocus: 'Quantitative + Verbal',
    quantitativeTopics: ['Profit & Loss', 'Ratios & Mixtures', 'Speed Math', 'Basic Geometry'],
    logicalTopics: ['Abstract Reasoning', 'Flowcharts & Logic'],
    verbalTopics: ['Sentence Correction', 'Reading Comprehension', 'Idioms & Prepositions'],
    patternSummary: 'Requires high processing speed with 90 questions in 90 minutes. Critical verbal reasoning and arithmetic accuracy determine eligibility.',
    examStructure: '90 Questions • 90 Mins • Critical Cognitive Section (No negative marking)',
    recommendedUrl: 'https://www.geeksforgeeks.org/aptitude-gq/',
    platformName: 'GeeksforGeeks Placement Aptitude',
  },
];

const SAMPLE_QUESTIONS: PracticeQuestion[] = [
  {
    id: 1,
    category: 'Quantitative',
    topic: 'Time & Work',
    companyPattern: 'TCS / Wipro Pattern',
    question:
      'A can complete a piece of work in 12 days and B can finish the same work in 16 days. They work together for 4 days, after which A leaves the job. How many more days will B take alone to finish the remaining work?',
    options: ['5 days', '6⅔ days (20/3 days)', '7½ days', '8 days'],
    correctIndex: 1,
    explanation:
      'Step 1: Work done by A in 1 day = 1/12. Work done by B in 1 day = 1/16.\n' +
      'Step 2: Combined work done in 1 day = (1/12 + 1/16) = (4 + 3)/48 = 7/48.\n' +
      'Step 3: Work completed together in 4 days = 4 × (7/48) = 28/48 = 7/12.\n' +
      'Step 4: Remaining work to be done = 1 - 7/12 = 5/12.\n' +
      'Step 5: Time taken by B alone = (Remaining Work) / (B\'s 1-day rate) = (5/12) / (1/16) = (5/12) × 16 = 80/12 = 20/3 = 6⅔ days.',
    shortcutTip:
      'LCM Method: Total work = LCM(12, 16) = 48 units. Efficiency: A = 4 units/day, B = 3 units/day. Total = 7 units/day. In 4 days, completed = 28 units. Remaining = 48 - 28 = 20 units. Time for B = 20 / 3 = 6⅔ days.',
  },
  {
    id: 2,
    category: 'Logical',
    topic: 'Coding-Decoding',
    companyPattern: 'TCS NQT Standard Pattern',
    question:
      'In a certain code language, the word "ROBUST" is coded as "QNATRS". Following the exact same logic, how will the word "STABLE" be coded?',
    options: ['RSZAKD', 'TUBCMF', 'RTAAKD', 'RSZBMD'],
    correctIndex: 0,
    explanation:
      'Observe the pattern of shift for each letter in "ROBUST" -> "QNATRS":\n' +
      '• R (-1) -> Q\n' +
      '• O (-1) -> N\n' +
      '• B (-1) -> A\n' +
      '• U (-1) -> T\n' +
      '• S (-1) -> R\n' +
      '• T (-1) -> S\n' +
      'Every alphabet position is shifted backwards by 1 (Position - 1).\n\n' +
      'Applying to "STABLE":\n' +
      '• S - 1 = R\n' +
      '• T - 1 = S\n' +
      '• A - 1 = Z (cyclic wrap-around)\n' +
      '• B - 1 = A\n' +
      '• L - 1 = K\n' +
      '• E - 1 = D\n' +
      'The resultant code is "RSZAKD".',
    shortcutTip:
      'Look at the first and last letters immediately: S -> R and E -> D eliminates options B and D instantly.',
  },
  {
    id: 3,
    category: 'Quantitative',
    topic: 'Permutations & Combinations',
    companyPattern: 'Infosys SP / DSE Pattern',
    question:
      'In how many different ways can the letters of the word "CORPORATION" be arranged such that all the vowels always come together?',
    options: ['28,800', '14,400', '50,400', '7,200'],
    correctIndex: 2,
    explanation:
      'Word: "CORPORATION". Total letters = 11.\n' +
      '• Vowels present: O, O, A, I, O (Total = 5 vowels, with three O\'s).\n' +
      '• Consonants present: C, R, P, R, T, N (Total = 6 consonants, with two R\'s).\n\n' +
      'Since vowels must stay together, treat the group (O, O, A, I, O) as 1 single block.\n' +
      'Now total units to arrange = 6 consonants + 1 vowel block = 7 items.\n' +
      'Arranging 7 items with two identical R\'s = 7! / 2! = 5040 / 2 = 2,520 ways.\n\n' +
      'Internal arrangements within the vowel group (5 vowels with three identical O\'s) = 5! / 3! = 120 / 6 = 20 ways.\n' +
      'Total arrangements = 2,520 × 20 = 50,400 ways.',
    shortcutTip:
      'Total Ways = (Arrangement of units with repeat consonants) × (Arrangement of vowels with repeat vowels) = (7! / 2!) × (5! / 3!) = 2520 × 20 = 50,400.',
  },
  {
    id: 4,
    category: 'Logical',
    topic: 'Syllogisms',
    companyPattern: 'Cognizant GenC Pattern',
    question:
      'Statements:\n' +
      '1. All laptops are gadgets.\n' +
      '2. All gadgets are machines.\n' +
      '3. Some machines are smart.\n\n' +
      'Conclusions:\n' +
      'I. All laptops are machines.\n' +
      'II. Some smart items are gadgets.',
    options: [
      'Only conclusion I follows',
      'Only conclusion II follows',
      'Both conclusion I and II follow',
      'Neither conclusion I nor II follows',
    ],
    correctIndex: 0,
    explanation:
      '• Conclusion I: "All laptops are machines." Since Laptops ⊆ Gadgets and Gadgets ⊆ Machines, by transitive containment Laptops ⊆ Machines is 100% true. Hence, Conclusion I definitely follows.\n' +
      '• Conclusion II: "Some smart items are gadgets." We know Some Machines are Smart, but smart items might only overlap with machines outside the gadgets circle. There is no guaranteed overlap between Smart and Gadgets. Hence, Conclusion II is not necessarily true.\n' +
      'Therefore, only conclusion I follows.',
    shortcutTip:
      'Universal affirmative statements (All A are B, All B are C) guarantee All A are C. "Some" never propagates backwards into strict subsets unless explicitly linked.',
  },
  {
    id: 5,
    category: 'Quantitative',
    topic: 'Percentages & Profit/Loss',
    companyPattern: 'Accenture / TCS Pattern',
    question:
      'A shopkeeper marks the price of an article 40% above its cost price and subsequently offers a discount of 20% on the marked price. What is the net profit percentage earned by the shopkeeper?',
    options: ['10%', '12%', '15%', '20%'],
    correctIndex: 1,
    explanation:
      'Let the Cost Price (CP) = ₹100.\n' +
      'Marked Price (MP) = 40% above CP = ₹140.\n' +
      'Discount = 20% on MP = 20% of 140 = ₹28.\n' +
      'Selling Price (SP) = Marked Price - Discount = 140 - 28 = ₹112.\n' +
      'Profit = SP - CP = 112 - 100 = ₹12.\n' +
      'Profit Percentage = (Profit / CP) × 100 = (12 / 100) × 100 = 12%.',
    shortcutTip:
      'Successive Percentage Formula: Net % Change = x - y - (x × y)/100 = 40 - 20 - (40 × 20)/100 = 20 - 8 = 12%. Instant 5-second calculation!',
  },
  {
    id: 6,
    category: 'Logical',
    topic: 'Blood Relations',
    companyPattern: 'Wipro / Cognizant Pattern',
    question:
      'Pointing towards a framed photograph of a boy, Suresh said, "He is the son of the only son of my mother." How is Suresh related to that boy in the photograph?',
    options: ['Brother', 'Uncle', 'Father', 'Grandfather'],
    correctIndex: 2,
    explanation:
      'Break down the statement from the innermost possessive clause:\n' +
      '1. "My mother" = Suresh\'s mother.\n' +
      '2. "The only son of my mother" = Since Suresh\'s mother has only one son, that only son must be Suresh himself!\n' +
      '3. "He is the son of [Suresh]" = The boy in the photograph is Suresh\'s son.\n' +
      'Therefore, Suresh is the boy\'s Father.',
    shortcutTip:
      'Whenever a male speaker says "the only son of my mother / parents", it universally refers to the speaker himself.',
  },
  {
    id: 7,
    category: 'Verbal',
    topic: 'Sentence Correction',
    companyPattern: 'Accenture / Wipro Pattern',
    question:
      'Identify the part of the sentence containing a grammatical error:\n' +
      '"Neither the principal (A) / nor the teachers (B) / was present at (C) / the annual symposium (D)"',
    options: ['Part A', 'Part B', 'Part C ("was present at")', 'Part D'],
    correctIndex: 2,
    explanation:
      'According to standard Subject-Verb Agreement rules for the correlative conjunction "Neither... nor...", the verb must agree with the subject closest to it (proximity rule).\n' +
      'Here, the subjects are "the principal" (singular) and "the teachers" (plural).\n' +
      'The verb follows "the teachers", which is plural. Therefore, the singular auxiliary verb "was" is incorrect and must be replaced with the plural "were".\n' +
      'Correct sentence: "Neither the principal nor the teachers were present at the annual symposium."',
    shortcutTip:
      'Rule of Proximity: In "Neither A nor B" and "Either A or B", always look strictly at Subject B to determine singular vs plural verb.',
  },
];

export function AptitudePracticePage() {
  usePageMeta(
    'Aptitude Practice & Placement Test Series | Campus360',
    'Quantitative, logical reasoning, and verbal practice modules engineered for tier-1 campus placements.'
  );

  const [activeCategoryTab, setActiveCategoryTab] = useState<'All' | 'Quantitative Aptitude' | 'Logical Reasoning' | 'Verbal Ability'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState<'All' | 'Easy' | 'Medium' | 'Hard'>('All');

  // Interactive Question State
  const [revealedAnswers, setRevealedAnswers] = useState<Record<number, boolean>>({});
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [questionFilter, setQuestionFilter] = useState<'All' | 'Quantitative' | 'Logical' | 'Verbal'>('All');

  const handleToggleReveal = (questionId: number) => {
    setRevealedAnswers((prev) => ({
      ...prev,
      [questionId]: !prev[questionId],
    }));
  };

  const handleSelectOption = (questionId: number, optionIndex: number) => {
    setSelectedAnswers((prev) => ({
      ...prev,
      [questionId]: optionIndex,
    }));
  };

  const handleResetQuestion = (questionId: number) => {
    setSelectedAnswers((prev) => {
      const copy = { ...prev };
      delete copy[questionId];
      return copy;
    });
    setRevealedAnswers((prev) => {
      const copy = { ...prev };
      delete copy[questionId];
      return copy;
    });
    toast.success('Question response reset.');
  };

  // Filter topics based on category tab, search term, and difficulty
  const filteredTopics = useMemo(() => {
    return TOPICS_DATA.filter((topic) => {
      const matchesCategory =
        activeCategoryTab === 'All' || topic.category === activeCategoryTab;
      const matchesDifficulty =
        difficultyFilter === 'All' || topic.difficulty === difficultyFilter;
      const matchesSearch =
        topic.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        topic.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        topic.platformName.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesDifficulty && matchesSearch;
    });
  }, [activeCategoryTab, difficultyFilter, searchQuery]);

  // Filter questions based on sample section category filter
  const filteredQuestions = useMemo(() => {
    return SAMPLE_QUESTIONS.filter((q) => {
      if (questionFilter === 'All') return true;
      return q.category === questionFilter;
    });
  }, [questionFilter]);

  const categoryCounts = useMemo(() => {
    return {
      all: TOPICS_DATA.length,
      quant: TOPICS_DATA.filter((t) => t.category === 'Quantitative Aptitude').length,
      logical: TOPICS_DATA.filter((t) => t.category === 'Logical Reasoning').length,
      verbal: TOPICS_DATA.filter((t) => t.category === 'Verbal Ability').length,
    };
  }, []);

  const getDifficultyBadge = (difficulty: 'Easy' | 'Medium' | 'Hard') => {
    switch (difficulty) {
      case 'Easy':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-emerald-100 text-emerald-800 border border-emerald-200">
            Easy
          </span>
        );
      case 'Medium':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-amber-100 text-amber-800 border border-amber-200">
            Medium
          </span>
        );
      case 'Hard':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-rose-100 text-rose-800 border border-rose-200">
            Hard
          </span>
        );
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-10 pb-16">
      {/* Header with Back Button */}
      <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-xs border border-emerald-100/80">
        <div className="mb-4">
          <Link
            to="/placements"
            className="inline-flex items-center gap-2 text-sm font-medium text-emerald-700 hover:text-emerald-800 bg-emerald-50 hover:bg-emerald-100 px-3.5 py-1.5 rounded-lg border border-emerald-200 transition-colors duration-150"
          >
            <ChevronLeft className="w-4 h-4" />
            Back to Placements
          </Link>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
              <Sparkles className="w-3.5 h-3.5" />
              Comprehensive Placement Training Suite
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
              Aptitude &amp; Reasoning Practice
            </h1>
            <p className="text-gray-600 text-sm sm:text-base max-w-3xl leading-relaxed">
              Master quantitative, logical, and verbal reasoning for placement rounds. Practice topic-wise questions, explore tier-1 IT recruiter patterns, and practice directly on verified platforms.
            </p>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 lg:gap-4 shrink-0">
            <div className="bg-emerald-50/70 border border-emerald-100 rounded-xl p-3 text-center">
              <div className="text-2xl font-bold text-emerald-800">25</div>
              <div className="text-xs font-medium text-emerald-600 mt-0.5">Core Topics</div>
            </div>
            <div className="bg-emerald-50/70 border border-emerald-100 rounded-xl p-3 text-center">
              <div className="text-2xl font-bold text-emerald-800">4,500+</div>
              <div className="text-xs font-medium text-emerald-600 mt-0.5">Practice Qs</div>
            </div>
            <div className="bg-emerald-50/70 border border-emerald-100 rounded-xl p-3 text-center">
              <div className="text-2xl font-bold text-emerald-800">5</div>
              <div className="text-xs font-medium text-emerald-600 mt-0.5">Recruiters</div>
            </div>
            <div className="bg-emerald-50/70 border border-emerald-100 rounded-xl p-3 text-center">
              <div className="text-2xl font-bold text-emerald-800">8</div>
              <div className="text-xs font-medium text-emerald-600 mt-0.5">Top Portals</div>
            </div>
          </div>
        </div>
      </div>

      {/* Engineering Branch Banner */}
      <DepartmentBanner sectionName="placements" />

      {/* Featured Verified External Platforms */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-emerald-800 font-extrabold text-xs uppercase tracking-wider mb-1">
              <ExternalLink className="w-4 h-4 text-emerald-700" />
              <span>Industry Question Banks</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
              Verified External Practice Portals
            </h2>
            <p className="text-xs sm:text-sm text-slate-700 font-medium mt-0.5">
              Direct access to top industry-standard question banks and actual previous year placement papers
            </p>
          </div>
          <span className="text-xs font-black text-emerald-950 bg-emerald-100 px-3 py-1 rounded-xl border border-emerald-300 self-start sm:self-auto shadow-2xs">
            8 Portals Linked
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {EXTERNAL_PLATFORMS.map((platform) => (
            <a
              key={platform.name}
              href={platform.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group bg-white rounded-3xl p-5 border border-slate-200/90 hover:border-emerald-500 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between relative overflow-hidden"
            >
              {/* Visual Top Accent Rim */}
              <div className={`absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r ${platform.accentRim}`} />

              <div>
                {/* Header: Monogram Avatar + Tag Badge + External Icon */}
                <div className="flex items-start justify-between gap-2 mb-3.5 pt-1">
                  <div
                    className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${platform.gradient} text-white font-black text-xs flex items-center justify-center shadow-xs shrink-0 tracking-wider`}
                  >
                    {platform.monogram}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border ${platform.tagBg}`}>
                      {platform.tag}
                    </span>
                    <ExternalLink className="w-4 h-4 text-slate-500 group-hover:text-emerald-700 transition-colors shrink-0" />
                  </div>
                </div>

                <h3 className="font-extrabold text-slate-900 text-sm sm:text-base group-hover:text-emerald-900 transition-colors leading-snug">
                  {platform.name}
                </h3>
                <p className="text-xs text-slate-700 mt-1.5 leading-relaxed font-medium line-clamp-2">
                  {platform.desc}
                </p>

                {/* Pulse Stat Ribbon */}
                <div className="mt-3.5 flex items-center gap-1.5 text-[11px] font-bold text-slate-800 bg-slate-50 border border-slate-200 px-2.5 py-1 rounded-xl">
                  <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse shrink-0" />
                  <span className="truncate">{platform.stat}</span>
                </div>
              </div>

              {/* Bottom Row */}
              <div className="mt-4 pt-3 border-t border-slate-200 flex items-center justify-between text-xs">
                <span className="text-slate-800 font-extrabold truncate mr-2">{platform.domain}</span>
                <span className="inline-flex items-center gap-1 text-emerald-900 font-black group-hover:translate-x-0.5 transition-transform shrink-0">
                  Launch <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* Company-Wise Aptitude Patterns Section */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-emerald-800 font-extrabold text-xs uppercase tracking-wider mb-1">
              <Building2 className="w-4 h-4 text-emerald-700" />
              <span>Campus Hiring Blueprints</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
              Company-Wise Aptitude Patterns
            </h2>
            <p className="text-xs sm:text-sm text-slate-700 font-medium mt-0.5">
              Exam blueprints and recurring aptitude domains tested by premier campus hiring firms
            </p>
          </div>
          <span className="text-xs font-black text-emerald-950 bg-emerald-100 px-3 py-1 rounded-xl border border-emerald-300 self-start sm:self-auto shadow-2xs">
            5 Major Patterns
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {COMPANY_PATTERNS.map((comp) => (
            <div
              key={comp.code}
              className="bg-white rounded-3xl border border-slate-200/90 hover:border-emerald-500 hover:shadow-xl hover:-translate-y-1 p-6 shadow-xs flex flex-col justify-between transition-all duration-300 relative overflow-hidden group"
            >
              {/* Visual Top Accent Rim */}
              <div className={`absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r ${comp.accentRim || 'from-emerald-600 to-teal-700'}`} />

              <div>
                {/* Header: Branded Avatar + Name + Badge */}
                <div className="flex items-start justify-between gap-3 mb-3.5 pt-1">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${comp.gradient || 'from-emerald-700 to-teal-800'} text-white flex items-center justify-center font-black text-xs sm:text-sm tracking-wider shadow-xs shrink-0`}
                    >
                      {comp.monogram || comp.code}
                    </div>
                    <div>
                      <h3 className="font-extrabold text-slate-900 text-sm sm:text-base leading-tight group-hover:text-emerald-900 transition-colors">
                        {comp.name}
                      </h3>
                      <span className="inline-flex items-center mt-1 text-[11px] font-black text-emerald-950 bg-emerald-100 px-2 py-0.5 rounded-full border border-emerald-300">
                        {comp.badge}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Core Focus Callout */}
                <div className="mt-3 bg-emerald-50 border border-emerald-300 rounded-2xl p-3">
                  <span className="text-[10px] font-black uppercase tracking-wider text-emerald-950 block mb-1">
                    Core Evaluation Focus
                  </span>
                  <p className="text-xs font-extrabold text-emerald-950 leading-snug">
                    {comp.primaryFocus}
                  </p>
                </div>

                {/* Topic Breakdown */}
                <div className="mt-4 space-y-3">
                  <div>
                    <span className="text-xs font-black text-slate-950 uppercase tracking-wider block mb-1.5">
                      Quantitative Focus:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {comp.quantitativeTopics.map((topic) => (
                        <span
                          key={topic}
                          className="text-xs bg-slate-100 text-slate-950 px-2.5 py-0.5 rounded-lg font-bold border border-slate-300"
                        >
                          {topic}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="text-xs font-black text-slate-950 uppercase tracking-wider block mb-1.5">
                      Logical &amp; Verbal:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {[...comp.logicalTopics, ...comp.verbalTopics].slice(0, 4).map((topic) => (
                        <span
                          key={topic}
                          className="text-xs bg-slate-100 text-slate-950 px-2.5 py-0.5 rounded-lg font-bold border border-slate-300"
                        >
                          {topic}
                        </span>
                      ))}
                    </div>
                  </div>

                  <p className="text-xs text-slate-700 mt-2 leading-relaxed font-medium">
                    {comp.patternSummary}
                  </p>

                  <div className="bg-slate-100/90 rounded-2xl p-3 text-xs text-slate-800 border border-slate-300 font-medium">
                    <strong className="text-slate-950 font-black">Exam Blueprint: </strong>
                    {comp.examStructure}
                  </div>
                </div>
              </div>

              {/* Action Button */}
              <div className="mt-5 pt-4 border-t border-slate-200">
                <a
                  href={comp.recommendedUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-between px-4 py-2.5 text-xs font-black text-white bg-emerald-900 hover:bg-emerald-950 active:bg-black rounded-xl shadow-xs transition-all cursor-pointer"
                >
                  <span>Practice {comp.code} Papers</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Topic Categories Section */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
              <Layers className="w-5 h-5 text-emerald-600" />
              Practice by Category &amp; Topic
            </h2>
            <p className="text-xs sm:text-sm text-slate-700 font-medium">
              Browse standard modules across Quantitative Aptitude, Logical Reasoning, and Verbal Ability
            </p>
          </div>

          {/* Search and Difficulty Filters */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-[200px] flex-1 sm:flex-initial">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search topics..."
                className="w-full pl-9 pr-3 py-1.5 text-xs sm:text-sm border border-gray-200 rounded-lg bg-white focus:outline-hidden focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              />
            </div>

            <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-lg">
              {(['All', 'Easy', 'Medium', 'Hard'] as const).map((diff) => (
                <button
                  key={diff}
                  onClick={() => setDifficultyFilter(diff)}
                  className={`text-xs px-2.5 py-1 rounded-md font-medium transition-colors ${
                    difficultyFilter === diff
                      ? 'bg-white text-emerald-700 shadow-xs'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {diff}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Category Tabs */}
        <div className="flex border-b border-slate-200 overflow-x-auto gap-2 sm:gap-4 scrollbar-none">
          <button
            onClick={() => setActiveCategoryTab('All')}
            className={`pb-3 px-2 text-sm font-extrabold transition-all flex items-center gap-2 border-b-2 whitespace-nowrap cursor-pointer ${
              activeCategoryTab === 'All'
                ? 'border-emerald-700 text-emerald-950'
                : 'border-transparent text-slate-700 hover:text-slate-950'
            }`}
          >
            <span>All Topics</span>
            <span className="text-xs bg-slate-100 text-slate-800 px-2 py-0.5 rounded-full font-bold">
              {categoryCounts.all}
            </span>
          </button>

          <button
            onClick={() => setActiveCategoryTab('Quantitative Aptitude')}
            className={`pb-3 px-2 text-sm font-extrabold transition-all flex items-center gap-2 border-b-2 whitespace-nowrap cursor-pointer ${
              activeCategoryTab === 'Quantitative Aptitude'
                ? 'border-emerald-700 text-emerald-950'
                : 'border-transparent text-slate-700 hover:text-slate-950'
            }`}
          >
            <Calculator className="w-4 h-4 text-emerald-700" />
            <span>Quantitative Aptitude</span>
            <span className="text-xs bg-emerald-100 text-emerald-950 px-2 py-0.5 rounded-full font-extrabold border border-emerald-300">
              {categoryCounts.quant}
            </span>
          </button>

          <button
            onClick={() => setActiveCategoryTab('Logical Reasoning')}
            className={`pb-3 px-2 text-sm font-extrabold transition-all flex items-center gap-2 border-b-2 whitespace-nowrap cursor-pointer ${
              activeCategoryTab === 'Logical Reasoning'
                ? 'border-emerald-700 text-emerald-950'
                : 'border-transparent text-slate-700 hover:text-slate-950'
            }`}
          >
            <Brain className="w-4 h-4 text-emerald-700" />
            <span>Logical Reasoning</span>
            <span className="text-xs bg-emerald-100 text-emerald-950 px-2 py-0.5 rounded-full font-extrabold border border-emerald-300">
              {categoryCounts.logical}
            </span>
          </button>

          <button
            onClick={() => setActiveCategoryTab('Verbal Ability')}
            className={`pb-3 px-2 text-sm font-extrabold transition-all flex items-center gap-2 border-b-2 whitespace-nowrap cursor-pointer ${
              activeCategoryTab === 'Verbal Ability'
                ? 'border-emerald-700 text-emerald-950'
                : 'border-transparent text-slate-700 hover:text-slate-950'
            }`}
          >
            <BookOpen className="w-4 h-4 text-emerald-700" />
            <span>Verbal Ability</span>
            <span className="text-xs bg-emerald-100 text-emerald-950 px-2 py-0.5 rounded-full font-extrabold border border-emerald-300">
              {categoryCounts.verbal}
            </span>
          </button>
        </div>

        {/* Topics Grid */}
        {filteredTopics.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredTopics.map((topic) => (
              <div
                key={topic.id}
                className="bg-white rounded-3xl border border-slate-200/90 hover:border-emerald-500 p-5 shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-xs font-black text-emerald-950 bg-emerald-100 px-2.5 py-0.5 rounded-full border border-emerald-300">
                      {topic.category}
                    </span>
                    {getDifficultyBadge(topic.difficulty)}
                  </div>

                  <h3 className="font-extrabold text-slate-900 text-base mt-2 group-hover:text-emerald-900">
                    {topic.name}
                  </h3>

                  <p className="text-xs text-slate-700 mt-1.5 leading-relaxed font-medium">
                    {topic.description}
                  </p>

                  <div className="mt-4 pt-3 border-t border-slate-200 flex items-center justify-between text-xs text-slate-800">
                    <span className="font-extrabold text-emerald-950 bg-emerald-100 px-2.5 py-1 rounded-lg border border-emerald-300">
                      {topic.questionsCount}
                    </span>
                    <span className="text-slate-800 font-bold text-xs truncate max-w-[150px]">
                      via {topic.platformName}
                    </span>
                  </div>
                </div>

                <div className="mt-4">
                  <a
                    href={topic.platformUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-black text-white bg-emerald-900 hover:bg-emerald-950 active:bg-black rounded-xl shadow-xs transition-all duration-150 cursor-pointer"
                  >
                    <span>Practice Now</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-dashed border-slate-300 p-12 text-center">
            <HelpCircle className="w-10 h-10 text-slate-500 mx-auto mb-3" />
            <h3 className="text-base font-extrabold text-slate-900">No matching topics found</h3>
            <p className="text-xs text-slate-700 max-w-sm mx-auto mt-1 font-medium">
              Try adjusting your search query or reset the difficulty and category filters.
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setDifficultyFilter('All');
                setActiveCategoryTab('All');
              }}
              className="mt-4 inline-flex items-center gap-2 px-3.5 py-1.5 text-xs font-bold text-emerald-950 bg-emerald-100 hover:bg-emerald-200 rounded-xl border border-emerald-300 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset All Filters
            </button>
          </div>
        )}
      </section>

      {/* Sample Practice Questions Section */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-950 border border-emerald-300 mb-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
              Interactive Problem Solving
            </div>
            <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
              Sample Placement Practice Questions
            </h2>
            <p className="text-xs sm:text-sm text-slate-700 font-medium">
              Authentic multi-choice aptitude questions from standard placement exams with hidden step-by-step solutions
            </p>
          </div>

          <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200">
            {(['All', 'Quantitative', 'Logical', 'Verbal'] as const).map((cat) => (
              <button
                key={cat}
                onClick={() => setQuestionFilter(cat)}
                className={`text-xs px-3 py-1.5 rounded-lg font-bold transition-colors cursor-pointer ${
                  questionFilter === cat
                    ? 'bg-white text-emerald-950 shadow-xs border border-slate-200 font-black'
                    : 'text-slate-700 hover:text-slate-950'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-5">
          {filteredQuestions.map((q, idx) => {
            const isRevealed = !!revealedAnswers[q.id];
            const selectedOpt = selectedAnswers[q.id];
            const hasSelected = selectedOpt !== undefined;
            const isCorrect = hasSelected && selectedOpt === q.correctIndex;

            return (
              <div
                key={q.id}
                className="bg-white rounded-3xl border border-slate-200 shadow-xs p-5 sm:p-6 transition-all"
              >
                {/* Question Header */}
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-950 flex items-center justify-center text-xs font-black border border-emerald-300">
                      {idx + 1}
                    </span>
                    <span className="text-xs font-black text-emerald-950 bg-emerald-100 px-2.5 py-0.5 rounded-full border border-emerald-300">
                      {q.category} • {q.topic}
                    </span>
                  </div>
                  <span className="text-xs font-extrabold text-slate-950 bg-slate-100 px-2.5 py-0.5 rounded-full border border-slate-300">
                    {q.companyPattern}
                  </span>
                </div>

                {/* Question Text */}
                <p className="text-gray-900 font-medium text-sm sm:text-base leading-relaxed whitespace-pre-line mb-4">
                  {q.question}
                </p>

                {/* Multiple Choice Options */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-4">
                  {q.options.map((opt, optIndex) => {
                    const optionLetter = String.fromCharCode(65 + optIndex);
                    const isSelected = selectedOpt === optIndex;
                    const isTargetCorrect = optIndex === q.correctIndex;

                    let optionStyle =
                      'border-gray-200 hover:border-emerald-300 hover:bg-emerald-50/40 text-gray-700 bg-white';

                    if (isRevealed) {
                      if (isTargetCorrect) {
                        optionStyle =
                          'border-emerald-500 bg-emerald-50 text-emerald-900 font-semibold ring-1 ring-emerald-500';
                      } else if (isSelected && !isTargetCorrect) {
                        optionStyle =
                          'border-rose-400 bg-rose-50 text-rose-900 line-through';
                      }
                    } else if (isSelected) {
                      optionStyle =
                        'border-emerald-600 bg-emerald-50 text-emerald-900 ring-1 ring-emerald-600 font-medium';
                    }

                    return (
                      <button
                        key={optIndex}
                        onClick={() => handleSelectOption(q.id, optIndex)}
                        className={`flex items-start gap-3 p-3 text-left rounded-lg border text-xs sm:text-sm transition-all duration-150 ${optionStyle}`}
                      >
                        <span
                          className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 ${
                            isRevealed && isTargetCorrect
                              ? 'bg-emerald-600 text-white'
                              : isRevealed && isSelected && !isTargetCorrect
                              ? 'bg-rose-600 text-white'
                              : isSelected
                              ? 'bg-emerald-600 text-white'
                              : 'bg-gray-100 text-gray-600'
                          }`}
                        >
                          {optionLetter}
                        </span>
                        <span className="flex-1 leading-snug">{opt}</span>
                        {isRevealed && isTargetCorrect && (
                          <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                        )}
                        {isRevealed && isSelected && !isTargetCorrect && (
                          <X className="w-4 h-4 text-rose-500 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Instant Feedback Banner if answered */}
                {hasSelected && !isRevealed && (
                  <div
                    className={`mb-4 px-3 py-2 rounded-lg text-xs font-medium flex items-center justify-between ${
                      isCorrect
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                        : 'bg-amber-50 text-amber-800 border border-amber-200'
                    }`}
                  >
                    <span className="flex items-center gap-1.5">
                      {isCorrect ? (
                        <>
                          <Check className="w-4 h-4 text-emerald-600" />
                          Correct! Good job. Reveal below to check shortcut formulas.
                        </>
                      ) : (
                        <>
                          <HelpCircle className="w-4 h-4 text-amber-600" />
                          Not quite right. Click 'Reveal Solution' below to see the derivation.
                        </>
                      )}
                    </span>
                    <button
                      onClick={() => handleResetQuestion(q.id)}
                      className="text-[11px] underline hover:no-underline text-gray-600"
                    >
                      Reset
                    </button>
                  </div>
                )}

                {/* Action Bar (Reveal & Reset) */}
                <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                  <button
                    onClick={() => handleToggleReveal(q.id)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 transition-colors"
                  >
                    {isRevealed ? (
                      <>
                        <ChevronUp className="w-3.5 h-3.5" />
                        Hide Solution
                      </>
                    ) : (
                      <>
                        <ChevronDown className="w-3.5 h-3.5" />
                        Reveal Answer &amp; Explanation
                      </>
                    )}
                  </button>

                  {hasSelected && (
                    <button
                      onClick={() => handleResetQuestion(q.id)}
                      className="inline-flex items-center gap-1 text-xs text-gray-500 hover:text-gray-800"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Clear Choice
                    </button>
                  )}
                </div>

                {/* Revealed Solution Box */}
                {isRevealed && (
                  <div className="mt-4 pt-4 border-t border-gray-100 space-y-3 bg-gray-50/80 -mx-5 sm:-mx-6 -mb-5 sm:-mb-6 p-5 sm:p-6 rounded-b-xl">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                        Correct Answer: Option {String.fromCharCode(65 + q.correctIndex)} (
                        {q.options[q.correctIndex]})
                      </span>
                    </div>

                    <div>
                      <h4 className="text-xs font-bold text-gray-800 uppercase tracking-wider mb-1 flex items-center gap-1">
                        <FileText className="w-3.5 h-3.5 text-emerald-600" />
                        Step-by-Step Explanation:
                      </h4>
                      <p className="text-xs sm:text-sm text-gray-700 leading-relaxed whitespace-pre-line font-mono bg-white p-3 rounded-lg border border-gray-200">
                        {q.explanation}
                      </p>
                    </div>

                    {q.shortcutTip && (
                      <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3">
                        <h4 className="text-xs font-bold text-emerald-900 mb-0.5 flex items-center gap-1.5">
                          <Lightbulb className="w-4 h-4 text-emerald-700" />
                          Placement Exam Shortcut / Pro Tip:
                        </h4>
                        <p className="text-xs text-emerald-800 leading-relaxed">
                          {q.shortcutTip}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Placement Preparation Roadmap & Strategy */}
      <section className="bg-gradient-to-br from-emerald-900 to-emerald-950 text-white rounded-2xl p-6 sm:p-8 shadow-sm">
        <div className="max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-800/80 text-emerald-200 border border-emerald-700">
            <GraduationCap className="w-4 h-4" />
            Strategic Exam Prep Guidelines
          </div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
            How to Clear Placement Aptitude Rounds on First Attempt
          </h2>
          <p className="text-emerald-100/90 text-xs sm:text-sm leading-relaxed">
            Leading IT service companies (TCS, Infosys, Cognizant, Wipro, Accenture) screen over 70% of applicants solely through the initial online aptitude round.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
          <div className="bg-emerald-800/40 border border-emerald-700/60 rounded-xl p-4">
            <div className="flex items-center gap-2 text-emerald-300 font-bold text-sm mb-1.5">
              <TrendingUp className="w-4 h-4" />
              1. Master Speed Math
            </div>
            <p className="text-xs text-emerald-100/80 leading-relaxed">
              Memorize squares up to 30, cubes up to 20, fraction-to-percentage tables (1/2 to 1/12), and Vedic math multiplication shortcuts.
            </p>
          </div>

          <div className="bg-emerald-800/40 border border-emerald-700/60 rounded-xl p-4">
            <div className="flex items-center gap-2 text-emerald-300 font-bold text-sm mb-1.5">
              <Target className="w-4 h-4" />
              2. Strict Sectional Cutoffs
            </div>
            <p className="text-xs text-emerald-100/80 leading-relaxed">
              Don't get stuck on one complex puzzle. Allocate balanced time per section. Infosys and TCS require passing sectional benchmarks in each module.
            </p>
          </div>

          <div className="bg-emerald-800/40 border border-emerald-700/60 rounded-xl p-4">
            <div className="flex items-center gap-2 text-emerald-300 font-bold text-sm mb-1.5">
              <Award className="w-4 h-4" />
              3. Reverse Option Substitution
            </div>
            <p className="text-xs text-emerald-100/80 leading-relaxed">
              For ages, ratio &amp; proportion, and profit &amp; loss problems, testing options from middle values often yields the answer in under 20 seconds.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
