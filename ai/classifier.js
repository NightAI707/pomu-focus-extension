export const CATEGORIES = {
  PRODUCTIVE: 'productive',
  CASUAL: 'casual',
  TIMEPASS: 'timepass'
};

const STORAGE_MODEL_KEY = 'fp_learned_model';

const DOMAIN_PRIORS = {

  'notebooklm.google.com': { cat: 'productive', sub: 'AI Study & Research', w: 0.98 },
  'aistudio.google.com': { cat: 'productive', sub: 'AI Studio', w: 0.95 },
  'colab.research.google.com': { cat: 'productive', sub: 'ML Notebooks', w: 0.95 },
  'developers.google.com': { cat: 'productive', sub: 'Documentation', w: 0.95 },
  'cloud.google.com': { cat: 'productive', sub: 'Cloud & Docs', w: 0.9 },
  'console.cloud.google.com': { cat: 'productive', sub: 'Cloud Console', w: 0.9 },
  'firebase.google.com': { cat: 'productive', sub: 'Backend & Dev', w: 0.9 },
  'github.com': { cat: 'productive', sub: 'Development', w: 0.92 },
  'gitlab.com': { cat: 'productive', sub: 'Development', w: 0.92 },
  'bitbucket.org': { cat: 'productive', sub: 'Development', w: 0.9 },
  'stackoverflow.com': { cat: 'productive', sub: 'Engineering Q&A', w: 0.92 },
  'developer.mozilla.org': { cat: 'productive', sub: 'Documentation', w: 0.96 },
  'docs.google.com': { cat: 'productive', sub: 'Documents', w: 0.9 },
  'sheets.google.com': { cat: 'productive', sub: 'Spreadsheets', w: 0.9 },
  'slides.google.com': { cat: 'productive', sub: 'Presentations', w: 0.9 },
  'drive.google.com': { cat: 'productive', sub: 'Cloud Workspace', w: 0.8 },
  'notion.so': { cat: 'productive', sub: 'Workspace', w: 0.88 },
  'obsidian.md': { cat: 'productive', sub: 'Knowledge Base', w: 0.92 },
  'overleaf.com': { cat: 'productive', sub: 'Academic Writing', w: 0.95 },
  'figma.com': { cat: 'productive', sub: 'Design', w: 0.92 },
  'excalidraw.com': { cat: 'productive', sub: 'Diagramming', w: 0.9 },
  'miro.com': { cat: 'productive', sub: 'Whiteboarding', w: 0.85 },
  'canva.com': { cat: 'productive', sub: 'Design', w: 0.82 },
  'linear.app': { cat: 'productive', sub: 'Project Mgmt', w: 0.9 },
  'jira.atlassian.com': { cat: 'productive', sub: 'Project Mgmt', w: 0.9 },
  'trello.com': { cat: 'productive', sub: 'Project Mgmt', w: 0.82 },
  'leetcode.com': { cat: 'productive', sub: 'Coding Practice', w: 0.95 },
  'hackerrank.com': { cat: 'productive', sub: 'Coding Practice', w: 0.92 },
  'kaggle.com': { cat: 'productive', sub: 'Data Science', w: 0.92 },
  'huggingface.co': { cat: 'productive', sub: 'AI & ML Models', w: 0.92 },
  'scholar.google.com': { cat: 'productive', sub: 'Research', w: 0.96 },
  'arxiv.org': { cat: 'productive', sub: 'Research', w: 0.96 },
  'semanticscholar.org': { cat: 'productive', sub: 'Research', w: 0.95 },
  'coursera.org': { cat: 'productive', sub: 'Learning', w: 0.94 },
  'udemy.com': { cat: 'productive', sub: 'Learning', w: 0.88 },
  'edx.org': { cat: 'productive', sub: 'Learning', w: 0.94 },
  'khanacademy.org': { cat: 'productive', sub: 'Learning', w: 0.96 },
  'brilliant.org': { cat: 'productive', sub: 'Learning', w: 0.94 },
  'quizlet.com': { cat: 'productive', sub: 'Study & Flashcards', w: 0.9 },
  'ankiweb.net': { cat: 'productive', sub: 'Study & Flashcards', w: 0.94 },
  'replit.com': { cat: 'productive', sub: 'Cloud IDE', w: 0.92 },
  'codepen.io': { cat: 'productive', sub: 'Frontend Dev', w: 0.88 },
  'codesandbox.io': { cat: 'productive', sub: 'Cloud IDE', w: 0.9 },
  'postman.com': { cat: 'productive', sub: 'API Testing', w: 0.9 },
  'supabase.com': { cat: 'productive', sub: 'Backend & DB', w: 0.9 },
  'vercel.com': { cat: 'productive', sub: 'Cloud & Deploy', w: 0.88 },
  'netlify.com': { cat: 'productive', sub: 'Cloud & Deploy', w: 0.88 },
  'cloudflare.com': { cat: 'productive', sub: 'Infrastructure', w: 0.88 },
  'aws.amazon.com': { cat: 'productive', sub: 'Cloud Console', w: 0.88 },
  'chatgpt.com': { cat: 'productive', sub: 'AI Assistant', w: 0.22 },
  'chat.openai.com': { cat: 'productive', sub: 'AI Assistant', w: 0.22 },
  'claude.ai': { cat: 'productive', sub: 'AI Assistant', w: 0.22 },
  'gemini.google.com': { cat: 'productive', sub: 'AI Assistant', w: 0.22 },
  'perplexity.ai': { cat: 'productive', sub: 'AI Research', w: 0.65 },
  'codeforces.com': { cat: 'productive', sub: 'Competitive Coding', w: 0.95 },
  'codechef.com': { cat: 'productive', sub: 'Competitive Coding', w: 0.95 },
  'atcoder.jp': { cat: 'productive', sub: 'Competitive Coding', w: 0.95 },
  'geeksforgeeks.org': { cat: 'productive', sub: 'CS & Coding', w: 0.92 },
  'sanfoundry.com': { cat: 'productive', sub: 'Engineering MCQs', w: 0.92 },
  'javatpoint.com': { cat: 'productive', sub: 'CS & Engineering', w: 0.9 },
  'tutorialspoint.com': { cat: 'productive', sub: 'CS & Tutorials', w: 0.9 },
  'programiz.com': { cat: 'productive', sub: 'Coding & Tutorials', w: 0.92 },
  'rgpvonline.com': { cat: 'productive', sub: 'University Prep', w: 0.94 },
  'rgpvnotes.in': { cat: 'productive', sub: 'Study Notes', w: 0.94 },
  'nptel.ac.in': { cat: 'productive', sub: 'Academic Lectures', w: 0.96 },
  'swayam.gov.in': { cat: 'productive', sub: 'Academic Courses', w: 0.96 },
  'learn.microsoft.com': { cat: 'productive', sub: 'Documentation', w: 0.96 },
  'react.dev': { cat: 'productive', sub: 'Documentation', w: 0.95 },
  'python.org': { cat: 'productive', sub: 'Documentation', w: 0.95 },
  'nodejs.org': { cat: 'productive', sub: 'Documentation', w: 0.95 },
  'typescriptlang.org': { cat: 'productive', sub: 'Documentation', w: 0.95 },
  'w3schools.com': { cat: 'productive', sub: 'Web Docs', w: 0.9 },
  'localhost': { cat: 'productive', sub: 'Local Dev', w: 0.96 },
  '127.0.0.1': { cat: 'productive', sub: 'Local Dev', w: 0.96 },

  'open.spotify.com': { cat: 'casual', sub: 'Music & Audio', w: 0.9 },
  'spotify.com': { cat: 'casual', sub: 'Music & Audio', w: 0.9 },
  'music.youtube.com': { cat: 'casual', sub: 'Music & Audio', w: 0.9 },
  'soundcloud.com': { cat: 'casual', sub: 'Music & Audio', w: 0.85 },
  'jiosaavn.com': { cat: 'casual', sub: 'Music & Audio', w: 0.88 },
  'gaana.com': { cat: 'casual', sub: 'Music & Audio', w: 0.88 },
  'music.apple.com': { cat: 'casual', sub: 'Music & Audio', w: 0.9 },
  'mail.google.com': { cat: 'casual', sub: 'Email', w: 0.72 },
  'outlook.live.com': { cat: 'casual', sub: 'Email', w: 0.72 },
  'calendar.google.com': { cat: 'casual', sub: 'Planning', w: 0.72 },
  'web.whatsapp.com': { cat: 'casual', sub: 'Messaging', w: 0.75 },
  'discord.com': { cat: 'casual', sub: 'Community Chat', w: 0.65 },
  'slack.com': { cat: 'casual', sub: 'Team Chat', w: 0.6 },
  'linkedin.com': { cat: 'casual', sub: 'Networking', w: 0.65 },
  'amazon.com': { cat: 'casual', sub: 'Shopping', w: 0.78 },
  'amazon.in': { cat: 'casual', sub: 'Shopping', w: 0.78 },
  'flipkart.com': { cat: 'casual', sub: 'Shopping', w: 0.78 },
  'wikipedia.org': { cat: 'casual', sub: 'Reference', w: 0.68 },
  'medium.com': { cat: 'casual', sub: 'Reading', w: 0.55 },
  'news.ycombinator.com': { cat: 'casual', sub: 'Tech News', w: 0.6 },
  'bbc.com': { cat: 'casual', sub: 'News', w: 0.72 },
  'cnn.com': { cat: 'casual', sub: 'News', w: 0.72 },
  'reuters.com': { cat: 'casual', sub: 'News', w: 0.72 },
  'techcrunch.com': { cat: 'casual', sub: 'Tech News', w: 0.68 },
  'theverge.com': { cat: 'casual', sub: 'Tech News', w: 0.68 },
  'google.com': { cat: 'casual', sub: 'Search', w: 0.2 },

  'instagram.com': { cat: 'timepass', sub: 'Social Feed', w: 0.9 },
  'tiktok.com': { cat: 'timepass', sub: 'Short Video', w: 0.95 },
  'facebook.com': { cat: 'timepass', sub: 'Social Media', w: 0.85 },
  'x.com': { cat: 'timepass', sub: 'Social Feed', w: 0.75 },
  'twitter.com': { cat: 'timepass', sub: 'Social Feed', w: 0.75 },
  'reddit.com': { cat: 'timepass', sub: 'Forums & Feeds', w: 0.7 },
  'netflix.com': { cat: 'timepass', sub: 'Streaming', w: 0.95 },
  'primevideo.com': { cat: 'timepass', sub: 'Streaming', w: 0.95 },
  'hotstar.com': { cat: 'timepass', sub: 'Streaming', w: 0.9 },
  'twitch.tv': { cat: 'timepass', sub: 'Live Streams', w: 0.9 },
  '9gag.com': { cat: 'timepass', sub: 'Memes', w: 0.95 },
  'pinterest.com': { cat: 'timepass', sub: 'Browsing', w: 0.8 },
  'youtube.com': { cat: 'timepass', sub: 'Video', w: 0.2 }
};

const KEYWORD_LEXICON = {
  productive: [
    'api', 'documentation', 'docs', 'tutorial', 'course', 'lecture', 'programming',
    'javascript', 'typescript', 'python', 'react', 'node', 'rust', 'golang', 'sql',
    'database', 'algorithm', 'architecture', 'github', 'commit', 'pull request', 'issue',
    'debug', 'deploy', 'cloud', 'docker', 'kubernetes', 'research', 'paper', 'thesis',
    'analytics', 'dashboard', 'spreadsheet', 'design system', 'wireframe', 'prototype',
    'invoice', 'finance', 'accounting', 'roadmap', 'sprint', 'engineering', 'coding',
    'developer', 'reference', 'guide', 'how to', 'sdk', 'cli', 'terminal', 'benchmark',
    'study', 'exam', 'notes', 'workspace', 'editor', 'compiler', 'framework',
    'notebook', 'notebooklm', 'flashcard', 'flashcards', 'quiz', 'syllabus', 'assignment',
    'textbook', 'summarize', 'summary', 'citation', 'sources', 'learning', 'ai assistant',
    'machine learning', 'deep learning', 'neural', 'dataset', 'prompt', 'llm', 'rag',
    'jee', 'jee main', 'jee advanced', 'neet', 'upsc', 'gate', 'iit', 'ncert', 'one shot',
    'full chapter', 'chapter', 'kinematics', 'physics', 'chemistry', 'mathematics', 'maths',
    'calculus', 'algebra', 'geometry', 'trigonometry', 'probability', 'statistics', 'permutation',
    'combination', 'binomial', 'bayes', 'distribution', 'variance', 'integral', 'differential',
    'matrix', 'matrices', 'vector', 'vectors', 'equation', 'polynomial', 'logarithm', 'quadratic',
    'urn', 'without replacement', 'with replacement', 'biology', 'mechanics', 'thermodynamics',
    'electrostatics', 'optics', 'organic', 'inorganic', 'pyq', 'pyqs', 'mock test', 'revision',
    'crash course', 'masterclass', 'bootcamp', 'explained', 'derivation', 'theorem', 'proof',
    'allen', 'physics wallah', 'unacademy', 'vedantu', 'khan academy', 'freecodecamp', 'cs50',
    'fireship', '3blue1brown', 'karpathy', 'stanford', 'mit',

    'mutually exclusive', 'independent events', 'conditional probability', 'sample space',
    'random variable', 'expected value', 'standard deviation', 'hypothesis', 'null hypothesis',
    'confidence interval', 'regression', 'correlation', 'bayes theorem', 'markov', 'stochastic',
    'event', 'outcome', 'experiment', 'trial', 'frequency', 'relative frequency', 'complement',
    'intersection', 'union', 'disjoint', 'exhaustive', 'equally likely', 'at least one',
    'at most', 'exactly one', 'given that', 'conditional on', 'independence', 'dependence',
    'joint probability', 'marginal probability', 'prior probability', 'posterior probability',
    'likelihood', 'odds', 'risk', 'chance', 'favorable outcomes', 'total outcomes',

    'urn', 'marble', 'marbles', 'ball', 'balls', 'dart', 'darts', 'coin', 'coins',
    'fair coin', 'biased coin', 'die', 'dice', 'card', 'cards', 'deck',
    'drawn at random', 'selected at random', 'chosen at random', 'picked at random',

    'prisoner', 'jailer', 'executed', 'gambler', 'gambling', 'roulette', 'roulette wheel',
    'target shooting', 'defective', 'manufacturer', 'manufacturing', 'retail', 'outlet',
    'sibling', 'gene', 'genes', 'dominant', 'recessive', 'hybrid', 'offspring',
    'sophomore', 'freshman', 'senior', 'junior', 'classroom', 'class independence',
    'store', 'resignation', 'resigned', 'employee', 'employees',
    'spin', 'spins', 'consecutive', 'streak', 'run',

    'explain', 'reasoning', 'explanation', 'why is', 'what is', 'how does', 'can they',
    'difference between', 'properties of', 'definition of', 'examples of', 'solve',
    'simplify', 'factorize', 'expand', 'rationalize', 'sketch', 'graph', 'plot',
    'show that', 'prove', 'derive', 'verify', 'check', 'compute', 'evaluate', 'calculate',

    'question', 'answer', 'solution', 'problem', 'homework', 'doubt', 'help with',
    'understand', 'concept', 'formula', 'rule', 'law', 'principle', 'axiom', 'corollary',
    'lemma', 'conjecture', 'inequality', 'function', 'domain', 'range', 'limit', 'series',
    'sequence', 'arithmetic', 'geometric', 'harmonic', 'fibonacci',
    'tutorial sheet', 'problem set', 'worksheet', 'assignment sheet', 'practice problem',
    'data analytics', 'data science', 'quantitative', 'numerical', 'mathematical',
    'rgpv', 'aktu', 'vtu', 'makaut', 'sppu', 'gtu', 'btech', 'mtech', 'semester', 'module',
    'unit', 'lec', 'practical', 'viva', 'dbms', 'operating system', 'computer networks',
    'data structures', 'discrete mathematics', 'engineering mathematics', 'digital electronics',
    'microprocessor', 'control system', 'laplace', 'fourier', 'eigenvalue', 'eigenvector',
    'strength of materials', 'fluid mechanics', 'heat transfer', 'machine design', 'important questions',

  ],
  casual: [
    'inbox', 'email', 'mail', 'calendar', 'schedule', 'news', 'weather', 'forecast',
    'shopping', 'shop', 'buy', 'cart', 'checkout', 'order', 'delivery', 'tracking', 'flight', 'hotel',
    'travel', 'map', 'directions', 'recipe', 'menu', 'banking', 'account', 'profile',
    'message', 'chat', 'notification', 'update', 'newsletter', 'blog', 'article',
    'review', 'compare', 'price', 'deal', 'discount', 'shoes', 'job', 'career', 'resume', 'search'
  ],
  timepass: [
    'shorts', 'reels', 'meme', 'memes', 'funny', 'joke', 'jokes', 'humor', 'comedy', 'prank', 'vlog', 'reaction',
    'gameplay', 'walkthrough', 'trailer', 'episode', 'season', 'movie', 'music video',
    'stream', 'highlights', 'celebrity', 'gossip', 'trending', 'viral', 'drama',
    'binge', 'podcast', 'anime', 'cartoon', 'sports', 'match', 'score', 'highlights',
    'roast', 'unboxing', 'haul', 'asmr', 'satisfying', 'compilation', 'tier list',
    'gta', 'gta 6', 'valorant', 'minecraft', 'fortnite', 'pubg', 'bgmi', 'ruin your life',
    'exposed', 'rant', 'reacts', 'streamers', 'twitch', 'crunchyroll', 'episode'
  ]
};

function tokenize(text) {
  if (!text) return [];
  const words = text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 2);
  const tokens = [...words];
  for (let i = 0; i < words.length - 1; i++) {
    tokens.push(`${words[i]} ${words[i + 1]}`);
  }
  return tokens;
}

let _learnedModelCache = null;
async function getLearnedModel() {
  if (_learnedModelCache) return _learnedModelCache;
  try {
    const data = await chrome.storage.local.get(STORAGE_MODEL_KEY);
    _learnedModelCache = data[STORAGE_MODEL_KEY] || { domainOverrides: {}, tokenCounts: {} };
    return _learnedModelCache;
  } catch {
    return { domainOverrides: {}, tokenCounts: {} };
  }
}

export async function learnFromFeedback(siteData, newCategory) {
  if (!['productive', 'casual', 'timepass'].includes(newCategory)) return;
  const model = await getLearnedModel();
  const domain = (siteData.domain || '').replace(/^www\./, '').toLowerCase();

  if (domain && !MULTI_PURPOSE_DOMAINS.has(domain)) {
    model.domainOverrides[domain] = newCategory;
  }

  const text = [
    siteData.title,
    siteData.metadata?.description,
    siteData.metadata?.keywords,
    siteData.metadata?.h1
  ].filter(Boolean).join(' ');

  const tokens = tokenize(text).slice(0, 40);
  for (const tok of tokens) {
    if (!model.tokenCounts[tok]) {
      model.tokenCounts[tok] = { productive: 0, casual: 0, timepass: 0 };
    }
    model.tokenCounts[tok][newCategory] += 1;
  }

  await chrome.storage.local.set({ [STORAGE_MODEL_KEY]: model });
  _learnedModelCache = model;
}

export async function checkBuiltInAiStatus() {
  try {
    const api = globalThis.LanguageModel || globalThis.ai?.languageModel;
    if (!api) {
      return { available: false, state: 'unsupported', label: 'Adaptive On-Device AI' };
    }
    if (typeof api.availability === 'function') {
      const state = await api.availability();
      if (state === 'available' || state === 'readily') {
        return { available: true, state: 'available', label: 'Gemini Nano (Built-in AI)' };
      }
      return { available: false, state, label: `Adaptive AI (Nano: ${state})` };
    }
    if (typeof api.capabilities === 'function') {
      const caps = await api.capabilities();
      const avail = caps?.available;
      if (avail === 'readily' || avail === 'available') {
        return { available: true, state: 'available', label: 'Gemini Nano (Built-in AI)' };
      }
      return { available: false, state: avail || 'unavailable', label: 'Adaptive On-Device AI' };
    }
  } catch {

  }
  return { available: false, state: 'unavailable', label: 'Adaptive On-Device AI' };
}

async function classifyWithGeminiNano(context) {
  const api = globalThis.LanguageModel || globalThis.ai?.languageModel;
  if (!api) return null;

  const status = await checkBuiltInAiStatus();
  if (!status.available) return null;

  const prompt = `Classify this browser activity into exactly one category:
- "productive": studying, coding, engineering, academic research, docs, tutorials, deep work, exam prep.
- "casual": listening to music/songs, messaging, email, shopping, news reading, quick utility searches.
- "timepass": gaming, shorts/reels, anime/movies, memes, celebrity gossip, clickbait/drama, passive leisure scrolling.
Return ONLY valid JSON: {"category":"productive|casual|timepass","subcategory":"2-word label","confidence":0.0-1.0,"reason":"short 6-10 word explanation"}.

Website & Metadata:
- Domain: ${context.domain}
- Path: ${context.metadata?.pathname || '/'}
- Title: ${context.metadata?.title || context.title || ''}
- Description: ${context.metadata?.description || ''}
- H1: ${context.metadata?.h1 || ''}
- OG Type: ${context.metadata?.ogType || ''}
- Has Code Blocks: ${Boolean(context.metadata?.hasCodeBlocks)}

User Activity Signals:
- Active Time: ${Math.round((context.activity?.activeMs || 0) / 1000)}s
- Keystrokes: ${context.activity?.keystrokes || 0}
- Clicks: ${context.activity?.clicks || 0}
- Scrolls: ${context.activity?.scrolls || 0}
- Video Playing: ${Boolean(context.activity?.isVideoPlaying)}
- Audio Playing: ${Boolean(context.activity?.isAudible)}`;

  let session;
  try {
    session = await api.create({
      systemPrompt: 'You are a precise browser productivity classifier. Output strict JSON only.'
    });
    const raw = await session.prompt(prompt);
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (!jsonMatch) return null;
    const parsed = JSON.parse(jsonMatch[0]);
    if (!['productive', 'casual', 'timepass'].includes(parsed.category)) return null;

    return {
      category: parsed.category,
      subcategory: String(parsed.subcategory || 'Web Activity').slice(0, 28),
      confidence: Math.min(0.99, Math.max(0.5, Number(parsed.confidence) || 0.85)),
      reason: String(parsed.reason || 'Classified by on-device Gemini Nano').slice(0, 90),
      aiSource: 'Gemini Nano (Built-in AI)'
    };
  } catch {
    return null;
  } finally {
    try {
      session?.destroy?.();
    } catch {

    }
  }
}

async function classifyWithOllama(context, settings) {
  if (!settings?.useOllama) return null;
  const baseUrl = (settings.ollamaUrl || 'http://localhost:11434').replace(/\/$/, '');
  const model = settings.ollamaModel || 'llama3.2';

  const prompt = `Classify browser activity as:
- "productive" (studying, coding, engineering, academic research, docs, exam prep)
- "casual" (music/songs, messaging, email, shopping, news, utility search)
- "timepass" (gaming, shorts/reels, anime/movies, memes, clickbait/drama, idle scrolling)
Respond ONLY with JSON {"category":"...","subcategory":"...","confidence":0.85,"reason":"..."}.
Domain: ${context.domain}, Title: ${context.metadata?.title || context.title}, Description: ${context.metadata?.description || ''}, Keystrokes: ${context.activity?.keystrokes || 0}, Scrolls: ${context.activity?.scrolls || 0}, VideoPlaying: ${Boolean(context.activity?.isVideoPlaying)}.`;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const res = await fetch(`${baseUrl}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model, prompt, stream: false, format: 'json' }),
      signal: controller.signal
    });
    clearTimeout(timer);
    if (!res.ok) return null;
    const data = await res.json();
    const parsed = JSON.parse(data.response);
    if (!['productive', 'casual', 'timepass'].includes(parsed.category)) return null;
    return {
      category: parsed.category,
      subcategory: String(parsed.subcategory || 'Local LLM').slice(0, 28),
      confidence: Math.min(0.99, Math.max(0.5, Number(parsed.confidence) || 0.85)),
      reason: String(parsed.reason || `Classified by local Ollama (${model})`).slice(0, 90),
      aiSource: `Ollama (${model})`
    };
  } catch {
    return null;
  }
}

async function classifyWithAdaptiveEngine(context) {
  const domain = (context.domain || '').replace(/^www\./, '').toLowerCase();
  const meta = context.metadata || {};
  const act = context.activity || {};
  const learned = await getLearnedModel();

  if (learned.domainOverrides[domain]) {
    const cat = learned.domainOverrides[domain];
    return {
      category: cat,
      subcategory: 'Learned Preference',
      confidence: 0.96,
      reason: 'Adapted from your previous classification feedback',
      aiSource: 'Adaptive AI (Learned)'
    };
  }

  const scores = { productive: 0.15, casual: 0.25, timepass: 0.1 };
  const reasons = [];
  let subcategory = 'Web Browsing';

  const NO_SUBDOMAIN_INHERIT = new Set(['google.com', 'amazon.com', 'amazon.in', 'live.com']);
  let matchedPrior = DOMAIN_PRIORS[domain];
  if (!matchedPrior) {
    for (const [key, val] of Object.entries(DOMAIN_PRIORS)) {
      if (!NO_SUBDOMAIN_INHERIT.has(key) && domain.endsWith(`.${key}`)) {
        matchedPrior = val;
        break;
      }
    }
  }
  if (matchedPrior) {
    scores[matchedPrior.cat] += matchedPrior.w * 2.2;
    subcategory = matchedPrior.sub;
    reasons.push(matchedPrior.sub);
  }

  if (
    /^(docs|dev|api|console|dashboard|studio|admin|git|wiki|learn|study|course|courses|lms|moodle|classroom|research|cet)\./.test(domain) ||
    /\.(edu|gov|ac|res)(\.[a-z]{2,3})?$/.test(domain) ||
    /\.(edu|gov)\.[a-z]{2,3}$/.test(domain) ||
    /\.nic\.in$/.test(domain)
  ) {
    scores.productive += 2.0;
    if (subcategory === 'Web Browsing') {
      subcategory = /\.(edu|ac|res)(\.|$)/.test(domain) ? 'Academic & Learning' : 'Docs & Tools';
    }
    reasons.push('Academic or technical domain');
  }

  const yt = meta.youtube || {};
  const social = meta.social || {};
  const combinedText = [
    meta.title || context.title,
    yt.channelName,
    yt.genre,
    social.subreddit,
    social.query,
    meta.description,
    meta.keywords,
    meta.h1,
    meta.pathname
  ].filter(Boolean).join(' ').toLowerCase();

  const tokens = tokenize(combinedText);
  const tokenSet = new Set(tokens);

  for (const [cat, words] of Object.entries(KEYWORD_LEXICON)) {
    let hits = 0;
    for (const kw of words) {
      if (kw.includes(' ')) {
        if (combinedText.includes(kw)) hits += 1.5;
      } else if (tokenSet.has(kw)) {
        hits += 1;
      }
    }
    if (hits > 0) {
      scores[cat] += Math.min(3.4, hits * 0.7);
    }
  }

  if (/\b(will ruin your life|gone wrong|try not to laugh|100 days in|reacts to|tier list|ending explained|mukbang|unboxing|prank|roast|tell me.*jokes?|funny jokes|dark humor|memes)\b/i.test(combinedText)) {
    scores.timepass += 2.8;
    reasons.push('entertainment/comedy intent');
  }
  if (/\b(buy|price of|best deals?|order online|shopping|add to cart)\b/i.test(combinedText)) {
    scores.casual += 2.4;
    if (subcategory === 'Web Browsing' || subcategory === 'Search') subcategory = 'Shopping';
    reasons.push('shopping/utility intent');
  }
  if (/\b(one shot|full chapter|full course|crash course|previous year question|pyq|system design|code with me|from scratch|interview prep|cheat sheet|numericals|derivation|theorem)\b/i.test(combinedText)) {
    scores.productive += 2.4;
    reasons.push('deep study/engineering intent');
  }
  if (
    /\(a\).*\(b\)/i.test(combinedText) ||
    /\b(find the|calculate the|determine the|prove that|show that|derive the|solve for|evaluate|integrate|differentiate|what is the probability|what is the value of|how many ways)\b/i.test(combinedText) ||
    /\b(can they be independent|mutually exclusive|explain with reasoning|explain the concept|what happens when|why (is|are|do|does)|how (is|are|do|does)|difference between|properties of|definition of)\b/i.test(combinedText) ||
    /\b(web search query:.*\b(math|maths|probability|statistics|algebra|calculus|geometry|physics|chemistry|theorem|equation|solve|explain|proof|derive|integrate|differentiate)\b)/i.test(combinedText)
  ) {
    scores.productive += 2.6;
    reasons.push('educational question');
  }

  const searchQuery = (social?.query || '').toLowerCase();
  const isGoogleSearch = domain === 'google.com' || domain.startsWith('google.');
  const rawUrlLower = (context.url || '').toLowerCase();
  const pathLower = (meta.pathname || '').toLowerCase();

  if (isGoogleSearch) {
    if (pathLower.startsWith('/maps') || pathLower.startsWith('/travel') || pathLower.startsWith('/flights')) {
      scores.casual += 2.6;
      subcategory = 'Maps & Travel';
      reasons.push('maps or travel planning');
    } else if (rawUrlLower.includes('tbm=shop') || rawUrlLower.includes('udm=28')) {
      scores.casual += 2.6;
      subcategory = 'Shopping';
      reasons.push('product shopping search');
    } else if (rawUrlLower.includes('tbm=isch') || rawUrlLower.includes('udm=2')) {
      scores.casual += 1.4;
      subcategory = 'Image Search';
    }
  }

  if (isGoogleSearch && searchQuery.length > 2) {

    const ACADEMIC_SIGNALS = [
      'probability', 'statistics', 'permutation', 'combination', 'theorem', 'proof',
      'bayes', 'markov', 'binomial', 'distribution', 'variance', 'integral', 'derivative',
      'differential', 'calculus', 'algebra', 'geometry', 'trigonometry', 'matrix', 'vector',
      'equation', 'inequality', 'function', 'limit', 'series', 'sequence',
      'urn', 'marble', 'ball', 'dart', 'coin', 'die', 'dice', 'card',
      'drawn at random', 'selected at random', 'chosen at random', 'without replacement',
      'at least one', 'at most', 'exactly one', 'given that', 'conditional',
      'mutually exclusive', 'independent', 'sample space', 'random variable',
      'expected value', 'standard deviation', 'prisoner', 'gambler', 'roulette',
      'defective', 'manufacturer', 'sophomore', 'freshman', 'gene', 'dominant',
      'consecutive', 'target shooting', 'store employees', 'resignation',
      'explain', 'reasoning', 'prove', 'derive', 'solve', 'calculate', 'compute',
      'find the', 'what is', 'how many', 'show that', 'what do you think',
      'physics', 'chemistry', 'mathematics', 'maths', 'biology', 'engineering',
      'data analytics', 'data science', 'machine learning', 'rgpv', 'syllabus', 'exam',
    ];
    let academicHits = 0;
    for (const sig of ACADEMIC_SIGNALS) {
      if (searchQuery.includes(sig)) academicHits++;
    }
    if (academicHits >= 2) {
      scores.productive += 3.5;
      scores.casual = Math.max(scores.casual - 1.5, 0);
      reasons.push('academic Google search');
      if (subcategory === 'Web Browsing' || subcategory === 'Search') subcategory = 'Academic Search';
    } else if (academicHits === 1) {
      scores.productive += 1.8;
      reasons.push('possible academic search');
    }

    if (/\b(error|exception|typeerror|syntaxerror|referenceerror|bug|stacktrace|regex|api|sdk|npm|pip|git|docker|kubernetes|sql|python|javascript|typescript|react|nextjs|node|nodejs|java|c\+\+|cpp|rust|golang|linux|bash|powershell|css|flexbox|grid|html|tailwind|mongodb|postgresql|firebase|leetcode|algorithm|binary search|dynamic programming|install|command)\b/i.test(searchQuery)) {
      scores.productive += 2.8;
      scores.casual = Math.max(scores.casual - 1.0, 0);
      if (subcategory === 'Web Browsing' || subcategory === 'Search') subcategory = 'Tech Search';
      reasons.push('technical coding search');
    }

    if (/\b(ipl|cricket|live score|match score|football|premier league|fifa|nba|meme|memes|funny|joke|jokes|trailer|movie|netflix|anime|episode|season|celebrity|gossip|gta|valorant|bgmi|pubg|minecraft)\b/i.test(searchQuery)) {
      scores.timepass += 3.2;
      scores.casual = Math.max(scores.casual - 1.0, 0);
      subcategory = 'Entertainment Search';
      reasons.push('sports or entertainment query');
    } else if (/\b(lyrics|chords|song|music video|spotify|album)\b/i.test(searchQuery)) {
      scores.casual += 2.0;
      subcategory = 'Music & Audio';
      reasons.push('music query');
    }
  }

  if (domain === 'reddit.com' || domain.endsWith('.reddit.com')) {
    const subName = (social.subreddit || '').toLowerCase();
    if (subName && PRODUCTIVE_SUBREDDITS.has(subName)) {
      scores.productive += 3.0;
      subcategory = `r/${social.subreddit}`;
      reasons.push(`Technical subreddit r/${social.subreddit}`);
    } else if (subName && TIMEPASS_SUBREDDITS.has(subName)) {
      scores.timepass += 2.8;
      subcategory = `r/${social.subreddit}`;
      reasons.push(`Leisure subreddit r/${social.subreddit}`);
    }
  }

  const GAMING_DOMAINS = [
    'roblox.com', 'poki.com', 'crazygames.com', 'coolmathgames.com', 'miniclip.com',
    'itch.io', 'steampowered.com', 'epicgames.com', 'krunker.io', 'slither.io',
    'agar.io', 'skribbl.io', 'minecraft.net', 'fortnite.com', 'playvalorant.com',
    'leagueoflegends.com', 'friv.com', 'y8.com', 'kongregate.com', 'newgrounds.com',
    'armorgames.com', 'kizi.com', 'addictinggames.com', 'boardgamearena.com',
    'geoguessr.com', 'playhop.com', 'lagged.com', 'now.gg', 'geforcenow.com',
    'chess.com', 'lichess.org', 'bloxd.io', 'shellshock.io', 'diep.io', 'surviv.io'
  ];
  const isGamingDomain = GAMING_DOMAINS.some((g) => domain === g || domain.endsWith('.' + g));
  const isRobloxDev = domain.startsWith('create.roblox.com') || domain.startsWith('devforum.roblox.com');
  if ((isGamingDomain && !isRobloxDev) || (domain === 'nytimes.com' && (context.url || '').includes('/games')) || (domain === 'xbox.com' && (context.url || '').includes('/play'))) {
    return { category: 'timepass', subcategory: 'Gaming', reason: 'Gaming platform', confidence: 0.95, aiSource: 'Context Guard' };
  }

  if (domain === 'local-file' || (context.url || '').startsWith('file://')) {
    const fileTarget = `${context.url || ''} ${context.title || ''}`.toLowerCase();
    if (/\.(pdf|md|txt|doc|docx|ppt|pptx|xls|xlsx|csv|ipynb|py|js|ts|html|json|tex)\b/i.test(fileTarget)) {
      return { category: 'productive', subcategory: 'Local Document', reason: 'Local study or work file', confidence: 0.9, aiSource: 'Local File Classifier' };
    }
    if (/\.(mp3|wav|flac|m4a|aac|ogg)\b/i.test(fileTarget)) {
      return { category: 'casual', subcategory: 'Local Audio', reason: 'Local audio file', confidence: 0.85, aiSource: 'Local File Classifier' };
    }
    if (/\.(mp4|mkv|avi|mov|webm)\b/i.test(fileTarget)) {
      if (/(?<![a-z])(lecture|course|tutorial|class|iit|jee|neet|study|coding|python|math|physics|chemistry)(?![a-z])/i.test(fileTarget)) {
        return { category: 'productive', subcategory: 'Local Lecture', reason: 'Educational local video', confidence: 0.88, aiSource: 'Local File Classifier' };
      }
      if (/(?<![a-z])(episode|anime|movie|film|season|s0\d|e0\d|trailer|gaming|gameplay)(?![a-z])/i.test(fileTarget)) {
        return { category: 'timepass', subcategory: 'Local Video', reason: 'Entertainment local video', confidence: 0.88, aiSource: 'Local File Classifier' };
      }
      return { category: 'casual', subcategory: 'Local Media', reason: 'Local video file', confidence: 0.78, aiSource: 'Local File Classifier' };
    }
    return { category: 'casual', subcategory: 'Local File', reason: 'Local file opened in browser', confidence: 0.75, aiSource: 'Local File Classifier' };
  }

  if (domain.endsWith('wikipedia.org') && scores.productive >= 0.7) {
    scores.productive += 1.8;
    subcategory = 'Academic Reference';
    reasons.push('academic Wikipedia research');
  }

  if (domain.includes('youtube.com') || domain.includes('youtu.be')) {
    const yt = meta.youtube || {};
    const genre = (yt.genre || '').toLowerCase();
    const ytPath = (meta.pathname || '').toLowerCase();
    const ytTitleChannel = `${meta.title || context.title || ''} ${yt.channelName || yt.channel || ''}`;
    const isHomeOrFeed =
      (ytPath === '/' || ytPath === '' || ytPath.startsWith('/feed')) &&
      (!yt.ytTitle || /^((\(\d+\)\s*)?youtube)$/i.test(ytTitleChannel.trim()));

    if (yt.isShorts || ytPath.startsWith('/shorts')) {
      scores.timepass += 4.2;
      subcategory = 'YouTube Shorts';
      reasons.push('Short-form video feed');
    } else if (isHomeOrFeed) {
      scores.timepass += 2.8;
      subcategory = 'YouTube Feed';
      reasons.push('YouTube browse feed');
    } else {
      const isEduGenre = genre.includes('education') || genre.includes('science') || genre.includes('tech');
      const isCodingProjectVideo = /\b(build .* in|coding|programming|python|react|javascript|typescript|c\+\+|java|machine learning|neural network|tutorial for beginners|full course)\b/i.test(ytTitleChannel);
      const isGamingOrEntSignal =
        genre.includes('gaming') ||
        genre.includes('comedy') ||
        genre.includes('entertainment') ||
        (!isEduGenre && !isCodingProjectVideo && /\b(minecraft|valorant|gta|fortnite|bgmi|pubg|roblox|speedrun|gameplay|playthrough|walkthrough|mukbang|roast|reacts|reaction|vlog|prank|try not to laugh|100 days|anime|episode|highlights|standup|stand-up|podcast)\b/i.test(ytTitleChannel));

      if (genre.includes('music')) {
        scores.casual += 2.8;
        subcategory = 'Music & Audio';
        reasons.push('YouTube Music');
      } else if (isEduGenre) {
        scores.productive += 2.8;
        subcategory = yt.genre || 'Educational Video';
        reasons.push(`YouTube ${yt.genre}`);
      } else if (isGamingOrEntSignal) {
        scores.timepass += 3.2;
        scores.productive = Math.min(scores.productive, 0.5);
        subcategory = /\b(minecraft|valorant|gta|fortnite|bgmi|pubg|roblox|speedrun|gameplay|playthrough|walkthrough)\b/i.test(ytTitleChannel)
          ? 'Gaming'
          : (yt.genre || 'Video Entertainment');
        reasons.push('gaming/entertainment video');
      }

      if (!isEduGenre && !isGamingOrEntSignal && /\b(music|song|songs|lyrics|lyric|lofi|lo-fi|beats|remix|acoustic|album|slowed|reverb|sped up|nightcore|mashup|jukebox|bgm|soundtrack|ost|vevo|t-series|sony music|lofi girl|ncs|feat\.|ft\.|official video|official audio)\b/i.test(ytTitleChannel)) {
        scores.casual += 2.8;
        subcategory = 'Music & Audio';
        reasons.push('music/audio signal');
      }
      if (yt.hasChapters && !isGamingOrEntSignal) {
        scores.productive += 0.8;
        reasons.push('structured video chapters');
      }
      if (scores.productive > 0.75 && !isGamingOrEntSignal) {
        scores.productive += 0.85;
        if (subcategory === 'Video') subcategory = 'Educational Video';
        reasons.push('educational/technical metadata');
      } else if (!genre && !isGamingOrEntSignal && subcategory === 'Video') {
        scores.timepass += 0.4;
        subcategory = 'Video Entertainment';
      }
    }
  }

  if (meta.hasCodeBlocks) {
    scores.productive += 1.3;
    reasons.push('technical code content');
  }
  if (meta.hasFormInputs && (act.keystrokes || 0) > 12) {
    scores.productive += 1.0;
    reasons.push('active writing/editing');
  }

  for (const tok of tokenSet) {
    const counts = learned.tokenCounts[tok];
    if (counts) {
      const total = counts.productive + counts.casual + counts.timepass;
      if (total > 0) {
        scores.productive += (counts.productive / total) * 0.9;
        scores.casual += (counts.casual / total) * 0.9;
        scores.timepass += (counts.timepass / total) * 0.9;
      }
    }
  }

  const activeSec = (act.activeMs || 0) / 1000;
  const keyRate = activeSec > 10 ? (act.keystrokes || 0) / (activeSec / 60) : (act.keystrokes || 0);
  const clickRate = activeSec > 10 ? (act.clicks || 0) / (activeSec / 60) : (act.clicks || 0);

  if (keyRate >= 15) {
    scores.productive += 0.9;
    reasons.push('high typing engagement');
  } else if (act.isVideoPlaying && keyRate < 2 && clickRate < 2 && scores.productive < 2.0) {
    scores.timepass += 0.85;
    reasons.push('passive video playback');
  } else if ((act.scrolls || 0) > 8 && keyRate < 2 && scores.productive < 1.5) {
    scores.casual += 0.45;
    scores.timepass += 0.35;
  }

  let bestCat = 'casual';
  let bestScore = -1;
  let totalScore = 0;
  for (const [cat, sc] of Object.entries(scores)) {
    totalScore += sc;
    if (sc > bestScore) {
      bestScore = sc;
      bestCat = cat;
    }
  }

  const confidence = Math.min(0.96, Math.max(0.52, totalScore > 0 ? bestScore / totalScore + 0.18 : 0.6));
  const reasonText = reasons.length > 0
    ? `${reasons.slice(0, 2).join(' • ')}`
    : `Based on ${domain} metadata & activity`;

  return {
    category: bestCat,
    subcategory,
    confidence: Number(confidence.toFixed(2)),
    reason: reasonText.charAt(0).toUpperCase() + reasonText.slice(1),
    aiSource: 'Adaptive On-Device AI'
  };
}

const MULTI_PURPOSE_DOMAINS = new Set([
  'youtube.com', 'm.youtube.com', 'youtu.be',
  'reddit.com', 'medium.com', 'x.com', 'twitter.com',
  'instagram.com', 'facebook.com', 'm.facebook.com', 'linkedin.com', 'twitch.tv',
  'google.com', 'chatgpt.com', 'chat.openai.com', 'claude.ai', 'gemini.google.com'
]);

const AI_CHAT_DOMAINS = new Set(['chatgpt.com', 'chat.openai.com', 'claude.ai', 'gemini.google.com']);

const PRODUCTIVE_SUBREDDITS = new Set([
  'programming', 'machinelearning', 'learnprogramming', 'compsci', 'jeeneetards',
  'engineering', 'localllama', 'reactjs', 'python', 'rust', 'typescript',
  'science', 'askscience', 'cscareerquestions', 'datascience', 'artificial',
  'webdev', 'node', 'nextjs', 'cpp', 'java', 'algorithms', 'math', 'physics',
  'gate', 'developersindia', 'indianacademia', 'btech', 'devops', 'linux'
]);

const TIMEPASS_SUBREDDITS = new Set([
  'memes', 'dankmemes', 'funny', 'shitposting', 'popular', 'all', 'gaming',
  'movies', 'anime', 'videos', 'aww', 'gifs', 'mildlyinteresting',
  'indiamemes', 'cricket', 'teenagers', 'bollywoodmemes', 'pcmasterrace'
]);

function checkSocialContextGuard(domain, context) {
  const path = (context.metadata?.pathname || '').toLowerCase();
  const social = context.metadata?.social || {};

  if (domain === 'instagram.com') {
    if (path.startsWith('/reels') || path.startsWith('/reel') || path.startsWith('/explore')) {
      return { category: 'timepass', subcategory: 'Instagram Reels', confidence: 0.96, reason: 'Short-form feed', aiSource: 'Context Guard' };
    }
    if (path.startsWith('/direct')) {
      return { category: 'casual', subcategory: 'Direct Messages', confidence: 0.9, reason: 'Messaging', aiSource: 'Context Guard' };
    }
  }

  if (domain === 'facebook.com' || domain === 'm.facebook.com') {
    if (path.startsWith('/reel') || path.startsWith('/watch')) {
      return { category: 'timepass', subcategory: 'Facebook Reels', confidence: 0.95, reason: 'Short-form video feed', aiSource: 'Context Guard' };
    }
  }

  if (domain === 'linkedin.com') {
    if (path.startsWith('/learning')) {
      return { category: 'productive', subcategory: 'LinkedIn Learning', confidence: 0.95, reason: 'Course platform', aiSource: 'Context Guard' };
    }
    if (path.startsWith('/jobs')) {
      return { category: 'casual', subcategory: 'Job Search', confidence: 0.88, reason: 'Career browsing', aiSource: 'Context Guard' };
    }
  }

  if (domain === 'twitch.tv') {
    const cat = (social.category || '').toLowerCase();
    if (cat.includes('software') || cat.includes('science') || cat.includes('tech')) {
      return { category: 'productive', subcategory: social.category, confidence: 0.9, reason: 'Tech & dev stream', aiSource: 'Context Guard' };
    }
  }

  if ((domain === 'x.com' || domain === 'twitter.com') && (path === '/' || path === '/home' || path === '/explore')) {
    return { category: 'timepass', subcategory: 'Social Feed', confidence: 0.86, reason: 'Timeline scrolling', aiSource: 'Context Guard' };
  }

  return null;
}

function buildSemanticContextText(context) {
  const meta = context.metadata || {};
  const yt = meta.youtube || {};
  const social = meta.social || {};
  const domain = (context.domain || '').toLowerCase();
  const isMulti = MULTI_PURPOSE_DOMAINS.has(domain);

  let cleanTitle = meta.title || context.title || '';
  if (domain === 'google.com' || domain.startsWith('google.')) {
    const q = social.query || cleanTitle.replace(/\s*-\s*Google Search$/i, '').trim();
    cleanTitle = q ? `Web search query: ${q}` : '';
  } else if (AI_CHAT_DOMAINS.has(domain)) {
    cleanTitle = cleanTitle
      .replace(/\s*\|\s*ChatGPT$/i, '')
      .replace(/\s*-\s*Claude$/i, '')
      .replace(/\s*-\s*Gemini$/i, '')
      .trim();
  }

  const parts = [
    !isMulti && context.domain ? `Site: ${context.domain}` : '',
    cleanTitle,
    yt.channelName ? `Channel: ${yt.channelName}` : '',
    yt.genre ? `Category: ${yt.genre}` : '',
    yt.hasChapters ? 'Includes structured lecture/tutorial chapters' : '',
    !isMulti && meta.description ? `Description: ${meta.description.slice(0, 260)}` : '',
    !isMulti && meta.keywords ? `Keywords: ${meta.keywords.slice(0, 120)}` : '',
    meta.hasCodeBlocks ? 'Contains programming code blocks' : ''
  ].filter(Boolean);
  return parts.join('. ');
}

export async function classifyActivity(context, settings = {}, neuralClassifyFn = null) {
  const domain = (context.domain || '').toLowerCase();
  const rawUrl = (context.url || '').toLowerCase();
  const isBrowserInternal =
    !domain ||
    domain === 'newtab' ||
    domain === 'extensions' ||
    domain === 'extension-page' ||
    domain === 'browser-ui' ||
    /^[a-z]{32}$/.test(domain) ||
    rawUrl.startsWith('chrome://') ||
    rawUrl.startsWith('edge://') ||
    rawUrl.startsWith('about:');
  const isExtensionUrl =
    rawUrl.startsWith('chrome-extension://') ||
    rawUrl.startsWith('extension://') ||
    domain === 'extension-page' ||
    /^[a-z]{32}$/.test(domain);
  if (isExtensionUrl) {
    return {
      category: 'casual',
      subcategory: 'Extension Page',
      confidence: 0.99,
      reason: 'Browser extension interface',
      aiSource: 'System'
    };
  }
  if (isBrowserInternal) {
    return {
      category: 'casual',
      subcategory: 'Browser UI',
      confidence: 0.99,
      reason: 'Browser system or new tab page',
      aiSource: 'System'
    };
  }

  if (settings.useBuiltInAi !== false) {
    const nanoResult = await classifyWithGeminiNano(context);
    if (nanoResult) return nanoResult;
  }

  if (settings.useOllama) {
    const ollamaResult = await classifyWithOllama(context, settings);
    if (ollamaResult) return ollamaResult;
  }

  const heuristic = await classifyWithAdaptiveEngine(context);

  const isMultiPurpose = MULTI_PURPOSE_DOMAINS.has(domain);
  if (
    heuristic.aiSource === 'Adaptive AI (Learned)' ||
    (!isMultiPurpose && heuristic.confidence >= 0.78) ||
    heuristic.confidence >= 0.8
  ) {
    return heuristic;
  }

  const yt = context.metadata?.youtube || {};
  if (yt.isShorts || context.metadata?.pathname?.startsWith('/shorts')) {
    return {
      category: 'timepass',
      subcategory: 'YouTube Shorts',
      confidence: 0.96,
      reason: 'Short-form video feed',
      aiSource: 'Context Guard'
    };
  }

  const socialGuard = checkSocialContextGuard(domain, context);
  if (socialGuard) return socialGuard;

  if (typeof neuralClassifyFn === 'function') {
    const semanticText = buildSemanticContextText(context);
    const genericTitles = new Set(['youtube', 'google', 'chatgpt', 'new chat', 'claude', 'gemini']);
    if (semanticText.length >= 4 && !genericTitles.has(semanticText.toLowerCase())) {
      const neural = await neuralClassifyFn(semanticText);
      if (neural && neural.scores) {
        const rawVals = Object.values(neural.scores);
        const maxRaw = Math.max(...rawVals);
        const sortedRaw = [...rawVals].sort((a, b) => b - a);
        const rawMargin = sortedRaw[0] - (sortedRaw[1] || 0);

        if (maxRaw < 0.12 || rawMargin < 0.03) {
          return heuristic;
        }

        const fused = { ...neural.scores };

        const ytGenre = (yt.genre || '').toLowerCase();
        if (ytGenre.includes('music')) {
          fused.casual += 0.5;
        } else if (ytGenre.includes('education') || ytGenre.includes('science') || ytGenre.includes('tech')) {
          fused.productive += 0.35;
        } else if (ytGenre.includes('gaming') || ytGenre.includes('comedy') || ytGenre.includes('entertainment')) {
          fused.timepass += 0.3;
        }
        const sub = (context.metadata?.social?.subreddit || '').toLowerCase();
        if (sub && PRODUCTIVE_SUBREDDITS.has(sub)) fused.productive += 0.35;
        else if (sub && TIMEPASS_SUBREDDITS.has(sub)) fused.timepass += 0.35;

        if (yt.hasChapters) fused.productive += 0.12;
        if ((context.activity?.keystrokes || 0) >= 15) fused.productive += 0.15;

        if (heuristic.subcategory === 'Music & Audio' && heuristic.category === 'casual') {
          fused.casual += 1.4;
        } else if (heuristic.subcategory === 'Shopping' && heuristic.category === 'casual') {
          fused.casual += 1.2;
        } else if (heuristic.confidence >= 0.72) {
          fused[heuristic.category] += heuristic.category === 'timepass' ? 0.95 : 0.45;
        } else if (heuristic.confidence >= 0.65 && heuristic.category !== 'casual') {
          fused[heuristic.category] += 0.35;
        }

        let bestCat = 'casual';
        let bestScore = -1;
        for (const [cat, sc] of Object.entries(fused)) {
          if (sc > bestScore) {
            bestScore = sc;
            bestCat = cat;
          }
        }

        return {
          category: bestCat,
          subcategory: yt.genre || heuristic.subcategory || 'Context',
          confidence: neural.confidence,
          reason: yt.channelName
            ? `${yt.channelName}${yt.genre ? ` · ${yt.genre}` : ''}`
            : heuristic.reason,
          aiSource: neural.aiSource
        };
      }
    }
  }

  return heuristic;
}
