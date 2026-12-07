import { createHash } from 'node:crypto';
import { tokenize } from 'kuromojin';
import { enrichVocabulary, hiragana } from './dictionary.js';

const vocabularyParts = new Set(['名詞', '動詞', '形容詞', '副詞']);

export async function analyze(reading, db) {
  const vocabulary = new Map();
  const tokens = [];
  let cursor = 0;
  // Process lines separately so original line breaks are preserved.
  for (const line of reading.text.split(/(?<=\n)/)) {
    let offset = 0;
    const parsed = line.trim() ? await tokenize(line.replace(/\r?\n$/, '')) : [];
    for (const token of parsed) {
      const surface = token.surface_form;
      const index = line.indexOf(surface, offset);
      if (index < 0) continue;
      if (index > offset) tokens.push({ surface: line.slice(offset, index), start: cursor + offset });
      const word = token.basic_form && token.basic_form !== '*' ? token.basic_form : surface;
      const reading = token.reading && token.reading !== '*' ? hiragana(token.reading) : '';
      const result = { surface, start: cursor + index, word, reading, pos: token.pos };
      if (vocabularyParts.has(token.pos) && /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(surface) &&
          token.pos_detail_1 !== '非自立' && token.pos_detail_1 !== '接尾') {
        const id = createHash('sha256').update(JSON.stringify([word, token.pos])).digest('hex');
        result.vocabularyId = id;
        if (!vocabulary.has(id)) {
          vocabulary.set(id, { id, word, surface, reading: word === surface ? reading : '', pos: token.pos, meaning: '', frequency: 0 });
        }
        vocabulary.get(id).frequency++;
      }
      tokens.push(result);
      offset = index + surface.length;
    }
    if (offset < line.length) tokens.push({ surface: line.slice(offset), start: cursor + offset });
    cursor += line.length;
  }
  const words = [...vocabulary.values()].sort((a, b) => b.frequency - a.frequency);
  for (const word of words) {
    if (word.reading || word.word === word.surface) continue;
    const [lemma, ...rest] = await tokenize(word.word);
    if (!rest.length && lemma?.surface_form === word.word && lemma.reading && lemma.reading !== '*') {
      word.reading = hiragana(lemma.reading);
    }
  }
  const dictionaryAvailable = await enrichVocabulary(db, words);
  return { ...reading, tokens, vocabulary: words, dictionaryAvailable };
}
