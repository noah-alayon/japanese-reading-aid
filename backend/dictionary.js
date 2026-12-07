export function hiragana(text) {
  return (text ?? '').normalize('NFKC').replace(/[ァ-ヶ]/g,
    (character) => String.fromCharCode(character.charCodeAt(0) - 0x60));
}

export function dictionaryEntry(word) {
  if (typeof word.id !== 'string' || !Array.isArray(word.kanji) ||
      !Array.isArray(word.kana) || !Array.isArray(word.sense)) {
    throw new Error('Expected a jmdict-simplified entry.');
  }
  const senses = word.sense.map((sense) => ({
    kanji: sense.appliesToKanji,
    kana: sense.appliesToKana,
    pos: sense.partOfSpeech,
    gloss: sense.gloss.filter((gloss) => gloss.lang === 'eng').map((gloss) => gloss.text),
  })).filter((sense) => sense.gloss.length);
  return {
    _id: word.id,
    kanji: word.kanji,
    kana: word.kana,
    senses,
    spellings: word.kanji.map(({ text }) => text.normalize('NFKC')),
    readings: word.kana.map(({ text }) => hiragana(text)),
  };
}

const posPattern = { 名詞: /^n($|-)/, 動詞: /^v/, 形容詞: /^adj/, 副詞: /^adv/ };
const applies = (list, form) => !list?.length || list.includes('*') || list.includes(form);

export function chooseDefinition(word, entries) {
  const spelling = word.word.normalize('NFKC');
  const reading = hiragana(word.word);
  let best;
  for (const entry of entries) {
    const kanji = entry.kanji.find((form) => form.text.normalize('NFKC') === spelling);
    for (const kana of entry.kana) {
      if (kanji ? !applies(kana.appliesToKanji, kanji.text) : hiragana(kana.text) !== reading) continue;
      const senses = entry.senses.filter((sense) =>
        (kanji ? applies(sense.kanji, kanji.text) : applies(sense.kanji, null)) &&
        applies(sense.kana, kana.text));
      const matching = senses.filter((sense) => sense.pos?.some((pos) => posPattern[word.pos]?.test(pos)));
      const usable = matching.length ? matching : senses;
      if (!usable.length) continue;
      const score = Number(!!kanji) * 8 + Number(!!matching.length) * 4 +
        Number(hiragana(kana.text) === word.reading) * 2 + Number(!!(kana.common || kanji?.common));
      if (!best || score > best.score) {
        best = {
          score,
          reading: hiragana(kana.text),
          meaning: [...new Set(usable.flatMap((sense) => sense.gloss))].slice(0, 6).join('; '),
          dictionaryId: entry._id,
        };
      }
    }
  }
  if (!best) return null;
  const { reading: resultReading, meaning, dictionaryId } = best;
  return { reading: resultReading, meaning, dictionaryId };
}

export async function enrichVocabulary(db, vocabulary) {
  if (!db) return false;
  const metadata = await db.collection('dictionary_metadata').findOne({ _id: 'jmdict' });
  if (!metadata) return false;
  const dictionary = db.collection(metadata.collection);
  for (let offset = 0; offset < vocabulary.length; offset += 150) {
    const words = vocabulary.slice(offset, offset + 150);
    const spellings = [...new Set(words.map(({ word }) => word.normalize('NFKC')))];
    const readings = [...new Set(words.map(({ word }) => hiragana(word)))];
    const matches = new Map();
    const cursor = dictionary.find({ $or: [{ spellings: { $in: spellings } }, { readings: { $in: readings } }] })
      .sort({ _id: 1 });
    for await (const entry of cursor) {
      for (const form of new Set([...entry.spellings, ...entry.readings])) {
        if (!matches.has(form)) matches.set(form, []);
        matches.get(form).push(entry);
      }
    }
    for (const word of words) {
      const candidates = new Set([
        ...matches.get(word.word.normalize('NFKC')) ?? [],
        ...matches.get(hiragana(word.word)) ?? [],
      ]);
      Object.assign(word, chooseDefinition(word, candidates));
    }
  }
  return true;
}
