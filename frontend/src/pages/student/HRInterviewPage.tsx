import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronDown,
  Search,
  X,
  Sparkles,
  Star,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  DollarSign,
  HelpCircle,
  ShieldAlert,
  Lightbulb,
  Layers,
  ThumbsUp,
  ThumbsDown,
  BookOpen,
  Target,
  Award,
  Compass,
} from 'lucide-react';
import { usePageMeta } from '../../components/common/PageMeta';
import toast from 'react-hot-toast';

interface QuestionItem {
  id: number;
  question: string;
  category: 'Background & Fit' | 'Strengths & Weaknesses' | 'Behavioral & Scenarios' | 'Conflict & Pressure' | 'Compensation & Logistics';
  intent: string;
  answer: string;
  keyPoints: string[];
  doAndDont: {
    doText: string;
    dontText: string;
  };
}

const HR_QUESTIONS: QuestionItem[] = [
  {
    id: 1,
    question: 'Tell me about yourself',
    category: 'Background & Fit',
    intent: 'Evaluates your communication skills, executive presence, and ability to structure a concise professional narrative (Present -> Past -> Future).',
    answer:
      'I am a final-year Computer Science Engineering student passionate about building scalable web applications and distributed backend architectures. Over the past four years, I have strengthened my core engineering fundamentals in Data Structures, Algorithms, Database Management, and modern full-stack development with React, TypeScript, and Node.js.\n\nRecently, during my six-month software engineering internship at TechSphere Solutions, I contributed to optimizing customer-facing RESTful APIs, which reduced endpoint latency by 28% and improved database query efficiency. On campus, I lead our Google Developer Student Club, organizing technical hackathons and code labs for over 350 student peers.\n\nI have been following your engineering innovations, particularly your high-throughput cloud migration initiatives. I am eager to bring my problem-solving skills, fast adaptability, and passion for clean code to your team as an Associate Software Engineer.',
    keyPoints: [
      'Apply the Present-Past-Future formula in 90 to 120 seconds.',
      'Highlight 1-2 quantifiable academic or internship achievements.',
      'Connect your background directly to the company and role.',
      'Avoid reciting your entire resume or personal family history.',
    ],
    doAndDont: {
      doText: 'Keep it professional, structured, and focused on value creation.',
      dontText: 'Do not start with "From childhood I loved computers..." or recite your high school marksheets.',
    },
  },
  {
    id: 2,
    question: 'Why should we hire you?',
    category: 'Background & Fit',
    intent: 'Assesses whether you understand the role requirements and can clearly articulate your unique value proposition over other candidates.',
    answer:
      'You should hire me because I combine strong computer science fundamentals with a proven track record of rapidly transforming theoretical concepts into production-ready software.\n\nReviewing your job description, you are looking for an engineer with robust full-stack skills, keen attention to performance, and a collaborative mindset. In my recent capstone project, I architected an automated college placement management portal serving over 1,500 active students, delivering 99.8% uptime and zero transactional errors during peak registration drives.\n\nBeyond technical competence, I bring an insatiable curiosity, proactive communication, and high ownership. I adapt quickly to new tech stacks and thrive in agile teams, meaning I will begin delivering measurable value to your sprint deliverables with minimal ramp-up time.',
    keyPoints: [
      'Match your top skills directly with 2-3 requirements from the job description.',
      'Cite real project outcomes or metrics that demonstrate execution capability.',
      'Emphasize both hard technical competencies and soft collaborative skills.',
    ],
    doAndDont: {
      doText: 'Align your answer directly with what the team needs today.',
      dontText: 'Never say "Because I need a job" or sound arrogant by putting down other applicants.',
    },
  },
  {
    id: 3,
    question: 'What are your strengths?',
    category: 'Strengths & Weaknesses',
    intent: 'Verifies self-awareness and checks if your claimed strengths are backed by real-world evidence relevant to the job.',
    answer:
      'My greatest strength is my structured analytical problem-solving coupled with rapid technical adaptability. Whenever I encounter a complex or unfamiliar bug, I systematically isolate variables, analyze execution logs, and consult official documentation rather than guessing blindly.\n\nFor example, during the 36-hour Smart India Hackathon, our team encountered an unexpected WebSocket synchronization bottleneck with our live data stream. I rapidly analyzed the network payload, implemented an asynchronous debounce queue, and restored real-time throughput within 45 minutes, allowing us to secure the 1st Runner-Up position.\n\nComplementing this is my disciplined work ethic and empathy—I communicate transparently, document code thoroughly, and ensure teammates are supported when navigating sprint roadblocks.',
    keyPoints: [
      'Choose 2-3 strengths directly relevant to software development and teamwork.',
      'Back every claimed strength with a brief concrete example or result.',
      'Show that your strengths generate positive team outcomes, not just individual glory.',
    ],
    doAndDont: {
      doText: 'Share tangible examples where your strength solved a real issue.',
      dontText: 'Avoid vague platitudes like "I am a hardworking perfectionist" without proof.',
    },
  },
  {
    id: 4,
    question: 'What are your weaknesses?',
    category: 'Strengths & Weaknesses',
    intent: 'Tests honesty, emotional maturity, humility, and whether you take active steps toward self-improvement.',
    answer:
      'Early in my college projects, I had a tendency to take on too many tasks simultaneously because I found it difficult to delegate, worrying that code quality or formatting might deviate from my expectations. While managing our 5-member semester project, this habit caused bottlenecks and unnecessary stress.\n\nI recognized this shortcoming and took active measures to improve. I started studying agile methodologies, introduced Jira sprint boards, and established clear definition-of-done criteria with pull request review guidelines. By trusting my teammates and providing constructive code reviews, our delivery speed increased by 30%.\n\nWhile I still have high standards, I have learned that empowering others and communicating clear expectations produces far better collective outcomes than trying to do everything alone.',
    keyPoints: [
      'Pick a genuine professional weakness (avoid cliché fake weaknesses).',
      'Explain the negative impact it had and the moment of self-realization.',
      'Detail the exact tools, processes, or habits you implemented to overcome it.',
      'Show positive progress and ongoing growth.',
    ],
    doAndDont: {
      doText: 'Be genuine and focus 70% of the answer on the corrective actions you took.',
      dontText: 'Do not use clichés like "I work too hard" or mention a dealbreaker like "I miss deadlines".',
    },
  },
  {
    id: 5,
    question: 'Where do you see yourself in 5 years?',
    category: 'Strengths & Weaknesses',
    intent: 'Determines career vision, ambition, realistic expectations, and whether you plan to grow long-term with the company.',
    answer:
      'In five years, I envision myself as a seasoned Senior Software Engineer who possesses deep technical domain expertise in architecting resilient distributed systems and microservices.\n\nOver the next 18 to 24 months, my goal is to thoroughly master your codebase, adopt industry-standard DevOps and CI/CD best practices, and consistently deliver high-impact product features. As I establish my technical footing, I want to take on increased ownership—mentoring junior developers, participating in system design decisions, and collaborating closely with product managers to solve core customer problems.\n\nUltimately, I see myself as an indispensable, trusted contributor within your engineering team, known not only for technical excellence but also for elevating team engineering culture.',
    keyPoints: [
      'Break the 5 years into logical phases: learning/execution first, leadership later.',
      'Express a desire to deepen both technical mastery and mentoring abilities.',
      'Align your trajectory with growth opportunities within this specific organization.',
    ],
    doAndDont: {
      doText: 'Demonstrate ambition balanced with commitment to mastering foundational engineering.',
      dontText: 'Avoid answers like "I want to be the CEO" or stating that you plan to pursue an MBA in 1 year.',
    },
  },
  {
    id: 6,
    question: 'Why do you want to work here?',
    category: 'Background & Fit',
    intent: 'Checks if you researched the company and have authentic motivation rather than mass-applying everywhere.',
    answer:
      'I want to work at your organization because of your engineering-first culture and your commitment to solving complex problems at immense scale. I have been following your engineering blog, particularly your recent case study detailing how you migrated from a monolithic database to partitioned distributed clusters with zero customer downtime.\n\nFurthermore, through interacting with college alumni currently working in your engineering teams, I learned about your high level of autonomy, robust peer code reviews, and structured mentorship programs for fresh graduates. Joining a company that prioritizes code quality, invests in employee upskilling, and builds products touching millions of daily users is exactly the environment where I want to build my career.',
    keyPoints: [
      'Mention specific products, tech stack innovations, or company engineering blogs.',
      'Highlight specific cultural values: mentorship, ownership, high code standards.',
      'Explain how your personal learning goals align with the company mission.',
    ],
    doAndDont: {
      doText: 'Quote specific initiatives, tech blogs, or company achievements you admire.',
      dontText: 'Never give generic answers like "It is a Fortune 500 company with good brand reputation".',
    },
  },
  {
    id: 7,
    question: 'Tell me about a challenge you faced',
    category: 'Behavioral & Scenarios',
    intent: 'Uses the STAR method to measure your resilience, technical problem-solving, and composure under pressure.',
    answer:
      'During the deployment phase of our college symposium registration portal 48 hours before launch, our third-party payment gateway unexpectedly updated their webhook verification protocols, resulting in dropped transaction confirmations.\n\nAs the backend lead, I was responsible for resolving the payment flow without delaying the public registration launch. I immediately convened an emergency sync with our team, isolated the webhook failure by inspecting SSL handshake logs, and built an intermediary verification adapter service that complied with the provider\'s updated HMAC signatures.\n\nI also implemented an automated retry queue using Redis to reconcile any intermittent timeouts. We deployed the patch within 6 hours, conducted end-to-end sandbox simulations, and launched on schedule. The platform smoothly handled 2,800 registrations with 100% payment accuracy.',
    keyPoints: [
      'Structure strictly using STAR: Situation, Task, Action, Result.',
      'Focus the majority of the answer on the concrete technical actions YOU took.',
      'End with quantifiable, positive business or user impact.',
    ],
    doAndDont: {
      doText: 'Highlight your proactive mindset and data-backed resolution steps.',
      dontText: 'Do not blame other people or team members for the problem.',
    },
  },
  {
    id: 8,
    question: 'What is your expected salary?',
    category: 'Compensation & Logistics',
    intent: 'Tests market research awareness, professional tact, and salary expectations without pricing yourself out.',
    answer:
      'As an entry-level graduate, my top priority is securing a position in an engineering team where I can solve challenging technical problems, learn from experienced mentors, and establish a strong career foundation.\n\nBased on my research on platforms like Glassdoor and AmbitionBox for entry-level Software Engineer roles in this industry, the standard compensation typically falls between ₹6.5 LPA and ₹8.5 LPA depending on role requirements and benefits.\n\nHowever, I am confident that your organization offers competitive compensation packages benchmarked against current industry standards and candidate merit. I am very open to discussing a package that the company considers fair for this role.',
    keyPoints: [
      'Express enthusiasm for technical learning and long-term value creation first.',
      'Provide a well-researched market range rather than an inflexible single figure.',
      'Maintain flexibility and respect the company\'s established placement bands.',
    ],
    doAndDont: {
      doText: 'Quote a researched industry range while deferring to standard company campus bands.',
      dontText: 'Do not say "Whatever you give is fine" or demand unrealistic, unsubstantiated numbers.',
    },
  },
  {
    id: 9,
    question: 'Why are you leaving your current position?',
    category: 'Background & Fit',
    intent: 'Probes work history, reasons for career transition, and whether you speak respectfully about past employers.',
    answer:
      'I am truly grateful for the opportunities and mentorship I received during my six-month internship at my previous organization. It was an invaluable experience where I mastered writing production TypeScript code, participated in daily standups, and gained hands-on experience in CI/CD release pipelines.\n\nAs I approach college graduation, I am seeking a full-time role that offers deeper product ownership, larger architectural challenges, and long-term career progression in building high-throughput systems.\n\nYour organization\'s ambitious roadmap, coupled with your focus on microservice architectures and cloud innovation, aligns directly with the technical domain where I want to commit my energy and grow over the coming years.',
    keyPoints: [
      'Always start with gratitude for past mentorship and learning opportunities.',
      'Frame the transition as running TOWARD greater challenges, not running away from issues.',
      'Keep your tone 100% positive, professional, and forward-looking.',
    ],
    doAndDont: {
      doText: 'Highlight seeking new learning curves and full-time engineering ownership.',
      dontText: 'Never complain about toxic management, low pay, or mundane work at previous places.',
    },
  },
  {
    id: 10,
    question: 'What motivates you?',
    category: 'Strengths & Weaknesses',
    intent: 'Explores internal vs external drivers, enthusiasm for technology, and day-to-day engagement resilience.',
    answer:
      'What motivates me most is the tangible impact of turning complex real-world friction into elegant, reliable software that makes people\'s daily lives easier.\n\nFor example, during my third year, our college laboratory booking was handled via paper registers, resulting in double-bookings and wasted hours. I spent two weekends developing a lightweight slot-booking portal. Seeing professors and 600+ students seamlessly reserve equipment every single week gave me immense personal and professional fulfillment.\n\nAdditionally, the constant evolution of technology drives me. Being part of an industry where I can continuously learn new tools—whether it is container orchestration, distributed caching, or performance profiling—keeps me energized and eager to write better code every day.',
    keyPoints: [
      'Connect motivation to user impact, problem solving, and software craft.',
      'Provide an authentic micro-story showing your proactive initiative.',
      'Show intellectual curiosity and love for continuous upskilling.',
    ],
    doAndDont: {
      doText: 'Focus on intellectual challenge, building quality products, and helping users.',
      dontText: 'Do not simply say "Money, high salary, and bonuses motivate me."',
    },
  },
  {
    id: 11,
    question: 'How do you handle pressure/stress?',
    category: 'Conflict & Pressure',
    intent: 'Assesses emotional composure, organizational coping mechanisms, and systematic prioritization under stress.',
    answer:
      'I handle pressure by separating emotional anxiety from actionable tasks through structured prioritization. When deadlines tighten or unexpected issues emerge, I immediately pause, list out all deliverables, and apply the Eisenhower Matrix to categorize them by urgency and business impact.\n\nDuring our final semester, I was managing final examinations while simultaneously leading our hackathon prototype team. By breaking our monolithic project into small 2-hour modular sprints and communicating transparently with teammates regarding blocker dependencies, we maintained high velocity without burnout.\n\nOutside of work, I practice distance running and mindfulness, which helps me maintain mental clarity and high focus when navigating fast-paced production deadlines.',
    keyPoints: [
      'Explain your structured system for triage (lists, prioritization matrices, time-blocking).',
      'Demonstrate calm, proactive communication with stakeholders when scope is tight.',
      'Mention healthy personal routines that sustain long-term stamina.',
    ],
    doAndDont: {
      doText: 'Share a concrete method you use to break down chaotic situations into logical steps.',
      dontText: 'Do not claim "I never feel stress" (unrealistic) or admit to breaking down in panic.',
    },
  },
  {
    id: 12,
    question: 'Describe your ideal work environment',
    category: 'Background & Fit',
    intent: 'Determines cultural fit, collaboration preferences, and psychological alignment with the employer\'s working style.',
    answer:
      'My ideal work environment is one built on psychological safety, open intellectual curiosity, and high engineering standards. I thrive in a culture where questions are welcomed, knowledge sharing is encouraged through tech talks and documentation, and team retrospectives focus on blameless root-cause analysis rather than pointing fingers.\n\nAt the same time, I appreciate an environment that balances collaborative brainstorming sessions with dedicated blocks of uninterrupted deep-work time to write thoughtful, robust code.\n\nKnowing that your engineering culture promotes an open-door policy, values continuous feedback, and empowers engineers to experiment with modern architectures makes this an ideal space for me.',
    keyPoints: [
      'Highlight psychological safety, blameless post-mortems, and mentorship.',
      'Balance teamwork and collaboration with uninterrupted deep-work focus time.',
      'Align your description with the actual workplace culture of the interviewing company.',
    ],
    doAndDont: {
      doText: 'Describe an agile, transparent, growth-oriented environment.',
      dontText: 'Avoid demanding rigid perks like "I only want 100% remote with zero oversight".',
    },
  },
  {
    id: 13,
    question: 'What are your hobbies?',
    category: 'Background & Fit',
    intent: 'Evaluates your personality, work-life balance, creativity, and traits like discipline and persistence.',
    answer:
      'Outside of programming and academics, I am an enthusiastic chess player and an avid distance runner. Playing chess has significantly honed my strategic foresight, patience, and ability to evaluate multiple contingency paths before committing to a move—a habit that directly translates into writing cleaner software architecture.\n\nLong-distance running, on the other hand, instills discipline, mental endurance, and teaches me the value of steady, incremental progress toward a challenging long-term milestone.\n\nI also enjoy contributing to open-source developer toolkits and writing occasional technical summary notes on Medium to help junior students learn web fundamentals.',
    keyPoints: [
      'Choose hobbies that reveal positive traits: discipline, strategy, creativity, community.',
      'Briefly connect the underlying mindset to your professional problem-solving style.',
      'Keep it authentic, lively, and conversational.',
    ],
    doAndDont: {
      doText: 'Show energy and authentic engagement in constructive personal pursuits.',
      dontText: 'Never say "I don\'t have hobbies, I only study" or mention passive habits like "sleeping".',
    },
  },
  {
    id: 14,
    question: 'Do you have any questions for us?',
    category: 'Background & Fit',
    intent: 'Critically tests your engagement, business curiosity, and whether you view interviews as a mutual two-way conversation.',
    answer:
      'Yes, thank you for asking! I have prepared a few thoughtful questions:\n\n1. What does success look like for a graduate engineer joining your team within their first 90 days?\n2. What are the most common technical or architectural challenges currently facing your engineering squad?\n3. How does the engineering department foster continuous learning—are there internal brown-bag sessions, hackathons, or conference sponsorship?\n4. Based on your experience here at the company, what is the single most rewarding aspect of working here?',
    keyPoints: [
      'Always have 2-4 well-researched questions ready.',
      'Ask about team goals, 90-day success metrics, and engineering culture.',
      'Inquire about the interviewer\'s personal positive experiences at the firm.',
    ],
    doAndDont: {
      doText: 'Ask insightful questions about team dynamics, technical roadmaps, and growth.',
      dontText: 'NEVER say "No, I don\'t have any questions." It signals disinterest or lack of preparation.',
    },
  },
  {
    id: 15,
    question: 'What makes you unique?',
    category: 'Strengths & Weaknesses',
    intent: 'Gauges self-awareness, differentiation, and how your blend of technical competence and soft skills creates distinct value.',
    answer:
      'What makes me unique is my ability to bridge rigorous computer science fundamentals with deep user empathy and cross-functional communication. While many engineering students focus solely on writing code to satisfy grading rubrics, I actively obsess over the end-user experience and the business problem being solved.\n\nWhen developing our department\'s laboratory management software, I conducted 12 discovery interviews with lab assistants and professors before writing a single line of backend logic. Understanding their real day-to-day pain points led us to redesign the UI flow, which resulted in a 95% user adoption rate on day one.\n\nThis intersection of technical craftsmanship, empathetic listening, and proactive communication allows me to turn ambiguous requirements into clean, impactful software.',
    keyPoints: [
      'Highlight a unique intersection of skills (e.g., technical depth + product empathy).',
      'Show that you understand business objectives, not just isolated syntax.',
      'Support your claim with a brief real-world project example.',
    ],
    doAndDont: {
      doText: 'Focus on how your unique combination of qualities directly benefits the employer.',
      dontText: 'Do not claim to be a "10x genius" or make claims that sound exaggerated.',
    },
  },
  {
    id: 16,
    question: 'How do you handle conflict?',
    category: 'Conflict & Pressure',
    intent: 'Evaluates emotional intelligence, objectivity, listening skills, and ability to de-escalate workplace disagreements.',
    answer:
      'I view conflict as an opportunity for better ideas to emerge, provided it is approached with professional respect and an objective, data-backed mindset. My first principle is to separate the person from the problem and actively listen to understand their perspective before defending my own.\n\nDuring our final year project, our team had a major disagreement regarding whether to use PostgreSQL or MongoDB for our data persistence layer. Tensions were rising because both sides had strong preferences. Rather than arguing back and forth, I suggested a 48-hour benchmarking sprint where we evaluated both databases against our specific data relationships, ACID compliance requirements, and complex join queries.\n\nThe benchmark metrics clearly demonstrated that PostgreSQL was significantly better suited for our relational financial transactions. The team united behind the decision because it was based on objective data rather than personal opinions.',
    keyPoints: [
      'State your core philosophy: de-escalate, separate personality from technical issues.',
      'Propose data-driven spikes or objective benchmarks to resolve architectural debates.',
      'Emphasize maintaining mutual respect and unity once a consensus is reached.',
    ],
    doAndDont: {
      doText: 'Describe how you used data, objective criteria, and active listening.',
      dontText: 'Never say "I just give in to avoid arguments" or "I always prove them wrong".',
    },
  },
  {
    id: 17,
    question: 'What is your greatest achievement?',
    category: 'Behavioral & Scenarios',
    intent: 'Reveals what you consider meaningful, your definition of high performance, and your capacity to drive ambitious goals to fruition.',
    answer:
      'My greatest achievement was conceptualizing, architecting, and deploying an assistive computer-vision accessibility tool for visually impaired students in our college library, which won 1st Place out of 140 teams at the State Innovation Showcase.\n\nSeeing visually impaired peers struggle to read non-digitized reference textbooks, I rallied two fellow students, built a real-time OCR and text-to-speech mobile pipeline, and conducted multiple on-ground usability trials with affected students to refine the audio pacing and navigation commands.\n\nBeyond winning the ₹50,000 cash prize, what made this my greatest achievement was that our college library officially integrated the software into their terminal stations, enabling over 30 visually impaired students to independently access reference literature every week.',
    keyPoints: [
      'Choose an achievement that combines initiative, technical competence, and social/team impact.',
      'Explain the obstacle, the effort invested, and the tangible outcome achieved.',
      'Demonstrate that your pride stems from creating real, measurable value for others.',
    ],
    doAndDont: {
      doText: 'Share a story showcasing leadership, user empathy, and measurable success.',
      dontText: 'Do not limit your achievement to passing an exam or receiving a routine grade.',
    },
  },
  {
    id: 18,
    question: 'Rate yourself on a scale of 1-10',
    category: 'Strengths & Weaknesses',
    intent: 'Tests self-awareness, confidence, and humility. Rating 10 indicates arrogance/ignorance; rating below 7 signals insecurity.',
    answer:
      'I would rate myself an 8 out of 10.\n\nI give myself an 8 because I possess strong computer science fundamentals, a disciplined work ethic, and a proven ability to deliver functional, well-tested code in production-like projects and internships. I am dependable, quick to learn, and always follow through on team commitments.\n\nI intentionally reserve the remaining 2 points because in the software industry, technology is constantly evolving. There is always deeper ground to cover in distributed systems, advanced performance tuning, and domain leadership. That missing 2 represents my hunger to learn from your senior engineers, embrace feedback, and continuously strive for excellence.',
    keyPoints: [
      'The ideal rating is 8 (confident yet grounded).',
      'Explain what warrants the strong score (skills, consistency, execution).',
      'Frame the remaining 2 points as your growth mindset and hunger to learn.',
    ],
    doAndDont: {
      doText: 'Justify your score with grounded confidence and a clear commitment to continuous learning.',
      dontText: 'Never rate yourself 10/10 (comes across as arrogant and untrainable).',
    },
  },
  {
    id: 19,
    question: 'Are you willing to relocate?',
    category: 'Compensation & Logistics',
    intent: 'Checks geographic flexibility, personal readiness, and commitment to the role requirements.',
    answer:
      'Yes, absolutely. I am 100% willing and excited to relocate.\n\nAt this stage of my career, my single highest priority is to be in an environment where I can collaborate directly with exceptional engineering mentors and contribute to high-impact products. Relocating to a major tech hub presents an exciting opportunity for me to step outside my comfort zone, experience new perspectives, and immerse myself fully in company operations and team culture.\n\nI have discussed this with my family, and I have no personal constraints preventing me from relocating promptly upon selection.',
    keyPoints: [
      'Give a clear, unambiguous, positive confirmation upfront.',
      'Reiterate your commitment to professional growth and in-person collaboration.',
      'Confirm that you have already planned ahead with your family.',
    ],
    doAndDont: {
      doText: 'Express genuine enthusiasm for exploring new cities and collaborating in person.',
      dontText: 'Do not hesitate or give conditional answers unless you have an unavoidable medical reason.',
    },
  },
  {
    id: 20,
    question: 'What do you know about our company?',
    category: 'Background & Fit',
    intent: 'Tests whether you took the time to study their products, business model, clients, and leadership vision.',
    answer:
      'I have actively followed your company\'s engineering journey and industry impact. You have earned a stellar reputation for delivering resilient, high-throughput enterprise platforms and developer-centric products that solve mission-critical problems for global customers.\n\nRecently, I read your engineering team\'s case study on scaling cloud infrastructure and modernizing core microservices to achieve sub-second latency across millions of requests. Furthermore, your consistent recognition for engineering excellence and inclusive mentorship speaks volumes about your employee-first culture.\n\nYour dedication to architectural rigor, clean code, and solving real user challenges directly reflects the standard of software engineering I aspire to practice every day.',
    keyPoints: [
      'Know the company founding year, headquarters, CEO/Founders, and core business.',
      'Mention 1-2 flagship products and their target customer base.',
      'Cite recent news: product launches, tech blog posts, awards, or growth metrics.',
    ],
    doAndDont: {
      doText: 'Show comprehensive, up-to-date knowledge about their products and industry position.',
      dontText: 'Do not guess or recite vague sentences that could apply to any random tech firm.',
    },
  },
  {
    id: 21,
    question: 'How do you prioritize your work?',
    category: 'Conflict & Pressure',
    intent: 'Assesses time management skills, organizational frameworks, and ability to handle competing sprint deadlines.',
    answer:
      'I prioritize work by combining the Eisenhower Matrix with daily morning time-blocking and continuous stakeholder alignment. Every morning, I categorize my backlog items into four quadrants: Urgent & Important, Important but Not Urgent, Urgent but Delegable, and Non-Essential.\n\nI schedule my peak cognitive energy hours in the morning for deep-focus development—such as designing schemas, writing core algorithms, and debugging complex logic. I reserve afternoons for code reviews, team syncs, and documentation.\n\nIf multiple high-priority deliverables collide unexpectedly, I proactively reach out to my engineering lead, outline the trade-offs, and align on business priorities rather than suffering in silence and missing deadlines.',
    keyPoints: [
      'Mention a recognized productivity framework (Eisenhower Matrix, MoSCoW, Kanban).',
      'Demonstrate deep-work time blocking for critical engineering tasks.',
      'Highlight proactive communication with leads when scope conflicts arise.',
    ],
    doAndDont: {
      doText: 'Demonstrate disciplined daily planning and proactive stakeholder communication.',
      dontText: 'Avoid saying "I just do whatever my boss tells me first" with zero personal system.',
    },
  },
  {
    id: 22,
    question: 'Describe a time you showed leadership',
    category: 'Behavioral & Scenarios',
    intent: 'Evaluates leadership capability, initiative, empathy, and ability to guide others without formal authority.',
    answer:
      'To me, leadership is not about a title; it is about taking ownership and enabling others to succeed. During our third-year database engineering project, our team lead fell critically ill two weeks before the final submission, leaving our backend architecture disjointed and team members demotivated.\n\nRecognizing the risk, I stepped up to coordinate the project. I organized a transparent backlog grooming session, redistributed the remaining REST API endpoints based on each member\'s technical strengths, and took on the complex database schema migration myself.\n\nI held brief 10-minute daily standups to unblock peers and foster morale. As a result, our team completed all deliverables two days ahead of schedule, achieved an \'A\' grade, and our professor praised our clean modular documentation.',
    keyPoints: [
      'Demonstrate servant leadership (supporting peers, unblocking bottlenecks).',
      'Show clear problem identification, task delegation, and personal accountability.',
      'End with successful team performance and high academic/project recognition.',
    ],
    doAndDont: {
      doText: 'Show empathy, initiative, and how you empowered your peers during a crisis.',
      dontText: 'Do not sound authoritarian or take all the credit while disparaging teammates.',
    },
  },
  {
    id: 23,
    question: 'What is your management style?',
    category: 'Behavioral & Scenarios',
    intent: 'Probes collaboration mindset, mentorship potential, and emotional maturity when coordinating peer projects.',
    answer:
      'My management and collaboration style is collaborative, adaptive, and servant-oriented. I believe that effective leadership begins with establishing crystal-clear shared goals, articulating the \'why\' behind tasks, and providing teammates with the autonomy and psychological safety needed to innovate.\n\nRather than micromanaging, I act as an enabler—focusing on removing blockers, facilitating open code discussions, and ensuring everyone has the tools they need. When working with peers who are newer to a framework, I adopt a coaching style; with experienced peers, I delegate full ownership and maintain high-level sprint synchronization.\n\nI believe in celebrating team milestones publicly while providing constructive feedback in private.',
    keyPoints: [
      'Emphasize servant leadership, clear goal alignment, and psychological safety.',
      'Tailor your style between coaching beginners and delegating to experienced peers.',
      'Highlight open feedback culture and recognition of individual contributions.',
    ],
    doAndDont: {
      doText: 'Focus on communication clarity, trust, autonomy, and blocker removal.',
      dontText: 'Do not advocate micromanagement or a top-down authoritarian stance.',
    },
  },
  {
    id: 24,
    question: 'How do you handle criticism?',
    category: 'Conflict & Pressure',
    intent: 'Tests receptiveness to feedback, coachability, emotional stability, and continuous learning appetite.',
    answer:
      'I view constructive criticism as one of the fastest catalysts for engineering growth. When receiving feedback, my primary rule is to detach my personal ego from my work product and listen actively without jumping to defensiveness.\n\nDuring my internship, a senior engineer conducted a rigorous review on my pull request and pointed out that my database queries were causing unnecessary N+1 roundtrips and lacked proper boundary test coverage. While it felt humbling initially, I thanked him for his detailed notes, scheduled a 15-minute review to understand his suggested indexing patterns, and refactored the entire module.\n\nI integrated those optimization rules into my personal pre-commit checklist. Handling criticism constructively transformed a potential mistake into a permanent engineering improvement.',
    keyPoints: [
      'Separate personal ego from code or deliverable feedback.',
      'Show that you listen actively, ask clarifying questions, and express genuine gratitude.',
      'Demonstrate immediate implementation of the feedback into lasting habits.',
    ],
    doAndDont: {
      doText: 'Demonstrate coachability and provide a real example where critique made you better.',
      dontText: 'Never appear defensive, dismissive, or argue that the reviewer was wrong.',
    },
  },
  {
    id: 25,
    question: 'Where did you hear about this position?',
    category: 'Background & Fit',
    intent: 'Verifies applicant origin, intentionality, networking initiative, and enthusiasm for the company.',
    answer:
      'I first discovered this opening through our college Training and Placement Cell notice board, which was followed by an announcement on your official LinkedIn Careers page.\n\nI had already been tracking your organization because two of our department\'s alumni currently work in your software engineering teams. After reaching out to one of them for a coffee chat, they spoke glowing praises about your supportive onboarding, challenging codebases, and strong mentorship for fresh graduates.\n\nTheir firsthand feedback solidified my conviction that your company is the premier place for me to launch my software engineering career, so I proactively prepared my resume and applied immediately.',
    keyPoints: [
      'Be honest and specific about your referral or discovery channel.',
      'Mention networking with alumni or actively following the company careers portal.',
      'Show that applying was a deliberate, enthusiastic decision rather than a random attempt.',
    ],
    doAndDont: {
      doText: 'Express enthusiasm and mention professional research or alumni connections.',
      dontText: 'Do not say "I don\'t remember, I applied to 50 jobs on job portals last week".',
    },
  },
];

const CATEGORIES = [
  'All',
  'Background & Fit',
  'Strengths & Weaknesses',
  'Behavioral & Scenarios',
  'Conflict & Pressure',
  'Compensation & Logistics',
] as const;

export function HRInterviewPage() {
  usePageMeta(
    'HR Interview Preparation & Behavioral Questions | Campus360',
    '30+ top HR interview questions, STAR response formulas, common pitfalls, and negotiation strategies.'
  );

  // Collapsible cards state
  const [expandedIds, setExpandedIds] = useState<number[]>([1]); // First card expanded by default
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [starActiveTab, setStarActiveTab] = useState<'S' | 'T' | 'A' | 'R'>('S');

  // Filter questions based on search and category
  const filteredQuestions = useMemo(() => {
    return HR_QUESTIONS.filter((item) => {
      const matchesSearch =
        item.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.answer.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.intent.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.id.toString() === searchQuery.trim();

      const matchesCategory =
        selectedCategory === 'All' || item.category === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [searchQuery, selectedCategory]);

  const toggleQuestion = (id: number) => {
    setExpandedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const expandAll = () => {
    setExpandedIds(HR_QUESTIONS.map((q) => q.id));
    toast.success('Expanded all HR questions');
  };

  const collapseAll = () => {
    setExpandedIds([]);
    toast.success('Collapsed all HR questions');
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 via-white to-gray-50 text-gray-900 pb-20">
      {/* Container */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-10">
        
        {/* ========================================================
            HEADER SECTION
            ======================================================== */}
        <header className="space-y-4 border-b border-emerald-100 pb-8">
          {/* Back link */}
          <div>
            <Link
              to="/placements"
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100/90 text-emerald-800 text-sm font-semibold border border-emerald-200 transition-all duration-150 shadow-xs group"
            >
              <ChevronLeft className="w-4 h-4 text-emerald-700 transition-transform group-hover:-translate-x-0.5" />
              <span>Back to Placements</span>
            </Link>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold tracking-wide uppercase">
                <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                <span>Placement Preparation Suite</span>
              </div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-gray-900 tracking-tight">
                HR Interview Preparation
              </h1>
              <p className="text-base sm:text-lg text-emerald-800/80 font-medium max-w-2xl">
                Ace behavioral questions and salary negotiation with vetted strategies, real answer blueprints, and placement-proven frameworks.
              </p>
            </div>

            {/* Quick summary badges */}
            <div className="flex flex-wrap sm:flex-nowrap gap-3 bg-white p-3.5 rounded-2xl border border-emerald-100 shadow-sm">
              <div className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-emerald-50/70">
                <div className="w-9 h-9 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-bold text-sm shadow-xs">
                  25
                </div>
                <div>
                  <div className="text-xs text-emerald-900 font-bold">Top Questions</div>
                  <div className="text-[11px] text-gray-500">With Model Answers</div>
                </div>
              </div>

              <div className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-emerald-50/70">
                <div className="w-9 h-9 rounded-lg bg-emerald-700 text-white flex items-center justify-center font-bold text-sm shadow-xs">
                  STAR
                </div>
                <div>
                  <div className="text-xs text-emerald-900 font-bold">Method Guide</div>
                  <div className="text-[11px] text-gray-500">Live Case Study</div>
                </div>
              </div>

              <div className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-emerald-50/70">
                <div className="w-9 h-9 rounded-lg bg-emerald-800 text-white flex items-center justify-center font-bold text-sm shadow-xs">
                  CTC
                </div>
                <div>
                  <div className="text-xs text-emerald-900 font-bold">Salary Playbook</div>
                  <div className="text-[11px] text-gray-500">Fresher Negotiation</div>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* ========================================================
            QUICK SECTION JUMP PILLS
            ======================================================== */}
        <nav className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none text-xs font-semibold text-gray-600">
          <a
            href="#questions-section"
            className="px-3.5 py-2 rounded-xl bg-white border border-gray-200 hover:border-emerald-500 hover:text-emerald-700 whitespace-nowrap transition-colors shadow-2xs flex items-center gap-1.5"
          >
            <BookOpen className="w-3.5 h-3.5 text-emerald-600" />
            Top 25 Questions
          </a>
          <a
            href="#star-section"
            className="px-3.5 py-2 rounded-xl bg-white border border-gray-200 hover:border-emerald-500 hover:text-emerald-700 whitespace-nowrap transition-colors shadow-2xs flex items-center gap-1.5"
          >
            <Star className="w-3.5 h-3.5 text-emerald-600" />
            STAR Method Framework
          </a>
          <a
            href="#salary-section"
            className="px-3.5 py-2 rounded-xl bg-white border border-gray-200 hover:border-emerald-500 hover:text-emerald-700 whitespace-nowrap transition-colors shadow-2xs flex items-center gap-1.5"
          >
            <DollarSign className="w-3.5 h-3.5 text-emerald-600" />
            Salary Negotiation Tips
          </a>
          <a
            href="#redflags-section"
            className="px-3.5 py-2 rounded-xl bg-white border border-gray-200 hover:border-emerald-500 hover:text-emerald-700 whitespace-nowrap transition-colors shadow-2xs flex items-center gap-1.5"
          >
            <ShieldAlert className="w-3.5 h-3.5 text-rose-500" />
            HR Round Red Flags
          </a>
          <a
            href="#resources-section"
            className="px-3.5 py-2 rounded-xl bg-white border border-gray-200 hover:border-emerald-500 hover:text-emerald-700 whitespace-nowrap transition-colors shadow-2xs flex items-center gap-1.5"
          >
            <ExternalLink className="w-3.5 h-3.5 text-emerald-600" />
            Preparation Resources
          </a>
        </nav>

        {/* ========================================================
            SECTION 1: TOP 25 HR QUESTIONS WITH COLLAPSIBLE CARDS
            ======================================================== */}
        <section id="questions-section" className="space-y-6 scroll-mt-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-emerald-700 font-bold text-xs uppercase tracking-wider">
                <Target className="w-4 h-4" />
                <span>Core Behavioral Question Bank</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 mt-1">
                Top 25 HR Interview Questions & Model Answers
              </h2>
              <p className="text-sm text-gray-600 mt-1">
                Click any card to reveal real sample answers, interviewer intent, and delivery tips.
              </p>
            </div>

            {/* Expand / Collapse Controls */}
            <div className="flex items-center gap-2 self-start md:self-auto">
              <button
                type="button"
                onClick={expandAll}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 bg-white hover:bg-emerald-50 hover:border-emerald-300 text-xs font-semibold text-gray-700 hover:text-emerald-800 transition-colors cursor-pointer shadow-2xs"
              >
                <Layers className="w-3.5 h-3.5 text-emerald-600" />
                Expand All
              </button>
              <button
                type="button"
                onClick={collapseAll}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-100 text-xs font-semibold text-gray-600 transition-colors cursor-pointer shadow-2xs"
              >
                <X className="w-3.5 h-3.5 text-gray-500" />
                Collapse All
              </button>
            </div>
          </div>

          {/* Search & Category Filter Controls */}
          <div className="bg-white p-4 rounded-2xl border border-gray-200/80 shadow-xs space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search by question keyword, intent, or answer content..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-9 py-2.5 bg-gray-50/80 hover:bg-gray-50 focus:bg-white text-sm text-gray-900 placeholder:text-gray-400 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none transition-all"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-1"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Category Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer border ${
                    selectedCategory === cat
                      ? 'bg-emerald-900 text-white border-emerald-900 shadow-xs font-black'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-300'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Active search filter stats */}
            <div className="flex items-center justify-between text-xs text-slate-700 font-semibold pt-1 border-t border-slate-200">
              <span>
                Showing <strong className="text-emerald-950 font-black">{filteredQuestions.length}</strong> of {HR_QUESTIONS.length} questions
              </span>
              {(searchQuery || selectedCategory !== 'All') && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('All');
                  }}
                  className="text-emerald-900 hover:underline font-extrabold cursor-pointer"
                >
                  Reset filters
                </button>
              )}
            </div>
          </div>

          {/* Questions Accordion List */}
          <div className="space-y-3.5">
            {filteredQuestions.length === 0 ? (
              <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-3 shadow-xs">
                <HelpCircle className="w-10 h-10 text-slate-400 mx-auto" />
                <h3 className="text-base font-extrabold text-slate-900">No questions found</h3>
                <p className="text-xs text-slate-700 max-w-sm mx-auto font-medium">
                  Try adjusting your search keywords or resetting the category filter to see all 25 questions.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('All');
                  }}
                  className="px-4 py-2 bg-emerald-900 hover:bg-emerald-950 text-white text-xs font-black rounded-xl transition-colors cursor-pointer shadow-xs"
                >
                  View All Questions
                </button>
              </div>
            ) : (
              filteredQuestions.map((q) => {
                const isExpanded = expandedIds.includes(q.id);
                return (
                  <div
                    key={q.id}
                    className={`bg-white rounded-3xl border transition-all duration-200 overflow-hidden ${
                      isExpanded
                        ? 'border-emerald-500 ring-2 ring-emerald-500/20 shadow-md'
                        : 'border-slate-200/90 hover:border-emerald-400 hover:shadow-md'
                    }`}
                  >
                    {/* Collapsible Card Trigger */}
                    <button
                      type="button"
                      onClick={() => toggleQuestion(q.id)}
                      className="w-full text-left px-5 py-4 flex items-center justify-between gap-4 cursor-pointer focus:outline-none focus:bg-emerald-50/20"
                      aria-expanded={isExpanded}
                    >
                      <div className="flex items-center gap-3.5 flex-1 min-w-0">
                        {/* Number Badge */}
                        <span
                          className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-black shrink-0 transition-colors ${
                            isExpanded
                              ? 'bg-emerald-900 text-white shadow-xs'
                              : 'bg-emerald-100 text-emerald-950 border border-emerald-300'
                          }`}
                        >
                          {String(q.id).padStart(2, '0')}
                        </span>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            <span className="text-[11px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md bg-slate-100 text-slate-900 border border-slate-300">
                              {q.category}
                            </span>
                          </div>
                          <h3 className="text-sm sm:text-base font-extrabold text-slate-900 truncate sm:whitespace-normal">
                            {q.question}
                          </h3>
                        </div>
                      </div>

                      {/* Expand / Collapse Icon */}
                      <div
                        className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-all ${
                          isExpanded
                            ? 'bg-emerald-100 text-emerald-800 rotate-180'
                            : 'bg-gray-50 text-gray-400 group-hover:bg-gray-100'
                        }`}
                      >
                        <ChevronDown className="w-4 h-4 transition-transform duration-200" />
                      </div>
                    </button>

                    {/* Card Content (Collapsible) */}
                    {isExpanded && (
                      <div className="px-5 pb-6 pt-2 border-t border-gray-100 space-y-4 animate-in fade-in-50 duration-200">
                        
                        {/* Interviewer Intent Box */}
                        <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200/70 flex items-start gap-2.5">
                          <HelpCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                          <div className="text-xs text-amber-900 leading-relaxed">
                            <strong className="font-bold text-amber-950">Interviewer Intent: </strong>
                            {q.intent}
                          </div>
                        </div>

                        {/* Model Sample Answer */}
                        <div className="space-y-2">
                          <div className="flex items-center gap-2 text-xs font-bold text-emerald-800 uppercase tracking-wide">
                            <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Professional Sample Answer</span>
                          </div>
                          <div className="p-4 rounded-xl bg-emerald-50/30 border border-emerald-100 text-sm text-gray-800 leading-relaxed whitespace-pre-line font-normal">
                            {q.answer}
                          </div>
                        </div>

                        {/* Key Points to Cover Checklist */}
                        <div className="space-y-2 pt-1">
                          <div className="text-xs font-bold text-gray-700 uppercase tracking-wide flex items-center gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Key Checklist for Delivery</span>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {q.keyPoints.map((point, idx) => (
                              <div
                                key={idx}
                                className="flex items-start gap-2 p-2 rounded-lg bg-gray-50 border border-gray-200/60 text-xs text-gray-700"
                              >
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0 mt-1.5" />
                                <span>{point}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Do's & Don'ts */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                          <div className="p-3 rounded-xl bg-emerald-50/50 border border-emerald-200/60 flex items-start gap-2">
                            <ThumbsUp className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                            <div className="text-xs text-emerald-950">
                              <span className="font-bold block text-emerald-900">What to Do:</span>
                              {q.doAndDont.doText}
                            </div>
                          </div>
                          <div className="p-3 rounded-xl bg-rose-50/50 border border-rose-200/60 flex items-start gap-2">
                            <ThumbsDown className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                            <div className="text-xs text-rose-950">
                              <span className="font-bold block text-rose-900">What to Avoid:</span>
                              {q.doAndDont.dontText}
                            </div>
                          </div>
                        </div>

                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* ========================================================
            SECTION 2: STAR METHOD EXPLANATION & WALKTHROUGH
            ======================================================== */}
        <section
          id="star-section"
          className="bg-white rounded-3xl border border-emerald-100 p-6 sm:p-8 shadow-sm space-y-6 scroll-mt-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 pb-5">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold uppercase tracking-wider">
                <Star className="w-3.5 h-3.5 text-emerald-600" />
                <span>Behavioral Framework</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 mt-2">
                The STAR Method Framework
              </h2>
              <p className="text-sm text-gray-600 mt-1 max-w-2xl">
                The gold standard for answering scenario-based questions like <em>"Tell me about a time you..."</em>. Structured storytelling guarantees clarity, credibility, and impact.
              </p>
            </div>
            <div className="px-4 py-2 bg-emerald-50 rounded-2xl border border-emerald-200 text-xs font-bold text-emerald-900 text-center sm:text-right shrink-0">
              <span className="block text-emerald-700 font-extrabold text-base">70% Rule</span>
              Focus 70% of time on Action & Result
            </div>
          </div>

          {/* 4 Pillars Grid: S - T - A - R */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Situation */}
            <div className="p-5 rounded-2xl bg-gradient-to-br from-emerald-50 to-white border border-emerald-100 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white font-black text-lg flex items-center justify-center shadow-xs">
                S
              </div>
              <div>
                <h3 className="font-extrabold text-gray-900 text-base">Situation</h3>
                <p className="text-xs text-gray-500 font-medium">Set the context & stakes</p>
              </div>
              <p className="text-xs text-gray-600 leading-relaxed">
                Describe the specific project, event, or workplace challenge you faced. Keep it concise (15–20% of your answer) and establish the stakes.
              </p>
              <div className="p-2.5 rounded-lg bg-white border border-emerald-100 text-[11px] text-emerald-800 font-medium">
                Prompt: <em>"When and where did this happen? What was the constraint?"</em>
              </div>
            </div>

            {/* Task */}
            <div className="p-5 rounded-2xl bg-gradient-to-br from-emerald-50 to-white border border-emerald-100 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-700 text-white font-black text-lg flex items-center justify-center shadow-xs">
                T
              </div>
              <div>
                <h3 className="font-extrabold text-gray-900 text-base">Task</h3>
                <p className="text-xs text-gray-500 font-medium">Identify your responsibility</p>
              </div>
              <p className="text-xs text-gray-600 leading-relaxed">
                Explain your personal role in that situation. Clarify what goal or deliverable was expected from you specifically, not just the general team.
              </p>
              <div className="p-2.5 rounded-lg bg-white border border-emerald-100 text-[11px] text-emerald-800 font-medium">
                Prompt: <em>"What was my exact goal, deadline, or metric to hit?"</em>
              </div>
            </div>

            {/* Action */}
            <div className="p-5 rounded-2xl bg-gradient-to-br from-emerald-50 to-white border border-emerald-100 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-800 text-white font-black text-lg flex items-center justify-center shadow-xs">
                A
              </div>
              <div>
                <h3 className="font-extrabold text-gray-900 text-base">Action</h3>
                <p className="text-xs text-gray-500 font-medium">Detail your execution steps</p>
              </div>
              <p className="text-xs text-gray-600 leading-relaxed">
                Describe the exact technical, analytical, or interpersonal steps YOU spearheaded. Highlight your decision-making rationale and tools used.
              </p>
              <div className="p-2.5 rounded-lg bg-white border border-emerald-100 text-[11px] text-emerald-800 font-medium">
                Prompt: <em>"What tools did I use? How did I overcome hurdles?"</em>
              </div>
            </div>

            {/* Result */}
            <div className="p-5 rounded-2xl bg-gradient-to-br from-emerald-50 to-white border border-emerald-100 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-900 text-white font-black text-lg flex items-center justify-center shadow-xs">
                R
              </div>
              <div>
                <h3 className="font-extrabold text-gray-900 text-base">Result</h3>
                <p className="text-xs text-gray-500 font-medium">Quantify business impact</p>
              </div>
              <p className="text-xs text-gray-600 leading-relaxed">
                Share the tangible outcomes and metrics achieved. Mention quantifiable data (latency, users, uptime, cost saved) and key lessons learned.
              </p>
              <div className="p-2.5 rounded-lg bg-white border border-emerald-100 text-[11px] text-emerald-800 font-medium">
                Prompt: <em>"What metric improved? What was the recognition or ROI?"</em>
              </div>
            </div>
          </div>

          {/* Interactive Live Case Study Example */}
          <div className="p-5 sm:p-6 rounded-2xl bg-emerald-950 text-white space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Lightbulb className="w-5 h-5 text-emerald-400" />
                <h3 className="text-base font-bold text-white">
                  Real Engineering Student STAR Walkthrough
                </h3>
              </div>
              <span className="text-xs text-emerald-300 font-medium bg-emerald-900/60 px-3 py-1 rounded-full border border-emerald-800/80">
                Scenario: Server Outage During College Fest Registration
              </span>
            </div>

            {/* Interactive Tab Switcher for the Example */}
            <div className="flex flex-wrap gap-2 border-b border-emerald-800/70 pb-3">
              {(['S', 'T', 'A', 'R'] as const).map((key) => {
                const labels: Record<string, string> = {
                  S: '1. Situation',
                  T: '2. Task',
                  A: '3. Action',
                  R: '4. Result',
                };
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setStarActiveTab(key)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      starActiveTab === key
                        ? 'bg-emerald-500 text-emerald-950 shadow-xs'
                        : 'bg-emerald-900/80 text-emerald-200 hover:bg-emerald-800'
                    }`}
                  >
                    {labels[key]}
                  </button>
                );
              })}
            </div>

            {/* Tab Content Display */}
            <div className="bg-emerald-900/50 p-4 sm:p-5 rounded-xl border border-emerald-800/80 text-sm text-emerald-100 leading-relaxed">
              {starActiveTab === 'S' && (
                <div className="space-y-2">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-emerald-300">
                    Situation (The Hook & Context)
                  </div>
                  <p>
                    "During our annual national technical symposium with over 4,000 participating delegates, our newly deployed ticket registration portal experienced an abrupt 400% traffic surge within 20 minutes of public launch. The sudden spike overwhelmed our single Node.js instance, exhausted PostgreSQL connection pools, and caused HTTP 504 gateway timeout errors right as payments were processing."
                  </p>
                </div>
              )}
              {starActiveTab === 'T' && (
                <div className="space-y-2">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-emerald-300">
                    Task (The Core Responsibility)
                  </div>
                  <p>
                    "As the student backend lead, I was directly accountable for restoring portal uptime within 30 minutes, preventing corrupted double-debits on UPI gateways, and establishing a fault-tolerant queuing mechanism capable of handling concurrent registration bursts without service disruption."
                  </p>
                </div>
              )}
              {starActiveTab === 'A' && (
                <div className="space-y-2">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-emerald-300">
                    Action (Your Specific Initiatives & Engineering Decisions)
                  </div>
                  <p>
                    "I immediately convened a 3-minute huddle with our two frontend developers to temporarily display an active waiting room banner. In the backend, I quickly spun up a Redis-backed BullMQ queue to decouple incoming registration requests from heavy database write transactions. I increased the PostgreSQL connection pool limit, applied an AWS CloudFront edge-caching layer for static assets, and instituted exponential backoff on payment verification webhooks."
                  </p>
                </div>
              )}
              {starActiveTab === 'R' && (
                <div className="space-y-2">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-emerald-300">
                    Result (Measurable Payoff & Feedback)
                  </div>
                  <p>
                    "The platform was fully stabilized in 17 minutes with zero lost transactions or double payments. Over the next 48 hours, the system smoothly processed 3,420 registrations generating ₹5.1 Lakhs in delegate passes. The college technical director awarded our squad a Certificate of Excellence, and our architecture was adopted as the official open-source blueprint for all subsequent campus fests."
                  </p>
                </div>
              )}
            </div>

            {/* Quick STAR Takeaways */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1 text-xs text-emerald-200">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Use 'I' for your actions, not vague 'we'</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Anchor with real metrics and timeframes</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Keep total response under 2 minutes</span>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================
            SECTION 3: SALARY NEGOTIATION TIPS FOR FRESHERS
            ======================================================== */}
        <section
          id="salary-section"
          className="bg-white rounded-3xl border border-emerald-100 p-6 sm:p-8 shadow-sm space-y-6 scroll-mt-6"
        >
          <div className="border-b border-gray-100 pb-5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold uppercase tracking-wider">
              <DollarSign className="w-3.5 h-3.5 text-emerald-600" />
              <span>Compensation Mastery</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 mt-2">
              Salary Negotiation Playbook for Freshers
            </h2>
            <p className="text-sm text-gray-600 mt-1 max-w-2xl">
              How to navigate CTC discussions tactfully, understand offer letters, and negotiate value without risking your offer.
            </p>
          </div>

          {/* 6 Practical Guidelines Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            
            {/* Tip 1 */}
            <div className="p-5 rounded-2xl bg-gray-50/70 border border-gray-200/80 space-y-2.5">
              <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-sm">
                01
              </div>
              <h3 className="font-bold text-gray-900 text-sm">Decode CTC vs In-Hand Salary</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                A 10 LPA CTC does not mean ₹83,000/month. CTC includes <strong>Base Pay</strong> (taxable), <strong>PF deductions</strong>, <strong>Gratuity</strong>, <strong>Performance Bonus</strong> (variable), and <strong>Insurance premiums</strong>. Always ask for the gross monthly in-hand breakdown.
              </p>
            </div>

            {/* Tip 2 */}
            <div className="p-5 rounded-2xl bg-gray-50/70 border border-gray-200/80 space-y-2.5">
              <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-sm">
                02
              </div>
              <h3 className="font-bold text-gray-900 text-sm">Know Campus vs Off-Campus Norms</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                During <strong>on-campus placement drives</strong>, standard salary slabs are pre-negotiated by the Placement Cell and rarely flexible for individual students. For <strong>off-campus drives</strong>, you have much greater room to negotiate based on skill and competing offers.
              </p>
            </div>

            {/* Tip 3 */}
            <div className="p-5 rounded-2xl bg-gray-50/70 border border-gray-200/80 space-y-2.5">
              <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-sm">
                03
              </div>
              <h3 className="font-bold text-gray-900 text-sm">Anchor with a Market Range</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Never throw out a rigid single number. If pressed to share expectations, provide a well-researched bracket (e.g., <em>"₹7 LPA to ₹9 LPA based on current Bangalore software engineering benchmarks"</em>). This gives room for compromise without pricing you out.
              </p>
            </div>

            {/* Tip 4 */}
            <div className="p-5 rounded-2xl bg-gray-50/70 border border-gray-200/80 space-y-2.5">
              <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-sm">
                04
              </div>
              <h3 className="font-bold text-gray-900 text-sm">Defer Numbers Until Offer Stage</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Avoid talking numbers in round 1. Your maximum negotiation leverage occurs <em>after</em> they have decided you are their top candidate. Politely state that you want to understand the role and expectations before discussing compensation specifics.
              </p>
            </div>

            {/* Tip 5 */}
            <div className="p-5 rounded-2xl bg-gray-50/70 border border-gray-200/80 space-y-2.5">
              <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-sm">
                05
              </div>
              <h3 className="font-bold text-gray-900 text-sm">Negotiate Total Compensation</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                If the base salary is strictly capped by company policy, ask about non-base perks: <strong>Joining Bonus</strong>, <strong>Relocation Allowance</strong>, <strong>WFH Equipment Budget</strong>, <strong>Certification Reimbursements</strong>, or an early 6-month performance appraisal cycle.
              </p>
            </div>

            {/* Tip 6 */}
            <div className="p-5 rounded-2xl bg-gray-50/70 border border-gray-200/80 space-y-2.5">
              <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-sm">
                06
              </div>
              <h3 className="font-bold text-gray-900 text-sm">Examine Service Bonds & Clauses</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Scrutinize the fine print for service agreements (bonds), notice periods (30 vs 90 days), and training cost recovery penalties. High bond amounts (e.g., ₹2–3 Lakhs for 2 years) can severely restrict your future career mobility.
              </p>
            </div>

          </div>

          {/* Practical Fresher Scripts Banner */}
          <div className="p-5 rounded-2xl bg-emerald-50/80 border border-emerald-200/80 space-y-4">
            <h3 className="text-sm font-extrabold text-emerald-950 uppercase tracking-wide flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-700" />
              <span>Verbatim Word-for-Word Scripts</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-white border border-emerald-100 shadow-2xs space-y-1.5">
                <div className="text-xs font-bold text-emerald-900">
                  Scenario A: When asked early "What are your salary expectations?"
                </div>
                <p className="text-xs text-gray-700 italic leading-relaxed">
                  "My primary objective right now is to find the right engineering fit where I can contribute to high-impact projects and learn under great mentors. Could you share the budgeted compensation range that your team has allocated for this entry-level engineering position?"
                </p>
              </div>

              <div className="p-4 rounded-xl bg-white border border-emerald-100 shadow-2xs space-y-1.5">
                <div className="text-xs font-bold text-emerald-900">
                  Scenario B: Negotiating a counter-offer with another competing offer
                </div>
                <p className="text-xs text-gray-700 italic leading-relaxed">
                  "I am extremely excited about your organization\'s mission and team culture, which remains my top choice. However, I currently hold a concurrent offer at ₹X LPA. If you could match that figure or offer flexibility on the joining bonus, I would be thrilled to sign immediately."
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================
            SECTION 4: HR ROUND RED FLAGS (THINGS TO AVOID)
            ======================================================== */}
        <section
          id="redflags-section"
          className="bg-white rounded-3xl border border-rose-100 p-6 sm:p-8 shadow-sm space-y-6 scroll-mt-6"
        >
          <div className="border-b border-gray-100 pb-5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-100 text-rose-800 text-xs font-bold uppercase tracking-wider">
              <ShieldAlert className="w-3.5 h-3.5 text-rose-600" />
              <span>Critical Interview Pitfalls</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 mt-2">
              HR Round Red Flags: Things to Avoid
            </h2>
            <p className="text-sm text-gray-600 mt-1 max-w-2xl">
              Many technically brilliant candidates clear coding rounds only to be rejected in the HR interview due to behavioral red flags. Avoid these common deal-breakers.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Red Flag 1 */}
            <div className="p-4 sm:p-5 rounded-2xl bg-rose-50/40 border border-rose-200/70 flex items-start gap-3.5">
              <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h3 className="font-bold text-gray-900 text-sm">Badmouthing College, Professors, or Past Leads</h3>
                <p className="text-xs text-gray-600 leading-relaxed">
                  Speaking negatively about previous project teammates, internship supervisors, or university faculty demonstrates blame-shifting, poor emotional regulation, and toxicity. Always reframe friction as learning opportunities.
                </p>
              </div>
            </div>

            {/* Red Flag 2 */}
            <div className="p-4 sm:p-5 rounded-2xl bg-rose-50/40 border border-rose-200/70 flex items-start gap-3.5">
              <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h3 className="font-bold text-gray-900 text-sm">Zero Knowledge of Company or Products</h3>
                <p className="text-xs text-gray-600 leading-relaxed">
                  Failing to know the company\'s CEO, revenue model, core product lines, or major competitors signals disinterest and treating the interview as just another lottery ticket. Spend at least 45 minutes studying their tech blogs and press releases.
                </p>
              </div>
            </div>

            {/* Red Flag 3 */}
            <div className="p-4 sm:p-5 rounded-2xl bg-rose-50/40 border border-rose-200/70 flex items-start gap-3.5">
              <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h3 className="font-bold text-gray-900 text-sm">Resume Inconsistencies & Skill Exaggeration</h3>
                <p className="text-xs text-gray-600 leading-relaxed">
                  Claiming deep expertise in Docker, Kubernetes, or Machine Learning when you only ran a hello-world tutorial is an instant rejection trap. HR and technical managers cross-verify resume projects thoroughly. Only claim what you can defend.
                </p>
              </div>
            </div>

            {/* Red Flag 4 */}
            <div className="p-4 sm:p-5 rounded-2xl bg-rose-50/40 border border-rose-200/70 flex items-start gap-3.5">
              <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h3 className="font-bold text-gray-900 text-sm">Saying "I Have No Questions for You"</h3>
                <p className="text-xs text-gray-600 leading-relaxed">
                  When the interviewer prompts, <em>"Do you have any questions for us?"</em>, answering "No" signals lack of intellectual curiosity and passive disengagement. Always prepare at least 2–3 questions about the squad, roadmap, or engineering mentorship.
                </p>
              </div>
            </div>

            {/* Red Flag 5 */}
            <div className="p-4 sm:p-5 rounded-2xl bg-rose-50/40 border border-rose-200/70 flex items-start gap-3.5">
              <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h3 className="font-bold text-gray-900 text-sm">Premature Fixation on Leaves, Perks & Remote Work</h3>
                <p className="text-xs text-gray-600 leading-relaxed">
                  Asking early questions like <em>"How many casual leaves do I get?"</em> or <em>"Can I work from home 4 days a week?"</em> before demonstrating your value gives the impression of prioritizing comfort and convenience over performance and contribution.
                </p>
              </div>
            </div>

            {/* Red Flag 6 */}
            <div className="p-4 sm:p-5 rounded-2xl bg-rose-50/40 border border-rose-200/70 flex items-start gap-3.5">
              <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h3 className="font-bold text-gray-900 text-sm">Poor Non-Verbal Presence & Unprofessional Demeanor</h3>
                <p className="text-xs text-gray-600 leading-relaxed">
                  Slouching, constant eye wandering, reading off a second screen, fidgeting, or showing defensiveness when questioned raises doubts about client-readiness and professional maturity. Maintain steady eye contact, active listening, and a warm posture.
                </p>
              </div>
            </div>

            {/* Red Flag 7 */}
            <div className="p-4 sm:p-5 rounded-2xl bg-rose-50/40 border border-rose-200/70 flex items-start gap-3.5">
              <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h3 className="font-bold text-gray-900 text-sm">Canned, Inauthentic Clichés ("I'm a Perfectionist")</h3>
                <p className="text-xs text-gray-600 leading-relaxed">
                  Reciting rehearsed answers from Google without personal vulnerability makes you sound like a robot. HR interviewers have heard <em>"My weakness is I work too hard"</em> a thousand times. True self-awareness and genuine anecdotes stand out.
                </p>
              </div>
            </div>

            {/* Red Flag 8 */}
            <div className="p-4 sm:p-5 rounded-2xl bg-rose-50/40 border border-rose-200/70 flex items-start gap-3.5">
              <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h3 className="font-bold text-gray-900 text-sm">Rigid Inflexibility on Tech Stack or Shifts</h3>
                <p className="text-xs text-gray-600 leading-relaxed">
                  Insisting, <em>"I will only work on React, I won't touch Java or DevOps"</em> demonstrates an unadaptable mindset. Companies seek problem-solvers who can quickly pick up whichever tool best serves the business problem.
                </p>
              </div>
            </div>

          </div>

          {/* Green Flags Counterpart Box */}
          <div className="p-4 sm:p-5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <div>
                <strong className="text-emerald-900 font-bold block text-sm">The Top 1% Candidate Green Flags:</strong>
                <span>Active listening, genuine curiosity, intellectual humility, authentic anecdotes, and enthusiasm to learn.</span>
              </div>
            </div>
            <span className="font-extrabold text-emerald-800 text-xs whitespace-nowrap bg-emerald-200/60 px-3 py-1.5 rounded-xl border border-emerald-300/60 self-start sm:self-auto">
              Culture Add &gt; Culture Fit
            </span>
          </div>
        </section>

        {/* ========================================================
            SECTION 5: PREPARATION RESOURCES (REAL VERIFIED LINKS)
            ======================================================== */}
        <section
          id="resources-section"
          className="bg-white rounded-3xl border border-emerald-100 p-6 sm:p-8 shadow-sm space-y-6 scroll-mt-6"
        >
          <div className="border-b border-gray-100 pb-5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold uppercase tracking-wider">
              <ExternalLink className="w-3.5 h-3.5 text-emerald-600" />
              <span>External Prep Portals</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 mt-2">
              Curated Preparation Resources
            </h2>
            <p className="text-sm text-gray-600 mt-1 max-w-2xl">
              Bookmark and practice on these verified industry platforms to read real company-specific interview archives, reviews, and salary benchmarks.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            
            {/* Resource 1: Glassdoor */}
            <a
              href="https://www.glassdoor.co.in/Interview/index.htm"
              target="_blank"
              rel="noreferrer"
              className="group p-5 rounded-2xl border border-gray-200 hover:border-emerald-400 hover:shadow-md transition-all duration-200 flex flex-col justify-between gap-4 bg-gradient-to-br from-white to-gray-50/40"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-md text-[11px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800">
                    Company Archives
                  </span>
                  <ExternalLink className="w-4 h-4 text-gray-400 group-hover:text-emerald-600 transition-colors" />
                </div>
                <h3 className="font-extrabold text-gray-900 group-hover:text-emerald-700 transition-colors text-base">
                  Glassdoor Interview Questions
                </h3>
                <p className="text-xs text-gray-600 leading-relaxed">
                  Real interview experiences, difficulty ratings, questions asked by HR panels, and verified compensation packages for thousands of global companies.
                </p>
              </div>
              <div className="text-xs font-bold text-emerald-700 flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                <span>Explore on Glassdoor</span>
                <span>&rarr;</span>
              </div>
            </a>

            {/* Resource 2: AmbitionBox */}
            <a
              href="https://www.ambitionbox.com/interviews"
              target="_blank"
              rel="noreferrer"
              className="group p-5 rounded-2xl border border-gray-200 hover:border-emerald-400 hover:shadow-md transition-all duration-200 flex flex-col justify-between gap-4 bg-gradient-to-br from-white to-gray-50/40"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-md text-[11px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800">
                    Indian Campus Drives
                  </span>
                  <ExternalLink className="w-4 h-4 text-gray-400 group-hover:text-emerald-600 transition-colors" />
                </div>
                <h3 className="font-extrabold text-gray-900 group-hover:text-emerald-700 transition-colors text-base">
                  AmbitionBox Interviews
                </h3>
                <p className="text-xs text-gray-600 leading-relaxed">
                  The most extensive repository of Indian IT and product recruitment experiences, round-by-round selection criteria, and salary insights.
                </p>
              </div>
              <div className="text-xs font-bold text-emerald-700 flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                <span>Explore on AmbitionBox</span>
                <span>&rarr;</span>
              </div>
            </a>

            {/* Resource 3: GeeksforGeeks */}
            <a
              href="https://www.geeksforgeeks.org/hr-interview-questions/"
              target="_blank"
              rel="noreferrer"
              className="group p-5 rounded-2xl border border-gray-200 hover:border-emerald-400 hover:shadow-md transition-all duration-200 flex flex-col justify-between gap-4 bg-gradient-to-br from-white to-gray-50/40"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-md text-[11px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800">
                    Tech Placement Guide
                  </span>
                  <ExternalLink className="w-4 h-4 text-gray-400 group-hover:text-emerald-600 transition-colors" />
                </div>
                <h3 className="font-extrabold text-gray-900 group-hover:text-emerald-700 transition-colors text-base">
                  GeeksforGeeks HR Round
                </h3>
                <p className="text-xs text-gray-600 leading-relaxed">
                  Exhaustive collection of top HR questions, situational interview questions, behavioral puzzles, and fresher tips curated for CS engineers.
                </p>
              </div>
              <div className="text-xs font-bold text-emerald-700 flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                <span>Explore on GeeksforGeeks</span>
                <span>&rarr;</span>
              </div>
            </a>

            {/* Resource 4: InterviewBit */}
            <a
              href="https://www.interviewbit.com/hr-interview-questions/"
              target="_blank"
              rel="noreferrer"
              className="group p-5 rounded-2xl border border-gray-200 hover:border-emerald-400 hover:shadow-md transition-all duration-200 flex flex-col justify-between gap-4 bg-gradient-to-br from-white to-gray-50/40"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-md text-[11px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800">
                    Structured Tracks
                  </span>
                  <ExternalLink className="w-4 h-4 text-gray-400 group-hover:text-emerald-600 transition-colors" />
                </div>
                <h3 className="font-extrabold text-gray-900 group-hover:text-emerald-700 transition-colors text-base">
                  InterviewBit HR Prep
                </h3>
                <p className="text-xs text-gray-600 leading-relaxed">
                  In-depth breakdowns of behavioral scenarios, core competence evaluation criteria, and structured scripts for freshers and experienced pros.
                </p>
              </div>
              <div className="text-xs font-bold text-emerald-700 flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                <span>Explore on InterviewBit</span>
                <span>&rarr;</span>
              </div>
            </a>

            {/* Resource 5: IndiaBIX */}
            <a
              href="https://www.indiabix.com/hr-interview/questions-and-answers/"
              target="_blank"
              rel="noreferrer"
              className="group p-5 rounded-2xl border border-gray-200 hover:border-emerald-400 hover:shadow-md transition-all duration-200 flex flex-col justify-between gap-4 bg-gradient-to-br from-white to-gray-50/40"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-md text-[11px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800">
                    Question Bank & GD
                  </span>
                  <ExternalLink className="w-4 h-4 text-gray-400 group-hover:text-emerald-600 transition-colors" />
                </div>
                <h3 className="font-extrabold text-gray-900 group-hover:text-emerald-700 transition-colors text-base">
                  IndiaBIX HR Q&A Bank
                </h3>
                <p className="text-xs text-gray-600 leading-relaxed">
                  Classic question banks, student community answer threads, group discussion preparation, and body language guidance for campus placement tests.
                </p>
              </div>
              <div className="text-xs font-bold text-emerald-700 flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                <span>Explore on IndiaBIX</span>
                <span>&rarr;</span>
              </div>
            </a>

            {/* Bonus Resource Card: Campus360 Pro Practice Card */}
            <div className="p-5 rounded-2xl border border-emerald-200 bg-emerald-50/70 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-emerald-800 font-bold text-xs uppercase tracking-wider">
                  <Award className="w-4 h-4 text-emerald-600" />
                  <span>Placement Cell Tip</span>
                </div>
                <h3 className="font-extrabold text-gray-900 text-base">
                  Conduct a Peer Mock Interview
                </h3>
                <p className="text-xs text-emerald-950/80 leading-relaxed">
                  Practice recording yourself answering 3 random questions from this guide using your webcam. Reviewing your pacing, filler words, and eye contact cuts interview anxiety by over 60%.
                </p>
              </div>
              <div className="text-xs font-bold text-emerald-800 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Practice 20 mins every day</span>
              </div>
            </div>

          </div>
        </section>

        {/* ========================================================
            FOOTER / INSPIRATION
            ======================================================== */}
        <footer className="pt-4 text-center space-y-2">
          <p className="text-xs text-gray-500 font-medium">
            Campus360 Career & Placement Portal &bull; Empowering Students for Placement Excellence
          </p>
          <div className="inline-flex items-center gap-1.5 text-xs text-emerald-700 font-semibold bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200/60">
            <Compass className="w-3.5 h-3.5" />
            <span>Preparation turns anxiety into confidence. Best of luck with your interviews!</span>
          </div>
        </footer>
      </div>
    </div>
  );
}

export default HRInterviewPage;
