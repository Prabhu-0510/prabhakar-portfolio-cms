import { PortfolioData } from '@/types/portfolio';
import { EDUCATION_QUALIFICATIONS } from '@/data/educationDocuments';

export const portfolioData: PortfolioData = {
  personal: {
    name: 'Prabhakar A',
    role: 'M.E. Computer Science & Engineering Student • AI/ML Practitioner • Technology Founder (VISWASHIBΛ LΛBS)',
    tagline:
      'Building practical full-stack web applications and automated machine learning classification frameworks using NLP and Deep Learning.',
    bio: 'M.E. Computer Science and Engineering student at Meenakshi Sundharajan Engineering College, AI/ML practitioner, and founder of VISWASHIBΛ LΛBS.',
    location: 'Maraimalai Nagar, 603209, Chennai, Tamil Nadu, India',
    availability: 'available',
    email: 'prabhua1805@gmail.com',
    phone: '+91 6385604103',
    resumeUrl: '/prabhakar-resume.pdf',
    linkedin: 'https://www.linkedin.com/in/prabhakar0510',
    socials: [
      {
        name: 'LinkedIn',
        url: 'https://www.linkedin.com/in/prabhakar0510',
        icon: 'linkedin',
        label: 'Connect on LinkedIn',
      },
      {
        name: 'Email',
        url: 'mailto:prabhua1805@gmail.com',
        icon: 'mail',
        label: 'Send Direct Email',
      },
      {
        name: 'Phone',
        url: 'tel:+916385604103',
        icon: 'phone',
        label: 'Call +91 6385604103',
      },
      {
        name: 'Resume',
        url: '/prabhakar-resume.pdf',
        icon: 'file-text',
        label: 'View Resume (PDF)',
      },
    ],
  },
  about: {
    editorialHeading: 'Behind the Build',
    storyParagraphs: [
      'My engineering journey combines precision manufacturing discipline, full-stack web development, and applied machine learning. Starting with a Diploma in Tool and Die Manufacturing from NTTF (2018–2021, CGPA 8.07), I built a strong foundation in tolerances, quality standards, and systematic problem-solving.',
      'Moving into software and computing, I completed my B.Tech in Information Technology at ARM College of Engineering and Technology (2022–2026, CGPA 8.12). Across internships in Frontend Development, Full Stack Development, and Machine Learning, I worked on responsive React.js interfaces, MySQL relational integration, and supervised classification models—culminating in my independent B.Tech final-year project, NEWSCAT, which received the Best Project Award.',
      'Currently, I am pursuing my M.E. in Computer Science and Engineering at Meenakshi Sundharajan Engineering College (2026–2028) while developing VISWASHIBΛ LΛBS and advancing ongoing academic scheduling work such as ATEST Academic Studio alongside early-stage R&D concepts.',
    ],
    training: [
      {
        title: 'AI Full Stack Development Workshop',
        issuer: 'Uptor (LMES)',
        period: 'Oct 2025',
      },
      {
        title: 'AWS Cloud Fundamentals',
        issuer: 'Smart Bridge (Naan Mudhalvan)',
        period: 'Feb 2025',
      },
      {
        title: 'Web Development Training',
        issuer: 'Acme grade (Mood Indigo, IIT Bombay)',
        period: 'Mar – Apr 2024',
      },
    ],
    locationDetails: 'Maraimalai Nagar, 603209, Chennai, Tamil Nadu, India',
    currentFocus: 'M.E. CSE (2026–2028), ATEST Academic Studio & VISWASHIBΛ LΛBS',
    outsideTheCode: ['English', 'Tamil', 'Systems Architecture'],
  },
  education: EDUCATION_QUALIFICATIONS,
  academicAchievements: [
    {
      id: 'newscat-best-project-award',
      title: 'NEWSCAT — Best Project Award',
      associatedProject:
        'NEWSCAT — Hybrid Machine Learning and Deep Learning Framework for Automated News Classification',
      associatedProjectAnchor: '#project-newscat-framework',
      description:
        'Recognized with the Best Project Award for the B.Tech final-year project.',
      scopeNote: 'Academic Project Recognition • Separate from research publications and journals',
      certificateDoc: {
        id: 'newscat-best-project-award-cert',
        title: 'Best Project Award Certificate (NEWSCAT)',
        category: 'Award Certificate',
        filePath: '/documents/awards/newscat-best-project-award.pdf',
        fileType: 'pdf',
        uploaded: true,
        description: 'Best Project Award certificate for the NEWSCAT B.Tech final-year project.',
      },
    },
  ],
  skillCategories: [
    {
      category: 'Programming Languages',
      skills: [
        { name: 'Java', highlight: true },
        { name: 'Python', highlight: true },
        { name: 'JavaScript', highlight: true },
      ],
    },
    {
      category: 'Web Technologies',
      skills: [
        { name: 'HTML', highlight: false },
        { name: 'CSS', highlight: false },
        { name: 'React.js', highlight: true },
        { name: 'Streamlit', highlight: true },
      ],
    },
    {
      category: 'Database',
      skills: [{ name: 'MySQL', highlight: true }],
    },
    {
      category: 'Machine Learning & AI',
      skills: [
        { name: 'Deep Learning', highlight: true },
        { name: 'Natural Language Processing (NLP)', highlight: true },
        { name: 'Classification', highlight: true },
        { name: 'Data pre-processing', highlight: false },
        { name: 'Feature Extraction', highlight: false },
        { name: 'Model Training', highlight: true },
        { name: 'Model Evaluation', highlight: true },
      ],
    },
    {
      category: 'Libraries & Tools',
      skills: [
        { name: 'NumPy', highlight: false },
        { name: 'Pandas', highlight: false },
        { name: 'NLTK', highlight: true },
        { name: 'Scikit-learn', highlight: true },
        { name: 'TensorFlow', highlight: true },
        { name: 'Plotly', highlight: true },
      ],
    },
  ],
  projects: [
    {
      id: 'newscat-framework',
      title: 'NEWSCAT – Hybrid Machine Learning and Deep Learning Framework for Automated News Classification',
      slug: 'newscat-framework',
      tagline: 'Completed B.Tech Final-Year Academic Project • Best Project Award – B.Tech',
      description:
        'Independent B.Tech final-year academic project using Natural Language Processing, Machine Learning, and Deep Learning to classify news articles. Engineered a hybrid classification pipeline evaluating Naive Bayes, Random Forest, XGBoost, DNN, and Bi-LSTM models with an interactive Streamlit application.',
      category: 'B.Tech Final-Year Academic Project (ARM College)',
      academicContext: 'Independent Academic Project • Personal Portfolio (Not part of VISWASHIBΛ LΛBS)',
      role: 'Project Lead & ML Developer',
      year: '2025 – 2026',
      status: 'Completed Academic Project',
      outcome:
        'Multi-model comparative performance evaluation across classical ML and Deep Learning classifiers with an interactive Streamlit application.',
      award: {
        title: 'Best Project Award – B.Tech',
        context: 'B.Tech Final-Year Project Award (distinct from research-paper or journal publications)',
        note: 'Awarded Best Project during B.Tech for NEWSCAT.',
        certificateDoc: {
          id: 'newscat-best-project-award',
          title: 'Best Project Award Certificate (NEWSCAT)',
          category: 'Award Certificate',
          filePath: '/documents/awards/newscat-best-project-award.pdf',
          fileType: 'pdf',
          uploaded: true,
          description: 'B.Tech Best Project Award certificate for NEWSCAT.',
        },
      },
      featured: true,
      tags: ['Python', 'NumPy', 'Pandas', 'NLTK', 'Scikit-learn', 'TensorFlow', 'Streamlit', 'Plotly'],
      metrics: [
        { label: 'Evaluated Models', value: '5 (Bi-LSTM, DNN, XGB, RF, NB)' },
        { label: 'Recognition', value: 'Best Project Award – B.Tech' },
      ],
    },
    {
      id: 'movie-review-portal',
      title: 'Movie Review Portal',
      slug: 'movie-review-portal',
      tagline: 'Interactive media review platform with relational database integration',
      description:
        'Full-stack Movie Review Portal developed and enhanced during my Full Stack Developer Internship at EntryKode IT Solution. Built frontend and backend features, performed application debugging, and handled MySQL database integration.',
      category: 'Internship Project • Full Stack Web',
      role: 'Full Stack Developer Intern (EntryKode IT Solution)',
      year: 'Jul – Aug 2025',
      status: 'Completed Internship Project',
      outcome:
        'Delivered functional frontend, backend integration, MySQL relational database connectivity, and application debugging.',
      featured: false,
      tags: ['React.js', 'HTML', 'CSS', 'JavaScript', 'MySQL'],
      metrics: [
        { label: 'Stack', value: 'Frontend + Backend + MySQL' },
        { label: 'Focus', value: 'Debugging & DB Integration' },
      ],
    },
    {
      id: 'corporate-portfolio-architecture',
      title: 'Responsive Portfolio Website',
      slug: 'corporate-portfolio-architecture',
      tagline: 'Component-driven responsive web interface focused on usability',
      description:
        'Developed during my Frontend Development Internship at Pearl Thoughts using React.js, HTML, CSS, and JavaScript, focusing on reusable UI components, cross-device responsiveness, and practical usability.',
      category: 'Internship Project • Frontend Web',
      role: 'Frontend Development Intern (Pearl Thoughts)',
      year: 'Jul – Aug 2025',
      status: 'Completed Internship Project',
      outcome:
        'Built modular React.js UI components with responsive cross-viewport layout adaptation.',
      featured: false,
      tags: ['React.js', 'HTML', 'CSS', 'JavaScript'],
      metrics: [
        { label: 'Architecture', value: 'Modular React.js' },
        { label: 'Priority', value: 'Responsiveness & Usability' },
      ],
    },
    {
      id: 'gradtwin-classification-system',
      title: 'ML Classification Pipeline',
      slug: 'gradtwin-classification-system',
      tagline: 'Supervised machine learning classification and performance analysis workflow',
      description:
        'Developed and evaluated machine learning classification models using Python during my Machine Learning Internship at GradTwin, covering data preprocessing, model training, testing, and performance analysis.',
      category: 'Internship Project • Machine Learning',
      role: 'Machine Learning Intern (GradTwin)',
      year: 'Jan – Apr 2026',
      status: 'Completed Internship Project',
      outcome:
        'Executed structured preprocessing, supervised model training, testing, and performance analysis.',
      featured: false,
      tags: ['Python', 'Machine Learning', 'Data Preprocessing', 'Model Training', 'Model Evaluation'],
      metrics: [
        { label: 'Workflow', value: 'Preprocess -> Train -> Test' },
        { label: 'Output', value: 'Performance Analysis' },
      ],
    },
  ],
  viswashibaLabs: {
    ventureName: 'VISWASHIBΛ LΛBS',
    founderName: 'Prabhakar A',
    sloganLine: 'Built for Developers, Freelancers and Visionaries',
    mission:
      'Explore and build useful technology solutions by combining software engineering, AI, research, and practical problem-solving.',
    vision:
      'Grow VISWASHIBΛ LΛBS into a technology innovation venture focused on intelligent applications, engineering intelligence, and useful software products.',
    ventureStatus: 'Early-Stage Venture & Ongoing R&D Umbrella',
    projects: [
      {
        id: 'atest-academic-studio',
        number: 'PROJECT 01',
        title: 'ATEST Academic Studio',
        subtitle: 'Academic Timetable Allocation & Intelligent Scheduling Project',
        domain: 'Academic Scheduling & Constraint Optimization',
        statusLabel: 'Implementation Ongoing',
        researchFoundation: 'Grounded in 1 base research paper + 5 reference papers.',
        problemStatement:
          'Manual institutional timetable creation is error-prone and time-consuming, leading to faculty clashes, room double-bookings, unbalanced period allocations, and manual template rework across semesters.',
        proposedSolution:
          'An ongoing timetable allocation and intelligent scheduling application supporting previous timetable upload/template extraction, new timetable creation, predefined templates, institute data setup, faculty/subject/room/period allocation, constraint checking, clash prevention, authorized editing, and candidate timetable evaluation.',
        keyPointsHeading: 'Current Scope & Core Capabilities',
        keyPoints: [
          'Previous timetable upload and reusable template extraction.',
          'New timetable creation and predefined institutional templates.',
          'Institute data management across departments, faculty, subjects, rooms, and periods.',
          'Constraint checking and clash prevention across faculty, room, and period slots.',
          'Authorized editing workflows with controlled timetable adjustments.',
          'Candidate timetable evaluation for comparing feasible schedule options.',
        ],
        proposedTechStack: [
          'Intelligent Scheduling',
          'Constraint Optimization',
          'Candidate Evaluation',
          'Template Extraction',
          'Clash Prevention',
        ],
        futureOrDirection:
          'Research direction focuses on intelligent scheduling, constraint optimization, and candidate timetable evaluation. Examination hall allocation is designated as future scope.',
        constraintNote:
          'Implementation available/ongoing; experiments and validation are not yet completed. No trained AI/ML model or completed validation benchmarks are claimed. Examination hall allocation remains future scope.',
      },
      {
        id: 'wake-on-radio-key-fob',
        number: 'PROJECT 02',
        title: 'Wake-on-Radio Smart Key Fob',
        subtitle: 'Sub-GHz Offline-First Hardware Tracking & Optical Guidance',
        domain: 'Embedded Systems & Low-Power RF Hardware',
        statusLabel: 'R&D Proposal',
        problemStatement:
          'Lost vehicle keys are difficult to locate. Continuous GPS or Bluetooth tracking can increase battery consumption dramatically, while external tracking tags add bulk.',
        proposedSolution:
          'Develop a research prototype concept for an offline-first automotive key fob that wakes in response to an authenticated radio request and assists in locating the key through signal-strength feedback and an illuminated logo.',
        keyPointsHeading: 'Core Technical Concepts',
        keyPoints: [
          'Sub-GHz Wake-on-Radio localized low-power communication.',
          'Low-power embedded microcontroller and RF transceiver layout.',
          'Cryptographic authentication of discovery requests.',
          'RSSI-based proximity guidance.',
          'LED illumination integrated into an optical-grade key-fob housing.',
          'Mobile application or vehicle gateway as the requesting node.',
        ],
        proposedTechStack: [
          'Embedded C/C++',
          'Low-Power MCU',
          'Sub-GHz RF Transceiver',
          'Cryptographic Authentication',
          'Mobile Application Dev',
        ],
        futureOrDirection:
          'Explore energy harvesting and Ultra-Wideband (UWB)-based directional location as possible future research extensions.',
        constraintNote:
          'Hardware R&D proposal and conceptual engineering design. Battery life, RF range, cryptographic handshake performance, and tracking tolerances depend on future prototyping and testing.',
      },
      {
        id: 'eios-platform',
        number: 'PROJECT 03',
        title: 'EIOS — Engineering Intelligence Operating System',
        subtitle: 'Continuous Architecture Rationale & Knowledge Preservation Platform',
        domain: 'Developer Tooling & Engineering Intelligence',
        statusLabel: 'Research Concept',
        problemStatement:
          'Engineering decisions, technical knowledge, architecture rationale, project risks, timelines, and lessons learned can become fragmented across software development workflows.',
        proposedSolution:
          'Explore an engineering intelligence platform that preserves the reasoning behind technical changes and connects engineering decisions with project knowledge and system architecture.',
        keyPointsHeading: 'Six Intelligence Areas',
        keyPoints: [
          '1. Decision Intelligence: Preserve engineering decisions and their rationale.',
          '2. Knowledge Intelligence: Organize technical knowledge and project context.',
          '3. Architecture Intelligence: Represent architecture, dependencies, and design rationale.',
          '4. Risk Intelligence: Track technical risks and dependencies.',
          '5. Timeline Intelligence: Connect engineering tasks, milestones, and progress.',
          '6. Learning Intelligence: Capture lessons learned and support continuous improvement.',
        ],
        proposedTechStack: [
          'Spring Boot',
          'PostgreSQL',
          'Graph Modeling',
          'Context Capture Engine',
          'Developer Workflows',
        ],
        futureOrDirection:
          'Initial technical direction proposes Spring Boot and PostgreSQL as a starting architectural foundation, subject to further research and validation.',
        constraintNote:
          'Research and product concept under VISWASHIBΛ LΛBS. Capabilities and integrations are in conceptual definition—not claimed as a completed or shipped platform.',
      },
    ],
  },
  experience: [
    {
      id: 'gradtwin-ml-intern',
      company: 'GradTwin',
      role: 'Machine Learning Intern',
      period: 'Jan – Apr 2026',
      location: 'Remote / India',
      summary:
        'Developed and evaluated machine learning classification models using Python, covering data preprocessing, model training, testing, and performance analysis.',
      highlights: [
        'Developed and evaluated supervised machine learning classification models using Python.',
        'Handled data preprocessing pipelines, feature cleaning, and dataset preparation.',
        'Conducted model training, testing, and performance analysis using classification evaluation metrics.',
      ],
      techStack: ['Python', 'Machine Learning', 'Classification', 'Data Preprocessing', 'Model Training', 'Model Evaluation'],
      relatedProjectAnchor: '#project-gradtwin-classification-system',
      certificateDoc: {
        id: 'gradtwin-ml-certificate',
        title: 'Machine Learning Internship Certificate (GradTwin)',
        category: 'Internship Certificate',
        filePath: '/documents/internships/gradtwin-ml-certificate.pdf',
        fileType: 'pdf',
        uploaded: false,
        description: 'GradTwin Machine Learning Internship certificate (Jan–Apr 2026).',
      },
    },
    {
      id: 'entrykode-fullstack-intern',
      company: 'EntryKode IT Solution',
      role: 'Full Stack Developer Intern',
      period: 'Jul – Aug 2025',
      location: 'Chennai, Tamil Nadu, India',
      summary:
        'Developed and enhanced a Movie Review Portal using frontend, backend, and database technologies, including application debugging and MySQL database integration.',
      highlights: [
        'Developed and enhanced frontend interfaces and backend features for a Movie Review Portal.',
        'Performed MySQL database integration to persist and query user reviews and metadata.',
        'Executed application debugging to verify reliable data flow across layers.',
      ],
      techStack: ['React.js', 'HTML', 'CSS', 'JavaScript', 'MySQL', 'Application Debugging'],
      relatedProjectAnchor: '#project-movie-review-portal',
      certificateDoc: {
        id: 'entrykode-fullstack-certificate',
        title: 'Full Stack Development Internship Certificate (EntryKode)',
        category: 'Internship Certificate',
        filePath: '/documents/internships/entrykode-fullstack-certificate.pdf',
        fileType: 'pdf',
        uploaded: true,
        description: 'EntryKode IT Solution Full Stack Development Internship certificate (Jul–Aug 2025).',
      },
    },
    {
      id: 'pearl-thoughts-frontend-intern',
      company: 'Pearl Thoughts',
      role: 'Frontend Development Intern',
      period: 'Jul – Aug 2025',
      location: 'Chennai, Tamil Nadu, India',
      summary:
        'Developed a responsive portfolio website using React.js, HTML, CSS, and JavaScript, focusing on reusable UI components, responsiveness, and usability.',
      highlights: [
        'Built modular, reusable UI components using React.js, HTML, CSS, and JavaScript.',
        'Implemented responsive layout adaptations across desktop, tablet, and mobile screens.',
        'Focused on interface clarity, responsiveness, and practical usability.',
      ],
      techStack: ['React.js', 'JavaScript', 'HTML', 'CSS', 'UI Components', 'Responsive Design', 'Usability'],
      relatedProjectAnchor: '#project-corporate-portfolio-architecture',
      certificateDoc: {
        id: 'pearl-thoughts-frontend-certificate',
        title: 'Frontend Development Internship Certificate (Pearl Thoughts)',
        category: 'Internship Certificate',
        filePath: '/documents/internships/pearl-thoughts-frontend-certificate.pdf',
        fileType: 'pdf',
        uploaded: false,
        description: 'Pearl Thoughts Frontend Development Internship certificate (Jul–Aug 2025).',
      },
    },
  ],
  technicalInsights: [
    {
      id: 'fullstack-state-relational-sync',
      title: 'Responsive UI Components & Relational Database Integration Patterns',
      category: 'React.js & Full-Stack Development',
      description:
        'Practical engineering lessons from EntryKode IT Solution and Pearl Thoughts involving reusable React.js components, responsive layouts, debugging workflows, and MySQL integration.',
      author: 'Prabhakar A',
      isTopicInProgress: true,
      featured: true,
      relatedSection: '#internship-projects',
      relatedLabel: 'View Internship Projects',
      tags: ['React.js', 'MySQL', 'Debugging', 'Responsive Design'],
      keyTakeaways: [
        'Structuring reusable React.js UI components at Pearl Thoughts so responsive breakpoints stay predictable across mobile, tablet, and desktop viewports.',
        'Connecting frontend user actions to backend routes and MySQL relational queries in the EntryKode Movie Review Portal without silent state mismatches.',
        'Using systematic layer-by-layer debugging—isolating UI state, API payloads, and SQL query behavior—to resolve integration defects cleanly.',
      ],
    },
    {
      id: 'multi-model-nlp-benchmarking',
      title: 'Hybrid NLP & Deep Learning Pipelines for Automated News Classification',
      category: 'Machine Learning & NLP',
      description:
        'Engineering notes grounded in the completed NEWSCAT B.Tech final-year project: evaluating Naive Bayes, Random Forest, XGBoost, DNN, and Bi-LSTM with NLTK preprocessing and Streamlit.',
      author: 'Prabhakar A',
      isTopicInProgress: true,
      featured: false,
      relatedSection: '#project-newscat-framework',
      relatedLabel: 'View NEWSCAT Project',
      tags: ['NLP', 'Bi-LSTM', 'DNN', 'Streamlit'],
      keyTakeaways: [
        'Comparing classical statistical classifiers with sequence-aware neural architectures on a shared preprocessed corpus.',
        'Standardizing tokenization, stopword filtering, and feature extraction before model training and evaluation.',
      ],
    },
    {
      id: 'atest-intelligent-scheduling',
      title: 'ATEST Academic Studio: Constraint Checking & Candidate Timetable Evaluation',
      category: 'Academic Systems & Optimization',
      description:
        'Ongoing implementation notes from ATEST Academic Studio (grounded in 1 base research paper + 5 reference papers): template extraction, faculty/subject/room/period allocation, clash prevention, and candidate evaluation.',
      author: 'Prabhakar A',
      isTopicInProgress: true,
      featured: false,
      relatedSection: '#viswashiba-labs',
      relatedLabel: 'View ATEST Academic Studio',
      tags: ['Constraint Optimization', 'Scheduling', 'Clash Prevention'],
      keyTakeaways: [
        'Separating uploaded/predefined timetable templates from faculty, subject, room, and period allocation rules.',
        'Evaluating candidate schedules against hard clash-prevention constraints while keeping examination hall allocation as future scope.',
      ],
    },
    {
      id: 'wake-on-radio-rf-hardware',
      title: 'Offline-First Wake-on-Radio Concepts for Low-Power Key Fob Tracking',
      category: 'Embedded Systems & RF Hardware',
      description:
        'R&D proposal notes from the Wake-on-Radio Smart Key Fob concept: minimizing standby battery drain by waking an embedded MCU only on authenticated Sub-GHz discovery requests.',
      author: 'Prabhakar A',
      isTopicInProgress: true,
      featured: false,
      relatedSection: '#viswashiba-labs',
      relatedLabel: 'View Hardware R&D Proposal',
      tags: ['Sub-GHz RF', 'Wake-on-Radio', 'Cryptographic Auth'],
      keyTakeaways: [
        'Replacing continuous GPS/Bluetooth polling with event-driven Sub-GHz wake triggers.',
        'Combining cryptographic discovery authentication with RSSI proximity feedback and optical LED guidance.',
      ],
    },
    {
      id: 'engineering-intelligence-eios',
      title: 'EIOS: Preserving Engineering Decisions & Architecture Rationale',
      category: 'Engineering Intelligence & Dev Tools',
      description:
        'Conceptual notes from the EIOS research concept on connecting engineering decisions, technical knowledge, architecture dependencies, risks, timelines, and lessons learned.',
      author: 'Prabhakar A',
      isTopicInProgress: true,
      featured: false,
      relatedSection: '#viswashiba-labs',
      relatedLabel: 'View EIOS Concept',
      tags: ['Decision Intelligence', 'Architecture', 'PostgreSQL'],
      keyTakeaways: [
        'Mapping six intelligence pillars—Decision, Knowledge, Architecture, Risk, Timeline, and Learning.',
        'Preventing architectural rationale from getting lost across development workflows.',
      ],
    },
  ],
  metadata: {
    version: '2.1.0',
    lastUpdated: '2026-12-12',
    engine: 'Vite + React 18 + TypeScript + Tailwind + Three.js + GSAP + PDF.js',
  },
};
