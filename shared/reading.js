export const MAX_BYTES = 1_000_000;
export const MAX_TITLE = 100;

export function validateReading(input) {
  const { text, title = '' } = input ?? {};
  if (typeof title !== 'string' || title.length > MAX_TITLE) {
    throw new Error('Use a title of at most 100 characters.');
  }
  if (typeof text !== 'string' || !text.trim()) throw new Error('Enter or upload some text.');
  if (new TextEncoder().encode(text).length > MAX_BYTES) throw new Error('Text must be 1 MB or smaller.');
  if (text.includes('\0')) throw new Error('Upload plain UTF-8 text.');
  if (!/[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/u.test(text)) {
    throw new Error('Include Japanese text in your reading.');
  }
  return { text, title: title.trim() || 'Untitled Reading' };
}

export function coverage(vocabulary, known) {
  let total = 0;
  let recognized = 0;
  for (const word of vocabulary) {
    total += word.frequency;
    if (known.has(word.id)) recognized += word.frequency;
  }
  return { total, recognized, percent: total ? Math.round(100 * recognized / total) : 0 };
}
