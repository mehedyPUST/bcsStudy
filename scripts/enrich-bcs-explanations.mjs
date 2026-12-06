import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const USER_AGENT = 'Mozilla/5.0 (compatible; BCSPrepBot/1.0)';

const NAMED_ENTITIES = {
  nbsp: ' ',
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  lsquo: "'",
  rsquo: "'",
  ldquo: '"',
  rdquo: '"',
  ndash: '–',
  mdash: '—',
  hellip: '…',
  bull: '•',
  middot: '·',
  times: '×',
  divide: '÷',
  minus: '−',
  plusmn: '±',
  le: '≤',
  ge: '≥',
  ne: '≠',
  cong: '≅',
  rArr: '⇒',
  lArr: '⇐',
  hArr: '⇔',
  rarr: '→',
  larr: '←',
  uarr: '↑',
  darr: '↓',
  there4: '∴',
  deg: '°',
  sup2: '²',
  sup3: '³',
  frac12: '½',
  frac14: '¼',
  frac34: '¾',
  radic: '√',
  infin: '∞',
  pi: 'π',
  alpha: 'α',
  Alpha: 'Α',
  beta: 'β',
  Beta: 'Β',
  gamma: 'γ',
  Delta: 'Δ',
  lambda: 'λ',
  rho: 'ρ',
  theta: 'θ',
  delta: 'δ',
  Omega: 'Ω',
  sum: '∑',
  ang: '∠',
  cap: '∩',
  cup: '∪',
  isin: '∈',
  empty: '∅',
  prop: '∝',
  prime: '′',
  permil: '‰',
  not: '¬',
  aacute: 'á',
  euml: 'ë',
  iacute: 'í',
  Ocirc: 'Ô',
  Otilde: 'Õ',
  zwnj: '',
  zwj: '',
  shy: '',
};

function cleanBasicLatex(text) {
  if (!text || (!text.includes('\\') && !text.includes('^'))) return text;
  let out = text
    .replace(/\\\(/g, '')
    .replace(/\\\)/g, '')
    .replace(/\\\[/g, '')
    .replace(/\\\]/g, '')
    .replace(/\\(?:left|right)([()[\]|{}])/g, '$1')
    .replace(/\\(?:left|right)\./g, '')
    .replace(/\\frac\s*\{([^{}]+)\}\s*\{([^{}]+)\}/g, '($1)/($2)')
    .replace(/\{([^{}]+)\}\s*\\over\s*\{([^{}]+)\}/g, '($1)/($2)')
    .replace(/([A-Za-z0-9০-৯]+)\s*\\over\s*([A-Za-z0-9০-৯]+)/g, '$1/$2')
    .replace(/\\sqrt\s*\{([^{}]+)\}/g, '√($1)')
    .replace(/\\Rightarrow/g, '⇒')
    .replace(/\\Leftarrow/g, '⇐')
    .replace(/\\Leftrightarrow/g, '⇔')
    .replace(/\\rightarrow|\\to\b/g, '→')
    .replace(/\\leftarrow/g, '←')
    .replace(/\\therefore/g, '∴')
    .replace(/\\because/g, '∵')
    .replace(/\\times/g, '×')
    .replace(/\\div/g, '÷')
    .replace(/\\cdot/g, '·')
    .replace(/\\pm/g, '±')
    .replace(/\\le\b|\\leq\b/g, '≤')
    .replace(/\\ge\b|\\geq\b/g, '≥')
    .replace(/\\ne\b|\\neq\b/g, '≠')
    .replace(/\\approx/g, '≈')
    .replace(/\\infty/g, '∞')
    .replace(/\\pi\b/g, 'π')
    .replace(/\\theta\b/g, 'θ')
    .replace(/\\alpha\b/g, 'α')
    .replace(/\\beta\b/g, 'β')
    .replace(/\\Delta\b/g, 'Δ')
    .replace(/\\degree|\\circ\b/g, '°')
    .replace(/\\angle\b/g, '∠')
    .replace(/\\in\b/g, '∈')
    .replace(/\\cup\b/g, '∪')
    .replace(/\\cap\b/g, '∩')
    .replace(/\\emptyset/g, '∅')
    .replace(/\\,/g, ' ')
    .replace(/\\;/g, ' ')
    .replace(/\\!/g, '');
  // Multi-pass unwrap nested \mathrm{...} and trivial exponents/braces
  for (let pass = 0; pass < 4; pass++) {
    out = out
      .replace(/\{([^{}]+)\}\s*\^\s*\{?2\}?/g, '$1²')
      .replace(/\{([^{}]+)\}\s*\^\s*\{?3\}?/g, '$1³')
      .replace(/([A-Za-z0-9০-৯)\]])\^\{?2\}?(?![0-9])/g, '$1²')
      .replace(/([A-Za-z0-9০-৯)\]])\^\{?3\}?(?![0-9])/g, '$1³')
      .replace(/\\(?:mathrm|text|mathbf|mathit|boldsymbol|operatorname)\s*\{([^{}]*)\}/g, '$1')
      .replace(/\{([A-Za-z0-9০-৯+\-*/.=, ]{1,40})\}/g, '$1');
  }
  return out;
}

function decodeHtml(str) {
  if (!str) return '';
  const decoded = str
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n')
    .replace(/<\/li>/gi, '\n')
    .replace(/<\/div>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&([a-zA-Z0-9]+);/g, (full, name) =>
      Object.prototype.hasOwnProperty.call(NAMED_ENTITIES, name)
        ? NAMED_ENTITIES[name]
        : Object.prototype.hasOwnProperty.call(NAMED_ENTITIES, name.toLowerCase())
          ? NAMED_ENTITIES[name.toLowerCase()]
          : full
    )
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/gi, (_, dec) => String.fromCodePoint(parseInt(dec, 10)))
    .replace(/\u00a0/g, ' ')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  return cleanBasicLatex(decoded)
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

const BN_TO_EN_DIGITS = {
  '০': '0',
  '১': '1',
  '২': '2',
  '৩': '3',
  '৪': '4',
  '৫': '5',
  '৬': '6',
  '৭': '7',
  '৮': '8',
  '৯': '9',
};

function normalizeDigits(s) {
  return s.replace(/[০-৯]/g, (d) => BN_TO_EN_DIGITS[d] || d);
}

function normalizeMathChars(s) {
  return (s || '')
    .replace(/²/g, '2')
    .replace(/³/g, '3')
    .replace(/⁴/g, '4')
    .replace(/⁵/g, '5')
    .replace(/½/g, '1/2')
    .replace(/¼/g, '1/4')
    .replace(/¾/g, '3/4')
    .replace(/[øϕ∅]/gi, 'emptyset')
    .replace(/[×*]/g, 'x');
}

function normalizeText(s) {
  return normalizeDigits(
    normalizeMathChars(s)
      .normalize('NFC')
      .replace(/[\u200B-\u200D\uFEFF]/g, '')
      .replace(/য়/g, 'য়')
      .replace(/ড়/g, 'ড়')
      .replace(/ঢ়/g, 'ঢ়')
      .replace(/ন্ড/g, 'ণ্ড')
      .replace(/[“”"'‘’`]/g, '')
      .replace(/[।.,?!:;()[\]{}\-–—_/\\]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase()
  );
}

function normalizeAnswerCompare(s) {
  return normalizeDigits(
    normalizeMathChars(s)
      .normalize('NFC')
      .replace(/[\u200B-\u200D\uFEFF]/g, '')
      .replace(/য়/g, 'য়')
      .replace(/ড়/g, 'ড়')
      .replace(/ঢ়/g, 'ঢ়')
      .replace(/ন্ড/g, 'ণ্ড')
      .replace(/[“”"'‘’`।.,:;!?()[\]{}\s]+/g, '')
      .trim()
      .toLowerCase()
  );
}

function diceSimilarity(a, b) {
  if (!a || !b) return 0;
  if (a === b) return 1;
  if (a.length < 2 || b.length < 2) return 0;
  const bigrams = new Map();
  for (let i = 0; i < a.length - 1; i++) {
    const bg = a.slice(i, i + 2);
    bigrams.set(bg, (bigrams.get(bg) || 0) + 1);
  }
  let inter = 0;
  for (let i = 0; i < b.length - 1; i++) {
    const bg = b.slice(i, i + 2);
    const cnt = bigrams.get(bg) || 0;
    if (cnt > 0) {
      bigrams.set(bg, cnt - 1);
      inter++;
    }
  }
  return (2 * inter) / (a.length - 1 + b.length - 1);
}

function cleanLiveMcqExplanation(raw) {
  if (!raw) return '';
  const text = raw
    .normalize('NFC')
    .replace(/^সঠিক উত্তর\s*[:ঃ][^\n]*\n[-–—\s]*\n?/i, '')
    .replace(/^ব্যাখ্যা\s*[:ঃ]?\s*/i, '')
    .replace(/এই প্রশ্ন সহ কয়েক লাখ প্রশ্নের অথেনটিক ব্যাখ্যা দেখতে Live MCQ অ্যাপ ইন্সটল করুন।?/gi, '')
    .replace(/(?:^|\n)(?:গাণিতিক যুক্তি\s*\n)?প্রশ্ন\s*[০-৯0-9]+\.[\s\S]*$/i, '')
    .replace(/(?:^|\n)(?:Live MCQ Analytics|Question Analytics)[^\n]*(?:\n[^\n]*উত্তর করেননি[^\n]*)?/gi, '')
    .replace(/\nব্যাখ্যা\s*[:ঃ]?\s*$/i, '')
    .replace(/আরও দেখুন[\s\S]*$/i, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  if (text.length < 2 || /^(?:ব্যাখ্যা|সমাধান)\s*[:ঃ]?$/i.test(text)) return '';
  return text;
}

function cleanUttoronExplanation(raw) {
  if (!raw) return '';
  return raw
    .normalize('NFC')
    .replace(/^সমাধান\s*[:ঃ]?\s*\n+/i, '')
    .replace(/^ব্যাখ্যা\s*[:ঃ]?\s*\n+/i, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function extractExistingUttoron(existing) {
  if (!existing || !existing.trim()) return '';
  const normExisting = existing.trim();
  if (/^(Live MCQ|উত্তরণ)\s*:/m.test(normExisting)) {
    const utMatch = normExisting.match(/(?:^|\n)উত্তরণ:\s*\n([\s\S]*)$/);
    if (utMatch) {
      const inner = utMatch[1]
        .replace(/^সঠিক উত্তর\s*\(উত্তরণ\):\s*[^\n]*\n*/i, '')
        .trim();
      if (/^সঠিক উত্তর:\s*[^\n]+$/i.test(inner)) return '';
      return inner;
    }
    return '';
  }
  return normExisting;
}

function parseLiveMcqHtml(html) {
  const items = [];
  const qcBlocks = html.split('<div class="qc"');
  if (qcBlocks.length > 5) {
    for (let i = 1; i < qcBlocks.length; i++) {
      const qM = qcBlocks[i].match(/<p class="qc__q"[^>]*>([\s\S]*?)<\/p>/);
      if (!qM) continue;
      const question = decodeHtml(qM[1]);
      const optMatches = [
        ...qcBlocks[i].matchAll(
          /<li class="qc__opt([^"]*)"[^>]*>[\s\S]*?<span class="qc__opt-text"[^>]*>([\s\S]*?)<\/span>/g
        ),
      ];
      const options = [];
      let correctIndex = -1;
      optMatches.forEach((m, idx) => {
        options.push(decodeHtml(m[2]));
        if (m[1].includes('qc__opt--correct')) {
          correctIndex = idx;
        }
      });

      const statsM = qcBlocks[i].match(/<div class="qc__stats"[^>]*>([\s\S]*?)<\/div>/);
      let analytics = '';
      if (statsM) {
        const parts = [...statsM[1].matchAll(/<span class="qc__stat[^"]*"[^>]*>([\s\S]*?)<\/span>/g)]
          .map((m) => decodeHtml(m[1]))
          .filter(Boolean);
        if (parts.length > 0 && !parts.every((p) => /\b0%/.test(p))) {
          analytics = parts.join(' · ');
        }
      }

      const explM = qcBlocks[i].match(
        /<div class="qc__expl-body"[^>]*>([\s\S]*?)<\/div>\s*<\/details>/
      );
      const explanation = cleanLiveMcqExplanation(explM ? decodeHtml(explM[1]) : '');
      items.push({ question, options, correctIndex, explanation, analytics });
    }
    return items;
  }

  // Fallback prose blog posts (16th, 21st, 27th BCS)
  const proseParts = html.split(/<strong>\s*প্রশ্ন\s*[০-৯0-9]+[.)।\s]*/);
  for (let i = 1; i < proseParts.length; i++) {
    const chunk = proseParts[i];
    const endIdx = chunk.search(
      /<\/article>|<div class="(?:share|author|related|comments|post-nav)/i
    );
    const seg = endIdx > -1 ? chunk.slice(0, endIdx) : chunk;
    const strongEnd = seg.indexOf('</strong>');
    if (strongEnd === -1) continue;
    const question = decodeHtml(seg.slice(0, strongEnd));
    const afterQ = seg.slice(strongEnd + 9);

    const ansHeaderM = afterQ.match(
      /<strong>\s*সঠিক\s*উত্তর\s*[:ঃ]?\s*(?:<\/strong>)?\s*([\s\S]*?)(?:<\/p>|<br)/i
    );
    const ansText = ansHeaderM ? decodeHtml(ansHeaderM[1]) : '';
    let correctIndex = -1;
    const lblM = ansText.match(/^([কখগঘ])/);
    if (lblM) correctIndex = 'কখগঘ'.indexOf(lblM[1]);

    const optsZone = ansHeaderM ? afterQ.slice(0, ansHeaderM.index) : afterQ;
    const optLines = decodeHtml(optsZone)
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    const options = [];
    for (const line of optLines) {
      const om = line.match(/^[কখগঘ][)০.\s]+([\s\S]+)$/);
      if (om) options.push(om[1].trim());
    }

    const analyticsM = afterQ.match(/<strong>\s*Live MCQ Analytics[^<]*<\/strong>\s*([\s\S]*?)(?:<\/p>|<br)/i);
    let analytics = analyticsM ? decodeHtml(analyticsM[1]) : '';
    if (/সঠিক উত্তরদাতা:\s*0%/.test(analytics)) analytics = '';

    let explanation = '';
    const explStart = afterQ.search(/<strong>\s*ব্যাখ্যা\s*[:ঃ]?\s*<\/strong>/i);
    if (explStart > -1) {
      let explHtml = afterQ
        .slice(explStart)
        .replace(/^<strong>\s*ব্যাখ্যা\s*[:ঃ]?\s*<\/strong>/i, '');
      const stopM = explHtml.search(/<p>\s*আরও দেখুন|<div class="post-|<!--/);
      if (stopM > -1) explHtml = explHtml.slice(0, stopM);
      explanation = cleanLiveMcqExplanation(decodeHtml(explHtml));
    }
    if (question) {
      items.push({ question, options, correctIndex, explanation, analytics });
    }
  }
  return items;
}

function parseUttoronHtml(html) {
  const items = [];
  const blocks = html.split('<div class="single-question');
  for (let i = 1; i < blocks.length; i++) {
    const b = blocks[i];
    const ansM = b.match(/data-answer="([^"]*)"/i);
    const ansLetter = ansM ? ansM[1].trim().toUpperCase() : '';
    const correctIndex = ['A', 'B', 'C', 'D'].indexOf(ansLetter);
    const descStart = b.indexOf('<p class="description"');
    const ulStart = b.indexOf('<ul class="list-unstyled"', descStart);
    const question =
      descStart > -1 && ulStart > -1
        ? decodeHtml(b.slice(b.indexOf('>', descStart) + 1, ulStart))
        : '';
    const ulEnd = b.indexOf('</ul>', ulStart);
    const ulHtml = ulStart > -1 && ulEnd > -1 ? b.slice(ulStart, ulEnd) : '';
    const optMatches = [...ulHtml.matchAll(/<input[^>]*>\s*<span>([\s\S]*?)<\/span>/gi)];
    const options = optMatches.map((m) => decodeHtml(m[1]));

    const snIdx = b.indexOf('class="solve-note');
    let explanation = '';
    if (snIdx > -1) {
      const snBodyStart = b.indexOf('>', snIdx) + 1;
      let snEnd = b.indexOf('</div>\r\n                        </div>', snBodyStart);
      if (snEnd === -1) snEnd = b.indexOf('</div>\n                        </div>', snBodyStart);
      const rawNote =
        snEnd > -1 ? b.slice(snBodyStart, snEnd) : b.slice(snBodyStart, snBodyStart + 2500);
      explanation = cleanUttoronExplanation(decodeHtml(rawNote));
    }

    items.push({
      question,
      options,
      correctIndex,
      explanation,
      _normQ: normalizeText(question),
      _normOpts: options.map(normalizeAnswerCompare),
    });
  }
  return items;
}

const UTTORON_SLUGS = [
  ['50th BCS', '50th-bcs'],
  ['49th BCS', '49th-BCS'],
  ['48th BCS', '48th-BCS'],
  ['47th BCS', '47th-BCS'],
  ['46th BCS', '46th-BCS'],
  ['45th BCS', '45th-BCS'],
  ['44th BCS', '44th-bcs'],
  ['43rd BCS', '43rd-bcs'],
  ['42nd BCS', '42nd-bcs'],
  ['41st BCS', '41st-bcs'],
  ['40th BCS', '40th-bcs'],
  ['39th BCS', '39th-bcs'],
  ['38th BCS', '38th-bcs'],
  ['37th BCS', '37th-bcs'],
  ['36th BCS', '36th-bcs'],
  ['35th BCS', '35th-bcs'],
  ['34th BCS', '34th-bcs'],
  ['33rd BCS', '33rd-bcs'],
  ['32nd BCS', '32nd-bcs'],
  ['31st BCS', '31st-bcs'],
  ['30th BCS', '30th-bcs'],
  ['29th BCS', '29th-bcs'],
  ['28th BCS', '28th-bcs'],
  ['27th BCS', '27th-BCS'],
  ['26th BCS', '26th-bcs'],
  ['25th BCS', '25th-bcs'],
  ['24th BCS', '24th-bcs'],
  ['24th BCS (Cancelled)', '24th-bcsc'],
  ['23rd BCS', '23rd-bcs'],
  ['22nd BCS', '22nd-bcs'],
  ['21st BCS', '21st-bcs'],
  ['20th BCS', '20th-bcs'],
  ['19th BCS', '19th-bcs'],
  ['18th BCS', '18th-bcs'],
  ['17th BCS', '17th-bcs'],
  ['16th BCS', '16th-bcs'],
  ['15th BCS', '15th-bcs'],
  ['14th BCS', '14th-bcs'],
  ['13th BCS', '13rd-bcs'],
  ['12th BCS', '12nd-bcs'],
  ['11th BCS', '11st-bcs'],
  ['10th BCS', '10th-bcs'],
];

function findBestLiveMcqMatch(q, pool, fallbackPool = []) {
  const qNorm = normalizeText(q.question);
  if (!qNorm) return null;

  const optNorms = (q.options || []).map(normalizeAnswerCompare).filter(Boolean);
  const optSet = new Set(optNorms);

  const countOptionOverlap = (cOpts) => {
    if (!cOpts || cOpts.length === 0 || optNorms.length === 0) return 0;
    let overlap = 0;
    for (const co of cOpts) {
      if (!co) continue;
      if (optSet.has(co)) {
        overlap++;
        continue;
      }
      if (optNorms.some((uo) => diceSimilarity(co, uo) >= 0.78)) {
        overlap++;
      }
    }
    return overlap;
  };

  const searchInPool = (candidates, minDice, requireOverlapWhenOptionsPresent = true) => {
    let best = null;
    let bestScore = -1;
    for (const c of candidates) {
      const sim = diceSimilarity(qNorm, c._normQ);
      const overlap = countOptionOverlap(c._normOpts);
      const bothHaveOptions = optNorms.length >= 3 && (c._normOpts?.length ?? 0) >= 3;
      if (requireOverlapWhenOptionsPresent && bothHaveOptions && overlap === 0 && sim < 0.99) {
        continue;
      }
      if (bothHaveOptions && overlap === 0 && candidates.some((other) => other._normQ === qNorm && countOptionOverlap(other._normOpts) > 0)) {
        continue;
      }
      const isStrongMatch = sim >= minDice || (overlap >= 3 && sim >= 0.34);
      if (!isStrongMatch) continue;
      if (bothHaveOptions && overlap === 0 && optNorms.length >= 4 && c._normOpts.length >= 4 && sim >= 0.95) {
        // Guard against identical question stems with completely unrelated options (e.g. "Choose the correct sentence.")
        continue;
      }
      const score = sim + overlap * 0.25;
      if (score > bestScore) {
        bestScore = score;
        best = c;
      }
    }
    return best;
  };

  const primary = searchInPool(pool, 0.7, true);
  if (primary) return primary;

  if (fallbackPool.length > 0) {
    let bestFallback = null;
    let bestFallbackScore = -1;
    for (const c of fallbackPool) {
      const sim = diceSimilarity(qNorm, c._normQ);
      const overlap = countOptionOverlap(c._normOpts);
      const bothHaveOptions = optNorms.length >= 3 && (c._normOpts?.length ?? 0) >= 3;
      if (bothHaveOptions && overlap < 2) continue;
      if (sim >= 0.88 || (overlap >= 3 && sim >= 0.65)) {
        const score = sim + overlap * 0.25;
        if (score > bestFallbackScore) {
          bestFallbackScore = score;
          bestFallback = c;
        }
      }
    }
    return bestFallback;
  }
  return null;
}

function findBestUttoronMatch(q, utPool, idx) {
  if (!Array.isArray(utPool) || utPool.length === 0) return null;

  const qNorm = normalizeText(q.question);
  const optNorms = (q.options || []).map(normalizeAnswerCompare).filter(Boolean);
  const optSet = new Set(optNorms);

  const scoreCandidate = (u) => {
    if (!u) return { sim: 0, overlap: 0 };
    const sim = qNorm && u._normQ ? diceSimilarity(qNorm, u._normQ) : 0;
    let overlap = 0;
    for (const uo of u._normOpts || []) {
      if (!uo) continue;
      if (optSet.has(uo) || optNorms.some((qo) => diceSimilarity(uo, qo) >= 0.78)) {
        overlap++;
      }
    }
    return { sim, overlap };
  };

  // Prefer the positional item when it aligns by question text OR option overlap
  const atIdx = utPool[idx];
  if (atIdx) {
    const { sim, overlap } = scoreCandidate(atIdx);
    if (sim >= 0.55 || overlap >= 2 || (optNorms.length < 2 && sim >= 0.35)) {
      return atIdx;
    }
  }

  let best = null;
  let bestScore = -1;
  for (const u of utPool) {
    const { sim, overlap } = scoreCandidate(u);
    if (sim >= 0.65 || (overlap >= 3 && sim >= 0.25) || (overlap >= 4 && !qNorm)) {
      const score = sim + overlap * 0.3;
      if (score > bestScore) {
        bestScore = score;
        best = u;
      }
    }
  }
  return best;
}

function normalizePreserveBrackets(s) {
  return normalizeDigits(
    normalizeMathChars(s)
      .normalize('NFC')
      .replace(/[\u200B-\u200D\uFEFF]/g, '')
      .replace(/য়/g, 'য়')
      .replace(/ড়/g, 'ড়')
      .replace(/ঢ়/g, 'ঢ়')
      .replace(/ন্ড/g, 'ণ্ড')
      .replace(/[“”"'‘’`।.,:;!?\s]+/g, '')
      .trim()
      .toLowerCase()
  );
}

function findMatchingOptionIndex(ansRaw, options) {
  if (!ansRaw || !Array.isArray(options) || options.length === 0) return -1;
  if (/বাতিল|n\/a/i.test(ansRaw)) return -1;

  const exactTrim = (s) =>
    normalizeDigits(s || '')
      .normalize('NFC')
      .replace(/[\u200B-\u200D\uFEFF]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();

  const targetExact = exactTrim(ansRaw);
  for (let i = 0; i < options.length; i++) {
    if (exactTrim(options[i]) === targetExact) return i;
  }

  const targetBrackets = normalizePreserveBrackets(ansRaw);
  if (targetBrackets) {
    for (let i = 0; i < options.length; i++) {
      if (normalizePreserveBrackets(options[i]) === targetBrackets) return i;
    }
    if (ansRaw.trim().endsWith('(')) {
      const prefixHits = options
        .map((opt, i) => ({ i, norm: normalizePreserveBrackets(opt) }))
        .filter((x) => x.norm.startsWith(targetBrackets) && x.norm.length > targetBrackets.length);
      if (prefixHits.length === 1) return prefixHits[0].i;
    }
  }

  const target = normalizeAnswerCompare(ansRaw);
  if (!target) return -1;

  for (let i = 0; i < options.length; i++) {
    if (normalizeAnswerCompare(options[i]) === target) {
      return i;
    }
  }

  let bestIdx = -1;
  let bestScore = 0;
  for (let i = 0; i < options.length; i++) {
    const score = diceSimilarity(target, normalizeAnswerCompare(options[i]));
    if (score > bestScore) {
      bestScore = score;
      bestIdx = i;
    }
  }
  return bestScore >= 0.72 ? bestIdx : -1;
}

function buildCombinedExplanation({ lmHit, utExp, utAnsRaw, utCorrectIndex, lmAnsIndex }) {
  const lmExp = lmHit?.explanation ? lmHit.explanation.trim() : '';
  const lmAnsRaw =
    lmHit && lmHit.correctIndex >= 0 && lmHit.options?.[lmHit.correctIndex]
      ? lmHit.options[lmHit.correctIndex].trim()
      : '';
  const utText = (utExp || '').trim();

  let answersDiffer = false;
  if (lmAnsRaw && utAnsRaw) {
    if (lmAnsIndex >= 0 && utCorrectIndex >= 0) {
      answersDiffer = lmAnsIndex !== utCorrectIndex;
    } else {
      const lmNorm = normalizeAnswerCompare(lmAnsRaw);
      const utNorm = normalizeAnswerCompare(utAnsRaw);
      if (lmNorm && utNorm && lmNorm !== utNorm && diceSimilarity(lmNorm, utNorm) < 0.72) {
        answersDiffer = true;
      }
    }
  }

  const sections = [];

  if (utText) {
    const lines = [];
    if (answersDiffer && utAnsRaw) {
      lines.push(`সঠিক উত্তর: ${utAnsRaw}`);
    }
    lines.push(utText);
    sections.push(`উত্তরণ:\n${lines.join('\n')}`);
  } else if (utAnsRaw) {
    sections.push(`উত্তরণ:\nসঠিক উত্তর: ${utAnsRaw}`);
  }

  if (lmHit && (lmExp || lmAnsRaw)) {
    if (lmExp) {
      const lines = [];
      if (answersDiffer && lmAnsRaw) {
        lines.push(`সঠিক উত্তর: ${lmAnsRaw}`);
      }
      lines.push(lmExp);
      sections.push(`Live MCQ:\n${lines.join('\n')}`);
    } else if (lmAnsRaw) {
      sections.push(`Live MCQ:\nসঠিক উত্তর: ${lmAnsRaw}`);
    }
  }

  return sections.join('\n\n').trim();
}

async function main() {
  const archivePath = path.resolve(process.cwd(), 'public/data/bcs_archive.json');
  const archiveGzPath = path.resolve(process.cwd(), 'public/data/bcs_archive.json.gz');
  const archive = JSON.parse(fs.readFileSync(archivePath, 'utf8'));

  console.log(`Loaded ${archive.length} BCS Preliminary questions from bcs_archive.json`);

  const posts = [];
  for (let page = 1; page <= 5; page++) {
    const res = await fetch(
      `https://web.livemcq.com/api/blog?category=bcs-question-bank&page=${page}&pageSize=30`,
      { headers: { 'User-Agent': USER_AGENT } }
    );
    const data = await res.json();
    if (!data.items || data.items.length === 0) break;
    posts.push(...data.items);
    if (posts.length >= (data.total || 999)) break;
  }

  const preliPosts = posts.filter((p) => !/written|লিখিত/i.test(`${p.slug} ${p.title}`));
  const lmByNum = new Map();
  const lmAll = [];

  await Promise.all(
    preliPosts.map(async (p) => {
      const m = `${p.slug} ${p.title}`.match(
        /\b(10|11|12|13|14|15|16|17|18|19|20|21|22|23|24|25|26|27|28|29|30|31|32|33|34|35|36|37|38|39|40|41|42|43|44|45|46|47|48|49|50)(?:st|nd|rd|th)?\b/i
      );
      if (!m) return;
      const num = parseInt(m[1], 10);
      const res = await fetch(`https://web.livemcq.com/blog/${p.slug}`, {
        headers: { 'User-Agent': USER_AGENT },
      });
      const html = await res.text();
      const parsed = parseLiveMcqHtml(html).map((item) => ({
        ...item,
        _normQ: normalizeText(item.question),
        _normOpts: (item.options || []).map(normalizeAnswerCompare),
        _slug: p.slug,
      }));
      if (parsed.length === 0) return;
      const targetNum = p.slug.startsWith('23th-bcs') ? 34 : num;
      if (!lmByNum.has(targetNum)) lmByNum.set(targetNum, []);
      lmByNum.get(targetNum).push(...parsed);
      lmAll.push(...parsed);
    })
  );

  console.log(`Fetched ${lmAll.length} MCQs across ${lmByNum.size} Live MCQ batches`);

  const utByBatch = new Map();
  await Promise.all(
    UTTORON_SLUGS.map(async ([batch, slug]) => {
      const res = await fetch(`https://uttoron.academy/QuestionBank/QuestionPreview/${slug}`, {
        headers: { 'User-Agent': USER_AGENT },
      });
      const html = await res.text();
      utByBatch.set(batch, parseUttoronHtml(html));
    })
  );

  const batchCursor = new Map();
  const stats = {
    total: archive.length,
    bothSections: 0,
    bothFullExplain: 0,
    onlyLm: 0,
    onlyUt: 0,
    empty: 0,
    lmMatched: 0,
    genuineAnsDiffs: 0,
    overriddenToLiveMcq: 0,
  };

  const enriched = archive.map((q) => {
    const batch = q.bcsBatch || '';
    const idx = batchCursor.get(batch) ?? 0;
    batchCursor.set(batch, idx + 1);

    const utPool = utByBatch.get(batch) || [];
    const utItem = findBestUttoronMatch(q, utPool, idx);

    const utExp = utItem?.explanation || '';

    const numM = batch.match(/(\d+)/);
    const num = numM ? parseInt(numM[1], 10) : 0;
    const batchLmPool =
      batch === '24th BCS (Cancelled)' || batch === '23rd BCS' ? [] : lmByNum.get(num) || [];
    const lmHit = findBestLiveMcqMatch(q, batchLmPool, batchLmPool.length > 0 ? lmAll : []);

    if (lmHit) stats.lmMatched++;

    // Base answer from Uttoron (aligned to q.options text)
    let utCorrectIndex =
      utItem && typeof utItem.correctIndex === 'number' && utItem.correctIndex >= 0 && utItem.correctIndex <= 3
        ? utItem.correctIndex
        : typeof q.correctIndex === 'number' && q.correctIndex >= 0 && q.correctIndex <= 3
          ? q.correctIndex
          : -1;

    if (utItem && utCorrectIndex >= 0 && utItem.options?.[utCorrectIndex]) {
      const alignedUt = findMatchingOptionIndex(utItem.options[utCorrectIndex], q.options);
      if (alignedUt >= 0) utCorrectIndex = alignedUt;
    }

    const lmAnsRaw =
      lmHit && lmHit.correctIndex >= 0 && lmHit.options?.[lmHit.correctIndex]
        ? lmHit.options[lmHit.correctIndex].trim()
        : '';
    const lmAnsIndex = findMatchingOptionIndex(lmAnsRaw, q.options);

    let nextCorrectIndex = utCorrectIndex;
    if (lmAnsIndex >= 0) {
      if (utCorrectIndex >= 0 && lmAnsIndex !== utCorrectIndex) {
        stats.overriddenToLiveMcq++;
      }
      nextCorrectIndex = lmAnsIndex;
    }

    const utAnsRaw =
      utCorrectIndex >= 0 && q.options?.[utCorrectIndex] ? q.options[utCorrectIndex].trim() : '';

    const nextExplanation = buildCombinedExplanation({
      lmHit,
      utExp,
      utAnsRaw,
      utCorrectIndex,
      lmAnsIndex,
    });

    const hasLm = nextExplanation.includes('Live MCQ:\n');
    const hasUt = nextExplanation.includes('উত্তরণ:\n');
    if (hasLm && hasUt) stats.bothSections++;
    else if (hasLm) stats.onlyLm++;
    else if (hasUt) stats.onlyUt++;
    else stats.empty++;

    if (lmHit?.explanation && utExp) stats.bothFullExplain++;
    if (lmAnsRaw && utAnsRaw && lmAnsIndex >= 0 && utCorrectIndex >= 0 && lmAnsIndex !== utCorrectIndex) {
      stats.genuineAnsDiffs++;
    }

    return {
      ...q,
      correctIndex: nextCorrectIndex >= 0 ? nextCorrectIndex : q.correctIndex,
      explanation: nextExplanation,
    };
  });

  const minified = JSON.stringify(enriched);
  fs.writeFileSync(archivePath, minified, 'utf8');
  const gz = zlib.gzipSync(Buffer.from(minified, 'utf8'), { level: 9 });
  fs.writeFileSync(archiveGzPath, gz);

  console.log('Enrichment stats:', stats);
  console.log(
    `Saved bcs_archive.json (${(Buffer.byteLength(minified) / 1024 / 1024).toFixed(2)} MB) and .json.gz (${(gz.length / 1024 / 1024).toFixed(2)} MB)`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
