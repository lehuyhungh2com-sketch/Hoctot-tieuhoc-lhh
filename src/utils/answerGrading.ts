import { Question, Subject } from '../types';

const ENGLISH_CONTRACTIONS: Array<[RegExp, string]> = [
  [/\bwhat's\b/g, 'what is'],
  [/\bwhere's\b/g, 'where is'],
  [/\bwho's\b/g, 'who is'],
  [/\bhow's\b/g, 'how is'],
  [/\bwhen's\b/g, 'when is'],
  [/\bwhy's\b/g, 'why is'],
  [/\bthat's\b/g, 'that is'],
  [/\bthere's\b/g, 'there is'],
  [/\bhere's\b/g, 'here is'],
  [/\bhe's\b/g, 'he is'],
  [/\bshe's\b/g, 'she is'],
  [/\bit's\b/g, 'it is'],
  [/\bi'm\b/g, 'i am'],
  [/\byou're\b/g, 'you are'],
  [/\bwe're\b/g, 'we are'],
  [/\bthey're\b/g, 'they are'],
  [/\bi've\b/g, 'i have'],
  [/\byou've\b/g, 'you have'],
  [/\bwe've\b/g, 'we have'],
  [/\bthey've\b/g, 'they have'],
  [/\bi'll\b/g, 'i will'],
  [/\byou'll\b/g, 'you will'],
  [/\bhe'll\b/g, 'he will'],
  [/\bshe'll\b/g, 'she will'],
  [/\bwe'll\b/g, 'we will'],
  [/\bthey'll\b/g, 'they will'],
  [/\bit'll\b/g, 'it will'],
  [/\bdon't\b/g, 'do not'],
  [/\bdoesn't\b/g, 'does not'],
  [/\bdidn't\b/g, 'did not'],
  [/\bisn't\b/g, 'is not'],
  [/\baren't\b/g, 'are not'],
  [/\bwasn't\b/g, 'was not'],
  [/\bweren't\b/g, 'were not'],
  [/\bhaven't\b/g, 'have not'],
  [/\bhasn't\b/g, 'has not'],
  [/\bhadn't\b/g, 'had not'],
  [/\bwon't\b/g, 'will not'],
  [/\bwouldn't\b/g, 'would not'],
  [/\bshouldn't\b/g, 'should not'],
  [/\bcouldn't\b/g, 'could not'],
  [/\bcan't\b/g, 'cannot'],
  [/\bcan not\b/g, 'cannot'],
  [/\blet's\b/g, 'let us'],
];

function cleanUnicode(val: string): string {
  return val
    .normalize('NFC')
    .replace(/\u00a0/g, ' ')
    .replace(/[‘’`´]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/²/g, '2')
    .replace(/³/g, '3')
    .trim();
}

export function normalizeAnswer(val: string, subject: Subject = 'vietnamese'): string {
  const cleaned = cleanUnicode(val).replace(/\s+/g, ' ');
  if (subject === 'math') {
    const strippedPrefix = cleaned
      .replace(/^(?:đáp\s*số|đáp\s*án|kết\s*quả|trả\s*lời)\s*[:=]\s*/i, '')
      .trim();
    const compact = strippedPrefix.replace(/\s+/g, '').replace(/,/g, '.').toLowerCase();
    // Ignore thousands separator dots in pure Vietnamese integers (e.g. "100.000" === "100000")
    if (/^\d{1,3}(\.\d{3})+$/.test(compact)) {
      return compact.replace(/\./g, '');
    }
    return compact;
  }
  return cleaned
    .replace(/^(?:đáp\s*án|trả\s*lời)\s*[:=]\s*/i, '')
    .replace(/\s+([?.!,;:])/g, '$1')
    .replace(/[.!?…,:;]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

function normalizeEnglishVariants(norm: string): string[] {
  let expanded = norm;
  for (const [pattern, replacement] of ENGLISH_CONTRACTIONS) {
    expanded = expanded.replace(pattern, replacement);
  }
  expanded = expanded.replace(/\s+/g, ' ').trim();
  return expanded === norm ? [norm] : [norm, expanded];
}

function areMathValuesEquivalent(normA: string, normB: string): boolean {
  if (normA === normB) return true;
  if (/^-?\d+(?:\.\d+)?$/.test(normA) && /^-?\d+(?:\.\d+)?$/.test(normB)) {
    const numA = Number(normA);
    const numB = Number(normB);
    if (Number.isFinite(numA) && Number.isFinite(numB) && numA === numB) {
      return true;
    }
  }
  return false;
}

/**
 * Extracts sentence stems right before blanks (____, ..., ……) or rewrite arrows (->, →, =>)
 * so both partial blank answers ("is his job?") and full rewritten sentences ("what is his job?")
 * are accepted fairly.
 */
function extractPromptBlankContexts(prompt: string): Array<{ before: string; after: string }> {
  const contexts: Array<{ before: string; after: string }> = [];
  const cleanedPrompt = cleanUnicode(prompt);

  // 1. Blank placeholders like ____, ..., ……, (  ), [  ]
  const blankRegex = /_{2,}|\.{2,}|…+|\(\s+\)|\[\s+\]/g;
  let match: RegExpExecArray | null;
  while ((match = blankRegex.exec(cleanedPrompt)) !== null) {
    const rawLeft = cleanedPrompt.slice(0, match.index);
    const rawRight = cleanedPrompt.slice(match.index + match[0].length);

    const leftClause = rawLeft
      .split(/(?:\r?\n|->|=>|→|[.!?:;])/)
      .pop()
      ?.trim() || '';
    const rightClause = rawRight
      .split(/(?:\r?\n|->|=>|→|[.!?:;])/)
      .shift()
      ?.trim() || '';

    if (leftClause || rightClause) {
      contexts.push({ before: leftClause, after: rightClause });
    }
  }

  // 2. Trailing rewrite stem after arrow (e.g., "What does he do? -> What")
  const arrowParts = cleanedPrompt.split(/(?:->|=>|→)/);
  if (arrowParts.length > 1) {
    const trailing = arrowParts[arrowParts.length - 1]
      .replace(/_{2,}|\.{2,}|…+/g, '')
      .replace(/[.!?]+$/g, '')
      .trim();
    if (trailing && trailing.length >= 2 && trailing.length <= 80) {
      contexts.push({ before: trailing, after: '' });
    }
  }

  return contexts;
}

/**
 * Checks whether `extraPrefix` appears legitimately as a sentence starter in `prompt` or `hint`
 * (e.g. prompt has "What ...?" or hint has "'What is...?'", and student typed "what is his job?").
 */
function isValidStarterPrefixFromQuestion(extraPrefix: string, question: Question): boolean {
  if (!extraPrefix || extraPrefix.length < 2) return false;
  const wordCount = extraPrefix.split(/\s+/).length;
  if (wordCount > 8) return false;

  const contexts = extractPromptBlankContexts(question.prompt);
  for (const ctx of contexts) {
    const normBefore = normalizeAnswer(ctx.before, question.subject);
    if (!normBefore) continue;
    if (
      normBefore === extraPrefix ||
      normBefore.endsWith(` ${extraPrefix}`) ||
      extraPrefix.endsWith(` ${normBefore}`)
    ) {
      return true;
    }
  }

  // Also allow if the starter phrase appears right after rewrite cue / quotes in prompt or hint
  const sourceText = cleanUnicode(`${question.prompt}\n${question.hint || ''}`).toLowerCase();
  const escaped = extraPrefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const starterRegex = new RegExp(`(?:^|[\\n'"(\\[\\-:→>]|->|=>)\\s*${escaped}(?:\\s|\\.|_|…|\\?|!|$)`, 'i');
  return starterRegex.test(sourceText);
}

function parseUnorderedMathNumberList(raw: string): number[] | null {
  const cleaned = cleanUnicode(raw)
    .replace(/^(?:đáp\s*số|đáp\s*án|kết\s*quả|trả\s*lời|hai\s*số(?:\s*đó)?\s*là)\s*[:=]?\s*/i, '')
    .trim();
  // Never treat fractions, ratios, or arithmetic expressions as unordered sets
  if (/[\/:+*×÷=]/.test(cleaned)) return null;
  // Must contain an unordered list separator ("và", "and", "&", ";", or comma with space/multiple numbers)
  const parts = cleaned
    .split(/\s*(?:\bvà\b|\band\b|&|;|,(?=\s*-?\d))\s*/i)
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length < 2) return null;

  const nums: number[] = [];
  for (const part of parts) {
    const compact = part.replace(/\s+/g, '').replace(/,/g, '.');
    const normalized = /^\d{1,3}(\.\d{3})+$/.test(compact) ? compact.replace(/\./g, '') : compact;
    if (!/^-?\d+(?:\.\d+)?$/.test(normalized)) return null;
    const n = Number(normalized);
    if (!Number.isFinite(n)) return null;
    nums.push(n);
  }
  return nums.sort((a, b) => a - b);
}

function areUnorderedMathListsEquivalent(rawA: string, rawB: string): boolean {
  const listA = parseUnorderedMathNumberList(rawA);
  const listB = parseUnorderedMathNumberList(rawB);
  if (!listA || !listB || listA.length !== listB.length) return false;
  return listA.every((val, i) => val === listB[i]);
}

export function isStudentAnswerCorrect(question: Question, studentAnswer: string): boolean {
  const trimmedStudent = studentAnswer.trim();
  if (!trimmedStudent) return false;

  const subject = question.subject;
  const candidates = [question.answer, ...(question.acceptableAnswers ?? [])]
    .map((c) => (typeof c === 'string' ? c.trim() : ''))
    .filter(Boolean);

  if (candidates.length === 0) return false;

  const normStudentRaw = normalizeAnswer(trimmedStudent, subject);
  if (!normStudentRaw) return false;

  const studentVariants =
    subject === 'english' ? normalizeEnglishVariants(normStudentRaw) : [normStudentRaw];

  const promptContexts =
    subject === 'math' ? [] : extractPromptBlankContexts(question.prompt);

  for (const candidate of candidates) {
    const normCandRaw = normalizeAnswer(candidate, subject);
    if (!normCandRaw) continue;

    if (subject === 'math') {
      if (areMathValuesEquivalent(normStudentRaw, normCandRaw)) return true;

      // Accept unordered numeric pairs/lists like "351 và 315" vs "315 và 351" or "315, 351"
      if (areUnorderedMathListsEquivalent(trimmedStudent, candidate)) return true;

      // Also handle student omitting unit when candidate has "35 quyển vở" or vice versa
      const studentNumMatch = normStudentRaw.match(/^(-?\d+(?:\.\d+)?)(.*)$/);
      const candNumMatch = normCandRaw.match(/^(-?\d+(?:\.\d+)?)(.*)$/);
      if (studentNumMatch && candNumMatch) {
        const sNum = studentNumMatch[1];
        const sUnit = studentNumMatch[2].trim();
        const cNum = candNumMatch[1];
        const cUnit = candNumMatch[2].trim();
        if (areMathValuesEquivalent(sNum, cNum) && (!sUnit || !cUnit || sUnit === cUnit)) {
          return true;
        }
      }
      continue;
    }

    const candVariants =
      subject === 'english' ? normalizeEnglishVariants(normCandRaw) : [normCandRaw];

    // 1. Direct normalized match (including English contractions)
    for (const sv of studentVariants) {
      for (const cv of candVariants) {
        if (sv === cv) return true;
      }
    }

    // 2. Prompt blank/stem reconstruction (full sentence vs missing blank part)
    for (const ctx of promptContexts) {
      const rebuiltRaw = `${ctx.before} ${candidate} ${ctx.after}`.replace(/\s+/g, ' ').trim();
      const normRebuilt = normalizeAnswer(rebuiltRaw, subject);
      const rebuiltVariants =
        subject === 'english' ? normalizeEnglishVariants(normRebuilt) : [normRebuilt];

      for (const sv of studentVariants) {
        if (rebuiltVariants.includes(sv)) return true;
      }

      // Reverse case: candidate is full sentence ("What is his job?") and student typed only the blank ("is his job?")
      if (ctx.before) {
        const normBefore = normalizeAnswer(ctx.before, subject);
        const normAfter = ctx.after ? normalizeAnswer(ctx.after, subject) : '';
        for (const cv of candVariants) {
          if (normBefore && cv.startsWith(`${normBefore} `)) {
            let stripped = cv.slice(normBefore.length).trim();
            if (normAfter && stripped.endsWith(` ${normAfter}`)) {
              stripped = stripped.slice(0, stripped.length - normAfter.length).trim();
            }
            if (stripped && studentVariants.includes(stripped)) return true;
          }
        }
      }
    }

    // 3. Suffix starter match (e.g. student="what is his job", answer="is his job", starter="what")
    for (const sv of studentVariants) {
      for (const cv of candVariants) {
        if (sv.length > cv.length + 1 && sv.endsWith(` ${cv}`)) {
          const extraPrefix = sv.slice(0, sv.length - cv.length).trim();
          if (isValidStarterPrefixFromQuestion(extraPrefix, question)) {
            return true;
          }
        }
        if (cv.length > sv.length + 1 && cv.endsWith(` ${sv}`)) {
          const extraPrefix = cv.slice(0, cv.length - sv.length).trim();
          if (isValidStarterPrefixFromQuestion(extraPrefix, question)) {
            return true;
          }
        }
      }
    }
  }

  return false;
}
