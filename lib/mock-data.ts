import type {
  Capability,
  Certification,
  Faq,
  Post,
  Project,
  SiteSettings,
  Skill,
  SkillGroup,
  Testimonial,
  TimelineEntry,
} from "./types";

/**
 * The owner's real content, transcribed verbatim from reference/Portfolio.html.
 * Used whenever NEXT_PUBLIC_USE_MOCK_DATA is not "false" or no Sanity project
 * id exists, so the site runs with zero credentials. Once Sanity is populated
 * these become the seed values, not the source of truth.
 *
 * Copy is verbatim: em dashes, `·` separators and `[ ... ]` brackets are the
 * owner's, do not normalise them.
 */

export const mockSiteSettings: SiteSettings = {
  ownerName: "Surya Prasath Jayaprakash",
  ownerOneLiner:
    "GenAI & ML Engineer building production RAG systems - San Jose, CA.",
  ownerRole: "GenAI & ML Engineer",
  availabilityStatus: "open",
  currentlyWorkingOn:
    "3 flagship (production RAG, MLflow ML service, LangGraph agent) + 3 mini (chatbot, analyzer, recommender) - each version-controlled, evaluated, and deployed.",
  bio: [
    {
      _type: "block",
      _key: "bio-1",
      style: "normal",
      children: [
        {
          _type: "span",
          _key: "bio-1-0",
          text: "AI/ML engineer focused on LLMs, RAG, and shipping production GenAI systems. I build end-to-end - retrieval pipelines, evaluation, and deployment - and won the Smart India Hackathon in 2022.",
        },
      ],
    },
    {
      _type: "block",
      _key: "bio-2",
      style: "normal",
      children: [
        {
          _type: "span",
          _key: "bio-2-0",
          text: "Building production RAG and ML systems - from retrieval pipelines and evaluation to shipped, deployed apps. Master's in CS, University of Tennessee.",
        },
      ],
    },
  ],
  email: "suryawork1282@gmail.com",
  phone: "+1 (865) 292-7602",
  location: "San Jose, CA",
  socialLinks: [
    { platform: "github", url: "https://github.com/SURYAPRASATHJP/" },
    {
      platform: "linkedin",
      url: "https://www.linkedin.com/in/surya-prasath-jayaprakash-1a4031270/",
    },
  ],
  // Each of these is already stated elsewhere in this file: seven entries in
  // mockProjects, the classifier's macro-F1, the SIH win, the MS. Labels are
  // sentence case because .label-mono uppercases them.
  proofPoints: [
    { value: "7", label: "Projects" },
    { value: "0.99", label: "Macro-F1" },
    { value: "2022", label: "SIH winner" },
    { value: "MS CS", label: "UT Knoxville" },
  ],
  // lookingFor is deliberately absent. Role, location, start date and work
  // authorization are owner-supplied facts; guessing at a visa status is worse
  // than showing nothing, and the block renders nothing while this is undefined.
  seoDescription:
    "GenAI & ML Engineer building production RAG and ML systems - retrieval pipelines, evaluation, and deployment. San Jose, CA.",
};

/**
 * `rating` reproduces the reference's 01-07 ordering, highest first, because
 * /projects sorts on it. The two badged entries ("Flagship", "SIH 2022
 * Winner") are the featured pair. The three 2026 bootcamp builds are the
 * in-progress ones named in the "Shipping 6 portfolio builds" milestone.
 *
 * Only the resume classifier carries `evaluationMetrics`, and that is not an
 * oversight. A metric may only restate a number the project's own copy already
 * states, so the three isWIP builds are out by definition, and of the rest only
 * this one has ever been measured - "512/64" and "top-20 to 5" are chunking and
 * reranking parameters, and a hackathon win is an award, not a measurement.
 * `outcome` and `lessonsLearned` stay undefined everywhere: owner-authored.
 *
 * `githubUrl` is identical across all seven entries: the owner's profile root,
 * not a repository. Per-project repo URLs are owner-supplied content that
 * doesn't exist yet - do not derive one from the slug. Renderers should treat
 * a profile-root `githubUrl` as "no repo link" via `isGitHubProfileRoot`
 * (lib/content.ts), not print it as a source link. Once real per-repo URLs
 * land here, that predicate starts returning false for them with no further
 * code change.
 */
export const mockProjects: Project[] = [
  {
    _id: "project-rag-document-intelligence",
    title: "RAG-Powered Document Intelligence",
    slug: "rag-powered-document-intelligence",
    description:
      "End-to-end RAG: chunks docs (512/64), embeds locally, retrieves from FAISS, reranks top-20 to 5 with a cross-encoder. Gemini answers with inline numbered citations backed by chunk/source/page metadata in SQLite - every answer auditable, validated with a RAGAS-style faithfulness + relevancy module.",
    techStack: ["LangChain", "FAISS", "Gemini", "RAGAS"],
    category: "ai",
    screenshots: [],
    githubUrl: "https://github.com/SURYAPRASATHJP/",
    rating: 10,
    isFeatured: true,
    isWIP: false,
    isAutoImported: false,
    publishedAt: "2026-05-01T00:00:00Z",
  },
  {
    _id: "project-resume-job-fit-analyzer",
    title: "Resume Job-Fit Analyzer",
    slug: "resume-job-fit-analyzer",
    description:
      "TF-IDF n-grams → class-balanced Logistic Regression classifying resumes into 25 job categories at 0.99 macro-F1 / 99.5% accuracy. A local Llama 3.1 generates JSON-constrained critiques (fit score, skill-gap, strengths), with graceful degradation when the LLM is offline.",
    techStack: ["scikit-learn", "TF-IDF", "Llama 3.1", "Streamlit"],
    category: "ai",
    screenshots: [],
    githubUrl: "https://github.com/SURYAPRASATHJP/",
    rating: 9,
    isFeatured: false,
    isWIP: false,
    isAutoImported: false,
    publishedAt: "2026-06-01T00:00:00Z",
    evaluationMetrics: [
      { method: "Macro-F1 over 25 job categories", result: "0.99" },
      { method: "Accuracy over 25 job categories", result: "99.5%" },
    ],
  },
  {
    _id: "project-boat-overturn-risk-detection",
    title: "Boat-Overturn Risk Detection",
    slug: "boat-overturn-risk-detection",
    description:
      "Won Smart India Hackathon 2022 with a maritime-safety solution. Trained a Python/NumPy predictive model for real-time overturn risk and built a Flutter + MongoDB dashboard for continuous monitoring and early-warning alerts - leading full-stack architecture and UI/UX.",
    techStack: ["Python", "NumPy", "Flutter", "Arduino"],
    category: "ai",
    screenshots: [],
    githubUrl: "https://github.com/SURYAPRASATHJP/",
    rating: 8,
    isFeatured: true,
    isWIP: false,
    isAutoImported: false,
    publishedAt: "2022-08-01T00:00:00Z",
  },
  {
    _id: "project-gamertag-forge",
    title: "GamerTag Forge - Rainbow Tables",
    slug: "gamertag-forge-rainbow-tables",
    description:
      "A tool applying contextual text-generation rules to produce domain-specific passphrase candidates for authorized security assessments. Rule-based transformations (leetspeak, suffix augmentation) generate tens of millions of variants; analyzed time-to-crack metrics to inform risk modeling.",
    techStack: ["Python", "Security", "Text-Gen"],
    category: "tooling",
    screenshots: [],
    githubUrl: "https://github.com/SURYAPRASATHJP/",
    rating: 7,
    isFeatured: false,
    isWIP: false,
    isAutoImported: false,
    publishedAt: "2025-11-01T00:00:00Z",
  },
  {
    _id: "project-smart-document-qa",
    title: "Smart Document Q&A (RAG)",
    slug: "smart-document-qa-rag",
    description:
      "Production RAG service that ingests PDFs/docs, indexes into ChromaDB, retrieves with hybrid search plus cross-encoder reranking, and answers with citations - latency- and cost-tuned, served behind FastAPI with a Streamlit UI.",
    techStack: ["ChromaDB", "Hybrid Search", "FastAPI", "Rerank"],
    category: "ai",
    screenshots: [],
    githubUrl: "https://github.com/SURYAPRASATHJP/",
    rating: 6,
    isFeatured: false,
    isWIP: true,
    isAutoImported: false,
  },
  {
    _id: "project-ml-predictor-service",
    title: "ML Predictor Service",
    slug: "ml-predictor-service",
    description:
      "End-to-end ML service - a trained, evaluated model tracked with MLflow, served as a containerized FastAPI endpoint, with data validation and production drift monitoring.",
    techStack: ["scikit-learn", "MLflow", "FastAPI", "Docker"],
    category: "ai",
    screenshots: [],
    githubUrl: "https://github.com/SURYAPRASATHJP/",
    rating: 5,
    isFeatured: false,
    isWIP: true,
    isAutoImported: false,
  },
  {
    _id: "project-agentic-ai-assistant",
    title: "Agentic AI Assistant",
    slug: "agentic-ai-assistant",
    description:
      "Multi-step LangGraph agent with tools, memory, and LLM-as-judge evaluation, wrapped in an API + UI, traced with LangSmith, and shipped with CI/CD and Docker deployment.",
    techStack: ["LangGraph", "LangSmith", "CI/CD", "Docker"],
    category: "ai",
    screenshots: [],
    githubUrl: "https://github.com/SURYAPRASATHJP/",
    rating: 4,
    isFeatured: false,
    isWIP: true,
    isAutoImported: false,
  },
];

export const mockCapabilities: Capability[] = [
  {
    _id: "capability-01",
    num: "01",
    title: "RAG & Retrieval",
    description:
      "Chunking, indexing, hybrid search, HyDE, cross-encoder reranking, grounded citations, and latency/cost tuning.",
  },
  {
    _id: "capability-02",
    num: "02",
    title: "ML Engineering",
    description:
      "Feature engineering, class-imbalanced training, scikit-learn pipelines, MLflow experiment tracking, and drift monitoring.",
  },
  {
    _id: "capability-03",
    num: "03",
    title: "Agentic AI",
    description:
      "LangGraph agents with tools and memory, function calling, MCP tool integration, and continuous evals in CI.",
  },
  {
    _id: "capability-04",
    num: "04",
    title: "GenAI Apps & Deploy",
    description:
      "LLM APIs, prompt engineering, FastAPI + Streamlit, Docker, and GitHub Actions CI/CD.",
  },
  {
    _id: "capability-05",
    num: "05",
    title: "Responsible & Secure AI",
    description:
      "Guardrails, PII detection/redaction, prompt-injection defense, red-teaming, and EU AI Act risk assessment.",
  },
  {
    _id: "capability-06",
    num: "06",
    title: "Evaluation & Rigor",
    description:
      "Macro-F1, RAGAS faithfulness/relevancy, LLM-as-judge, and confusion matrices over headline accuracy.",
  },
];

export const mockSkillGroups: SkillGroup[] = [
  {
    _id: "skill-group-01",
    num: "01",
    title: "GenAI & LLMs",
    items: [
      "LLMs",
      "Transformers",
      "BERT",
      "Prompt Engineering",
      "RAG",
      "LangChain",
      "LlamaIndex",
      "LangGraph",
      "CrewAI",
      "ChromaDB",
      "OpenAI SDK",
      "Anthropic SDK",
      "Embeddings",
      "Function Calling",
      "MCP",
      "Hugging Face",
    ],
  },
  {
    _id: "skill-group-02",
    num: "02",
    title: "RAG & Retrieval",
    items: [
      "Chunking",
      "Indexing",
      "Hybrid Search",
      "HyDE",
      "Query Rewriting",
      "Cross-Encoder Reranking",
      "HNSW/IVF",
      "Caching",
      "RAGAS Eval",
    ],
  },
  {
    _id: "skill-group-03",
    num: "03",
    title: "ML & Deep Learning",
    items: [
      "scikit-learn",
      "PyTorch",
      "NumPy",
      "Pandas",
      "Random Forests",
      "Clustering",
      "Feature Engineering",
      "RNN/LSTM",
      "Attention",
      "Backprop",
      "Loss Functions",
    ],
  },
  {
    _id: "skill-group-04",
    num: "04",
    title: "Fine-tuning",
    items: [
      "LoRA",
      "QLoRA",
      "PEFT",
      "RLHF",
      "Multimodal",
      "Fine-tune vs RAG vs Prompt",
    ],
  },
  {
    _id: "skill-group-05",
    num: "05",
    title: "MLOps & Deploy",
    items: [
      "MLflow",
      "Weights & Biases",
      "FastAPI",
      "Streamlit",
      "Docker",
      "GitHub Actions",
      "Drift Monitoring",
      "Model Routing",
      "LangSmith",
      "Phoenix",
    ],
  },
  {
    _id: "skill-group-06",
    num: "06",
    title: "Data & Safety",
    items: [
      "SQL",
      "REST API Design",
      "Pydantic",
      "Great Expectations",
      "Guardrails",
      "PII Redaction",
      "Red-teaming",
      "EU AI Act",
    ],
  },
  {
    _id: "skill-group-07",
    num: "07",
    title: "Languages & Dev",
    items: [
      "Python",
      "C++",
      "Java",
      "Flutter",
      "Git",
      "MongoDB",
      "MySQL",
      "Selenium",
      "TestRail",
      "Agile",
    ],
  },
];

export const mockFaqs: Faq[] = [
  {
    _id: "faq-1",
    question: "What roles am I targeting?",
    answer:
      "GenAI / ML Engineer roles - building RAG systems, ML pipelines, and LLM-powered products.",
    order: 1,
  },
  {
    _id: "faq-2",
    question: "What's my strongest project?",
    answer:
      "The RAG document-intelligence system: reranked retrieval, grounded citations, and honest RAGAS evaluation.",
    order: 2,
  },
  {
    _id: "faq-3",
    question: "Am I open to relocation?",
    answer: "Yes - open to relocation.",
    order: 3,
  },
  {
    _id: "faq-4",
    question: "What makes my work different?",
    answer:
      "Evaluation-first discipline and responsible-AI practices - guardrails, red-teaming, and EU AI Act risk assessment, rare in junior portfolios.",
    order: 4,
  },
];

/**
 * The reference's `timeline` milestones merged with its `resume` entries into
 * one chronological list, oldest first. `order` is the sort key because the
 * milestones carry only a year label - the "Now" and "Next" entries have no
 * date at all, so only the dated job/education rows get startDate/endDate.
 */
export const mockTimeline: TimelineEntry[] = [
  {
    _id: "timeline-01-bachelors-start",
    title: "Started BE Computer Science",
    type: "milestone",
    order: 1,
    yearLabel: "'20",
    description:
      "Began my BE in Computer Science Engineering at Sri Ramakrishna Engineering College, Coimbatore - where I first started building.",
  },
  {
    _id: "timeline-02-bachelors",
    title: "BE, Computer Science Engineering",
    organization: "Sri Ramakrishna Engineering College, Coimbatore",
    type: "education",
    order: 2,
    yearLabel: "'20",
    startDate: "2020-08-01",
    endDate: "2024-05-01",
    description:
      "Smart India Hackathon Winner (2022).\nSymposium Organizer, 2022-2023.",
  },
  {
    _id: "timeline-03-sih-winner",
    title: "Won the Smart India Hackathon",
    type: "milestone",
    order: 3,
    yearLabel: "'22",
    description:
      "Built a maritime-safety solution - a Flutter + Arduino + NumPy risk model for real-time boat-overturn detection - and won nationally, beating teams from across the country.",
  },
  {
    _id: "timeline-04-byteforza",
    title: "Intern",
    organization: "ByteForza Inc.",
    type: "job",
    order: 4,
    yearLabel: "'23",
    startDate: "2023-06-01",
    endDate: "2023-07-01",
    description:
      "Executed manual and automated testing with Selenium across product modules, identifying functional gaps fixed before release.\nAuthored 50+ structured test cases in TestRail and managed 10+ critical bug lifecycles in JIRA in an Agile sprint environment.\nCollaborated with developers to ensure 100% resolution of detected functional defects.",
  },
  {
    _id: "timeline-05-masters-start",
    title: "Started my MS at UT Knoxville",
    type: "milestone",
    order: 5,
    yearLabel: "'24",
    description:
      "Began a Master’s in Computer Science at the University of Tennessee, Knoxville, going deep on LLMs, RAG, and production GenAI.",
  },
  {
    _id: "timeline-06-masters",
    title: "MS, Computer Science",
    organization: "University of Tennessee, Knoxville",
    type: "education",
    order: 6,
    yearLabel: "'24",
    startDate: "2024-08-01",
    endDate: "2026-05-01",
    description:
      "Focus on LLMs, RAG, and production GenAI systems.\nMaster’s thesis-level work in retrieval, evaluation, and deployment.",
  },
  {
    _id: "timeline-07-gamertag-forge",
    title: "Built GamerTag Forge",
    type: "milestone",
    order: 7,
    yearLabel: "'25",
    description:
      "A rule-based security text-generation tool for authorized assessments - applying language-modeling principles to adversarial text generation and time-to-crack risk modeling.",
  },
  {
    _id: "timeline-08-shipped",
    title: "Shipped production RAG + ML",
    type: "milestone",
    order: 8,
    yearLabel: "'26",
    description:
      "Shipped a production RAG pipeline (reranking + RAGAS eval) and a resume classifier at 0.99 macro-F1 with a local Llama critique layer.",
  },
  {
    _id: "timeline-09-bootcamp",
    title: "GenAI + ML Engineering bootcamp",
    type: "milestone",
    order: 9,
    yearLabel: "'26",
    description:
      "Embeddings, LLM APIs & prompting, LLM security & red-teaming, RAG (indexing → hybrid → reranking → eval), classic ML, deep learning & transformers, fine-tuning (LoRA/QLoRA/RLHF), and MLOps + CI/CD.",
  },
  {
    _id: "timeline-10-building",
    title: "Shipping 6 portfolio builds",
    type: "milestone",
    order: 10,
    yearLabel: "Now",
    description:
      "3 flagship (production RAG, MLflow ML service, LangGraph agent) + 3 mini (chatbot, analyzer, recommender) - each version-controlled, evaluated, and deployed.",
  },
  {
    _id: "timeline-11-capstone",
    title: "System-design + responsible AI",
    type: "milestone",
    order: 11,
    yearLabel: "Next",
    description:
      "End-to-end GenAI system design, continuous evals gated in CI, guardrails + PII handling, red-team writeups, and EU AI Act risk profiles.",
  },
];

/**
 * The reference has no real blog content, and the owner hasn't written any
 * posts yet - this stays empty until /blog is wired to Sanity and the RSS
 * feeds in Phase 2. Do not add placeholder posts here; an empty blog is
 * honest, invented posts attributed to the owner are not.
 */
export const mockPosts: Post[] = [];

/** No source content in the reference for either of these. */
export const mockTestimonials: Testimonial[] = [];
export const mockCertifications: Certification[] = [];

/** @deprecated Legacy flat list, superseded by mockSkillGroups. */
export const mockSkills: Skill[] = [
  { _id: "s1", name: "Python", category: "languages", proficiencyLevel: 5, order: 0 },
  { _id: "s2", name: "C++", category: "languages", proficiencyLevel: 3, order: 1 },
  { _id: "s3", name: "PyTorch", category: "frameworks", proficiencyLevel: 4, order: 0 },
  { _id: "s4", name: "LangChain", category: "frameworks", proficiencyLevel: 5, order: 1 },
  { _id: "s5", name: "FastAPI", category: "frameworks", proficiencyLevel: 4, order: 2 },
  { _id: "s6", name: "Docker", category: "tools", proficiencyLevel: 4, order: 0 },
  { _id: "s7", name: "MLflow", category: "tools", proficiencyLevel: 4, order: 1 },
];
