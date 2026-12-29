import { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronDown,
  ChevronUp,
  Code2,
  Cpu,
  Cog,
  Zap,
  Building,
  ExternalLink,
  BookOpen,
  CheckCircle2,
  Check,
  Search,
  Clock,
  Layers,
  Terminal,
  Sparkles,
  Calendar,
  GraduationCap,
  Copy,
  Lightbulb,
  Target,
  ArrowRight,
  FileCode2,
} from 'lucide-react';
import { useDepartment } from '../../contexts/DepartmentContext';
import { DepartmentBanner } from '../../components/common/DepartmentBanner';
import { usePageMeta } from '../../components/common/PageMeta';
import toast from 'react-hot-toast';

type DepartmentKey = 'cs-it' | 'ece' | 'mech' | 'eee' | 'civil';

interface ResourceItem {
  name: string;
  url: string;
  badge: string;
  description: string;
  topics: string[];
}

interface SubjectItem {
  title: string;
  shortCode: string;
  url: string;
  description: string;
  topics: string[];
  keyQuestionsCount: number;
}

interface RoadmapWeek {
  week: number;
  title: string;
  level: string;
  focus: string;
  topics: string[];
  recommendedCount: string;
  milestone: string;
}

interface InterviewQuestion {
  id: number;
  question: string;
  category: 'OOP & Programming' | 'OS & Systems' | 'DBMS & SQL' | 'Networks' | 'Algorithms';
  hint: {
    summary: string;
    points: string[];
  };
}

// -------------------------------------------------------------
// Data: CS/IT Resources & Roadmap
// -------------------------------------------------------------

const csDsaResources: ResourceItem[] = [
  {
    name: 'LeetCode',
    url: 'https://leetcode.com/problemset/',
    badge: '2800+ Problems',
    description: 'The global standard for algorithmic coding interviews with categorized tags and difficulty tracks.',
    topics: ['Arrays', 'Two Pointers', 'Trees', 'Graphs', 'Dynamic Programming'],
  },
  {
    name: 'GeeksforGeeks DSA',
    url: 'https://www.geeksforgeeks.org/data-structures/',
    badge: 'Comprehensive Tutorials',
    description: 'In-depth conceptual articles, time complexity breakdowns, and multi-language implementations.',
    topics: ['Data Structures', 'Algorithms Analysis', 'Corner Cases', 'Implementations'],
  },
  {
    name: 'HackerRank',
    url: 'https://www.hackerrank.com/domains/data-structures',
    badge: 'Structured Challenges',
    description: 'Guided practice paths organized from beginner to advanced with domain badges and automated test suites.',
    topics: ['Linked Lists', 'Trees', 'Stacks & Queues', 'Disjoint Sets'],
  },
  {
    name: 'InterviewBit',
    url: 'https://www.interviewbit.com/courses/programming/',
    badge: 'Curated Problems',
    description: 'Time-boxed coding tracks with direct company tags (Google, Amazon, Microsoft) and scorecard metrics.',
    topics: ['Math', 'Binary Search', 'Backtracking', 'Greedy', 'Bit Manipulation'],
  },
  {
    name: 'NeetCode',
    url: 'https://neetcode.io/',
    badge: 'Roadmap 150 Must-Do',
    description: 'Visual pattern roadmap for the 150 fundamental coding interview questions with video explanations.',
    topics: ['Blind 75', 'NeetCode 150', 'System Design', 'Pattern Mapping'],
  },
  {
    name: "Striver's SDE Sheet",
    url: 'https://takeuforward.org/interviews/strivers-sde-sheet-top-coding-interview-problems/',
    badge: '191 Top Problems',
    description: 'Elite curated question sheet created by Raj Vikramaditya, covering all core patterns asked in top product firms.',
    topics: ['Recursion', 'Binary Trees', 'BST', 'DP', 'Tries', 'String Algorithms'],
  },
];

const csCoreSubjects: SubjectItem[] = [
  {
    title: 'Database Management Systems (DBMS)',
    shortCode: 'DBMS',
    url: 'https://www.geeksforgeeks.org/dbms/',
    description: 'Relational data models, ER diagrams, query optimization, concurrency control, and storage management.',
    topics: ['ACID Properties', 'Normalization (1NF–BCNF)', 'Indexing & B+ Trees', 'SQL Joins', 'Transactions'],
    keyQuestionsCount: 45,
  },
  {
    title: 'Operating Systems (OS)',
    shortCode: 'OS',
    url: 'https://www.geeksforgeeks.org/operating-systems/',
    description: 'Architecture of modern kernels, process scheduling, synchronization, memory hierarchies, and filesystems.',
    topics: ['Process vs Thread', 'CPU Scheduling', 'Virtual Memory & Paging', 'Deadlocks', 'Semaphores & Mutex'],
    keyQuestionsCount: 40,
  },
  {
    title: 'Computer Networks (CN)',
    shortCode: 'CN',
    url: 'https://www.geeksforgeeks.org/computer-network-tutorials/',
    description: 'Layered communication architectures, reliable packet transport, routing protocols, and internet applications.',
    topics: ['OSI & TCP/IP Model', '3-Way Handshake', 'TCP vs UDP', 'IP Addressing & Subnetting', 'DNS & HTTP/HTTPS'],
    keyQuestionsCount: 38,
  },
  {
    title: 'OOP Concepts & Design',
    shortCode: 'OOP',
    url: 'https://www.geeksforgeeks.org/object-oriented-programming-oops-concept-in-java/',
    description: 'Object-oriented paradigm fundamentals, class hierarchies, design principles, and runtime polymorphism.',
    topics: ['Encapsulation', 'Abstraction', 'Inheritance', 'Polymorphism', 'SOLID Principles'],
    keyQuestionsCount: 35,
  },
];

const csRoadmap: RoadmapWeek[] = [
  {
    week: 1,
    title: 'Arrays, Strings & Hashing',
    level: 'Easy to Medium',
    focus: 'Linear data structures, two-pointer traversals, prefix sums, and hash table mappings.',
    topics: [
      'Two-Sum & 3-Sum problems',
      'Sliding Window & Substring patterns',
      'Prefix Sums & Kadane’s Algorithm',
      'String Anagrams & Palindromic checks',
      'Hash Map & Set constant-time lookups',
    ],
    recommendedCount: '15–20 problems',
    milestone: 'Comfort with O(N) linear scans and space-time tradeoff intuition.',
  },
  {
    week: 2,
    title: 'Linked Lists, Stacks, Queues & Trees',
    level: 'Medium',
    focus: 'Pointer manipulation, recursion, monotonic stack properties, and hierarchical tree traversals.',
    topics: [
      'Reverse Linked List & Fast-Slow Pointers',
      'LRU Cache & Min Stack implementation',
      'Binary Tree BFS (Level Order) & DFS (Pre/In/Post)',
      'Lowest Common Ancestor & Diameter of Tree',
      'Binary Search Trees (BST) validation & searching',
    ],
    recommendedCount: '20–25 problems',
    milestone: 'Mastery of recursive tree states and LIFO/FIFO buffer techniques.',
  },
  {
    week: 3,
    title: 'Graphs, Dynamic Programming & Greedy',
    level: 'Medium to Hard',
    focus: 'Graph representations, traversal algorithms, topological sorting, state transitions, and optimal subproblems.',
    topics: [
      'Graph BFS & DFS (Island counting, Flood Fill)',
      'Dijkstra’s Algorithm & Topological Sort (Kahn’s)',
      '1D DP (Climbing Stairs, House Robber, Coin Change)',
      '2D DP (0/1 Knapsack, Longest Common Subsequence)',
      'Greedy Interval Scheduling & Activity Selection',
    ],
    recommendedCount: '20–25 problems',
    milestone: 'Ability to recognize overlapping subproblems and model graph dependencies.',
  },
  {
    week: 4,
    title: 'Advanced Topics, System Design Basics & Mock Interviews',
    level: 'Comprehensive',
    focus: 'Specialized data structures, basic Low-Level Design (LLD), High-Level Design (HLD) concepts, and timed rounds.',
    topics: [
      'Tries & Prefix Word Search',
      'Bit Manipulation & Heaps (Priority Queue top-K)',
      'System Design Basics: Caching, Load Balancers, Sharding',
      'Low-Level Class Design (Parking Lot, Tic-Tac-Toe)',
      'Timed 45-minute Mock Coding Interviews',
    ],
    recommendedCount: '15 problems + 5 Mock Sessions',
    milestone: 'Interview-ready verbalization, clean code production, and edge case coverage.',
  },
];

// -------------------------------------------------------------
// Data: Other Departments (ECE, Mech, EEE, Civil)
// -------------------------------------------------------------

interface DepartmentDetails {
  key: DepartmentKey;
  name: string;
  tagline: string;
  subjects: SubjectItem[];
  extraResources: ResourceItem[];
  prepFocus: string[];
  topCompanies: string[];
}

const otherDepartmentsData: Record<Exclude<DepartmentKey, 'cs-it'>, DepartmentDetails> = {
  ece: {
    key: 'ece',
    name: 'Electronics / ECE',
    tagline: 'Hardware description, digital circuits, microcontrollers, embedded C, and signal processing',
    subjects: [
      {
        title: 'Digital Electronics & Logic Design',
        shortCode: 'DLD',
        url: 'https://www.geeksforgeeks.org/digital-electronics-logic-design-tutorials/',
        description: 'Boolean algebra, Karnaugh maps, combinational logic (mux/demux, encoders), and sequential circuits.',
        topics: ['K-Maps & Minimization', 'Flip-Flops (SR, JK, D, T)', 'Synchronous Counters', 'Finite State Machines (FSM)', 'Timing Hazards'],
        keyQuestionsCount: 40,
      },
      {
        title: 'Signals & Systems',
        shortCode: 'S&S',
        url: 'https://www.geeksforgeeks.org/signals-and-systems/',
        description: 'Continuous and discrete time signals, Fourier transform, Laplace transform, Z-transform, and LTI systems.',
        topics: ['LTI System Properties', 'Fourier & Laplace Transform', 'Z-Transform & ROC', 'Nyquist Sampling Theorem', 'Convolution & Correlation'],
        keyQuestionsCount: 32,
      },
      {
        title: 'Embedded Systems & Microcontrollers',
        shortCode: 'EMB',
        url: 'https://www.geeksforgeeks.org/embedded-systems/',
        description: 'Microcontroller architecture (ARM Cortex, 8051), interrupt service routines, and serial protocols.',
        topics: ['Timers & Interrupts', 'UART, I2C, SPI Protocols', 'GPIO & ADC/DAC', 'RTOS Fundamentals', 'Memory Architecture'],
        keyQuestionsCount: 36,
      },
      {
        title: 'VLSI Design & Semiconductor Devices',
        shortCode: 'VLSI',
        url: 'https://www.geeksforgeeks.org/vlsi-design/',
        description: 'MOSFET physics, CMOS inverter characteristics, layout design rules, and static timing analysis.',
        topics: ['CMOS Logic Inverters', 'Setup & Hold Time Violations', 'Verilog/VHDL Syntax', 'Static Timing Analysis (STA)', 'FPGA vs ASIC Flow'],
        keyQuestionsCount: 30,
      },
      {
        title: 'C & C++ for Embedded Firmware',
        shortCode: 'C/C++',
        url: 'https://www.geeksforgeeks.org/c-programming-language/',
        description: 'Low-level memory management, pointers, bitwise manipulation, and hardware register abstraction.',
        topics: ['Pointers & Memory Addresses', 'Bitwise Operators & Bitmasking', 'Volatile & Const Keywords', 'Function Pointers & Callbacks', 'Inline Assembly'],
        keyQuestionsCount: 42,
      },
    ],
    extraResources: [
      {
        name: 'All About Circuits',
        url: 'https://www.allaboutcircuits.com/',
        badge: 'Free Interactive Textbook',
        description: 'World-renowned online learning community covering analog/digital circuit analysis, semiconductors, and test benches.',
        topics: ['Op-Amps', 'BJT & MOSFET Curves', 'Circuit Simulation', 'Power Electronics'],
      },
      {
        name: 'EDA Playground',
        url: 'https://edaplayground.com/',
        badge: 'Online HDL Simulation',
        description: 'Simulate Verilog, SystemVerilog, and VHDL directly in browser with industry standard simulators.',
        topics: ['Verilog Testbenches', 'SystemVerilog Assertions', 'UVM Basics', 'Waveform Inspection'],
      },
    ],
    prepFocus: [
      'Master Setup and Hold time equations ($T_{clk} \\ge T_{cq} + T_{comb} + T_{setup}$)',
      'Brush up on Bitwise tricks (checking/clearing/toggling bits via `&`, `|`, `^`, `~`)',
      'Understand communication protocols: difference between I2C (2-wire, master-slave) vs SPI (4-wire, full-duplex)',
      'Be ready to write Verilog code for a D Flip-Flop, 4:1 Mux, and a 4-bit synchronous counter',
    ],
    topCompanies: ['Qualcomm', 'Texas Instruments', 'Intel', 'NVIDIA', 'MediaTek', 'Bosch', 'STMicroelectronics'],
  },
  mech: {
    key: 'mech',
    name: 'Mechanical Engineering',
    tagline: 'Thermal sciences, fluid dynamics, design of machine elements, manufacturing, and CAD modeling',
    subjects: [
      {
        title: 'Thermodynamics & Heat Transfer',
        shortCode: 'THERMO',
        url: 'https://www.geeksforgeeks.org/thermodynamics/',
        description: 'First & Second Laws, Carnot cycle, Rankine, Otto & Diesel cycles, conduction, convection, and radiation.',
        topics: ['Laws of Thermodynamics', 'Carnot & Otto Cycles', 'Entropy & Exergy', 'Fourier’s Law of Conduction', 'Heat Exchangers'],
        keyQuestionsCount: 38,
      },
      {
        title: 'Fluid Mechanics & Hydraulic Machinery',
        shortCode: 'FM',
        url: 'https://www.geeksforgeeks.org/fluid-mechanics/',
        description: 'Fluid statics, Bernoulli equation, Navier-Stokes, boundary layer theory, Pelton & Francis turbines.',
        topics: ['Bernoulli’s Theorem', 'Reynolds Number & Flow Regimes', 'Boundary Layer Thickness', 'Centrifugal Pumps', 'Pelton & Francis Turbines'],
        keyQuestionsCount: 34,
      },
      {
        title: 'Manufacturing Processes & Materials',
        shortCode: 'MFG',
        url: 'https://www.geeksforgeeks.org/manufacturing-processes/',
        description: 'Casting, welding, metal forming, CNC machining, and iron-carbon phase equilibrium diagrams.',
        topics: ['Casting Defects & Gating', 'Arc & TIG/MIG Welding', 'Iron-Carbon Phase Diagram', 'Heat Treatments (Quenching, Annealing)', 'CNC G & M Codes'],
        keyQuestionsCount: 35,
      },
      {
        title: 'CAD / CAM & Engineering Mechanics',
        shortCode: 'CAD',
        url: 'https://www.geeksforgeeks.org/computer-aided-design-cad/',
        description: 'Geometric modeling, 3D parametric design, GD&T, finite element analysis basics, and automated manufacturing.',
        topics: ['SolidWorks / CATIA Modeling', 'GD&T Symbols & Tolerances', 'Stress-Strain Curves & Mohr Circle', 'SFD & BMD Diagrams', 'FEA Meshing Fundamentals'],
        keyQuestionsCount: 28,
      },
    ],
    extraResources: [
      {
        name: 'Engineering ToolBox',
        url: 'https://www.engineeringtoolbox.com/',
        badge: 'Practical Reference Tables',
        description: 'Comprehensive engineering calculations, material properties, thermodynamics steam tables, and structural sizing.',
        topics: ['Steam Tables', 'Beam Deflection Formulas', 'Pipe Friction Factors', 'Material Properties'],
      },
      {
        name: 'NPTEL Mechanical Engineering',
        url: 'https://nptel.ac.in/courses/mechanical-engineering',
        badge: 'IIT Video Lectures',
        description: 'Direct lecture archives by IIT professors covering Theory of Machines, Machine Design, and Fluid Power.',
        topics: ['Machine Design', 'Kinematics', 'Dynamics of Machinery', 'Applied Thermodynamics'],
      },
    ],
    prepFocus: [
      'Draw and explain Stress-Strain curves for ductile (mild steel) vs brittle (cast iron) materials',
      'Explain the working difference between Otto, Diesel, and Dual combustion cycles',
      'Construct Shear Force (SFD) and Bending Moment (BMD) diagrams for simply supported and cantilever beams',
      'Understand GD&T (Geometric Dimensioning and Tolerancing) basics such as flatness, cylindricity, and true position',
    ],
    topCompanies: ['Tata Motors', 'Larsen & Toubro (L&T)', 'Mahindra & Mahindra', 'Bosch', 'Schlumberger', 'Thermax', 'Hero MotoCorp'],
  },
  eee: {
    key: 'eee',
    name: 'Electrical / EEE',
    tagline: 'Power generation, high-voltage transmission, AC/DC machines, control systems, and circuit theory',
    subjects: [
      {
        title: 'Power Systems & Grid Transmission',
        shortCode: 'PS',
        url: 'https://www.geeksforgeeks.org/electrical-power-system/',
        description: 'Generation, transmission line models, fault analysis, symmetrical components, and protective switchgear.',
        topics: ['Transmission Line Models', 'Symmetrical Fault Analysis', 'Per Unit System', 'Switchgear & Circuit Breakers', 'Load Flow (Gauss-Seidel)'],
        keyQuestionsCount: 36,
      },
      {
        title: 'Control Systems Engineering',
        shortCode: 'CS',
        url: 'https://www.geeksforgeeks.org/control-systems/',
        description: 'Transfer functions, block diagram reduction, Routh-Hurwitz stability, Root Locus, and Bode frequency plots.',
        topics: ['Transfer Functions', 'Routh-Hurwitz Stability', 'Root Locus Technique', 'Bode & Nyquist Plots', 'PID Controller Tuning'],
        keyQuestionsCount: 34,
      },
      {
        title: 'Electrical Machines (Transformers, Motors)',
        shortCode: 'EM',
        url: 'https://www.geeksforgeeks.org/electrical-machines/',
        description: 'Electromagnetic conversion, DC motors, single/3-phase transformers, induction motors, and synchronous alternators.',
        topics: ['Transformer Equivalent Circuit', 'Induction Motor Torque-Slip Curve', 'DC Motor Speed Control', 'Synchronous Motor V-Curves', 'Open/Short Circuit Tests'],
        keyQuestionsCount: 40,
      },
      {
        title: 'Circuit Theory & Network Analysis',
        shortCode: 'NET',
        url: 'https://www.geeksforgeeks.org/network-analysis-electric-circuits/',
        description: 'Kirchhoff’s laws, network theorems (Thevenin, Norton, Superposition), two-port networks, and transient responses.',
        topics: ['Thevenin & Norton Theorem', 'Maximum Power Transfer', 'RLC Transient Response', 'Two-Port Network Parameters', 'AC Resonance (Series & Parallel)'],
        keyQuestionsCount: 38,
      },
      {
        title: 'Power Electronics & Drives',
        shortCode: 'PE',
        url: 'https://www.geeksforgeeks.org/power-electronics-introduction/',
        description: 'Power semiconductor switching, rectifiers, inverters, choppers, and variable frequency motor drives.',
        topics: ['SCR, IGBT & MOSFET Switches', 'Buck & Boost Converters', 'Single-Phase & 3-Phase Inverters', 'PWM Inverter Control', 'V/f Speed Control of Motors'],
        keyQuestionsCount: 30,
      },
    ],
    extraResources: [
      {
        name: 'All About Circuits: AC & Power',
        url: 'https://www.allaboutcircuits.com/textbook/alternating-current/',
        badge: 'Illustrated AC Handbook',
        description: 'Clear, pictorial explanations of phasor analysis, 3-phase power, reactive power compensation, and transformers.',
        topics: ['Phasor Diagrams', 'Power Factor Correction', 'Delta-Wye Conversions', 'Polyphase Systems'],
      },
    ],
    prepFocus: [
      'Draw the Torque-Speed characteristic of a 3-phase squirrel cage induction motor and explain slip',
      'Explain Power Factor and the methods used to improve it (shunt capacitors, synchronous condensers)',
      'Solve Thevenin’s equivalent circuits with both independent and dependent electrical sources',
      'Understand the working principle of DC-DC Buck (step-down) and Boost (step-up) converters',
    ],
    topCompanies: ['ABB', 'Siemens', 'Schneider Electric', 'General Electric (GE)', 'Tata Power', 'BHEL', 'Alstom'],
  },
  civil: {
    key: 'civil',
    name: 'Civil Engineering',
    tagline: 'Structural analysis, reinforced concrete, fluid hydraulics, geotechnical soil mechanics, and surveying',
    subjects: [
      {
        title: 'Structural Analysis & RCC Design',
        shortCode: 'STRUCT',
        url: 'https://www.geeksforgeeks.org/structural-analysis/',
        description: 'Static & kinematic indeterminacy, moment distribution method, limit state method for RCC beams and columns.',
        topics: ['Determinate vs Indeterminate Structures', 'Moment Distribution Method', 'Limit State of Collapse vs Serviceability', 'Under vs Over-reinforced Beams', 'Shear Reinforcement Design'],
        keyQuestionsCount: 42,
      },
      {
        title: 'Fluid Mechanics & Open Channel Hydraulics',
        shortCode: 'HYD',
        url: 'https://www.geeksforgeeks.org/fluid-mechanics/',
        description: 'Hydrostatic pressure on submerged surfaces, continuity & Bernoulli equations, Manning’s open channel flow.',
        topics: ['Hydrostatic Forces & Center of Pressure', 'Manning’s & Chezy’s Formulas', 'Hydraulic Jump & Energy Dissipation', 'Specific Energy Curves', 'Venturimeter & Orifice Flow'],
        keyQuestionsCount: 30,
      },
      {
        title: 'Geotechnical Engineering & Soil Mechanics',
        shortCode: 'GEO',
        url: 'https://www.geeksforgeeks.org/geotechnical-engineering/',
        description: 'Soil classification, compaction, consolidation, Mohr-Coulomb shear strength, and foundation bearing capacity.',
        topics: ['Atterberg Limits & USCS Classification', 'Terzaghi’s 1D Consolidation Theory', 'Direct Shear & Triaxial Tests', 'Terzaghi Bearing Capacity Equation', 'Earth Pressure (Rankine vs Coulomb)'],
        keyQuestionsCount: 36,
      },
      {
        title: 'Surveying, Levelling & Geomatics',
        shortCode: 'SURV',
        url: 'https://www.geeksforgeeks.org/surveying-in-civil-engineering/',
        description: 'Traversing, differential levelling, curvature & refraction corrections, Total Station, and GPS/GIS fundamentals.',
        topics: ['Compass Traversing & Errors', 'Differential & Profile Levelling', 'Contour Characteristics', 'Total Station & Electronic Distance Measurement', 'Photogrammetry & GIS Basics'],
        keyQuestionsCount: 28,
      },
      {
        title: 'Transportation & Highway Engineering',
        shortCode: 'TRANS',
        url: 'https://www.geeksforgeeks.org/transportation-engineering/',
        description: 'Geometric design of highways, stopping sight distance (SSD), super-elevation, and pavement structure.',
        topics: ['Stopping Sight Distance (SSD & OSD)', 'Super-elevation Calculation', 'Flexible vs Rigid Pavement Design', 'CBR (California Bearing Ratio) Test', 'Traffic Flow Parameters'],
        keyQuestionsCount: 26,
      },
    ],
    extraResources: [
      {
        name: 'The Constructor: Civil Engineering Home',
        url: 'https://theconstructor.org/',
        badge: 'Industry Standard Portal',
        description: 'Global portal dedicated to building construction techniques, concrete mix designs, site testing, and structural guides.',
        topics: ['Slump Cone Test', 'Compressive Strength of Concrete', 'Foundation Types', 'Quantity Estimation'],
      },
    ],
    prepFocus: [
      'Explain why balanced or under-reinforced sections are preferred over over-reinforced sections in RCC design',
      'Calculate Stopping Sight Distance (SSD) and Super-elevation ($e = v^2 / 225R$ for mixed traffic) for highway design',
      'Understand Terzaghi’s Effective Stress principle: $\\sigma\' = \\sigma - u$',
      'State the causes of concrete segregation and bleeding, and remedies on construction sites',
    ],
    topCompanies: ['L&T Construction', 'Afcons Infrastructure', 'Shapoorji Pallonji', 'Tata Consulting Engineers', 'NHAI', 'Gammon India'],
  },
};

// -------------------------------------------------------------
// Data: Top 10 Technical Interview Questions with Hints
// -------------------------------------------------------------

const interviewQuestions: InterviewQuestion[] = [
  {
    id: 1,
    question: 'Explain the Four Pillars of Object-Oriented Programming (OOP) with real-world examples.',
    category: 'OOP & Programming',
    hint: {
      summary: 'The 4 pillars form the architectural bedrock of object-oriented languages (Java, C++, Python, C#):',
      points: [
        'Encapsulation: Bundling data (attributes) and methods that operate on that data into a single unit (class), while restricting direct access using private/protected specifiers to preserve internal integrity.',
        'Abstraction: Hiding complex internal implementation details and exposing only essential functional interfaces (e.g., using Abstract Classes or Interfaces). The user knows *what* it does, not *how*.',
        'Inheritance: Enabling a child class to inherit fields and behaviors from a parent class (`extends`), promoting code reusability and establishing "IS-A" relationships.',
        'Polymorphism: The ability of an entity to take many forms. Compile-time polymorphism (Method Overloading) and Runtime polymorphism (Method Overriding via dynamic method dispatch).',
      ],
    },
  },
  {
    id: 2,
    question: 'What is the difference between a Process and a Thread? How does context switching differ?',
    category: 'OS & Systems',
    hint: {
      summary: 'Processes are independent execution environments, while threads are execution paths inside a process:',
      points: [
        'Process: An executing instance of a program with its own dedicated, isolated memory address space (Text, Data, Heap, Stack). Creating or switching between processes has high overhead (PCB updates, TLB flushes).',
        'Thread: A lightweight unit of execution within a parent process. All threads of a process share the Heap, Code segment, and open file descriptors, but each thread possesses its own private Call Stack, Registers, and Program Counter (PC).',
        'Context Switching: Thread switching is significantly faster because the virtual memory mapping (page directory/TLB cache) remains unchanged; only CPU registers and stack pointers are swapped.',
        'Communication: Processes require explicit Inter-Process Communication (IPC like sockets, pipes, shared memory). Threads communicate directly via shared memory, requiring synchronization (mutex, semaphores) to prevent race conditions.',
      ],
    },
  },
  {
    id: 3,
    question: 'What is Database Normalization? Explain 1NF, 2NF, 3NF, and Boyce-Codd Normal Form (BCNF).',
    category: 'DBMS & SQL',
    hint: {
      summary: 'Normalization is the step-by-step process of organizing relational schemas to eliminate redundancy and prevent insertion, update, and deletion anomalies:',
      points: [
        '1NF (First Normal Form): Every column must contain atomic (indivisible) values, and each record must be uniquely identifiable (no repeating groups or arrays in a cell).',
        '2NF (Second Normal Form): Must be in 1NF AND have no partial dependency — every non-prime attribute must depend on the whole primary key, not just a subset of a composite candidate key.',
        '3NF (Third Normal Form): Must be in 2NF AND have no transitive dependency — non-prime attributes must not depend on other non-prime attributes (if X -> Y and Y -> Z, eliminate the indirect dependency).',
        'BCNF (Boyce-Codd Normal Form): A stricter version of 3NF. For every non-trivial functional dependency X -> Y, X must strictly be a Super Key.',
      ],
    },
  },
  {
    id: 4,
    question: 'Explain Virtual Memory, Paging, and what happens step-by-step during a Page Fault.',
    category: 'OS & Systems',
    hint: {
      summary: 'Virtual Memory provides programs with the illusion of an address space larger than physical RAM by backing it with secondary disk storage:',
      points: [
        'Paging: Virtual address space is sliced into fixed-size chunks called "pages" (typically 4 KB), while physical RAM is partitioned into matching "page frames". The Memory Management Unit (MMU) uses a Page Table to translate virtual addresses to physical frame addresses.',
        'Page Fault Event: Occurs when a program accesses a valid virtual page whose presence bit in the Page Table is 0 (i.e. currently residing on disk swap space, not in RAM).',
        'Step 1 (Trap): The MMU generates a hardware page fault interrupt, trapping execution to the OS kernel.',
        'Step 2 (Swap In): The OS pauses the thread, locates an available physical frame (or evicts an existing page using LRU/Clock replacement if memory is full), and initiates disk I/O to read the requested page into RAM.',
        'Step 3 (Resume): Once disk transfer completes, the OS updates the page table frame mapping and presence bit, and restarts the faulted instruction transparently.',
      ],
    },
  },
  {
    id: 5,
    question: 'Explain the TCP 3-Way Handshake connection setup and 4-Way Teardown process.',
    category: 'Networks',
    hint: {
      summary: 'TCP guarantees reliable, ordered byte-stream delivery through explicit sequence number negotiations:',
      points: [
        '1. SYN: Client chooses a random initial sequence number (ISN_c) and sends a segment with SYN flag set to the server.',
        '2. SYN-ACK: Server receives the SYN, acknowledges it by setting ACK = ISN_c + 1, and sends its own random sequence number ISN_s with SYN and ACK flags set.',
        '3. ACK: Client sends ACK = ISN_s + 1. The socket connection is now in ESTABLISHED state and bidirectional data transmission begins.',
        'Teardown (4-Way): FIN (Client -> Server) -> ACK (Server -> Client) -> Server finishes buffered writes -> FIN (Server -> Client) -> ACK (Client -> Server). Client remains in TIME_WAIT (2*MSL) to guarantee the final ACK arrived safely.',
      ],
    },
  },
  {
    id: 6,
    question: 'What is the difference between Stack and Heap Memory? How does memory allocation work?',
    category: 'OS & Systems',
    hint: {
      summary: 'Programs utilize both regions for distinct lifecycle needs:',
      points: [
        'Stack Memory: Fast, contiguous memory automatically allocated and freed in Last-In-First-Out (LIFO) order during function invocation. Holds local primitive variables, method call frames, and object references.',
        'Heap Memory: Dynamic memory pool used for runtime object allocations (`new` in Java/C++, `malloc` in C). Accessible globally by all threads of a process.',
        'Performance & Cost: Stack allocation is virtually instantaneous (adjusts the CPU Stack Pointer register). Heap allocation requires searching free-lists, is slower, and may cause memory fragmentation.',
        'Errors: Infinite recursion exhausts stack space (`StackOverflowError`), while accumulating uncollected objects exhausts heap capacity (`OutOfMemoryError`).',
      ],
    },
  },
  {
    id: 7,
    question: 'What is Database Indexing? How does a B+ Tree index achieve logarithmic lookups and range scans?',
    category: 'DBMS & SQL',
    hint: {
      summary: 'An index is an auxiliary data structure that reduces table scan overhead from O(N) to O(log N):',
      points: [
        'Cost Tradeoff: Greatly accelerates SELECT query performance, but adds storage overhead and slows down write operations (INSERT, UPDATE, DELETE) because indices must be rebalanced.',
        'B+ Tree Architecture: A self-balancing search tree where internal (non-leaf) nodes only store search keys to guide routing, while ALL actual data pointers and table records reside exclusively in the leaf nodes.',
        'Sequential Scanning: Unlike standard binary search trees, all leaf nodes in a B+ Tree are linked together in a doubly-linked list. This enables lightning-fast range queries (`WHERE age BETWEEN 20 AND 30`) simply by finding the lower bound and scanning laterally.',
        'High Fan-Out: Each node can hold hundreds of keys, keeping the tree shallow (height typically 3–4 even for millions of rows), minimizing expensive disk block reads.',
      ],
    },
  },
  {
    id: 8,
    question: 'Explain Big-O, Big-Omega, and Big-Theta notations. What is the difference between Time and Space complexity?',
    category: 'Algorithms',
    hint: {
      summary: 'Asymptotic notation describes mathematical limiting behavior as input size n approaches infinity:',
      points: [
        'Big-O (O): Asymptotic Upper Bound. Quantifies the worst-case scenario growth rate (e.g., QuickSort is O(N²) worst-case).',
        'Big-Omega (Ω): Asymptotic Lower Bound. Quantifies the best-case execution performance (e.g., QuickSort is Ω(N log N) best-case).',
        'Big-Theta (Θ): Tight Bound. Represents both upper and lower bounds when the algorithm behaves symmetrically across all inputs (e.g., MergeSort is Θ(N log N) in all cases).',
        'Time vs Space Complexity: Time complexity counts the number of elementary CPU operations executed as a function of n. Auxiliary Space complexity measures temporary memory allocated by data structures and recursion call stack frames.',
      ],
    },
  },
  {
    id: 9,
    question: 'What is the difference between Synchronous and Asynchronous execution? How does an Event Loop work?',
    category: 'OOP & Programming',
    hint: {
      summary: 'This defines whether a calling thread is blocked while waiting for long-running operations:',
      points: [
        'Synchronous (Blocking): Operations run sequentially. The thread must wait idle for network responses, disk reads, or computations before executing the subsequent line of code.',
        'Asynchronous (Non-Blocking): The initiating thread offloads long I/O operations to the operating system or worker threads and immediately continues execution without waiting.',
        'Event Loop Mechanism: When the async task completes, its callback or promise resolution is pushed onto a task/microtask queue. The Event Loop monitors the Call Stack; once the stack is empty, it dequeues callbacks and executes them.',
        'Advantage: Enables web servers and single-threaded runtimes (like Node.js) to handle thousands of concurrent requests without spawning thousands of heavy OS threads.',
      ],
    },
  },
  {
    id: 10,
    question: 'What is a Deadlock? What are the 4 Coffman conditions required for a deadlock to occur?',
    category: 'OS & Systems',
    hint: {
      summary: 'A Deadlock is a permanent stall where a set of concurrent processes are blocked because each holds a resource that another needs:',
      points: [
        '1. Mutual Exclusion: At least one resource must be held in a non-shareable mode (only one process can use it at any given moment).',
        '2. Hold and Wait: A process is currently holding at least one resource while waiting to acquire additional resources held by other processes.',
        '3. No Preemption: Resources cannot be forcibly revoked from a process; they can only be released voluntarily after the process completes its task.',
        '4. Circular Wait: A closed loop of processes {P0, P1, ..., Pn} exists such that P0 is waiting for a resource held by P1, P1 waits for P2, and Pn waits for P0.',
        'Prevention: Breaking ANY ONE of these four conditions (e.g., resource ordering to eliminate circular wait, or timeout-based preemption) eliminates deadlock vulnerability.',
      ],
    },
  },
];

// -------------------------------------------------------------
// Component
// -------------------------------------------------------------

export function TechnicalPracticePage() {
  usePageMeta(
    'Technical Round Practice & Core Subjects | Campus360',
    'Comprehensive core engineering topics, DSA problem sets, and key interview questions by department.'
  );

  const { currentDepartment } = useDepartment();

  const getDeptTabKey = (code?: string): DepartmentKey => {
    const c = (code || '').toUpperCase();
    if (c === 'ECE') return 'ece';
    if (c === 'MECH') return 'mech';
    if (c === 'EEE') return 'eee';
    if (c === 'CIVIL') return 'civil';
    return 'cs-it';
  };

  const [activeTab, setActiveTab] = useState<DepartmentKey>(() => getDeptTabKey(currentDepartment?.code));

  useEffect(() => {
    if (currentDepartment?.code) {
      setActiveTab(getDeptTabKey(currentDepartment.code));
    }
  }, [currentDepartment?.code]);
  const [expandedQuestions, setExpandedQuestions] = useState<Record<number, boolean>>({});
  const [masteredQuestions, setMasteredQuestions] = useState<Record<number, boolean>>({});
  const [questionSearch, setQuestionSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [copiedQuestionId, setCopiedQuestionId] = useState<number | null>(null);

  // Toggle single question accordion
  const toggleQuestion = (id: number) => {
    setExpandedQuestions((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  // Expand all / Collapse all questions
  const handleToggleAll = (expand: boolean) => {
    const updated: Record<number, boolean> = {};
    interviewQuestions.forEach((q) => {
      updated[q.id] = expand;
    });
    setExpandedQuestions(updated);
  };

  // Toggle mastered status for tracking
  const toggleMastered = (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setMasteredQuestions((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  // Copy question text to clipboard
  const handleCopyQuestion = (q: InterviewQuestion, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(`${q.question}\n\nHint:\n${q.hint.summary}\n${q.hint.points.join('\n')}`);
    setCopiedQuestionId(q.id);
    toast.success('Technical question copied to clipboard!');
    setTimeout(() => setCopiedQuestionId(null), 2000);
  };

  // Filtered interview questions
  const filteredQuestions = useMemo(() => {
    return interviewQuestions.filter((q) => {
      const matchesSearch =
        q.question.toLowerCase().includes(questionSearch.toLowerCase()) ||
        q.hint.summary.toLowerCase().includes(questionSearch.toLowerCase()) ||
        q.hint.points.some((p) => p.toLowerCase().includes(questionSearch.toLowerCase()));
      const matchesCategory = selectedCategory === 'All' || q.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [questionSearch, selectedCategory]);

  const masteredCount = Object.values(masteredQuestions).filter(Boolean).length;

  const departmentTabs: { key: DepartmentKey; label: string; icon: typeof Code2; badgeText: string }[] = [
    { key: 'cs-it', label: 'Computer Science / IT', icon: Code2, badgeText: 'DSA, OOP, DBMS, OS, CN' },
    { key: 'ece', label: 'Electronics / ECE', icon: Cpu, badgeText: 'Digital, Embedded, VLSI, C/C++' },
    { key: 'mech', label: 'Mechanical', icon: Cog, badgeText: 'Thermo, Fluid, CAD/CAM, Mfg' },
    { key: 'eee', label: 'Electrical / EEE', icon: Zap, badgeText: 'Power, Control, Machines, Circuits' },
    { key: 'civil', label: 'Civil', icon: Building, badgeText: 'Structures, Hydraulics, Geo, Survey' },
  ];

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-16">
      {/* ----------------------------------------------------------- */}
      {/* 1. Header Section */}
      {/* ----------------------------------------------------------- */}
      <div>
        <Link
          to="/placements"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200/80 transition-all duration-150 w-fit group mb-4 active:scale-95 shadow-2xs"
        >
          <ChevronLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5 text-emerald-600" />
          <span>Back to Placements</span>
        </Link>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-linear-to-r from-emerald-900 via-emerald-800 to-teal-900 rounded-2xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
          {/* Subtle background glow decorative elements */}
          <div className="absolute -top-16 -right-16 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-16 -left-16 w-64 h-64 bg-teal-400/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-700/60 text-emerald-200 border border-emerald-500/30 backdrop-blur-xs">
              <Sparkles className="w-3.5 h-3.5 text-emerald-300" />
              <span>Campus360 Placement Prep Suite</span>
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white">
              Technical Interview Preparation
            </h1>
            <p className="text-emerald-100/90 text-sm sm:text-base max-w-2xl font-normal leading-relaxed">
              Department-wise coding, DSA, and core subject preparation. Structured roadmap, verified platform links, and high-yield interview questions to clear engineering placement rounds.
            </p>
          </div>

          <div className="relative z-10 flex flex-wrap md:flex-col gap-2 shrink-0">
            <div className="bg-emerald-950/40 border border-emerald-700/50 rounded-xl px-4 py-2.5 backdrop-blur-xs">
              <div className="text-xs text-emerald-300 font-medium">Departments Covered</div>
              <div className="text-xl font-bold text-white flex items-center gap-1.5">
                <span>5 Streams</span>
                <span className="text-xs text-emerald-400 font-normal">(Core & Tech)</span>
              </div>
            </div>
            <div className="bg-emerald-950/40 border border-emerald-700/50 rounded-xl px-4 py-2.5 backdrop-blur-xs">
              <div className="text-xs text-emerald-300 font-medium">Coding Blueprint</div>
              <div className="text-xl font-bold text-white flex items-center gap-1.5">
                <span>30-Day Plan</span>
                <span className="text-xs text-emerald-400 font-normal">(Easy to Hard)</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Engineering Branch Banner */}
      <DepartmentBanner sectionName="placements" />

      {/* ----------------------------------------------------------- */}
      {/* 2. Department-wise Tabs */}
      {/* ----------------------------------------------------------- */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-emerald-600" />
              <span>Engineering Departments</span>
            </h2>
            <p className="text-xs sm:text-sm text-gray-500">
              Select your academic branch to view curated practice platforms, core syllabus guides, and roadmaps.
            </p>
          </div>
        </div>

        {/* Tab Buttons */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
          {departmentTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`p-3.5 rounded-xl border text-left transition-all duration-200 cursor-pointer flex flex-col justify-between gap-2.5 relative group ${
                  isActive
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-md shadow-emerald-600/20 ring-2 ring-emerald-500/30'
                    : 'bg-white text-gray-700 border-gray-200 hover:border-emerald-300 hover:bg-emerald-50/40'
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <div
                    className={`p-2 rounded-lg ${
                      isActive ? 'bg-emerald-700/60 text-white' : 'bg-emerald-50 text-emerald-700 group-hover:bg-emerald-100'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  {isActive && (
                    <span className="flex h-2 w-2 rounded-full bg-emerald-200 ring-2 ring-white" />
                  )}
                </div>
                <div>
                  <div className={`font-semibold text-sm leading-snug ${isActive ? 'text-white' : 'text-gray-900'}`}>
                    {tab.label}
                  </div>
                  <div
                    className={`text-[11px] line-clamp-1 mt-0.5 ${
                      isActive ? 'text-emerald-100' : 'text-gray-500'
                    }`}
                  >
                    {tab.badgeText}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* ----------------------------------------------------------- */}
      {/* 3. Department Content Pane */}
      {/* ----------------------------------------------------------- */}

      {/* ================================= CS / IT TAB ================================= */}
      {activeTab === 'cs-it' && (
        <div className="space-y-10 animate-in fade-in duration-200">
          {/* Section A: Data Structures & Algorithms */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-gray-200">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-emerald-100 text-emerald-800 rounded-lg">
                  <Code2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg sm:text-xl font-bold text-gray-900">
                    Data Structures & Algorithms
                  </h3>
                  <p className="text-xs sm:text-sm text-gray-500">
                    Industry-trusted portals for coding practice, problem sets, and curated interview sheets
                  </p>
                </div>
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 w-fit">
                6 Verified Platforms
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {csDsaResources.map((res) => (
                <div
                  key={res.name}
                  className="bg-white rounded-3xl border border-slate-200/90 hover:border-emerald-500 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 p-6 flex flex-col justify-between group relative overflow-hidden"
                >
                  {/* Top Accent Rim */}
                  <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-emerald-600 to-teal-600" />

                  <div className="space-y-3.5 pt-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-800 to-teal-900 text-white font-black text-xs flex items-center justify-center shadow-xs shrink-0 tracking-wider">
                          {res.name.substring(0, 3).toUpperCase()}
                        </div>
                        <h4 className="font-extrabold text-slate-900 text-base group-hover:text-emerald-900 transition-colors leading-snug">
                          {res.name}
                        </h4>
                      </div>
                      <span className="text-[11px] font-black px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-950 border border-emerald-300 whitespace-nowrap">
                        {res.badge}
                      </span>
                    </div>

                    <p className="text-xs text-slate-700 leading-relaxed font-medium">
                      {res.description}
                    </p>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {res.topics.map((t) => (
                        <span
                          key={t}
                          className="text-xs font-bold bg-slate-100 text-slate-950 px-2.5 py-0.5 rounded-lg border border-slate-300"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 mt-4 border-t border-slate-200">
                    <a
                      href={res.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center justify-between w-full text-xs font-black text-white bg-emerald-900 hover:bg-emerald-950 active:bg-black px-4 py-2.5 rounded-xl shadow-xs transition-all group/btn cursor-pointer"
                    >
                      <span>Practice on {res.name}</span>
                      <ExternalLink className="w-4 h-4 transition-transform group-hover/btn:translate-x-0.5" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section B: Core Computer Science Subjects */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-200">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-emerald-100 text-emerald-950 rounded-xl border border-emerald-300">
                  <BookOpen className="w-5 h-5 text-emerald-800" />
                </div>
                <div>
                  <h3 className="text-lg sm:text-xl font-black text-slate-900">
                    Core CS Subjects & Fundamentals
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-700 font-medium">
                    Crucial theoretical concepts tested in technical and system interview rounds
                  </p>
                </div>
              </div>
              <span className="text-xs font-black text-emerald-950 bg-emerald-100 px-3 py-1 rounded-xl border border-emerald-300 w-fit">
                {csCoreSubjects.length} Core Domains
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {csCoreSubjects.map((subject) => (
                <div
                  key={subject.title}
                  className="bg-white rounded-3xl border border-slate-200/90 hover:border-emerald-500 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 p-6 flex flex-col justify-between relative overflow-hidden group"
                >
                  {/* Top Accent Rim */}
                  <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-blue-600 to-indigo-600" />

                  <div className="space-y-3.5 pt-1">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="text-[10px] font-black uppercase tracking-wider text-emerald-950 bg-emerald-100 px-2.5 py-0.5 rounded-full border border-emerald-300">
                          {subject.shortCode}
                        </span>
                        <h4 className="font-extrabold text-base sm:text-lg text-slate-900 mt-2 group-hover:text-emerald-900 transition-colors">
                          {subject.title}
                        </h4>
                      </div>
                      <span className="text-xs font-black text-slate-950 bg-slate-100 px-2.5 py-1 rounded-xl border border-slate-300 whitespace-nowrap shadow-2xs">
                        ~{subject.keyQuestionsCount} Qs
                      </span>
                    </div>

                    <p className="text-xs text-slate-700 leading-relaxed font-medium">
                      {subject.description}
                    </p>

                    <div className="space-y-1.5 pt-1">
                      <div className="text-xs font-black text-slate-950 uppercase tracking-wider">Must-Know Topics:</div>
                      <div className="flex flex-wrap gap-1.5">
                        {subject.topics.map((t) => (
                          <span
                            key={t}
                            className="text-xs font-extrabold bg-emerald-50 text-emerald-950 border border-emerald-300 px-2.5 py-0.5 rounded-lg"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 mt-4 border-t border-slate-200">
                    <a
                      href={subject.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center justify-between w-full text-xs font-black text-white bg-emerald-900 hover:bg-emerald-950 active:bg-black px-4 py-2.5 rounded-xl shadow-xs transition-all group cursor-pointer"
                    >
                      <span>Study {subject.shortCode} on GeeksforGeeks</span>
                      <ExternalLink className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section C: 30-Day Coding Practice Roadmap */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-gray-200">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-emerald-100 text-emerald-800 rounded-lg">
                  <Calendar className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg sm:text-xl font-bold text-gray-900">
                    30-Day Coding Practice Roadmap
                  </h3>
                  <p className="text-xs sm:text-sm text-gray-500">
                    Step-by-step weekly milestone guide to prepare for product & services company assessments
                  </p>
                </div>
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-600 text-white shadow-xs w-fit">
                4-Week Sprint
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {csRoadmap.map((wk) => (
                <div
                  key={wk.week}
                  className="bg-white rounded-xl border border-gray-200 p-5 flex flex-col justify-between hover:shadow-md hover:border-emerald-300 transition-all duration-200 relative overflow-hidden group"
                >
                  <div className="absolute top-0 left-0 right-0 h-1.5 bg-linear-to-r from-emerald-500 to-teal-500" />

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
                        Week {wk.week}
                      </span>
                      <span className="text-[11px] font-semibold text-gray-500">
                        {wk.level}
                      </span>
                    </div>

                    <h4 className="font-bold text-base text-gray-900 group-hover:text-emerald-700 transition-colors">
                      {wk.title}
                    </h4>

                    <p className="text-xs text-gray-600 leading-relaxed">
                      {wk.focus}
                    </p>

                    <div className="space-y-1.5 pt-2">
                      <div className="text-[11px] font-semibold text-gray-800">Key Syllabus:</div>
                      <ul className="space-y-1">
                        {wk.topics.map((tp, idx) => (
                          <li key={idx} className="text-xs text-gray-600 flex items-start gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0 mt-1.5" />
                            <span>{tp}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="pt-4 mt-4 border-t border-gray-100 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-gray-500">Target:</span>
                      <span className="font-bold text-emerald-700">{wk.recommendedCount}</span>
                    </div>
                    <div className="text-[11px] text-gray-500 bg-gray-50 rounded-lg p-2 border border-gray-200/80">
                      <span className="font-semibold text-gray-700">Milestone:</span> {wk.milestone}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ================================= OTHER DEPARTMENTS ================================= */}
      {activeTab !== 'cs-it' && (
        <div className="space-y-8 animate-in fade-in duration-200">
          {(() => {
            const dept = otherDepartmentsData[activeTab];
            return (
              <>
                {/* Department Overview Banner */}
                <div className="bg-linear-to-r from-emerald-50 via-teal-50/50 to-emerald-50 rounded-xl p-5 border border-emerald-200/80 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100/80 px-2 py-0.5 rounded">
                      Department Curriculum
                    </span>
                    <h3 className="text-lg sm:text-xl font-bold text-gray-900">
                      {dept.name} Core Preparation
                    </h3>
                    <p className="text-xs sm:text-sm text-gray-600 max-w-2xl">
                      {dept.tagline}
                    </p>
                  </div>
                  <div className="space-y-1 shrink-0">
                    <div className="text-xs font-medium text-gray-500">Frequent Core Recruiters:</div>
                    <div className="flex flex-wrap gap-1.5 max-w-sm">
                      {dept.topCompanies.map((c) => (
                        <span
                          key={c}
                          className="text-[11px] font-semibold bg-white text-gray-800 border border-gray-300 px-2 py-0.5 rounded shadow-2xs"
                        >
                          {c}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Core Subjects Grid */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between pb-2 border-b border-gray-200">
                    <h4 className="text-base sm:text-lg font-bold text-gray-900 flex items-center gap-2">
                      <BookOpen className="w-5 h-5 text-emerald-600" />
                      <span>Core Technical Subjects & Tutorials</span>
                    </h4>
                    <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                      GeeksforGeeks & Verified Guides
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {dept.subjects.map((subj) => (
                      <div
                        key={subj.title}
                        className="bg-white rounded-xl border border-gray-200 hover:border-emerald-300 hover:shadow-md transition-all duration-200 p-5 flex flex-col justify-between"
                      >
                        <div className="space-y-3">
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                              {subj.shortCode}
                            </span>
                            <span className="text-[11px] font-medium text-gray-500">
                              ~{subj.keyQuestionsCount} High-Yield Qs
                            </span>
                          </div>

                          <h5 className="font-bold text-sm sm:text-base text-gray-900">
                            {subj.title}
                          </h5>

                          <p className="text-xs text-gray-600 leading-relaxed">
                            {subj.description}
                          </p>

                          <div className="space-y-1 pt-1">
                            <div className="text-[11px] font-semibold text-gray-700">Core Topics:</div>
                            <div className="flex flex-wrap gap-1">
                              {subj.topics.map((t) => (
                                <span
                                  key={t}
                                  className="text-[10px] font-medium bg-gray-100 text-gray-700 px-2 py-0.5 rounded"
                                >
                                  {t}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>

                        <div className="pt-4 mt-4 border-t border-gray-100">
                          <a
                            href={subj.url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center justify-between w-full text-xs font-semibold text-emerald-700 bg-emerald-50/70 hover:bg-emerald-600 hover:text-white px-3 py-2 rounded-lg transition-colors group/btn"
                          >
                            <span>Study {subj.shortCode} Reference</span>
                            <ExternalLink className="w-3.5 h-3.5 transition-transform group-hover/btn:translate-x-0.5" />
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Additional Recommended Portals for the Department */}
                {dept.extraResources.length > 0 && (
                  <div className="space-y-4">
                    <h4 className="text-base sm:text-lg font-bold text-gray-900 flex items-center gap-2">
                      <ExternalLink className="w-5 h-5 text-emerald-600" />
                      <span>Simulations & Interactive Tools</span>
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {dept.extraResources.map((res) => (
                        <div
                          key={res.name}
                          className="bg-white rounded-xl border border-gray-200 p-5 flex flex-col justify-between hover:border-emerald-300 hover:shadow-md transition-all"
                        >
                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <h5 className="font-bold text-sm text-gray-900">{res.name}</h5>
                              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                                {res.badge}
                              </span>
                            </div>
                            <p className="text-xs text-gray-600">{res.description}</p>
                            <div className="flex flex-wrap gap-1 pt-1">
                              {res.topics.map((t) => (
                                <span
                                  key={t}
                                  className="text-[10px] font-medium bg-gray-100 text-gray-600 px-2 py-0.5 rounded"
                                >
                                  {t}
                                </span>
                              ))}
                            </div>
                          </div>
                          <div className="pt-3 mt-3 border-t border-gray-100">
                            <a
                              href={res.url}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center justify-between w-full text-xs font-semibold text-emerald-700 hover:text-emerald-800"
                            >
                              <span>Explore {res.name}</span>
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Core Interview Focus & Tips */}
                <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-3">
                  <div className="flex items-center gap-2 text-emerald-800">
                    <Target className="w-5 h-5 text-emerald-600" />
                    <h4 className="font-bold text-sm sm:text-base text-gray-900">
                      Technical Round Focus Areas & High-Yield Questions
                    </h4>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-1">
                    {dept.prepFocus.map((tip, idx) => (
                      <div
                        key={idx}
                        className="flex items-start gap-2.5 p-3 rounded-lg bg-gray-50 border border-gray-100 text-xs text-gray-700"
                      >
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{tip}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            );
          })()}
        </div>
      )}

      {/* ----------------------------------------------------------- */}
      {/* 4. Top Interview Questions Section (8-10 Common Questions) */}
      {/* ----------------------------------------------------------- */}
      <div className="space-y-5 pt-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-gray-200">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full mb-1">
              <Lightbulb className="w-3.5 h-3.5 text-emerald-600" />
              <span>Interview Readiness</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-extrabold text-gray-900 tracking-tight">
              Top Technical Interview Questions & Hints
            </h3>
            <p className="text-xs sm:text-sm text-gray-500">
              High-frequency interview questions with structured answer guidelines and concept recaps
            </p>
          </div>

          <div className="flex items-center gap-2 self-start md:self-auto">
            <span className="text-xs font-medium text-gray-600 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-lg flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-emerald-700" />
              <span>
                <strong className="text-emerald-800">{masteredCount}</strong> of{' '}
                {interviewQuestions.length} Mastered
              </span>
            </span>
            <button
              type="button"
              onClick={() => handleToggleAll(true)}
              className="text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 transition-colors cursor-pointer"
            >
              Expand All
            </button>
            <button
              type="button"
              onClick={() => handleToggleAll(false)}
              className="text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 transition-colors cursor-pointer"
            >
              Collapse
            </button>
          </div>
        </div>

        {/* Search & Category Filter Bar */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={questionSearch}
              onChange={(e) => setQuestionSearch(e.target.value)}
              placeholder="Search interview questions, keywords, or topics..."
              className="w-full pl-9 pr-4 py-2 text-xs sm:text-sm rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-white"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
            {['All', 'OOP & Programming', 'OS & Systems', 'DBMS & SQL', 'Networks', 'Algorithms'].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`text-xs font-medium px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-emerald-600 text-white font-semibold shadow-xs'
                    : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Questions Accordion List */}
        <div className="space-y-3">
          {filteredQuestions.length === 0 ? (
            <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-gray-500 space-y-2">
              <Search className="w-8 h-8 text-gray-400 mx-auto" />
              <p className="text-sm font-medium text-gray-700">No questions matched your query.</p>
              <button
                type="button"
                onClick={() => {
                  setQuestionSearch('');
                  setSelectedCategory('All');
                }}
                className="text-xs text-emerald-700 font-semibold hover:underline"
              >
                Reset filters
              </button>
            </div>
          ) : (
            filteredQuestions.map((q) => {
              const isExpanded = !!expandedQuestions[q.id];
              const isMastered = !!masteredQuestions[q.id];
              const isCopied = copiedQuestionId === q.id;

              return (
                <div
                  key={q.id}
                  className={`bg-white rounded-xl border transition-all duration-200 overflow-hidden ${
                    isExpanded
                      ? 'border-emerald-300 shadow-sm ring-1 ring-emerald-500/20'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  {/* Question Header */}
                  <div
                    onClick={() => toggleQuestion(q.id)}
                    className="p-4 sm:p-5 flex items-start justify-between gap-4 cursor-pointer select-none hover:bg-gray-50/50 transition-colors"
                  >
                    <div className="flex items-start gap-3">
                      <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-md shrink-0 mt-0.5">
                        Q{q.id}
                      </span>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-gray-100 text-gray-600">
                            {q.category}
                          </span>
                          {isMastered && (
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 flex items-center gap-1">
                              <Check className="w-2.5 h-2.5" />
                              <span>Mastered</span>
                            </span>
                          )}
                        </div>
                        <h4 className="font-bold text-sm sm:text-base text-gray-900 leading-snug">
                          {q.question}
                        </h4>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                      {/* Mastered toggle */}
                      <button
                        type="button"
                        onClick={(e) => toggleMastered(q.id, e)}
                        title={isMastered ? 'Mark as In-Progress' : 'Mark as Mastered'}
                        className={`p-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                          isMastered
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : 'bg-white text-gray-500 border-gray-200 hover:bg-gray-100'
                        }`}
                      >
                        <Check className="w-4 h-4" />
                      </button>

                      {/* Copy button */}
                      <button
                        type="button"
                        onClick={(e) => handleCopyQuestion(q, e)}
                        title="Copy question and hint"
                        className="p-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-100 text-gray-500 transition-colors cursor-pointer"
                      >
                        {isCopied ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </button>

                      {/* Expand / Collapse Chevron */}
                      <button
                        type="button"
                        onClick={() => toggleQuestion(q.id)}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
                      >
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Expanded Answer Hint */}
                  {isExpanded && (
                    <div className="px-4 pb-4 sm:px-5 sm:pb-5 pt-0 border-t border-gray-100 bg-emerald-50/20">
                      <div className="pt-3.5 space-y-2.5">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800">
                          <Terminal className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Structured Answer Hint:</span>
                        </div>
                        <p className="text-xs sm:text-sm text-gray-700 leading-relaxed font-medium">
                          {q.hint.summary}
                        </p>
                        <div className="space-y-1.5 pt-1">
                          {q.hint.points.map((pt, i) => (
                            <div
                              key={i}
                              className="text-xs text-gray-600 flex items-start gap-2 bg-white p-2.5 rounded-lg border border-gray-200/60 leading-relaxed"
                            >
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0 mt-1.5" />
                              <span>{pt}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* ----------------------------------------------------------- */}
      {/* 5. Pro-Tips for Technical Interview Success */}
      {/* ----------------------------------------------------------- */}
      <div className="bg-linear-to-br from-emerald-900 to-teal-950 rounded-2xl p-6 sm:p-8 text-white space-y-4 shadow-lg">
        <div className="flex items-center gap-2.5 text-emerald-300">
          <Lightbulb className="w-5 h-5 text-emerald-400" />
          <h4 className="font-bold text-base sm:text-lg text-white">
            Interview Strategy: How to Ace the Live Coding Round
          </h4>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
          <div className="bg-emerald-950/50 border border-emerald-800/60 rounded-xl p-4 space-y-1.5">
            <div className="flex items-center gap-2 font-semibold text-emerald-200 text-sm">
              <Clock className="w-4 h-4 text-emerald-400" />
              <span>1. Clarify & Validate First</span>
            </div>
            <p className="text-xs text-emerald-100/80 leading-relaxed">
              Never rush into writing code immediately. Ask about constraints: input bounds, negative numbers, empty arrays, or duplicates. State your brute force approach first before optimizing.
            </p>
          </div>

          <div className="bg-emerald-950/50 border border-emerald-800/60 rounded-xl p-4 space-y-1.5">
            <div className="flex items-center gap-2 font-semibold text-emerald-200 text-sm">
              <Layers className="w-4 h-4 text-emerald-400" />
              <span>2. Think Aloud Continuously</span>
            </div>
            <p className="text-xs text-emerald-100/80 leading-relaxed">
              Interviewers evaluate your problem-solving process over instant perfection. Explain your data structure choices (e.g., why a Hash Map over an array, why a Monotonic Stack).
            </p>
          </div>

          <div className="bg-emerald-950/50 border border-emerald-800/60 rounded-xl p-4 space-y-1.5">
            <div className="flex items-center gap-2 font-semibold text-emerald-200 text-sm">
              <FileCode2 className="w-4 h-4 text-emerald-400" />
              <span>3. Trace & State Complexities</span>
            </div>
            <p className="text-xs text-emerald-100/80 leading-relaxed">
              Dry run a test case step-by-step through your written logic. Conclude by explicitly detailing time and space complexity: e.g., O(N) runtime and O(1) auxiliary space.
            </p>
          </div>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-emerald-200 border-t border-emerald-800/60">
          <span>Target completing 2 medium problems within 45 minutes for optimal interview performance.</span>
          <a
            href="https://neetcode.io/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-white font-semibold hover:underline"
          >
            <span>Start Practice on NeetCode</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}
