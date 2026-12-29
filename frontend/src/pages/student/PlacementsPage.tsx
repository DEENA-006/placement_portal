import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  Briefcase,
  Brain,
  Users,
  MessageSquare,
  Target,
  ExternalLink,
  ArrowRight,
  Star,
  BookOpen,
  Code2,
  Award,
  Trophy,
  Sparkles,
  Globe,
  GraduationCap,
  Clock,
  CheckCircle2,
  Lightbulb,
  Zap,
  Search,
  Bot,
  MapPin,
  Check,
  Compass,
  Video,
} from 'lucide-react';
import { BackButton } from '../../components/ui/BackButton';
import { useDepartment } from '../../contexts/DepartmentContext';
import { DepartmentBanner } from '../../components/common/DepartmentBanner';
import { usePageMeta } from '../../components/common/PageMeta';
import toast from 'react-hot-toast';

// -------------------------------------------------------------
// Type Definitions
// -------------------------------------------------------------
type CompanyTier = 'Super Dream' | 'Dream' | 'Core';

interface RecruitingCompany {
  id: string;
  name: string;
  industry: string;
  packageRange: string;
  minLpa: number;
  maxLpa: number;
  roles: string[];
  careerUrl: string;
  tier: CompanyTier;
  batchEligibility: string;
  headquarters: string;
  hiringType: 'On-Campus & Off-Campus' | 'Campus Dedicated' | 'National Qualifier';
  keySkills: string[];
}

interface RoadmapRound {
  id: number;
  stepNum: string;
  roundNumber: string;
  title: string;
  path: string;
  icon: typeof Brain;
  briefDescription: string;
  resourceCount: string;
  keyTopics: string[];
  duration: string;
  difficulty: string;
  theme: {
    gradient: string;
    badgeBg: string;
    border: string;
    iconBg: string;
    iconColor: string;
    btnBg: string;
  };
}

interface PrepPlatform {
  id: string;
  name: string;
  domain: string;
  url: string;
  category: string;
  description: string;
  bestFor: string;
  rating: string;
  badgeInitials: string;
  badgeBg: string;
}

interface PlacementTip {
  id: string;
  title: string;
  category: string;
  icon: typeof Lightbulb;
  summary: string;
  actionableStep: string;
  metric: string;
}

// -------------------------------------------------------------
// Company Brand Badges Mapping for Visual Diversity
// -------------------------------------------------------------
const COMPANY_BRAND_MAP: Record<
  string,
  { initials: string; gradient: string; textColor: string }
> = {
  tcs: { initials: 'TCS', gradient: 'from-blue-600 to-indigo-700', textColor: 'text-white' },
  infosys: { initials: 'INFY', gradient: 'from-sky-600 to-blue-700', textColor: 'text-white' },
  wipro: { initials: 'WIPRO', gradient: 'from-teal-600 to-emerald-700', textColor: 'text-white' },
  cognizant: { initials: 'CTS', gradient: 'from-blue-700 to-cyan-700', textColor: 'text-white' },
  accenture: { initials: 'ACN', gradient: 'from-purple-600 to-indigo-700', textColor: 'text-white' },
  hcl: { initials: 'HCL', gradient: 'from-slate-800 to-blue-900', textColor: 'text-white' },
  capgemini: { initials: 'CAP', gradient: 'from-blue-500 to-indigo-600', textColor: 'text-white' },
  'tech-mahindra': { initials: 'TM', gradient: 'from-red-600 to-rose-700', textColor: 'text-white' },
  deloitte: { initials: 'D.', gradient: 'from-emerald-700 to-slate-900', textColor: 'text-white' },
  amazon: { initials: 'AMZN', gradient: 'from-amber-500 to-orange-600', textColor: 'text-white' },
  google: { initials: 'GOOG', gradient: 'from-emerald-600 via-teal-500 to-blue-600', textColor: 'text-white' },
  microsoft: { initials: 'MSFT', gradient: 'from-blue-500 to-cyan-600', textColor: 'text-white' },
  zoho: { initials: 'ZOHO', gradient: 'from-rose-500 via-amber-500 to-emerald-600', textColor: 'text-white' },
  freshworks: { initials: 'FRSH', gradient: 'from-orange-500 to-rose-600', textColor: 'text-white' },
  qualcomm: { initials: 'QCOM', gradient: 'from-red-600 to-rose-700', textColor: 'text-white' },
  ti: { initials: 'TI', gradient: 'from-red-700 to-amber-600', textColor: 'text-white' },
  intel: { initials: 'INTC', gradient: 'from-blue-600 to-sky-700', textColor: 'text-white' },
  amd: { initials: 'AMD', gradient: 'from-stone-800 to-emerald-700', textColor: 'text-white' },
  bosch: { initials: 'BOSCH', gradient: 'from-red-600 to-blue-700', textColor: 'text-white' },
  tatamotors: { initials: 'TATA', gradient: 'from-blue-800 to-indigo-900', textColor: 'text-white' },
  lt: { initials: 'L&T', gradient: 'from-amber-600 to-yellow-700', textColor: 'text-white' },
  ashokleyland: { initials: 'ALL', gradient: 'from-sky-700 to-blue-800', textColor: 'text-white' },
  mahindra: { initials: 'M&M', gradient: 'from-red-600 to-rose-800', textColor: 'text-white' },
  abb: { initials: 'ABB', gradient: 'from-red-600 to-stone-900', textColor: 'text-white' },
  schneider: { initials: 'SE', gradient: 'from-emerald-600 to-green-700', textColor: 'text-white' },
  siemens: { initials: 'SIEM', gradient: 'from-teal-600 to-cyan-700', textColor: 'text-white' },
  afcons: { initials: 'AFCN', gradient: 'from-blue-700 to-sky-800', textColor: 'text-white' },
  shapoorji: { initials: 'SPCL', gradient: 'from-slate-800 to-stone-700', textColor: 'text-white' },
};

// -------------------------------------------------------------
// Real Recruiting Companies Collection
// -------------------------------------------------------------
const RECRUITING_COMPANIES: RecruitingCompany[] = [
  {
    id: 'tcs',
    name: 'TCS (Tata Consultancy Services)',
    industry: 'IT Services & Consulting',
    packageRange: '3.5 - 7.0 LPA',
    minLpa: 3.5,
    maxLpa: 7.0,
    roles: ['Software Engineer', 'System Engineer', 'Digital Specialist'],
    careerUrl: 'https://www.tcs.com/careers',
    tier: 'Core',
    batchEligibility: '2025 / 2026 Batch',
    headquarters: 'Mumbai, India',
    hiringType: 'National Qualifier',
    keySkills: ['Java', 'Python', 'Aptitude Speed', 'SQL', 'SDLC'],
  },
  {
    id: 'infosys',
    name: 'Infosys',
    industry: 'IT Services & Consulting',
    packageRange: '3.6 - 8.0 LPA',
    minLpa: 3.6,
    maxLpa: 8.0,
    roles: ['Systems Engineer', 'Power Programmer', 'Specialist Programmer'],
    careerUrl: 'https://www.infosys.com/careers',
    tier: 'Core',
    batchEligibility: '2025 / 2026 Batch',
    headquarters: 'Bengaluru, India',
    hiringType: 'National Qualifier',
    keySkills: ['Data Structures', 'OOPs', 'Java/C++', 'InfyTQ Certification'],
  },
  {
    id: 'wipro',
    name: 'Wipro',
    industry: 'IT Services & Consulting',
    packageRange: '3.5 - 6.5 LPA',
    minLpa: 3.5,
    maxLpa: 6.5,
    roles: ['Project Engineer', 'Developer', 'Turbo Engineer'],
    careerUrl: 'https://careers.wipro.com',
    tier: 'Core',
    batchEligibility: '2025 / 2026 Batch',
    headquarters: 'Bengaluru, India',
    hiringType: 'National Qualifier',
    keySkills: ['Coding Aptitude', 'C/C++', 'Java', 'Problem Solving'],
  },
  {
    id: 'cognizant',
    name: 'Cognizant (CTS)',
    industry: 'IT Services & Consulting',
    packageRange: '4.0 - 8.0 LPA',
    minLpa: 4.0,
    maxLpa: 8.0,
    roles: ['Programmer Analyst', 'Associate', 'GenC Elevate'],
    careerUrl: 'https://careers.cognizant.com',
    tier: 'Core',
    batchEligibility: '2025 / 2026 Batch',
    headquarters: 'Teaneck / Chennai',
    hiringType: 'On-Campus & Off-Campus',
    keySkills: ['Web Technologies', 'DSA Basics', 'Cloud Fundamentals', 'SQL'],
  },
  {
    id: 'accenture',
    name: 'Accenture',
    industry: 'IT Consulting & Services',
    packageRange: '4.5 - 9.0 LPA',
    minLpa: 4.5,
    maxLpa: 9.0,
    roles: ['ASE (Associate Software Engineer)', 'Advanced ASE', 'Analyst'],
    careerUrl: 'https://www.accenture.com/in-en/careers',
    tier: 'Core',
    batchEligibility: '2025 / 2026 Batch',
    headquarters: 'Dublin / Pan-India',
    hiringType: 'On-Campus & Off-Campus',
    keySkills: ['Critical Thinking', 'Pseudocode', 'Python', 'Networking'],
  },
  {
    id: 'hcl',
    name: 'HCL Technologies',
    industry: 'IT Services & Infrastructure',
    packageRange: '3.5 - 7.0 LPA',
    minLpa: 3.5,
    maxLpa: 7.0,
    roles: ['Software Engineer', 'Graduate Trainee', 'Product Specialist'],
    careerUrl: 'https://www.hcltech.com/careers',
    tier: 'Core',
    batchEligibility: '2025 / 2026 Batch',
    headquarters: 'Noida, India',
    hiringType: 'On-Campus & Off-Campus',
    keySkills: ['Operating Systems', 'C#/.NET', 'Java', 'Database Systems'],
  },
  {
    id: 'capgemini',
    name: 'Capgemini',
    industry: 'IT Consulting & Cloud',
    packageRange: '3.8 - 7.5 LPA',
    minLpa: 3.8,
    maxLpa: 7.5,
    roles: ['Analyst', 'Associate Consultant', 'Senior Analyst'],
    careerUrl: 'https://www.capgemini.com/in-en/careers',
    tier: 'Core',
    batchEligibility: '2025 / 2026 Batch',
    headquarters: 'Paris / Bengaluru',
    hiringType: 'On-Campus & Off-Campus',
    keySkills: ['Pseudocode Assessment', 'Game-Based Aptitude', 'Java', 'Cloud'],
  },
  {
    id: 'tech-mahindra',
    name: 'Tech Mahindra',
    industry: 'IT & Digital Transformation',
    packageRange: '3.5 - 6.0 LPA',
    minLpa: 3.5,
    maxLpa: 6.0,
    roles: ['Software Engineer', 'Associate Software Engineer'],
    careerUrl: 'https://www.techmahindra.com/careers',
    tier: 'Core',
    batchEligibility: '2025 / 2026 Batch',
    headquarters: 'Pune, India',
    hiringType: 'On-Campus & Off-Campus',
    keySkills: ['Quantitative Aptitude', 'Verbal Reasoning', 'C/C++', 'RDBMS'],
  },
  {
    id: 'deloitte',
    name: 'Deloitte',
    industry: 'Management & Tech Consulting',
    packageRange: '6.0 - 12.0 LPA',
    minLpa: 6.0,
    maxLpa: 12.0,
    roles: ['Analyst', 'Consultant', 'Risk & Financial Advisory Analyst'],
    careerUrl: 'https://www.deloitte.com/in/en/careers',
    tier: 'Dream',
    batchEligibility: '2025 / 2026 Batch',
    headquarters: 'London / Hyderabad',
    hiringType: 'Campus Dedicated',
    keySkills: ['Case Study Analysis', 'SQL', 'Python/R', 'Business Acumen', 'Communication'],
  },
  {
    id: 'amazon',
    name: 'Amazon',
    industry: 'E-Commerce, Cloud & AI',
    packageRange: '12.0 - 25.0 LPA',
    minLpa: 12.0,
    maxLpa: 25.0,
    roles: ['SDE-1 (Software Development Engineer)', 'Support Engineer', 'Quality Assurance Engineer'],
    careerUrl: 'https://www.amazon.jobs',
    tier: 'Super Dream',
    batchEligibility: '2025 / 2026 Batch',
    headquarters: 'Seattle / Bengaluru / Hyderabad',
    hiringType: 'On-Campus & Off-Campus',
    keySkills: ['Advanced DSA', 'System Design (LLD)', 'Amazon Leadership Principles', 'Concurrency'],
  },
  {
    id: 'google',
    name: 'Google',
    industry: 'Big Tech, Cloud & AI Systems',
    packageRange: '15.0 - 35.0 LPA',
    minLpa: 15.0,
    maxLpa: 35.0,
    roles: ['SWE (Software Engineer)', 'Cloud Engineer', 'Associate Product Manager'],
    careerUrl: 'https://careers.google.com',
    tier: 'Super Dream',
    batchEligibility: '2025 / 2026 Batch',
    headquarters: 'Mountain View / Bengaluru / Hyderabad',
    hiringType: 'On-Campus & Off-Campus',
    keySkills: ['Hard Algorithmic Problem Solving', 'Graph Theory', 'DP', 'System Scalability', 'Googleyness'],
  },
  {
    id: 'microsoft',
    name: 'Microsoft',
    industry: 'Enterprise Software & Cloud',
    packageRange: '14.0 - 30.0 LPA',
    minLpa: 14.0,
    maxLpa: 30.0,
    roles: ['SDE (Software Development Engineer)', 'Program Manager (PM)', 'Support Engineer'],
    careerUrl: 'https://careers.microsoft.com',
    tier: 'Super Dream',
    batchEligibility: '2025 / 2026 Batch',
    headquarters: 'Redmond / Bengaluru / Noida',
    hiringType: 'On-Campus & Off-Campus',
    keySkills: ['Trees & Graphs', 'System Design', 'C#/C++', 'Cloud Architecture', 'Growth Mindset'],
  },
  {
    id: 'zoho',
    name: 'Zoho Corporation',
    industry: 'SaaS & Enterprise Business Suite',
    packageRange: '4.0 - 8.0 LPA',
    minLpa: 4.0,
    maxLpa: 8.0,
    roles: ['Member Technical Staff (MTS)', 'Quality Analyst', 'Technical Support Engineer'],
    careerUrl: 'https://www.zoho.com/careers',
    tier: 'Dream',
    batchEligibility: '2025 / 2026 Batch',
    headquarters: 'Chennai / Tenkasi',
    hiringType: 'Campus Dedicated',
    keySkills: ['C Programming', 'Pointers & Memory', 'Pattern Programming', 'Core Problem Solving'],
  },
  {
    id: 'freshworks',
    name: 'Freshworks',
    industry: 'SaaS & Customer Engagement Software',
    packageRange: '6.0 - 15.0 LPA',
    minLpa: 6.0,
    maxLpa: 15.0,
    roles: ['SDE (Software Development Engineer)', 'Product Engineer', 'DevOps Trainee'],
    careerUrl: 'https://www.freshworks.com/company/careers',
    tier: 'Dream',
    batchEligibility: '2025 / 2026 Batch',
    headquarters: 'San Mateo / Chennai',
    hiringType: 'Campus Dedicated',
    keySkills: ['JavaScript/Ruby/Python', 'System Design', 'REST APIs', 'Problem Solving'],
  },
];

// -------------------------------------------------------------
// Department-Specific Recruiting Companies
// -------------------------------------------------------------
const DEPARTMENT_COMPANIES: Record<string, RecruitingCompany[]> = {
  CSE: RECRUITING_COMPANIES,
  IT: RECRUITING_COMPANIES,
  AIDS: [
    ...RECRUITING_COMPANIES.filter((c) =>
      ['google', 'microsoft', 'amazon', 'deloitte', 'tcs', 'cognizant', 'zoho', 'freshworks'].includes(c.id)
    ),
  ],
  ECE: [
    {
      id: 'qualcomm',
      name: 'Qualcomm',
      industry: 'Semiconductors & Wireless Telecomm',
      packageRange: '14.0 - 28.0 LPA',
      minLpa: 14.0,
      maxLpa: 28.0,
      roles: ['Hardware Engineer', 'Modem Systems Engineer', 'Embedded Firmware Engineer'],
      careerUrl: 'https://qualcomm.wd5.myworkdayjobs.com/External',
      tier: 'Super Dream',
      batchEligibility: '2025 / 2026 Batch',
      headquarters: 'San Diego / Hyderabad / Bangalore',
      hiringType: 'On-Campus & Off-Campus',
      keySkills: ['Verilog HDL', 'C/C++', 'RTOS', 'Static Timing Analysis', 'Digital Electronics'],
    },
    {
      id: 'ti',
      name: 'Texas Instruments',
      industry: 'Semiconductor Design & Analog Systems',
      packageRange: '16.0 - 30.0 LPA',
      minLpa: 16.0,
      maxLpa: 30.0,
      roles: ['Analog Design Engineer', 'Digital Design Engineer', 'Embedded Application Engineer'],
      careerUrl: 'https://careers.ti.com/students/',
      tier: 'Super Dream',
      batchEligibility: '2025 / 2026 Batch',
      headquarters: 'Dallas / Bangalore',
      hiringType: 'Campus Dedicated',
      keySkills: ['Analog Circuits', 'Op-Amps', 'Verilog', 'Microcontrollers', 'Signal Processing'],
    },
    {
      id: 'intel',
      name: 'Intel Corporation',
      industry: 'Semiconductor Chipsets & Microprocessors',
      packageRange: '13.0 - 24.0 LPA',
      minLpa: 13.0,
      maxLpa: 24.0,
      roles: ['SoC Design Engineer', 'Silicon Validation Engineer', 'Firmware Engineer'],
      careerUrl: 'https://www.intel.com/jobs',
      tier: 'Super Dream',
      batchEligibility: '2025 / 2026 Batch',
      headquarters: 'Santa Clara / Bangalore',
      hiringType: 'Campus Dedicated',
      keySkills: ['Computer Architecture', 'VLSI', 'SystemVerilog', 'C++', 'Python'],
    },
    {
      id: 'amd',
      name: 'AMD (Advanced Micro Devices)',
      industry: 'GPU, CPU & High-Performance Computing',
      packageRange: '12.0 - 22.0 LPA',
      minLpa: 12.0,
      maxLpa: 22.0,
      roles: ['Silicon Design Engineer', 'RTL Design Engineer', 'Post-Silicon Validation'],
      careerUrl: 'https://www.amd.com/en/corporate/careers',
      tier: 'Dream',
      batchEligibility: '2025 / 2026 Batch',
      headquarters: 'Santa Clara / Hyderabad / Bangalore',
      hiringType: 'Campus Dedicated',
      keySkills: ['Verilog/VHDL', 'ASIC Flow', 'RTL Verification', 'Tcl Scripting'],
    },
    {
      id: 'bosch',
      name: 'Bosch Global Software Technologies',
      industry: 'Automotive Electronics & Embedded IoT',
      packageRange: '5.0 - 10.0 LPA',
      minLpa: 5.0,
      maxLpa: 10.0,
      roles: ['Embedded Software Engineer', 'ECU Calibration Engineer', 'ADAS Trainee'],
      careerUrl: 'https://www.bosch.in/careers/',
      tier: 'Dream',
      batchEligibility: '2025 / 2026 Batch',
      headquarters: 'Stuttgart / Bangalore / Coimbatore',
      hiringType: 'Campus Dedicated',
      keySkills: ['Embedded C', 'CAN Protocol', 'Microcontrollers (8051/ARM)', 'MATLAB/Simulink'],
    },
    {
      id: 'schneider',
      name: 'Schneider Electric',
      industry: 'Industrial Automation & Energy IoT',
      packageRange: '6.0 - 11.0 LPA',
      minLpa: 6.0,
      maxLpa: 11.0,
      roles: ['Embedded Systems Trainee', 'R&D Automation Engineer'],
      careerUrl: 'https://www.se.com/in/en/about-us/careers/',
      tier: 'Dream',
      batchEligibility: '2025 / 2026 Batch',
      headquarters: 'Rueil-Malmaison / Bangalore',
      hiringType: 'Campus Dedicated',
      keySkills: ['PLC Programming', 'Circuit Design', 'Microcontrollers', 'Communication Protocols'],
    },
  ],
  MECH: [
    {
      id: 'tatamotors',
      name: 'Tata Motors',
      industry: 'Automotive, Commercial & Electric Vehicles',
      packageRange: '6.5 - 12.0 LPA',
      minLpa: 6.5,
      maxLpa: 12.0,
      roles: ['Graduate Engineer Trainee (GET)', 'Vehicle Design Engineer', 'Chassis & Powertrain Engineer'],
      careerUrl: 'https://www.tatamotors.com/careers/',
      tier: 'Dream',
      batchEligibility: '2025 / 2026 Batch',
      headquarters: 'Mumbai / Pune / Jamshedpur',
      hiringType: 'Campus Dedicated',
      keySkills: ['Thermodynamics', 'IC Engines & EV', 'SolidWorks/CATIA', 'GD&T', 'Manufacturing'],
    },
    {
      id: 'lt',
      name: 'Larsen & Toubro (L&T Heavy Engineering)',
      industry: 'Heavy Engineering, Defense & EPC',
      packageRange: '6.0 - 9.5 LPA',
      minLpa: 6.0,
      maxLpa: 9.5,
      roles: ['Graduate Engineer Trainee (GET)', 'Mechanical Piping Engineer', 'Fabrication Quality Engineer'],
      careerUrl: 'https://www.larsentoubro.com/corporate/careers/',
      tier: 'Core',
      batchEligibility: '2025 / 2026 Batch',
      headquarters: 'Mumbai / Hazira / Chennai',
      hiringType: 'Campus Dedicated',
      keySkills: ['Strength of Materials', 'Pressure Vessel Design', 'ANSYS FEA', 'Engineering Drawing'],
    },
    {
      id: 'ashokleyland',
      name: 'Ashok Leyland',
      industry: 'Commercial Vehicles & Powertrain Systems',
      packageRange: '5.5 - 8.5 LPA',
      minLpa: 5.5,
      maxLpa: 8.5,
      roles: ['GET - Product Development', 'Manufacturing Operations Trainee', 'Vehicle Dynamics Specialist'],
      careerUrl: 'https://www.ashokleyland.com/en/careers',
      tier: 'Core',
      batchEligibility: '2025 / 2026 Batch',
      headquarters: 'Chennai / Hosur',
      hiringType: 'Campus Dedicated',
      keySkills: ['Automotive Engineering', 'Fluid Dynamics', 'Creo Parametric', 'Six Sigma'],
    },
    {
      id: 'mahindra',
      name: 'Mahindra & Mahindra',
      industry: 'Automotive & Farm Equipment',
      packageRange: '6.5 - 11.5 LPA',
      minLpa: 6.5,
      maxLpa: 11.5,
      roles: ['Design Engineer (MRV Chennai)', 'EV Powertrain Trainee', 'Production Quality Engineer'],
      careerUrl: 'https://jobs.mahindra.com/',
      tier: 'Dream',
      batchEligibility: '2025 / 2026 Batch',
      headquarters: 'Mumbai / Chennai (MRV)',
      hiringType: 'Campus Dedicated',
      keySkills: ['CAD/CAM', 'FEA Simulation', 'Heat Transfer', 'Automotive Systems'],
    },
    {
      id: 'bosch',
      name: 'Bosch Automotive Aftermarket & Mobility',
      industry: 'Automotive Components & Fuel Injection',
      packageRange: '5.0 - 9.0 LPA',
      minLpa: 5.0,
      maxLpa: 9.0,
      roles: ['Mechanical GET', 'Quality Engineering Trainee', 'Manufacturing Automation Lead'],
      careerUrl: 'https://www.bosch.in/careers/',
      tier: 'Core',
      batchEligibility: '2025 / 2026 Batch',
      headquarters: 'Bangalore / Jaipur',
      hiringType: 'Campus Dedicated',
      keySkills: ['Metrology & Inspection', 'CNC Programming', 'Hydraulics & Pneumatics', 'Material Science'],
    },
  ],
  EEE: [
    {
      id: 'abb',
      name: 'ABB Group',
      industry: 'Heavy Electricals, Power Grids & Robotics',
      packageRange: '7.0 - 13.0 LPA',
      minLpa: 7.0,
      maxLpa: 13.0,
      roles: ['GET - Power Systems', 'Substation Automation Engineer', 'Drive Systems Trainee'],
      careerUrl: 'https://new.abb.com/careers',
      tier: 'Dream',
      batchEligibility: '2025 / 2026 Batch',
      headquarters: 'Zurich / Bangalore / Vadodara',
      hiringType: 'Campus Dedicated',
      keySkills: ['Power Systems Analysis', 'Transformers & Switchgears', 'Relay Protection', 'SCADA'],
    },
    {
      id: 'schneider',
      name: 'Schneider Electric',
      industry: 'Energy Management & Microgrids',
      packageRange: '6.0 - 11.5 LPA',
      minLpa: 6.0,
      maxLpa: 11.5,
      roles: ['Electrical Systems Engineer', 'Energy IoT Trainee', 'Power Quality Analyst'],
      careerUrl: 'https://www.se.com/in/en/about-us/careers/',
      tier: 'Dream',
      batchEligibility: '2025 / 2026 Batch',
      headquarters: 'Rueil-Malmaison / Bangalore / Chennai',
      hiringType: 'Campus Dedicated',
      keySkills: ['Power Electronics (Inverters)', 'Microgrids', 'PLC/DCS', 'Circuit Simulation'],
    },
    {
      id: 'siemens',
      name: 'Siemens Energy & Infrastructure',
      industry: 'Electrical Turbines, Transmission & High Voltage',
      packageRange: '6.5 - 12.0 LPA',
      minLpa: 6.5,
      maxLpa: 12.0,
      roles: ['GET - Grid Technology', 'High Voltage Substation Engineer', 'Drive Systems Commissioning'],
      careerUrl: 'https://www.siemens.com/global/en/company/jobs.html',
      tier: 'Dream',
      batchEligibility: '2025 / 2026 Batch',
      headquarters: 'Munich / Gurgaon / Bangalore',
      hiringType: 'Campus Dedicated',
      keySkills: ['AC/DC Transmission (HVDC)', 'Electrical Machines', 'MATLAB/Simulink', 'Power Factor Correction'],
    },
    {
      id: 'lt',
      name: 'L&T Electrical & Automation',
      industry: 'Industrial Power Distribution & Switchgear',
      packageRange: '5.5 - 9.0 LPA',
      minLpa: 5.5,
      maxLpa: 9.0,
      roles: ['Graduate Engineer Trainee', 'Control & Instrumentation Engineer'],
      careerUrl: 'https://www.larsentoubro.com/corporate/careers/',
      tier: 'Core',
      batchEligibility: '2025 / 2026 Batch',
      headquarters: 'Mumbai / Navi Mumbai',
      hiringType: 'Campus Dedicated',
      keySkills: ['Motor Control Centers (MCC)', 'Switchboards', 'Industrial Wiring', 'AutoCAD Electrical'],
    },
  ],
  CIVIL: [
    {
      id: 'lt',
      name: 'L&T Construction (ECC Division)',
      industry: 'Civil Infrastructure, Metro, Ports & Buildings',
      packageRange: '6.0 - 10.0 LPA',
      minLpa: 6.0,
      maxLpa: 10.0,
      roles: ['Graduate Engineer Trainee (Civil)', 'Structural Planning Engineer', 'Site Execution Engineer'],
      careerUrl: 'https://www.lntecc.com/',
      tier: 'Dream',
      batchEligibility: '2025 / 2026 Batch',
      headquarters: 'Chennai / Mumbai',
      hiringType: 'Campus Dedicated',
      keySkills: ['Structural Analysis', 'RCC & Precast Concrete', 'AutoCAD & Revit', 'Quantity Surveying', 'Bar Bending Schedules'],
    },
    {
      id: 'afcons',
      name: 'Afcons Infrastructure Limited',
      industry: 'Highways, Bridges, Marine & Underground Tunnels',
      packageRange: '5.5 - 9.0 LPA',
      minLpa: 5.5,
      maxLpa: 9.0,
      roles: ['Civil GET', 'Bridge Engineering Trainee', 'Geotechnical Quality Engineer'],
      careerUrl: 'https://www.afcons.com/careers',
      tier: 'Core',
      batchEligibility: '2025 / 2026 Batch',
      headquarters: 'Mumbai / Various Pan-India Sites',
      hiringType: 'Campus Dedicated',
      keySkills: ['Pavement Design', 'Geotechnical Soil Mechanics', 'Concrete Testing', 'Surveying Total Station'],
    },
    {
      id: 'shapoorji',
      name: 'Shapoorji Pallonji Engineering & Construction',
      industry: 'Commercial Towers, Airports & Urban Infrastructure',
      packageRange: '5.0 - 8.5 LPA',
      minLpa: 5.0,
      maxLpa: 8.5,
      roles: ['Junior Project Engineer', 'BIM Modeler Trainee', 'Billing & Estimation Engineer'],
      careerUrl: 'https://www.shapoorjipallonji.com/careers',
      tier: 'Core',
      batchEligibility: '2025 / 2026 Batch',
      headquarters: 'Mumbai / Bangalore',
      hiringType: 'Campus Dedicated',
      keySkills: ['BIM Coordination', 'STAAD.Pro', 'Project Estimation', 'Safety & Quality Audits'],
    },
  ],
};

// -------------------------------------------------------------
// 5 Distinctive Visual Roadmap Rounds (Theme-Specific Personality)
// -------------------------------------------------------------
const ROADMAP_ROUNDS: RoadmapRound[] = [
  {
    id: 1,
    stepNum: '01',
    roundNumber: 'Round 01',
    title: 'Aptitude & Speed Math',
    path: '/placements/aptitude',
    icon: Brain,
    briefDescription:
      'Quantitative math formulas, logical deductions, verbal ability, and 20-second Vedic shortcut tricks for initial screening tests.',
    resourceCount: '480+ Solved Questions & Formulas',
    keyTopics: ['Quantitative Math', 'Logical Deductions', 'Verbal Ability', 'Data Interpretation'],
    duration: '45 - 60 Mins',
    difficulty: 'Foundation Filter',
    theme: {
      gradient: 'from-violet-500/10 via-purple-500/5 to-transparent',
      badgeBg: 'bg-violet-100 text-violet-900 border-violet-200',
      border: 'hover:border-violet-400 group-hover:shadow-violet-500/10',
      iconBg: 'bg-violet-100 text-violet-700',
      iconColor: 'text-violet-600',
      btnBg: 'bg-gradient-to-r from-violet-700 to-purple-800 hover:from-violet-800 hover:to-purple-900',
    },
  },
  {
    id: 2,
    stepNum: '02',
    roundNumber: 'Round 02',
    title: 'Technical Coding & Core',
    path: '/placements/technical',
    icon: Code2,
    briefDescription:
      'Master Data Structures, core Algorithms, DBMS indexing, OS internals, OOPs architecture, and branch-specific coding drills.',
    resourceCount: '350+ Coding Drills & LeetCode Sheets',
    keyTopics: ['DSA Patterns & Arrays', 'DBMS & SQL Joins', 'OS & Paging', 'OOPs & System Design'],
    duration: '60 - 90 Mins',
    difficulty: 'Crucial Technical',
    theme: {
      gradient: 'from-emerald-500/10 via-teal-500/5 to-transparent',
      badgeBg: 'bg-emerald-100 text-emerald-950 border-emerald-300',
      border: 'hover:border-emerald-400 group-hover:shadow-emerald-500/10',
      iconBg: 'bg-emerald-100 text-emerald-800',
      iconColor: 'text-emerald-700',
      btnBg: 'bg-gradient-to-r from-emerald-800 to-teal-800 hover:from-emerald-900 hover:to-teal-900',
    },
  },
  {
    id: 3,
    stepNum: '03',
    roundNumber: 'Round 03',
    title: 'Group Discussion (GD)',
    path: '/placements/gd',
    icon: Users,
    briefDescription:
      'Trending socioeconomic topics, abstract case studies, speaking frameworks (P-E-E-L), and collaborative moderation etiquette.',
    resourceCount: '75+ Topics with Argument Cheatsheets',
    keyTopics: ['Tech Trends & AI Impact', 'P-E-E-L Speaking Formula', 'Do’s & Don’ts Checklist', 'Leadership Moderation'],
    duration: '20 - 30 Mins',
    difficulty: 'Soft Skills Screening',
    theme: {
      gradient: 'from-rose-500/10 via-amber-500/5 to-transparent',
      badgeBg: 'bg-rose-100 text-rose-900 border-rose-200',
      border: 'hover:border-rose-400 group-hover:shadow-rose-500/10',
      iconBg: 'bg-rose-100 text-rose-700',
      iconColor: 'text-rose-600',
      btnBg: 'bg-gradient-to-r from-rose-700 to-red-800 hover:from-rose-800 hover:to-red-900',
    },
  },
  {
    id: 4,
    stepNum: '04',
    roundNumber: 'Round 04',
    title: 'HR Behavioral Interview',
    path: '/placements/hr',
    icon: MessageSquare,
    briefDescription:
      'Behavioral question frameworks, cultural fit assessments, STAR storytelling templates, and smart closing questions for recruiters.',
    resourceCount: '120+ Model Answers & Tricky Questions',
    keyTopics: ['Tell Me About Yourself', 'STAR Method Responses', 'Strengths & Weaknesses', 'Salary & Relocation Etiquette'],
    duration: '25 - 40 Mins',
    difficulty: 'Selection Decider',
    theme: {
      gradient: 'from-sky-500/10 via-blue-500/5 to-transparent',
      badgeBg: 'bg-sky-100 text-sky-900 border-sky-200',
      border: 'hover:border-sky-400 group-hover:shadow-sky-500/10',
      iconBg: 'bg-sky-100 text-sky-700',
      iconColor: 'text-sky-600',
      btnBg: 'bg-gradient-to-r from-sky-700 to-blue-800 hover:from-sky-800 hover:to-blue-900',
    },
  },
  {
    id: 5,
    stepNum: '05',
    roundNumber: 'Round 05',
    title: 'Mock Interviews & Rubrics',
    path: '/placements/mock',
    icon: Trophy,
    briefDescription:
      '1-on-1 peer mock simulations, company-specific rubrics, scorecards, body language checklists, and real-world interview confidence.',
    resourceCount: '40+ Mock Rubrics & Scorecards',
    keyTopics: ['Peer Interview Drills', 'Live Feedback Scorecards', 'Body Language Rubrics', 'Company Experience Archives'],
    duration: 'Self-Paced Practice',
    difficulty: 'Final Polish',
    theme: {
      gradient: 'from-emerald-500/10 via-teal-500/5 to-transparent',
      badgeBg: 'bg-emerald-100 text-emerald-950 border-emerald-300',
      border: 'hover:border-emerald-400 group-hover:shadow-emerald-500/10',
      iconBg: 'bg-emerald-100 text-emerald-800',
      iconColor: 'text-emerald-700',
      btnBg: 'bg-gradient-to-r from-emerald-800 to-teal-800 hover:from-emerald-900 hover:to-teal-900',
    },
  },
];

// -------------------------------------------------------------
// Top Preparation Platforms with Custom App Badge
// -------------------------------------------------------------
const PREPARATION_PLATFORMS: PrepPlatform[] = [
  {
    id: 'prepinsta',
    name: 'PrepInsta',
    domain: 'prepinsta.com',
    url: 'https://prepinsta.com',
    category: 'Placement Papers & Patterns',
    description: 'Comprehensive company-specific placement papers, syllabus breakdowns, and past test patterns for 50+ recruiters.',
    bestFor: 'TCS NQT, Infosys, Wipro, and Cognizant specific preparation tracks',
    rating: '4.8',
    badgeInitials: 'PI',
    badgeBg: 'from-indigo-600 to-blue-600',
  },
  {
    id: 'indiabix',
    name: 'IndiaBIX',
    domain: 'indiabix.com',
    url: 'https://www.indiabix.com',
    category: 'Aptitude & Reasoning',
    description: 'The golden benchmark for quantitative aptitude, logical reasoning, verbal ability, and basic engineering MCQs.',
    bestFor: 'Topic-by-topic aptitude practice with step-by-step mathematical explanations',
    rating: '4.7',
    badgeInitials: 'IB',
    badgeBg: 'from-teal-600 to-emerald-600',
  },
  {
    id: 'gfg',
    name: 'GeeksforGeeks',
    domain: 'geeksforgeeks.org/placements',
    url: 'https://www.geeksforgeeks.org/placements',
    category: 'DSA & Core CS Theory',
    description: 'Extensive repository of real student placement experiences, core CS subject notes, and curated coding sheets.',
    bestFor: 'Company interview archives, CS core theory (OS/DBMS/CN), and DSA sheets',
    rating: '4.9',
    badgeInitials: 'GFG',
    badgeBg: 'from-emerald-700 to-green-800',
  },
  {
    id: 'leetcode',
    name: 'LeetCode',
    domain: 'leetcode.com',
    url: 'https://leetcode.com',
    category: 'Coding & Algorithm Practice',
    description: 'The global standard for algorithmic problem solving, Blind 75, company-tagged questions, and weekly contests.',
    bestFor: 'Top Product companies (Google, Amazon, Microsoft) technical coding rounds',
    rating: '4.9',
    badgeInitials: 'LC',
    badgeBg: 'from-amber-500 to-orange-600',
  },
  {
    id: 'hackerrank',
    name: 'HackerRank',
    domain: 'hackerrank.com',
    url: 'https://hackerrank.com',
    category: 'Coding Challenges & OA',
    description: 'Platform used by hundreds of tech firms to conduct initial Online Assessments (OA) and timed coding tests.',
    bestFor: 'Familiarizing with online code assessment environments and basic language certifications',
    rating: '4.7',
    badgeInitials: 'HR',
    badgeBg: 'from-green-600 to-emerald-700',
  },
  {
    id: 'interviewbit',
    name: 'InterviewBit',
    domain: 'interviewbit.com',
    url: 'https://www.interviewbit.com',
    category: 'Gamified Prep Track',
    description: 'Gamified and structured placement preparation syllabus with timed practice problems and topic-level mastery.',
    bestFor: 'Structured time-constrained interview question practice and progress tracking',
    rating: '4.8',
    badgeInitials: 'IB',
    badgeBg: 'from-purple-600 to-indigo-700',
  },
  {
    id: 'ambitionbox',
    name: 'AmbitionBox',
    domain: 'ambitionbox.com',
    url: 'https://www.ambitionbox.com',
    category: 'Salaries & Culture Reviews',
    description: 'India-focused repository of verified fresher salary structures, work culture scores, and hiring timelines.',
    bestFor: 'Indian campus placement salary benchmarks, in-hand calculations, and office reviews',
    rating: '4.6',
    badgeInitials: 'AB',
    badgeBg: 'from-rose-500 to-pink-600',
  },
  {
    id: 'glassdoor',
    name: 'Glassdoor',
    domain: 'glassdoor.co.in',
    url: 'https://www.glassdoor.co.in',
    category: 'Interview Experiences',
    description: 'Unfiltered interview questions shared by real candidates, difficulty ratings, and round breakdowns.',
    bestFor: 'Reviewing recent round questions and knowing the expected difficulty beforehand',
    rating: '4.6',
    badgeInitials: 'GD',
    badgeBg: 'from-emerald-600 to-teal-700',
  },
];

// -------------------------------------------------------------
// Strategic Placement Tips
// -------------------------------------------------------------
const PLACEMENT_TIPS: PlacementTip[] = [
  {
    id: 'star-method',
    title: 'Structure Behavioral Answers with STAR',
    category: 'HR & Behavioral',
    icon: Star,
    summary:
      'Frame every scenario response with Situation, Task, Action, and Result. Focus 60% of your time on the Action you personally executed.',
    actionableStep:
      'Prepare 4 versatile STAR stories covering conflict resolution, tight deadlines, leadership, and technical failure recovery.',
    metric: 'Increases HR round clearance by 40%',
  },
  {
    id: '60s-rule',
    title: 'The 60-Second Aptitude Skip Protocol',
    category: 'Aptitude Round',
    icon: Clock,
    summary:
      'Never get stuck on an aptitude question for more than 60 seconds. Screening cutoffs depend on overall score and sectional balance.',
    actionableStep:
      'Divide the section into 2 passes: solve easy formula questions first in Pass 1, then tackle time-consuming puzzles in Pass 2.',
    metric: 'Saves 15-20 vital minutes per test',
  },
  {
    id: 'think-aloud',
    title: 'Think-Aloud Protocol During Live Coding',
    category: 'Technical Interview',
    icon: Code2,
    summary:
      'Technical interviewers evaluate your thought process, not just final syntax. Talk through your intuition before typing code.',
    actionableStep:
      'Clarify input constraints and edge cases (null, empty, negative) before writing a single line. State time and space complexity explicitly.',
    metric: 'Ranked top criterion by 85% of tech interviewers',
  },
  {
    id: 'core-subjects',
    title: 'Master the "Big Four" CS Core Subjects',
    category: 'CS Fundamentals',
    icon: BookOpen,
    summary:
      'For service and product companies alike, questions in DBMS (indexing, ACID, normalization), OS, OOPs, and Networks are mandatory.',
    actionableStep:
      'Keep a 1-page cheatsheet of DBMS Joins vs Subqueries, Process vs Thread, TCP vs UDP, and 4 pillars of OOPs with real-world analogies.',
    metric: 'Accounts for 35-50% of technical interview questions',
  },
  {
    id: 'ats-resume',
    title: 'Quantify Achievements on Your ATS Resume',
    category: 'Resume & Portfolio',
    icon: CheckCircle2,
    summary:
      'Use the Google X-Y-Z formula: "Accomplished [X], as measured by [Y], by doing [Z]". Replace vague claims with concrete metrics.',
    actionableStep:
      'Audit your resume: ensure every bullet point highlights tools used, user impact, or performance metrics (e.g. reduced load time by 38%).',
    metric: 'Boosts resume shortlist rate by 3x',
  },
  {
    id: 'ask-smart-questions',
    title: 'Always Ask 2 Smart Questions at the End',
    category: 'Candidate Engagement',
    icon: Lightbulb,
    summary:
      'When the interviewer asks "Do you have any questions for us?", replying "No" suggests disinterest or lack of preparation.',
    actionableStep:
      'Ask about engineering challenges their team recently solved, tech stack evolution, or mentorship opportunities for new campus hires.',
    metric: 'Leaves a lasting positive final impression',
  },
];

export function PlacementsPage() {
  usePageMeta(
    'Campus Placement Preparation Hub | Campus360',
    'Comprehensive training ecosystem: Aptitude, technical coding, group discussions, HR interviews, and hiring company dossiers.'
  );

  const { currentDepartment } = useDepartment();
  const deptCode = currentDepartment?.code?.toUpperCase() || 'CSE';

  // Search and filter state for companies
  const [companySearch, setCompanySearch] = useState('');
  const [selectedTier, setSelectedTier] = useState<string>('All');
  const [selectedIndustry, setSelectedIndustry] = useState<string>('All');
  const [copiedCompanyId, setCopiedCompanyId] = useState<string | null>(null);

  // Active companies tailored to student's department
  const activeDepartmentCompanies = useMemo(() => {
    return DEPARTMENT_COMPANIES[deptCode] || RECRUITING_COMPANIES;
  }, [deptCode]);

  // Tailored Roadmap Rounds for the department
  const activeRoadmapRounds = useMemo(() => {
    return ROADMAP_ROUNDS.map((round) => {
      if (round.id === 2) {
        const deptDetails = {
          ECE: {
            title: 'Technical & Core Hardware',
            brief: 'Digital Electronics, Verilog HDL synthesis, ARM Cortex microcontrollers, Embedded C, and Static Timing Analysis (STA).',
            topics: ['Digital Electronics & FSM', 'Verilog HDL & ASIC Flow', 'Microcontrollers & ARM', 'Embedded C & RTOS'],
            resources: '320+ Core Electronics Drills & Circuits',
          },
          MECH: {
            title: 'Technical & Core Mechanical',
            brief: 'Thermodynamics, Strength of Materials (SOM), Fluid Mechanics, IC Engines & EV, CAD/CAM, and GD&T Standards.',
            topics: ['Thermodynamics & Cycles', 'SOM & Beam Deflection', 'Fluid Mechanics & Pumps', 'CAD/CAM & GD&T'],
            resources: '280+ Solved Gate & Core Drills',
          },
          EEE: {
            title: 'Technical & Core Electrical',
            brief: 'Power Systems load flow, Electrical Machines (Transformers & Motors), Power Electronics inverters, and Control Systems.',
            topics: ['Power Systems & Grid', 'Transformers & Motors', 'Power Electronics & EV', 'Control Systems Stability'],
            resources: '290+ Core Electrical Drills',
          },
          CIVIL: {
            title: 'Technical & Core Civil',
            brief: 'Structural Analysis, RCC & Steel Design, Surveying, Geotechnical Engineering, and Building Information Modeling (BIM).',
            topics: ['Structural Analysis & Moment', 'RCC & Limit State Design', 'Soil Mechanics & Bearing', 'Surveying & Total Station'],
            resources: '275+ Core Civil Engineering Drills',
          },
          AIDS: {
            title: 'Technical ML & Data Science',
            brief: 'Algorithms, Supervised & Deep Learning, SQL & Pandas, Big Data Pipelines, and Model Deployment.',
            topics: ['Algorithms & Big-O', 'Deep Learning & PyTorch', 'SQL & Feature Engineering', 'Generative AI & LLMs'],
            resources: '360+ AI/ML Drills & LeetCode',
          },
          IT: {
            title: 'Technical & Cloud Systems',
            brief: 'Enterprise Java/Python, Cloud Microservices (AWS), Distributed Databases, Network Security, and REST APIs.',
            topics: ['DSA & Clean Code', 'Cloud Computing & AWS', 'Database Optimization', 'Computer Networks & Security'],
            resources: '340+ Coding Drills & System Design',
          },
        }[deptCode];

        if (deptDetails) {
          return {
            ...round,
            title: deptDetails.title,
            briefDescription: deptDetails.brief,
            keyTopics: deptDetails.topics,
            resourceCount: deptDetails.resources,
          };
        }
      }
      return round;
    });
  }, [deptCode]);

  // Tailored Prep Platforms for the department
  const activePlatforms = useMemo(() => {
    if (deptCode === 'ECE') {
      return [
        { id: 'edaplayground', name: 'EDA Playground', domain: 'edaplayground.com', url: 'https://www.edaplayground.com', category: 'Verilog & SystemVerilog Simulation', description: 'Simulate Verilog, SystemVerilog, and VHDL code in your browser with Synopsys and Aldec tools.', bestFor: 'RTL design drills, testbench writing, and digital circuit verification', rating: '4.9', badgeInitials: 'EDA', badgeBg: 'from-blue-600 to-indigo-700' },
        { id: 'allaboutcircuits', name: 'All About Circuits', domain: 'allaboutcircuits.com', url: 'https://www.allaboutcircuits.com', category: 'Analog & Embedded Tutorials', description: 'Premier electronics engineering learning portal with textbooks on semiconductors, operational amplifiers, and microcontrollers.', bestFor: 'Analog design fundamentals, Op-Amp derivations, and RF theory', rating: '4.8', badgeInitials: 'AAC', badgeBg: 'from-sky-600 to-blue-700' },
        { id: 'ti-precision', name: 'TI Precision Labs', domain: 'ti.com/precision-labs', url: 'https://www.ti.com/video/series/precision-labs.html', category: 'Industry Analog Video Training', description: 'On-demand video curriculum by Texas Instruments engineers covering ADCs, DACs, Op-Amps, and isolation.', bestFor: 'Clearing Tier-1 semiconductor technical interview rounds', rating: '4.9', badgeInitials: 'TI', badgeBg: 'from-red-600 to-amber-700' },
        { id: 'indiabix', name: 'IndiaBIX Electronics', domain: 'indiabix.com/electronics', url: 'https://www.indiabix.com/electronics-and-communication-engineering/questions-and-answers/', category: 'ECE Core MCQs & Viva', description: 'Comprehensive question bank covering digital logic, signals, microprocessors, and satellite communication.', bestFor: 'Technical screening MCQs for Bosch, Qualcomm, and TCS Digital', rating: '4.7', badgeInitials: 'IB', badgeBg: 'from-teal-600 to-emerald-600' },
      ];
    }
    if (deptCode === 'MECH') {
      return [
        { id: 'nptel-mech', name: 'NPTEL Mechanical', domain: 'nptel.ac.in', url: 'https://nptel.ac.in/courses', category: 'IIT Core Video Lectures', description: 'Comprehensive video lectures by IIT professors on Thermodynamics, Fluid Mechanics, Strength of Materials, and Machine Design.', bestFor: 'In-depth conceptual derivations for Core GET campus drives', rating: '4.9', badgeInitials: 'IIT', badgeBg: 'from-amber-600 to-orange-700' },
        { id: 'grabcadd', name: 'GrabCAD Tutorials', domain: 'grabcad.com/tutorials', url: 'https://grabcad.com/tutorials', category: '3D CAD & FEA Modeling', description: 'Global community of 10M+ mechanical engineers with hands-on tutorials on SolidWorks, CATIA, and ANSYS.', bestFor: 'Mastering GD&T, 3D modeling, and sheet metal design tests', rating: '4.8', badgeInitials: 'GC', badgeBg: 'from-red-600 to-amber-600' },
        { id: 'simscale', name: 'SimScale Academy', domain: 'simscale.com/academy', url: 'https://www.simscale.com', category: 'Cloud FEA & CFD Simulation', description: 'Free interactive simulations covering structural stress analysis, thermal cooling, and fluid dynamics.', bestFor: 'Automotive and thermal engineering technical interviews', rating: '4.7', badgeInitials: 'SS', badgeBg: 'from-teal-600 to-emerald-600' },
        { id: 'indiabix-mech', name: 'IndiaBIX Mechanical', domain: 'indiabix.com/mechanical', url: 'https://www.indiabix.com/mechanical-engineering/questions-and-answers/', category: 'GATE & Core MCQs', description: 'Solved MCQ drills for Thermodynamics, Fluid Machinery, IC Engines, and Workshop Technology.', bestFor: 'Tata Motors, L&T, and Ashok Leyland written screening tests', rating: '4.7', badgeInitials: 'IB', badgeBg: 'from-blue-600 to-indigo-700' },
      ];
    }
    if (deptCode === 'EEE') {
      return [
        { id: 'electrical4u', name: 'Electrical4U', domain: 'electrical4u.com', url: 'https://www.electrical4u.com', category: 'Core Electrical Concepts', description: 'Top portal for power systems, electrical machines, transformers, switchgears, and control engineering.', bestFor: 'Transformer tests, induction motor speed control, and load flow analysis', rating: '4.8', badgeInitials: 'E4U', badgeBg: 'from-yellow-600 to-amber-700' },
        { id: 'nptel-eee', name: 'NPTEL Electrical', domain: 'nptel.ac.in', url: 'https://nptel.ac.in/courses', category: 'IIT Core Video Lectures', description: 'Rigorous engineering courses covering power electronics, power system stability, and high voltage technology.', bestFor: 'ABB, Schneider, Siemens, and BHEL core technical preparation', rating: '4.9', badgeInitials: 'IIT', badgeBg: 'from-emerald-600 to-teal-700' },
        { id: 'mathworks-central', name: 'MATLAB Electrical Central', domain: 'mathworks.com', url: 'https://www.mathworks.com/academia.html', category: 'Simulink Power Drives', description: 'Interactive tutorials on simulating motor drives, solar inverters, and grid control systems.', bestFor: 'EV powertrain and power electronics interview rounds', rating: '4.8', badgeInitials: 'ML', badgeBg: 'from-blue-600 to-cyan-600' },
        { id: 'circuitlab', name: 'CircuitLab', domain: 'circuitlab.com', url: 'https://www.circuitlab.com', category: 'In-Browser Circuit Simulation', description: 'Schematic capture and SPICE circuit simulation for analog, digital, and power electronic circuits.', bestFor: 'Practicing AC circuit analysis and filter designs', rating: '4.7', badgeInitials: 'CL', badgeBg: 'from-purple-600 to-indigo-700' },
      ];
    }
    if (deptCode === 'CIVIL') {
      return [
        { id: 'theconstructor', name: 'The Constructor', domain: 'theconstructor.org', url: 'https://theconstructor.org', category: 'Civil Engineering Portal', description: 'Comprehensive guides on concrete technology, structural analysis, foundation engineering, and surveying.', bestFor: 'L&T Construction and Afcons technical interview questions', rating: '4.8', badgeInitials: 'TC', badgeBg: 'from-stone-600 to-emerald-700' },
        { id: 'civildigital', name: 'CivilDigital', domain: 'civildigital.com', url: 'https://civildigital.com', category: 'Structural & Site Guides', description: 'Practical site engineering notes, bar bending schedules, RCC limit state derivations, and soil mechanics.', bestFor: 'Site execution and structural design engineer rounds', rating: '4.7', badgeInitials: 'CD', badgeBg: 'from-amber-600 to-stone-700' },
        { id: 'autodesk-bim', name: 'Autodesk BIM Academy', domain: 'autodesk.com/bim', url: 'https://www.autodesk.com/education', category: 'BIM & Civil 3D Certification', description: 'Free student learning modules on Revit Structure, Civil 3D corridor design, and Navisworks coordination.', bestFor: 'Design and BIM engineer campus hiring tracks', rating: '4.9', badgeInitials: 'AD', badgeBg: 'from-blue-600 to-sky-700' },
        { id: 'indiabix-civil', name: 'IndiaBIX Civil', domain: 'indiabix.com/civil', url: 'https://www.indiabix.com/civil-engineering/questions-and-answers/', category: 'GATE & Core MCQs', description: 'Extensive questions covering Surveying, Soil Mechanics, Hydraulics, and Environmental Engineering.', bestFor: 'Written tests for L&T, Shapoorji Pallonji, and Government EPCs', rating: '4.7', badgeInitials: 'IB', badgeBg: 'from-teal-600 to-emerald-600' },
      ];
    }
    return PREPARATION_PLATFORMS;
  }, [deptCode]);

  // Filtered companies calculation based on active department's companies
  const filteredCompanies = useMemo(() => {
    return activeDepartmentCompanies.filter((company) => {
      const q = companySearch.toLowerCase().trim();
      const matchesSearch =
        !q ||
        company.name.toLowerCase().includes(q) ||
        company.roles.some((role) => role.toLowerCase().includes(q)) ||
        company.industry.toLowerCase().includes(q) ||
        company.keySkills.some((skill) => skill.toLowerCase().includes(q));

      const matchesTier = selectedTier === 'All' || company.tier === selectedTier;

      const matchesIndustry =
        selectedIndustry === 'All' ||
        (selectedIndustry === 'Product' &&
          (company.industry.includes('Product') ||
            company.industry.includes('Big Tech') ||
            company.industry.includes('SaaS') ||
            company.industry.includes('E-Commerce') ||
            company.industry.includes('Semiconductors') ||
            company.industry.includes('Automotive'))) ||
        (selectedIndustry === 'IT Services' && company.industry.includes('Services')) ||
        (selectedIndustry === 'Consulting' && company.industry.includes('Consulting'));

      return matchesSearch && matchesTier && matchesIndustry;
    });
  }, [activeDepartmentCompanies, companySearch, selectedTier, selectedIndustry]);

  const handleCopyLink = (url: string, id: string, name: string) => {
    navigator.clipboard.writeText(url);
    setCopiedCompanyId(id);
    toast.success(`Copied career portal link for ${name}!`);
    setTimeout(() => setCopiedCompanyId(null), 2000);
  };

  // Smooth slow scroll animation for pleasant gliding feel
  const scrollToSection = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (!el) return;

    const startPos = window.pageYOffset;
    const targetPos = el.getBoundingClientRect().top + startPos - 85;
    const distance = targetPos - startPos;
    const duration = 750; // 750ms slow, luxurious scroll
    let startTimestamp: number | null = null;

    const step = (timestamp: number) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const elapsed = timestamp - startTimestamp;
      const progress = Math.min(elapsed / duration, 1);

      // easeInOutCubic: slow start, gentle acceleration, slow finish
      const ease =
        progress < 0.5
          ? 4 * progress * progress * progress
          : 1 - Math.pow(-2 * progress + 2, 3) / 2;

      window.scrollTo(0, startPos + distance * ease);

      if (progress < 1) {
        window.requestAnimationFrame(step);
      }
    };

    window.requestAnimationFrame(step);
  };

  return (
    <div className="space-y-12 max-w-7xl mx-auto pb-20">
      {/* ----------------------------------------------------------------- */}
      {/* 1. HERO SECTION (Pleasant, Soft Ambient Glow, Crisp Emerald)     */}
      {/* ----------------------------------------------------------------- */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-950 text-white p-6 sm:p-10 lg:p-12 shadow-2xl border border-emerald-700/50">
        <div className="relative z-10 max-w-4xl space-y-4">
          <BackButton fallback="/dashboard" label="Back to Dashboard" className="text-emerald-200 hover:text-white mb-2" />

          {/* Live Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/20 text-emerald-300 text-xs sm:text-sm font-semibold border border-emerald-500/30 shadow-inner">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
            </span>
            <span>Campus360 Placement Season 2025–2026 Active</span>
          </div>

          {/* Title */}
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight text-white">
            Placement Launchpad ({currentDepartment?.code})
          </h1>

          {/* Subtitle */}
          <p className="text-emerald-100/90 text-sm sm:text-base lg:text-lg leading-relaxed max-w-2xl font-normal">
            Master every campus recruitment milestone with real hiring data, company-specific
            aptitude patterns, and technical drills tailored specifically for <strong>{currentDepartment?.name}</strong>.
          </p>

          {/* Quick Jump Action Pills */}
          <div className="pt-3 flex flex-wrap items-center gap-2.5">
            <Link
              to="/placements/ai-coach"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-300 hover:from-emerald-300 hover:to-teal-200 text-emerald-950 font-extrabold text-xs sm:text-sm shadow-md transition-all hover:scale-105 active:scale-95"
            >
              <Brain className="h-4 w-4" />
              <span>Interview Practice Hub</span>
            </Link>
            <button
              type="button"
              onClick={(e) => scrollToSection(e, 'roadmap')}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs sm:text-sm border border-white/20 transition-all hover:scale-105 cursor-pointer shadow-xs"
            >
              <Compass className="h-4 w-4 text-emerald-300" />
              <span>5-Round Roadmap</span>
            </button>
            <button
              type="button"
              onClick={(e) => scrollToSection(e, 'companies')}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs sm:text-sm border border-white/20 transition-all hover:scale-105 cursor-pointer shadow-xs"
            >
              <Building2 className="h-4 w-4 text-teal-300" />
              <span>Hiring Companies</span>
            </button>
            <button
              type="button"
              onClick={(e) => scrollToSection(e, 'platforms')}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs sm:text-sm border border-white/20 transition-all hover:scale-105 cursor-pointer shadow-xs"
            >
              <Globe className="h-4 w-4 text-sky-300" />
              <span>Top Prep Tools</span>
            </button>
          </div>
        </div>

        {/* 4 Distinctive Stats Capsules */}
        <div className="relative z-10 mt-8 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 pt-6 border-t border-emerald-800/80">
          <div className="bg-white/5 backdrop-blur-md rounded-2xl p-4 border border-white/10 hover:bg-white/10 transition-colors">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-emerald-500/20 text-emerald-300 rounded-xl">
                <BookOpen className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xl sm:text-2xl font-extrabold text-white">2,500+</p>
                <p className="text-xs text-emerald-200/80 font-medium">Practice Resources</p>
              </div>
            </div>
            <p className="mt-2 text-[11px] text-emerald-300/70">Aptitude, DSA & company papers</p>
          </div>

          <div className="bg-white/5 backdrop-blur-md rounded-2xl p-4 border border-white/10 hover:bg-white/10 transition-colors">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-teal-500/20 text-teal-300 rounded-xl">
                <Building2 className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xl sm:text-2xl font-extrabold text-white">85+</p>
                <p className="text-xs text-emerald-200/80 font-medium">Companies Hiring</p>
              </div>
            </div>
            <p className="mt-2 text-[11px] text-emerald-300/70">Campus & national drives</p>
          </div>

          <div className="bg-white/5 backdrop-blur-md rounded-2xl p-4 border border-white/10 hover:bg-white/10 transition-colors">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-sky-500/20 text-sky-300 rounded-xl">
                <Target className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xl sm:text-2xl font-extrabold text-white">5</p>
                <p className="text-xs text-emerald-200/80 font-medium">Rounds Covered</p>
              </div>
            </div>
            <p className="mt-2 text-[11px] text-emerald-300/70">Full recruitment lifecycle</p>
          </div>

          <div className="bg-white/5 backdrop-blur-md rounded-2xl p-4 border border-white/10 hover:bg-white/10 transition-colors">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-amber-500/20 text-amber-300 rounded-xl">
                <Trophy className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xl sm:text-2xl font-extrabold text-white">94.8%</p>
                <p className="text-xs text-emerald-200/80 font-medium">Offer Clearance</p>
              </div>
            </div>
            <p className="mt-2 text-[11px] text-emerald-300/70">Verified campus placements</p>
          </div>
        </div>

        {/* Ambient Decorative Glows */}
        <div className="absolute right-0 bottom-0 top-0 w-96 bg-gradient-to-l from-emerald-500/15 to-transparent pointer-events-none" />
        <div className="absolute -right-16 -top-16 w-80 h-80 rounded-full bg-emerald-400/15 blur-3xl pointer-events-none" />
      </section>

      {/* Engineering Branch Banner */}
      <DepartmentBanner sectionName="placements" />

      {/* ----------------------------------------------------------------- */}
      {/* 2. PLACEMENT PREPARATION & SCREENER SPOTLIGHT CARD                 */}
      {/* ----------------------------------------------------------------- */}
      <section className="bg-gradient-to-r from-emerald-900 via-teal-900 to-emerald-950 rounded-3xl p-6 sm:p-8 text-white shadow-xl border border-emerald-500/40 relative overflow-hidden">
        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-400/20 text-emerald-300 text-xs font-bold border border-emerald-400/30">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Campus360 Placement Preparation Active</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight leading-snug">
              Placement Preparation & Interview Screener ({currentDepartment?.code})
            </h2>
            <p className="text-xs sm:text-sm text-emerald-100/90 leading-relaxed font-normal">
              Tailored for campus recruitment drives and core engineering screening for <strong>{currentDepartment?.name}</strong>.
              Practice behavioral STAR answers, master quantitative speed shortcuts,
              and run branch technical screening drills.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <span className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-white/10 text-emerald-200 border border-white/10">
                💬 Placement Guidance
              </span>
              <span className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-white/10 text-emerald-200 border border-white/10">
                💻 Technical Screener
              </span>
              <span className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-white/10 text-emerald-200 border border-white/10">
                👔 Mock HR Round (STAR Framework)
              </span>
              <span className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-white/10 text-emerald-200 border border-white/10">
                🔢 Aptitude Speed Drills
              </span>
              <span className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-white/10 text-emerald-200 border border-white/10">
                🗣️ GD Debate Frameworks
              </span>
            </div>
          </div>

          <Link
            to="/placements/ai-coach"
            className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-400 to-teal-300 hover:from-emerald-300 hover:to-teal-200 text-emerald-950 font-black text-sm shadow-xl transition-all hover:scale-105 active:scale-95 shrink-0"
          >
            <Brain className="h-4 w-4" />
            <span>Launch Interview Practice Hub</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="absolute right-0 bottom-0 top-0 w-80 bg-gradient-to-l from-emerald-400/10 to-transparent pointer-events-none" />
      </section>

      {/* ----------------------------------------------------------------- */}
      {/* 3. PLACEMENT PREPARATION ROADMAP (Theme-Specific Pleasant Cards) */}
      {/* ----------------------------------------------------------------- */}
      <section id="roadmap" className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-emerald-700 font-bold text-xs uppercase tracking-wider mb-1">
              <Compass className="h-4 w-4 text-emerald-600" />
              <span>Step-by-Step Pathway</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
              Placement Preparation Roadmap
            </h2>
            <p className="text-gray-600 text-xs sm:text-sm mt-1 max-w-2xl">
              5 milestone stages crafted to transition engineering students into confident, offer-ready candidates.
            </p>
          </div>

          <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200/80 self-start sm:self-auto shadow-2xs">
            5 Distinct Modules Available
          </span>
        </div>

        {/* 5 Distinct Themed Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {activeRoadmapRounds.map((round) => {
            const IconComponent = round.icon;
            const theme = round.theme;

            return (
              <div
                key={round.id}
                className={`bg-white rounded-3xl border border-gray-200/90 p-6 shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between group relative overflow-hidden ${theme.border} hover:-translate-y-1`}
              >
                {/* Visual Top Gradient Rim */}
                <div
                  className={`absolute top-0 left-0 right-0 h-2 bg-gradient-to-r ${
                    round.id === 1
                      ? 'from-violet-500 to-purple-500'
                      : round.id === 2
                      ? 'from-emerald-500 to-teal-500'
                      : round.id === 3
                      ? 'from-rose-500 to-amber-500'
                      : round.id === 4
                      ? 'from-sky-500 to-blue-500'
                      : 'from-amber-500 to-emerald-500'
                  }`}
                />

                {/* Soft Corner Backdrop Glow */}
                <div
                  className={`absolute -top-12 -right-12 w-32 h-32 rounded-full bg-gradient-to-br ${theme.gradient} pointer-events-none blur-xl`}
                />

                <div>
                  {/* Round Header with Icon + Milestone Badge */}
                  <div className="flex items-center justify-between gap-3 mb-4 pt-1">
                    <div
                      className={`h-12 w-12 rounded-2xl flex items-center justify-center font-bold text-lg shadow-xs transition-transform group-hover:scale-105 ${theme.iconBg}`}
                    >
                      <IconComponent className="h-6 w-6" />
                    </div>

                    <div className="flex items-center gap-2">
                      <span className={`text-xs font-black px-2.5 py-1 rounded-full border ${theme.badgeBg}`}>
                        {round.roundNumber}
                      </span>
                      <span className="text-xs font-black text-slate-950 bg-slate-100 px-2.5 py-0.5 rounded-full border border-slate-300 shadow-2xs">
                        {round.duration}
                      </span>
                    </div>
                  </div>

                  {/* Title & Description */}
                  <h3 className="text-xl font-black text-slate-950 group-hover:text-emerald-800 transition-colors">
                    {round.title}
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm text-slate-700 leading-relaxed font-medium">
                    {round.briefDescription}
                  </p>

                  {/* Topics Covered Pill List */}
                  <div className="mt-4 pt-4 border-t border-slate-200">
                    <p className="text-xs font-black text-slate-900 uppercase tracking-wider mb-2">
                      Key Syllabus Drills
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {round.keyTopics.map((topic) => (
                        <span
                          key={topic}
                          className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-900 text-xs font-bold border border-slate-300"
                        >
                          {topic}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Resource highlight badge */}
                  <div className="mt-4 flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs font-bold">
                    <Award className="h-4 w-4 text-emerald-700 shrink-0" />
                    <span>{round.resourceCount}</span>
                  </div>
                </div>

                {/* Internal Link to Round Sub-page */}
                <div className="mt-6 pt-4 border-t border-gray-100">
                  <Link
                    to={round.path}
                    className={`w-full inline-flex items-center justify-between px-4 py-3 rounded-xl text-white font-bold text-xs sm:text-sm shadow-xs transition-all duration-200 ${theme.btnBg} active:scale-95`}
                  >
                    <span>Practice {round.title.split(' ')[0]} Round</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ----------------------------------------------------------------- */}
      {/* 4. CURRENT RECRUITING COMPANIES (Branded Pleasant Cards by Tier)  */}
      {/* ----------------------------------------------------------------- */}
      <section id="companies" className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-emerald-700 font-bold text-xs uppercase tracking-wider mb-1">
              <Briefcase className="h-4 w-4 text-emerald-600" />
              <span>Campus Recruitment Drives</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
              Companies Hiring for {currentDepartment?.name}
            </h2>
            <p className="text-gray-600 text-xs sm:text-sm mt-1 max-w-2xl">
              Authentic recruiters actively hiring {currentDepartment?.code} graduates. Check salary bands,
              evaluation criteria, and visit verified official portals.
            </p>
          </div>

          {/* Quick Counter */}
          <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200/80 text-emerald-900 text-xs font-bold self-start md:self-auto shadow-2xs">
            <Building2 className="h-3.5 w-3.5 text-emerald-700" />
            <span>Showing {filteredCompanies.length} of {activeDepartmentCompanies.length} {currentDepartment?.code} Recruiters</span>
          </div>
        </div>

        {/* Filter Toolbar (Clean, Symmetrical, Emerald Aesthetic) */}
        <div className="bg-white rounded-3xl p-4 sm:p-5 border border-gray-200/90 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            {/* Search Bar */}
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
              <input
                type="text"
                placeholder="Search by company name, role (e.g. SDE, Analyst), or tech stack..."
                value={companySearch}
                onChange={(e) => setCompanySearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:border-emerald-700 text-xs sm:text-sm placeholder:text-slate-500 text-slate-900 transition"
              />
              {companySearch && (
                <button
                  type="button"
                  onClick={() => setCompanySearch('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-600 hover:text-slate-900 px-1.5 py-0.5 rounded cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Tier Filter Buttons */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
              {(['All', 'Super Dream', 'Dream', 'Core'] as const).map((tier) => (
                <button
                  key={tier}
                  type="button"
                  onClick={() => setSelectedTier(tier)}
                  className={`px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                    selectedTier === tier
                      ? 'bg-emerald-100 text-emerald-950 border border-emerald-300 font-extrabold shadow-2xs'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                  }`}
                >
                  {tier === 'All' ? 'All Tiers' : tier}
                </button>
              ))}
            </div>
          </div>

          {/* Secondary Industry Filter Pills */}
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200">
            <span className="text-xs font-extrabold text-slate-900 mr-1">Sector:</span>
            {[
              { id: 'All', label: 'All Sectors' },
              { id: 'Product', label: 'Product & SaaS (Google, Amazon, Freshworks...)' },
              { id: 'IT Services', label: 'IT Services (TCS, Infosys, Wipro...)' },
              { id: 'Consulting', label: 'Consulting (Deloitte, Accenture, Capgemini)' },
            ].map((ind) => (
              <button
                key={ind.id}
                type="button"
                onClick={() => setSelectedIndustry(ind.id)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer border ${
                  selectedIndustry === ind.id
                    ? 'bg-emerald-100 text-emerald-950 font-extrabold border-emerald-300'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-200'
                }`}
              >
                {ind.label}
              </button>
            ))}
          </div>
        </div>

        {/* Company Cards Grid (Visual Diversity with Brand Avatars & Tier Accents) */}
        {filteredCompanies.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 shadow-xs">
            <Building2 className="h-12 w-12 text-slate-400 mx-auto mb-3" />
            <h3 className="text-base font-extrabold text-slate-900">No recruiters match your criteria</h3>
            <p className="text-xs sm:text-sm text-slate-700 mt-1 max-w-md mx-auto">
              Try adjusting your search terms or clearing the tier and sector filters to see more companies.
            </p>
            <button
              type="button"
              onClick={() => {
                setCompanySearch('');
                setSelectedTier('All');
                setSelectedIndustry('All');
              }}
              className="mt-4 px-4 py-2 bg-emerald-800 text-white rounded-xl text-xs font-bold hover:bg-emerald-900 transition cursor-pointer shadow-xs"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCompanies.map((company) => {
              // Branded logo config
              const brand = COMPANY_BRAND_MAP[company.id] || {
                initials: company.name.substring(0, 3).toUpperCase(),
                gradient: 'from-emerald-600 to-teal-700',
                textColor: 'text-white',
              };

              // Tier-specific visual accent
              const tierBadge =
                company.tier === 'Super Dream'
                  ? {
                      bg: 'bg-amber-100 text-amber-950 border-amber-300',
                      iconColor: 'text-amber-600',
                      packageBg: 'bg-gradient-to-r from-amber-50 to-amber-100 text-amber-900 border-amber-200',
                      accentTop: 'from-amber-400 to-orange-400',
                    }
                  : company.tier === 'Dream'
                  ? {
                      bg: 'bg-emerald-100 text-emerald-950 border-emerald-300',
                      iconColor: 'text-emerald-600',
                      packageBg: 'bg-gradient-to-r from-emerald-50 to-teal-50 text-emerald-900 border-emerald-200',
                      accentTop: 'from-emerald-400 to-teal-400',
                    }
                  : {
                      bg: 'bg-slate-100 text-slate-800 border-slate-300',
                      iconColor: 'text-slate-600',
                      packageBg: 'bg-gradient-to-r from-slate-50 to-cyan-50 text-slate-800 border-slate-200',
                      accentTop: 'from-slate-400 to-teal-400',
                    };

              const isCopied = copiedCompanyId === company.id;

              return (
                <div
                  key={company.id}
                  className="bg-white rounded-3xl border border-gray-200/90 hover:border-emerald-400 p-6 shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between group relative overflow-hidden"
                >
                  {/* Subtle Top Border Strip */}
                  <div className={`absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r ${tierBadge.accentTop}`} />

                  <div>
                    {/* Top Row: Avatar + Title + Package */}
                    <div className="flex items-start justify-between gap-3 mb-4">
                      <div className="flex items-center gap-3">
                        {/* Branded Company Icon Avatar */}
                        <div
                          className={`h-12 w-12 rounded-2xl bg-gradient-to-br ${brand.gradient} ${brand.textColor} flex items-center justify-center font-black text-xs sm:text-sm tracking-wider shadow-sm shrink-0`}
                        >
                          {brand.initials}
                        </div>

                        <div>
                          <h3 className="text-base font-extrabold text-slate-900 group-hover:text-emerald-900 transition-colors leading-tight">
                            {company.name}
                          </h3>
                          <p className="text-xs text-slate-700 mt-0.5 flex items-center gap-1 font-semibold">
                            <Building2 className="h-3.5 w-3.5 text-slate-600 shrink-0" />
                            <span className="truncate">{company.industry}</span>
                          </p>
                        </div>
                      </div>

                      {/* Tier Pill */}
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold border shrink-0 ${tierBadge.bg}`}
                      >
                        <Star className={`h-3 w-3 ${tierBadge.iconColor} fill-current`} />
                        <span>{company.tier}</span>
                      </span>
                    </div>

                    {/* Prominent Package & Batch Row */}
                    <div className="flex items-center justify-between gap-2 p-3 rounded-2xl bg-slate-100/90 border border-slate-300 mb-4">
                      <div>
                        <div className="text-xs font-black uppercase tracking-wider text-slate-950">
                          Package Band
                        </div>
                        <div className="text-sm sm:text-base font-black text-emerald-950">
                          {company.packageRange}
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="text-xs font-black uppercase tracking-wider text-slate-950">
                          Batch
                        </div>
                        <div className="text-xs font-black text-slate-950">
                          {company.batchEligibility}
                        </div>
                      </div>
                    </div>

                    {/* Roles list */}
                    <div className="mb-4 space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-black text-slate-950 text-xs uppercase tracking-wider">
                          Key Roles:
                        </span>
                        <span className="text-xs text-emerald-950 font-black bg-emerald-100 px-2.5 py-0.5 rounded-md border border-emerald-300">
                          {company.hiringType}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {company.roles.map((role) => (
                          <span
                            key={role}
                            className="px-2.5 py-1 rounded-xl bg-slate-100 text-slate-950 text-xs font-bold border border-slate-300"
                          >
                            {role}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Skills Tag Cloud */}
                    <div className="mb-4">
                      <p className="text-xs font-black text-slate-950 uppercase tracking-wider mb-1.5">
                        Key Evaluation Focus
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {company.keySkills.map((skill) => (
                          <span
                            key={skill}
                            className="text-xs px-2.5 py-0.5 bg-emerald-100 text-emerald-950 rounded-lg font-black border border-emerald-300"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Location Info */}
                    <div className="flex items-center gap-1.5 text-xs text-slate-900 font-bold mb-4">
                      <MapPin className="h-3.5 w-3.5 text-slate-700 shrink-0" />
                      <span>HQ / Locations: <strong className="text-slate-950 font-black">{company.headquarters}</strong></span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center gap-2 pt-3 border-t border-slate-200">
                    <a
                      href={company.careerUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-900 hover:bg-emerald-950 active:bg-black text-white font-extrabold text-xs shadow-xs transition-all duration-150 cursor-pointer focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2"
                    >
                      <span>Apply on Career Portal</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                    <button
                      type="button"
                      onClick={() => handleCopyLink(company.careerUrl, company.id, company.name)}
                      title="Copy Career Portal URL"
                      className="p-2.5 rounded-xl border border-slate-300 hover:border-emerald-700 hover:bg-emerald-50 text-slate-700 hover:text-emerald-900 transition-colors cursor-pointer"
                    >
                      {isCopied ? (
                        <Check className="h-4 w-4 text-emerald-600" />
                      ) : (
                        <Globe className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* ----------------------------------------------------------------- */}
      {/* 5. BEST PLATFORMS QUICK LINKS (App-Store Aesthetic)              */}
      {/* ----------------------------------------------------------------- */}
      <section id="platforms" className="space-y-6">
        <div>
          <div className="inline-flex items-center gap-1.5 text-emerald-700 font-bold text-xs uppercase tracking-wider mb-1">
            <Globe className="h-4 w-4 text-emerald-600" />
            <span>Essential Practice Tools</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
            Best Placement Preparation Platforms ({currentDepartment?.code})
          </h2>
          <p className="text-gray-600 text-xs sm:text-sm mt-1 max-w-2xl">
            Curated industry-standard platforms recommended for <strong>{currentDepartment?.name}</strong> by campus alumni.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {activePlatforms.map((platform) => (
            <div
              key={platform.id}
              className="bg-white rounded-3xl border border-gray-200/90 p-5 shadow-xs hover:shadow-xl hover:border-emerald-400 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between group"
            >
              <div>
                {/* Header with App-like Badge + Rating */}
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div
                    className={`h-10 w-10 rounded-2xl bg-gradient-to-br ${platform.badgeBg} text-white font-black text-xs flex items-center justify-center shadow-xs`}
                  >
                    {platform.badgeInitials}
                  </div>

                  <span className="text-xs font-bold text-amber-900 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200 flex items-center gap-1 shadow-2xs">
                    <Star className="h-3 w-3 text-amber-500 fill-amber-400" />
                    <span>{platform.rating}</span>
                  </span>
                </div>

                {/* Platform Name & Domain */}
                <h3 className="text-base font-bold text-gray-900 group-hover:text-emerald-800 transition-colors">
                  {platform.name}
                </h3>
                <p className="text-[11px] text-emerald-700 font-mono mt-0.5">{platform.domain}</p>

                {/* Category Chip */}
                <span className="inline-block mt-2 px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 text-slate-700">
                  {platform.category}
                </span>

                {/* Description */}
                <p className="mt-2.5 text-xs text-gray-600 leading-relaxed font-normal">
                  {platform.description}
                </p>

                {/* Best For Callout */}
                <div className="mt-3 p-2.5 rounded-xl bg-slate-50 border border-slate-200/60 text-[11px] text-gray-700">
                  <span className="font-bold text-gray-900">Best for: </span>
                  {platform.bestFor}
                </div>
              </div>

              {/* Direct External Link */}
              <div className="mt-4 pt-3 border-t border-slate-200">
                <a
                  href={platform.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-slate-100 hover:bg-emerald-900 hover:text-white text-slate-800 font-extrabold text-xs transition-colors duration-150 cursor-pointer shadow-2xs border border-slate-300"
                >
                  <span>Open {platform.name}</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ----------------------------------------------------------------- */}
      {/* 6. PLACEMENT TIPS SECTION (Strategic Advice Cards)                */}
      {/* ----------------------------------------------------------------- */}
      <section className="space-y-6">
        <div>
          <div className="inline-flex items-center gap-1.5 text-emerald-800 font-bold text-xs uppercase tracking-wider mb-1">
            <Lightbulb className="h-4 w-4 text-emerald-700" />
            <span>Strategic Playbook</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Actionable Placement Hacks & Proven Strategies
          </h2>
          <p className="text-slate-700 text-xs sm:text-sm mt-1 max-w-2xl font-medium">
            Battle-tested guidance from senior campus recruiters and alumni to maximize your offer clearance rate.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {PLACEMENT_TIPS.map((tip) => {
            const Icon = tip.icon;
            return (
              <div
                key={tip.id}
                className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-xs hover:shadow-xl hover:border-emerald-600 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-3">
                    <div className="p-2.5 bg-emerald-100 text-emerald-950 rounded-2xl border border-emerald-300">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="text-[11px] font-extrabold text-emerald-950 bg-emerald-100 px-2.5 py-0.5 rounded-full border border-emerald-300">
                      {tip.category}
                    </span>
                  </div>

                  <h3 className="text-base font-extrabold text-slate-900 leading-snug">{tip.title}</h3>
                  <p className="mt-2 text-xs text-slate-700 leading-relaxed font-medium">{tip.summary}</p>

                  <div className="mt-3.5 p-3 rounded-2xl bg-emerald-50 border border-emerald-300 text-xs text-emerald-950">
                    <span className="font-extrabold text-emerald-950 block mb-0.5">Action Item:</span>
                    {tip.actionableStep}
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-200 flex items-center justify-between text-xs text-slate-700 font-semibold">
                  <span className="font-extrabold text-emerald-950">{tip.metric}</span>
                  <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ----------------------------------------------------------------- */}
      {/* 7. MOTIVATIONAL CTA BANNER                                       */}
      {/* ----------------------------------------------------------------- */}
      <section className="rounded-3xl bg-gradient-to-r from-emerald-900 via-teal-900 to-emerald-950 text-white p-6 sm:p-10 shadow-xl border border-emerald-700/60 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2 max-w-xl text-center md:text-left">
          <div className="inline-flex items-center gap-1.5 text-emerald-300 text-xs font-bold uppercase tracking-wider">
            <GraduationCap className="h-4 w-4" />
            <span>Ready for Campus Recruitment Season?</span>
          </div>
          <h3 className="text-2xl sm:text-3xl font-black text-white">
            Daily Consistency Beats Last-Minute Cramming
          </h3>
          <p className="text-emerald-100/80 text-xs sm:text-sm font-normal">
            Start with 1 hour of daily aptitude and 2 DSA coding problems to be fully campus-ready in 8 weeks.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 shrink-0 w-full md:w-auto">
          <Link
            to="/placements/aptitude"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-emerald-950 font-black text-xs sm:text-sm shadow-lg transition-all text-center"
          >
            <Zap className="h-4 w-4" />
            <span>Start Aptitude Practice</span>
          </Link>
          <Link
            to="/resume"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs sm:text-sm border border-white/20 transition-all text-center"
          >
            <span>Update ATS Resume</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}

export default PlacementsPage;
