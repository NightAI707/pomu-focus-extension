import { pipeline, env } from '@huggingface/transformers';

env.allowLocalModels = false;
env.useBrowserCache = true;
if (env.backends?.onnx?.wasm) {
  env.backends.onnx.wasm.wasmPaths = chrome.runtime.getURL('dist/wasm/');
}

const LABELS = [
  'education, studying, coding, science, research, or productive work',
  'listening to music, messaging, email, shopping, or casual browsing',
  'entertainment, anime, gaming, comedy, memes, or timepass'
];

const LABEL_TO_CAT = {
  [LABELS[0]]: 'productive',
  [LABELS[1]]: 'casual',
  [LABELS[2]]: 'timepass'
};

let nliClassifier = null;
let initPromise = null;

async function ensureModel() {
  if (nliClassifier) return;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    const hasWebGpu = typeof navigator !== 'undefined' && Boolean(navigator.gpu);
    nliClassifier = await pipeline('zero-shot-classification', 'Xenova/nli-deberta-v3-xsmall', {
      dtype: 'q8',
      device: hasWebGpu ? 'webgpu' : 'wasm'
    });
  })();

  try {
    await initPromise;
  } catch (err) {
    initPromise = null;
    throw err;
  }
}

async function classifyNli(contextText) {
  await ensureModel();
  const out = await nliClassifier(contextText, LABELS, {
    multi_label: true,
    hypothesis_template: 'The user is using this for {}.'
  });

  const scores = { productive: 0, casual: 0, timepass: 0 };
  for (let i = 0; i < out.labels.length; i++) {
    const cat = LABEL_TO_CAT[out.labels[i]];
    if (cat) scores[cat] = out.scores[i];
  }

  let bestCat = 'casual';
  let bestScore = -1;
  let secondScore = -1;
  for (const [cat, sc] of Object.entries(scores)) {
    if (sc > bestScore) {
      secondScore = bestScore;
      bestScore = sc;
      bestCat = cat;
    } else if (sc > secondScore) {
      secondScore = sc;
    }
  }

  const margin = Math.max(0, bestScore - secondScore);
  const confidence = Math.min(0.97, Math.max(0.55, 0.58 + margin * 0.55));

  return {
    category: bestCat,
    confidence: Number(confidence.toFixed(2)),
    scores,
    aiSource: 'DeBERTa NLI (On-Device)'
  };
}

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg?.target !== 'offscreen') return;

  if (msg.type === 'WARMUP_NEURAL') {
    ensureModel()
      .then(() => sendResponse({ ok: true, ready: true }))
      .catch((err) => sendResponse({ ok: false, error: err?.message || 'Init failed' }));
    return true;
  }

  if (msg.type === 'SEMANTIC_CLASSIFY') {
    classifyNli(msg.payload?.text || '')
      .then((res) => sendResponse({ ok: true, result: res }))
      .catch((err) => sendResponse({ ok: false, error: err?.message || 'Inference failed' }));
    return true;
  }
});
