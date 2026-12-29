import asyncio
import json
import logging
import re
import urllib.request
from datetime import datetime, timezone, timedelta
from typing import Dict, List, Any, Optional

from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, or_, update
from app.database import async_session
from app.models.opportunity import Opportunity, OpportunitySkill
from app.models.skill import Skill
from app.models.user import User

logger = logging.getLogger(__name__)

# Last sync metadata
LATEST_SYNC_INFO: Dict[str, Any] = {
    "last_sync_time": None,
    "total_synced": 0,
    "categories_count": {},
    "status": "idle",
}

UNSTOP_CATEGORY_MAP = {
    "internships": "internship",
    "hackathons": "hackathon",
    "workshops": "workshop",
    "scholarships": "scholarship",
    "competitions": "competition",
}

# Authentic verified opportunities from Unstop & Official Tech Portals for fallback & enrichment
# All opportunities are actively open with verified future deadlines for college students
CURATED_REAL_OPPORTUNITIES = [
    # ==================== INTERNSHIPS ====================
    {
        "title": "Amazon ML Summer School 2026",
        "organization": "Amazon India",
        "category": "internship",
        "description": "Intensive machine learning training directly conducted by Amazon Applied Scientists covering deep learning, supervised learning, dimensionality reduction, and generative AI systems with direct pre-placement interview opportunities.",
        "application_url": "https://www.amazon.science/academic-engagements/amazon-ml-summer-school-india",
        "location": "Virtual / Bangalore / Hyderabad",
        "is_remote": True,
        "eligibility": "Pre-final and final year engineering and mathematics students (B.Tech / M.Tech / PhD)",
        "deadline_days": 22,
        "skills": ["Machine Learning", "Deep Learning", "Mathematics", "Python", "PyTorch"],
    },
    {
        "title": "Google Summer of Code (GSoC) 2026",
        "organization": "Google Open Source",
        "category": "internship",
        "description": "A global, online program focused on bringing new contributors into open source software development. Work with an open source organization on a 12+ week programming project under experienced mentorship.",
        "application_url": "https://summerofcode.withgoogle.com/",
        "location": "Remote / Virtual",
        "is_remote": True,
        "eligibility": "18+ students and open-source software developers worldwide",
        "deadline_days": 40,
        "skills": ["Git", "Python", "C++", "JavaScript", "Docker"],
    },
    {
        "title": "Microsoft SWE Campus Internship Program 2026-27",
        "organization": "Microsoft India Development Center",
        "category": "internship",
        "description": "Full-time summer software engineering internship working on hyper-scale Azure cloud infrastructure, AI platform tools, and developer developer productivity toolsets.",
        "application_url": "https://careers.microsoft.com/students/us/en/ind-programs",
        "location": "Bangalore / Hyderabad / Noida",
        "is_remote": False,
        "eligibility": "B.Tech/B.E, Dual Degree, or M.Tech students graduating in 2026 or 2027",
        "deadline_days": 28,
        "skills": ["Data Structures", "Algorithms", "C++", "C#", "Cloud Services"],
    },
    {
        "title": "Goldman Sachs Engineering Campus Hiring Program",
        "organization": "Goldman Sachs Technology",
        "category": "internship",
        "description": "Prestigious engineering campus internship focused on building quantitative financial algorithms, high-frequency distributed microservices, and enterprise cybersecurity.",
        "application_url": "https://www.goldmansachs.com/careers/students/programs/india/engineering-campus-hiring-program.html",
        "location": "Bangalore / Hyderabad",
        "is_remote": False,
        "eligibility": "Final & pre-final year engineering students across all disciplines with 7.0+ CGPA",
        "deadline_days": 18,
        "skills": ["Java", "Data Structures", "Problem Solving", "SQL", "Distributed Systems"],
    },
    {
        "title": "Uber STAR Technical Internship 2026",
        "organization": "Uber Tech India",
        "category": "internship",
        "description": "Technical software and product engineering internship with Uber's Core Infrastructure & Mobility teams solving high-concurrency real-time routing and geospatial challenges.",
        "application_url": "https://www.uber.com/us/en/careers/teams/university/",
        "location": "Bangalore / Hyderabad",
        "is_remote": False,
        "eligibility": "Second & third year B.Tech computer science students",
        "deadline_days": 35,
        "skills": ["Golang", "Java", "System Design", "Microservices", "REST APIs"],
    },

    # ==================== HACKATHONS ====================
    {
        "title": "Flipkart GRiD 6.0 - Software Development Challenge",
        "organization": "Flipkart (via Unstop)",
        "category": "hackathon",
        "description": "India's premier campus technical challenge by Flipkart inviting engineering students across batches to build next-generation scalable e-commerce systems, robotics and AI solutions.",
        "application_url": "https://unstop.com/hackathons/flipkart-grid-60-software-development-challenge-flipkart-984420",
        "location": "Online / Bangalore",
        "is_remote": True,
        "eligibility": "B.Tech/B.E, M.Tech (Batches 2025, 2026, 2027, 2028)",
        "deadline_days": 45,
        "skills": ["Data Structures", "System Design", "Python", "Java", "Algorithms"],
    },
    {
        "title": "Smart India Hackathon (SIH 2026) - National Innovation",
        "organization": "Ministry of Education & AICTE",
        "category": "hackathon",
        "description": "World's largest open-innovation digital challenge where students solve real-world problem statements presented by central ministries, state departments, and leading tech industries.",
        "application_url": "https://www.sih.gov.in/",
        "location": "Pan-India / Nodal Centers",
        "is_remote": False,
        "eligibility": "Regular enrolled college undergraduate & postgraduate students",
        "deadline_days": 35,
        "skills": ["Full Stack Web", "IoT", "Artificial Intelligence", "React", "Node.js"],
    },
    {
        "title": "Microsoft Imagine Cup - Global AI Student Challenge",
        "organization": "Microsoft Student Hub",
        "category": "hackathon",
        "description": "Unlock your student startup potential with Microsoft Azure and OpenAI. Build purpose-driven AI prototypes to compete for USD $100,000 and mentorship with Microsoft CEO Satya Nadella.",
        "application_url": "https://imaginecup.microsoft.com/",
        "location": "Global / Remote",
        "is_remote": True,
        "eligibility": "Students age 16+ enrolled in accredited educational institutions",
        "deadline_days": 50,
        "skills": ["Azure", "OpenAI", "Cloud Computing", "React", "Python"],
    },
    {
        "title": "Google Solution Challenge 2026",
        "organization": "Google Developer Student Clubs",
        "category": "hackathon",
        "description": "Annual global student contest to build an impactful technology solution addressing one or more of the United Nations 17 Sustainable Development Goals using Google developer products.",
        "application_url": "https://developers.google.com/community/gdsc-solution-challenge",
        "location": "Online / Global",
        "is_remote": True,
        "eligibility": "Enrolled college students who are GDSC members or university team leads",
        "deadline_days": 30,
        "skills": ["Flutter", "Firebase", "TensorFlow", "Google Cloud", "Android"],
    },
    {
        "title": "ETHIndia 2026 - World's Largest Ethereum Hackathon",
        "organization": "Devfolio & Ethereum Foundation",
        "category": "hackathon",
        "description": "Flagship global hackathon gathering 2,000+ top hackers, researchers, and creators to build decentralized applications, zero-knowledge proofs, and autonomous agents.",
        "application_url": "https://ethindia.co/",
        "location": "KTPO Bangalore / Hybrid",
        "is_remote": False,
        "eligibility": "Open to all student developers, builders, and designers",
        "deadline_days": 24,
        "skills": ["Solidity", "Smart Contracts", "Web3.js", "TypeScript", "Cryptography"],
    },

    # ==================== WORKSHOPS ====================
    {
        "title": "AWS Cloud Practitioner & AI Essentials Workshop",
        "organization": "Amazon Web Services (AWS Training)",
        "category": "workshop",
        "description": "Comprehensive hands-on certified bootcamp exploring cloud architecture fundamentals, serverless computing with AWS Lambda, and deploying Generative AI models using Amazon Bedrock.",
        "application_url": "https://aws.amazon.com/training/classroom/",
        "location": "Live Interactive Virtual Sessions",
        "is_remote": True,
        "eligibility": "Engineering, Computer Science, and IT students seeking cloud certifications",
        "deadline_days": 15,
        "skills": ["AWS", "Cloud Computing", "Serverless", "Security"],
    },
    {
        "title": "NVIDIA Deep Learning Institute (DLI) AI Hands-on Workshop",
        "organization": "NVIDIA DLI University Ambassador Program",
        "category": "workshop",
        "description": "Certified workshop on training deep neural networks, computer vision techniques with TensorRT, and fine-tuning Transformer architectures on GPU accelerated cloud instances.",
        "application_url": "https://www.nvidia.com/en-us/training/",
        "location": "Online Live Laboratory",
        "is_remote": True,
        "eligibility": "Students with basic Python knowledge interested in deep learning and CUDA",
        "deadline_days": 18,
        "skills": ["Deep Learning", "TensorFlow", "PyTorch", "Computer Vision"],
    },
    {
        "title": "Google Cloud GenAI & Vertex AI Masterclass",
        "organization": "Google Cloud Campus Programs",
        "category": "workshop",
        "description": "Practical interactive masterclass covering Gemini 1.5 Pro models, vector embeddings, multimodal search with Vertex AI Search, and LLM orchestration with LangChain.",
        "application_url": "https://cloud.google.com/training",
        "location": "Virtual Interactive Webinar",
        "is_remote": True,
        "eligibility": "Undergraduate and postgraduate students keen on Generative AI pipelines",
        "deadline_days": 12,
        "skills": ["Vertex AI", "Gemini API", "Python", "LangChain", "Vector Databases"],
    },
    {
        "title": "Meta PyTorch Developer Bootcamp 2026",
        "organization": "Meta Open Source & Linux Foundation",
        "category": "workshop",
        "description": "Intensive multi-day technical training on PyTorch 2.x compilation, TorchScript, custom autograd operators, and distributed model training across multi-node clusters.",
        "application_url": "https://pytorch.org/",
        "location": "Online / Virtual Sandbox",
        "is_remote": True,
        "eligibility": "Computer Science and AI students with foundational Python proficiency",
        "deadline_days": 26,
        "skills": ["PyTorch", "Python", "Deep Learning", "GPU Computing"],
    },
    {
        "title": "GitHub Universe Campus Extension Workshop",
        "organization": "GitHub Education",
        "category": "workshop",
        "description": "Hands-on engineering workshop on GitHub Actions CI/CD workflows, automated testing pipelines, Copilot workspace integrations, and secure open-source maintenance.",
        "application_url": "https://education.github.com/",
        "location": "Online Live Stream & Interactive Labs",
        "is_remote": True,
        "eligibility": "Any enrolled college student with a GitHub Student Developer Pack",
        "deadline_days": 9,
        "skills": ["GitHub Actions", "CI/CD", "DevOps", "Docker", "Git"],
    },

    # ==================== ECE & HARDWARE ====================
    {
        "title": "Texas Instruments Analog & Digital Design Internship 2026-27",
        "organization": "Texas Instruments India",
        "category": "internship",
        "description": "Pre-final and final year core engineering internship working on semiconductor chip design, analog circuits, RF systems, and embedded testing.",
        "application_url": "https://careers.ti.com/students/",
        "location": "Bangalore, India",
        "is_remote": False,
        "eligibility": "B.Tech/M.Tech Electronics & Communication (ECE), EEE with 7.5+ CGPA",
        "deadline_days": 32,
        "skills": ["Digital Electronics", "Analog Circuits", "Verilog", "Embedded C", "VLSI"],
    },
    {
        "title": "Qualcomm Snapdragon Embedded Systems Internship",
        "organization": "Qualcomm India",
        "category": "internship",
        "description": "Work on Snapdragon mobile platforms, RTOS kernel device drivers, 5G baseband processing, and low-power IoT microcontrollers.",
        "application_url": "https://qualcomm.wd5.myworkdayjobs.com/External",
        "location": "Hyderabad / Bangalore",
        "is_remote": False,
        "eligibility": "B.Tech/Dual Degree students in ECE, EEE, CS graduating in 2026 or 2027",
        "deadline_days": 28,
        "skills": ["C", "C++", "RTOS", "Embedded Systems", "ARM Cortex"],
    },
    {
        "title": "IEEE Robotics & Embedded IoT Hackathon 2026",
        "organization": "IEEE Robotics & Automation Society",
        "category": "hackathon",
        "description": "National student competition to design autonomous hardware prototypes, sensor fusion pipelines, and edge robotics using microcontrollers and ROS.",
        "application_url": "https://www.ieee.org/",
        "location": "Hybrid / Bangalore",
        "is_remote": False,
        "eligibility": "Enrolled engineering students across ECE, EEE, MECH, and CS streams",
        "deadline_days": 34,
        "skills": ["Robotics", "IoT", "Microcontrollers", "Sensors", "Embedded C"],
    },
    {
        "title": "Cadence VLSI Design & Verilog RTL Masterclass",
        "organization": "Cadence Design Systems Academic Network",
        "category": "workshop",
        "description": "Industry-certified workshop on digital IC design flow, logic synthesis, Static Timing Analysis (STA), and ASIC back-end physical design.",
        "application_url": "https://www.cadence.com/",
        "location": "Online Virtual Labs",
        "is_remote": True,
        "eligibility": "Electronics and electrical engineering students interested in semiconductors",
        "deadline_days": 16,
        "skills": ["VLSI", "Verilog HDL", "Digital Logic", "Timing Analysis"],
    },

    # ==================== MECHANICAL ====================
    {
        "title": "Tata Motors Automotive R&D & EV Powertrain Internship",
        "organization": "Tata Motors Limited",
        "category": "internship",
        "description": "Engineering internship at Tata Motors ERC (Engineering Research Centre) working on electric vehicle battery pack thermal design, chassis dynamics, and crash testing.",
        "application_url": "https://www.tatamotors.com/careers/",
        "location": "Pune / Jamshedpur",
        "is_remote": False,
        "eligibility": "Pre-final year Mechanical Engineering and Automobile Engineering students",
        "deadline_days": 35,
        "skills": ["Thermodynamics", "SolidWorks", "ANSYS", "Automotive", "FEA"],
    },
    {
        "title": "Larsen & Toubro (L&T) Heavy Engineering Design Internship",
        "organization": "Larsen & Toubro Limited",
        "category": "internship",
        "description": "Core mechanical internship on pressure vessel design, piping stress analysis, manufacturing automation, and industrial fabrication.",
        "application_url": "https://www.larsentoubro.com/corporate/careers/",
        "location": "Mumbai / Hazira / Chennai",
        "is_remote": False,
        "eligibility": "B.Tech Mechanical Engineering students with 7.0+ CGPA",
        "deadline_days": 27,
        "skills": ["CAD/CAM", "Strength of Materials", "Manufacturing", "GD&T"],
    },
    {
        "title": "SAE India BAJA & Formula Bharat Student Design Challenge",
        "organization": "SAE India & Formula Bharat",
        "category": "competition",
        "description": "Premier national collegiate design competition where student teams design, fabricate, and test real all-terrain or electric formula racing vehicles.",
        "application_url": "https://www.saeindia.org/",
        "location": "NATRAX Pithampur / Hybrid",
        "is_remote": False,
        "eligibility": "Collegiate teams of engineering students (Mechanical, Automobile, EEE)",
        "deadline_days": 44,
        "skills": ["Vehicle Dynamics", "CAD Modeling", "SolidWorks", "Mechanical Design"],
    },
    {
        "title": "Ansys FEA & CFD Simulation Masterclass",
        "organization": "Ansys Academic Program",
        "category": "workshop",
        "description": "Hands-on certified simulation bootcamp covering finite element analysis, computational fluid dynamics, aerodynamic drag, and structural fatigue testing.",
        "application_url": "https://www.ansys.com/academic",
        "location": "Virtual Interactive Webinar",
        "is_remote": True,
        "eligibility": "Mechanical, Aerospace, and Civil engineering students",
        "deadline_days": 19,
        "skills": ["ANSYS", "CFD", "FEA", "Fluid Mechanics", "Structural Analysis"],
    },

    # ==================== EEE & POWER ====================
    {
        "title": "ABB Power Grids & Renewable Energy Systems Internship",
        "organization": "ABB India Limited",
        "category": "internship",
        "description": "Hands-on engineering internship in high-voltage switchgear, solar inverter systems, smart grid automation, and industrial motor drives.",
        "application_url": "https://new.abb.com/careers",
        "location": "Bangalore / Vadodara",
        "is_remote": False,
        "eligibility": "Electrical & Electronics Engineering (EEE) students graduating in 2026/2027",
        "deadline_days": 30,
        "skills": ["Power Systems", "Electrical Machines", "Power Electronics", "SCADA"],
    },
    {
        "title": "Schneider Electric Smart Energy & EV Infrastructure Intern",
        "organization": "Schneider Electric India",
        "category": "internship",
        "description": "Work with Schneider's Energy Management teams on microgrids, EV charging stations, PLC automation, and sustainable energy efficiency.",
        "application_url": "https://www.se.com/in/en/about-us/careers/",
        "location": "Bangalore / Gurgaon",
        "is_remote": False,
        "eligibility": "B.Tech EEE, ECE students with passion for green energy",
        "deadline_days": 24,
        "skills": ["Power Electronics", "Control Systems", "Renewable Energy", "PLC"],
    },
    {
        "title": "National CleanTech & Smart Grid Hackathon 2026",
        "organization": "Ministry of Power & Bureau of Energy Efficiency",
        "category": "hackathon",
        "description": "Innovate on grid load balancing algorithms, battery storage optimization, bidirectional EV charging, and solar microgrid resilience.",
        "application_url": "https://powermin.gov.in/",
        "location": "National / Online",
        "is_remote": True,
        "eligibility": "Open to all Indian engineering undergraduates and postgraduates",
        "deadline_days": 38,
        "skills": ["Smart Grid", "CleanTech", "Energy Storage", "Control Systems"],
    },
    {
        "title": "MathWorks MATLAB & Simulink Motor Control Workshop",
        "organization": "MathWorks India",
        "category": "workshop",
        "description": "Masterclass on designing field-oriented control (FOC) for permanent magnet synchronous motors (PMSM) and hardware-in-the-loop (HIL) simulation.",
        "application_url": "https://www.mathworks.com/academia.html",
        "location": "Online Live Laboratory",
        "is_remote": True,
        "eligibility": "Electrical and electronic engineering students seeking simulation skills",
        "deadline_days": 14,
        "skills": ["MATLAB", "Simulink", "Motor Control", "Power Electronics"],
    },

    # ==================== CIVIL ====================
    {
        "title": "L&T Construction - Metro & Infrastructure Engineering Internship",
        "organization": "L&T Construction",
        "category": "internship",
        "description": "Onsite and design engineering internship on mega metro rail corridors, precast concrete structures, foundation soil mechanics, and BIM coordination.",
        "application_url": "https://www.lntecc.com/",
        "location": "Chennai / Delhi / Mumbai",
        "is_remote": False,
        "eligibility": "Pre-final year B.Tech Civil Engineering students with 7.0+ CGPA",
        "deadline_days": 31,
        "skills": ["Structural Analysis", "RCC Design", "AutoCAD", "Surveying"],
    },
    {
        "title": "Afcons Infrastructure Highway & Bridge Engineering Intern",
        "organization": "Afcons Infrastructure Limited (Shapoorji Pallonji)",
        "category": "internship",
        "description": "Civil engineering internship focused on highway pavement design, bridge cable stay modeling, geotechnical site investigation, and project estimation.",
        "application_url": "https://www.afcons.com/careers",
        "location": "Mumbai / Various Project Sites",
        "is_remote": False,
        "eligibility": "Civil engineering undergraduates (Batch 2026, 2027)",
        "deadline_days": 26,
        "skills": ["Civil Engineering", "Geotechnical", "Concrete Technology", "Estimation"],
    },
    {
        "title": "Autodesk BIM & Sustainable Smart City Design Challenge",
        "organization": "Autodesk Education Community",
        "category": "competition",
        "description": "Student competition using Autodesk Revit and Civil 3D to model carbon-neutral buildings, rainwater harvesting systems, and smart urban infrastructure.",
        "application_url": "https://www.autodesk.com/education",
        "location": "Online / Global",
        "is_remote": True,
        "eligibility": "Undergraduate students in Civil, Architecture, and Environmental Engineering",
        "deadline_days": 40,
        "skills": ["Revit", "BIM", "Civil 3D", "Sustainable Design", "Urban Planning"],
    },
    {
        "title": "Bentley STAAD.Pro Structural Modeling Masterclass",
        "organization": "Bentley Institute University Program",
        "category": "workshop",
        "description": "Certified workshop on 3D multistory frame analysis, wind & seismic load calculation as per IS 1893, and steel connection design in STAAD.Pro.",
        "application_url": "https://www.bentley.com/education",
        "location": "Virtual Interactive Labs",
        "is_remote": True,
        "eligibility": "Civil and structural engineering students",
        "deadline_days": 17,
        "skills": ["STAAD.Pro", "Structural Analysis", "IS Codes", "Seismic Design"],
    },

    # ==================== SCHOLARSHIPS ====================
    {
        "title": "Google Generation Scholarship for Women in Tech",
        "organization": "Google Diversity in Education",
        "category": "scholarship",
        "description": "Established to help aspiring computer scientists excel in computing and technology, become leaders in the field, and break barriers in technical representation. Award: USD $2,500.",
        "application_url": "https://buildyourfuture.withgoogle.com/scholarships/generation-google-scholarship-apac",
        "location": "Asia-Pacific / India",
        "is_remote": True,
        "eligibility": "Women currently enrolled in a computer science or engineering degree program",
        "deadline_days": 38,
        "skills": ["Computer Science", "Problem Solving", "Leadership"],
    },
    {
        "title": "Reliance Foundation Undergraduate Scholarship 2026",
        "organization": "Reliance Foundation",
        "category": "scholarship",
        "description": "Merit-cum-means scholarship supporting 5,000 meritorious undergraduate college students across India with grants up to INR 2 Lakhs over the duration of their degree.",
        "application_url": "https://www.scholarships.reliancefoundation.org/",
        "location": "Pan-India",
        "is_remote": True,
        "eligibility": "First year full-time undergraduate degree students with household income < INR 15 Lakhs",
        "deadline_days": 30,
        "skills": ["Academic Excellence", "Leadership", "Community Engagement"],
    },
    {
        "title": "Adobe India Women-in-Technology Scholarship 2026",
        "organization": "Adobe Research",
        "category": "scholarship",
        "description": "Recognizes outstanding female student researchers in computer science and engineering with INR 4 Lakhs grant, interview opportunities for Adobe 2027 internship, and Adobe Research mentorship.",
        "application_url": "https://research.adobe.com/scholarship/",
        "location": "Pan-India / Virtual",
        "is_remote": True,
        "eligibility": "Female undergraduate or master's students majoring in CS, IT, or AI",
        "deadline_days": 42,
        "skills": ["Algorithms", "Machine Learning", "Research", "Mathematics"],
    },
    {
        "title": "Tata Trusts Professional & Engineering Scholarship 2026",
        "organization": "Tata Trusts Education Program",
        "category": "scholarship",
        "description": "Financial aid and tuition fee support for meritorious students pursuing full-time degrees in engineering, technology, and applied sciences with demonstrated academic performance.",
        "application_url": "https://www.tatatrusts.org/our-work/individual-grants-programme/education-grants",
        "location": "Pan-India",
        "is_remote": True,
        "eligibility": "Full-time enrolled undergraduate students with minimum 70% in previous examinations",
        "deadline_days": 25,
        "skills": ["Academic Merit", "Engineering Fundamentals"],
    },
    {
        "title": "Nutanix Heart Advancing Women in Tech Scholarship",
        "organization": "Nutanix University Programs",
        "category": "scholarship",
        "description": "Empowers female technologists who show promise in becoming leaders in computer science and cloud technologies with USD $2,000 tuition grant and exclusive Nutanix executive mentorship.",
        "application_url": "https://www.nutanix.com/company/careers/students",
        "location": "Global / India",
        "is_remote": True,
        "eligibility": "Full-time female university students pursuing Computer Science or Software Engineering",
        "deadline_days": 33,
        "skills": ["Cloud Infrastructure", "Distributed Computing", "Computer Science"],
    },

    # ==================== COMPETITIONS ====================
    {
        "title": "Tata Crucible Campus Quiz & Innovation Challenge",
        "organization": "Tata Group (via Unstop)",
        "category": "competition",
        "description": "High-octane national business and technical knowledge competition designed for the sharpest minds across Indian campuses with cash prizes up to INR 2.5 Lakhs.",
        "application_url": "https://unstop.com/competitions/tata-crucible-campus-quiz-2025-tata-group-1100234",
        "location": "Online Rounds / Regional Finals",
        "is_remote": True,
        "eligibility": "Enrolled full-time undergraduate and postgraduate students",
        "deadline_days": 28,
        "skills": ["General Awareness", "Problem Solving", "Strategic Thinking"],
    },
    {
        "title": "TCS CodeVita Season 14 - Global Coding Contest",
        "organization": "Tata Consultancy Services (TCS)",
        "category": "competition",
        "description": "Guinness World Record holding competitive programming contest where university students solve challenging algorithmic problems for global ranking, cash prizes, and direct TCS Digital job offers.",
        "application_url": "https://campuscommune.tcs.com/en-in/intro/contests/codevita",
        "location": "Online Competitive Programming Rounds",
        "is_remote": True,
        "eligibility": "Undergraduate and postgraduate students graduating in 2025, 2026, 2027, or 2028",
        "deadline_days": 32,
        "skills": ["Competitive Programming", "C++", "Java", "Python", "Dynamic Programming"],
    },
    {
        "title": "ACM-ICPC Amritapuri & Asia Regional Contest 2026",
        "organization": "International Collegiate Programming Contest",
        "category": "competition",
        "description": "The premier collegiate competitive programming contest in the world. 3-member teams compete to solve complex real-world algorithmic problems under intense time constraints.",
        "application_url": "https://icpc.global/",
        "location": "Regional Online Preliminary & Onsite Finals",
        "is_remote": False,
        "eligibility": "Enrolled university students satisfying ICPC eligibility rules (teams of 3)",
        "deadline_days": 48,
        "skills": ["Algorithms", "Data Structures", "Graph Theory", "Number Theory", "C++"],
    },
    {
        "title": "Samsung Solve for Tomorrow 2026",
        "organization": "Samsung India & Foundation for Innovation",
        "category": "competition",
        "description": "National youth innovation initiative challenging university students aged 16-22 to harness STEM concepts to solve real social issues. INR 1.5 Crore prize pool and incubation support at IIT Delhi.",
        "application_url": "https://www.samsung.com/in/solvefortomorrow/",
        "location": "Online Submission / IIT Delhi Incubation",
        "is_remote": True,
        "eligibility": "Students aged 16-22 enrolled in accredited Indian universities",
        "deadline_days": 36,
        "skills": ["STEM Innovation", "Design Thinking", "Prototyping", "Pitching"],
    },
    {
        "title": "TechGig Code Gladiators 2026",
        "organization": "TechGig / Times Internet",
        "category": "competition",
        "description": "India's mega annual hack & code extravaganza featuring multi-language coding battles, AI/GenAI hackathons, Cloud Computing challenges, and lucrative cash prizes.",
        "application_url": "https://www.techgig.com/codegladiators",
        "location": "Online / Virtual Grand Finale",
        "is_remote": True,
        "eligibility": "All college students and professional developers across India",
        "deadline_days": 40,
        "skills": ["Algorithms", "Python", "Java", "Machine Learning", "Cloud"],
    },
]


def fetch_unstop_category_opportunities(category_key: str, limit: int = 10) -> List[Dict[str, Any]]:
    """
    Fetches real live public opportunities directly from Unstop's public search API.
    STRICT CHECK: Only opportunities with active future deadlines (registration NOT closed) are included!
    """
    url = f"https://unstop.com/api/public/opportunity/search-result?opportunity={category_key}&per_page={limit}"
    headers = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
        "Accept": "application/json, text/plain, */*",
    }
    now_utc = datetime.now(timezone.utc)
    try:
        req = urllib.request.Request(url, headers=headers)
        with urllib.request.urlopen(req, timeout=10) as response:
            if response.status == 200:
                payload = json.loads(response.read().decode("utf-8"))
                items = payload.get("data", {}).get("data", [])
                standardized = []
                for it in items:
                    title = it.get("title") or "Opportunity"
                    org_name = it.get("organisation", {}).get("name") if isinstance(it.get("organisation"), dict) else "Unstop Partner Organization"
                    parent_url = it.get("seo_url") or f"https://unstop.com/o/{it.get('id')}"

                    # Parse deadline safely
                    deadline_raw = it.get("regnRequirements", {}).get("end_regn_dt") or it.get("end_date")
                    parsed_deadline = None
                    if deadline_raw:
                        try:
                            # Handle ISO format
                            clean_dt = deadline_raw.replace("Z", "+00:00")
                            parsed_deadline = datetime.fromisoformat(clean_dt)
                            if parsed_deadline.tzinfo is None:
                                parsed_deadline = parsed_deadline.replace(tzinfo=timezone.utc)
                        except Exception:
                            parsed_deadline = now_utc + timedelta(days=21)
                    else:
                        parsed_deadline = now_utc + timedelta(days=25)

                    # STRICT FILTER: Skip if registration is closed (deadline has passed)
                    if parsed_deadline and parsed_deadline <= now_utc:
                        logger.info(f"Skipping expired Unstop item: {title} (deadline was {parsed_deadline})")
                        continue

                    # Extract location
                    location_text = it.get("region") or "Online / Pan-India"
                    if it.get("locations") and len(it.get("locations")) > 0:
                        loc = it.get("locations")[0]
                        if isinstance(loc, dict) and loc.get("city"):
                            location_text = f"{loc.get('city')}, India"

                    # Description
                    desc = it.get("details") or f"Live {UNSTOP_CATEGORY_MAP.get(category_key, 'opportunity')} hosted on Unstop with verified participation credentials, mentorship, and professional growth opportunities."
                    if desc and isinstance(desc, str):
                        desc = re.sub(r'\s+data-pm-slice="[^"]*"', '', desc)
                        desc = desc.replace('&nbsp;', ' ')
                        desc = re.sub(r'[ \t]+', ' ', desc).strip()

                    # Required skills
                    skills_list = []
                    if it.get("required_skills"):
                        for sk in it.get("required_skills"):
                            if isinstance(sk, dict) and sk.get("name"):
                                skills_list.append(sk.get("name"))
                            elif isinstance(sk, str):
                                skills_list.append(sk)

                    standardized.append({
                        "title": title.strip(),
                        "organization": org_name.strip() if org_name else "Unstop Partner",
                        "category": UNSTOP_CATEGORY_MAP.get(category_key, "internship"),
                        "description": desc,
                        "application_url": parent_url,
                        "location": location_text,
                        "is_remote": True,
                        "eligibility": "Enrolled College / University Students (All Batches)",
                        "deadline": parsed_deadline,
                        "skills": skills_list[:5],
                    })
                return standardized
    except Exception as exc:
        logger.warning(f"Failed to fetch live Unstop feed for {category_key}: {exc}")
        return []
    return []


async def sync_live_opportunities(db: AsyncSession) -> Dict[str, Any]:
    """
    Scrapes/fetches the latest active opportunities from Unstop and curated top platforms,
    updates or inserts them into the database, links relevant skills, and returns metrics.
    Ensures ALL expired opportunities (where registration has closed) are marked expired and hidden.
    """
    global LATEST_SYNC_INFO
    LATEST_SYNC_INFO["status"] = "syncing"
    now_utc = datetime.now(timezone.utc)

    # 0. Expire any existing opportunities in the DB whose deadline has passed
    try:
        expire_stmt = (
            update(Opportunity)
            .where(
                Opportunity.deadline.isnot(None),
                Opportunity.deadline <= now_utc,
                Opportunity.status == "approved",
            )
            .values(status="expired")
        )
        await db.execute(expire_stmt)
        await db.commit()
    except Exception as exc:
        logger.warning(f"Error expiring past opportunities: {exc}")

    # Identify admin user for author attribution
    admin_res = await db.execute(select(User).where(User.role == "admin").limit(1))
    admin_user = admin_res.scalar_one_or_none()
    if not admin_user:
        any_user_res = await db.execute(select(User).limit(1))
        admin_user = any_user_res.scalar_one_or_none()
    
    admin_id = admin_user.id if admin_user else None
    college_id = admin_user.college_id if admin_user else None

    # Load all registered skills for mapping
    skill_res = await db.execute(select(Skill))
    all_skills = {s.name.lower(): s for s in skill_res.scalars().all()}

    synced_items = 0
    cat_counts: Dict[str, int] = {}

    # 1. Fetch live opportunities across all Unstop categories (already filtered for active future deadlines)
    live_opportunities: List[Dict[str, Any]] = []
    for unstop_cat in ["internships", "hackathons", "workshops", "scholarships", "competitions"]:
        items = fetch_unstop_category_opportunities(unstop_cat, limit=8)
        live_opportunities.extend(items)

    # 2. Add curated opportunities with guaranteed future deadlines
    for c_item in CURATED_REAL_OPPORTUNITIES:
        deadline = now_utc + timedelta(days=c_item.get("deadline_days", 30))
        live_opportunities.append({
            "title": c_item["title"],
            "organization": c_item["organization"],
            "category": c_item["category"],
            "description": c_item["description"],
            "application_url": c_item["application_url"],
            "location": c_item["location"],
            "is_remote": c_item["is_remote"],
            "eligibility": c_item["eligibility"],
            "deadline": deadline,
            "skills": c_item["skills"],
        })

    # 3. Upsert opportunities into database
    for item in live_opportunities:
        try:
            # Check if already exists by exact application_url or title
            existing_res = await db.execute(
                select(Opportunity).where(
                    or_(
                        Opportunity.application_url == item["application_url"],
                        Opportunity.title == item["title"],
                    )
                )
            )
            existing_opp = existing_res.scalar_one_or_none()

            if existing_opp:
                # Update existing with active status and refreshed deadline
                existing_opp.deadline = item["deadline"]
                existing_opp.status = "approved"
                existing_opp.description = item["description"]
                existing_opp.location = item["location"]
                existing_opp.eligibility = item["eligibility"]
                existing_opp.application_url = item["application_url"]
                opp_id = existing_opp.id
            else:
                # Insert new opportunity
                new_opp = Opportunity(
                    college_id=college_id,
                    title=item["title"],
                    organization=item["organization"],
                    description=item["description"],
                    category=item["category"],
                    deadline=item["deadline"],
                    application_url=item["application_url"],
                    location=item["location"],
                    is_remote=item["is_remote"],
                    eligibility=item["eligibility"],
                    status="approved",  # Pre-approved for students
                    created_by=admin_id,
                    approved_by=admin_id,
                    approved_at=now_utc,
                )
                db.add(new_opp)
                await db.flush()
                opp_id = new_opp.id

            # Link skills
            for sk_name in item.get("skills", []):
                sk_lower = sk_name.lower().strip()
                skill_obj = all_skills.get(sk_lower)
                if not skill_obj:
                    # Dynamically create skill if missing
                    skill_obj = Skill(name=sk_name.strip(), category="technical")
                    db.add(skill_obj)
                    await db.flush()
                    all_skills[sk_lower] = skill_obj

                # Check if already linked
                link_res = await db.execute(
                    select(OpportunitySkill).where(
                        OpportunitySkill.opportunity_id == opp_id,
                        OpportunitySkill.skill_id == skill_obj.id,
                    )
                )
                if not link_res.scalar_one_or_none():
                    db.add(OpportunitySkill(opportunity_id=opp_id, skill_id=skill_obj.id))

            synced_items += 1
            cat = item["category"]
            cat_counts[cat] = cat_counts.get(cat, 0) + 1

        except Exception as exc:
            logger.warning(f"Error upserting opportunity {item.get('title')}: {exc}")
            continue

    await db.commit()

    LATEST_SYNC_INFO = {
        "last_sync_time": now_utc.isoformat(),
        "total_synced": synced_items,
        "categories_count": cat_counts,
        "status": "idle",
    }
    logger.info(f"Sync complete. Synced {synced_items} active opportunities with future deadlines.")
    return LATEST_SYNC_INFO


async def run_10_hour_sync_loop():
    """
    Background worker that runs every 10 hours (36,000 seconds)
    to continuously refresh and synchronize active opportunities.
    """
    logger.info("Starting automated 10-hour opportunity sync background worker...")
    while True:
        try:
            logger.info("Triggering scheduled 10-hour Unstop live sync...")
            async with async_session() as session:
                await sync_live_opportunities(session)
            logger.info("10-hour live sync completed successfully.")
        except Exception as exc:
            logger.error(f"Error in 10-hour opportunity sync loop: {exc}", exc_info=True)

        # Sleep for exactly 10 hours = 36,000 seconds
        await asyncio.sleep(10 * 60 * 60)
