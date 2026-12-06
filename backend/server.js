import express from "express";
import ViteExpress from "vite-express";
import { tokenize } from "kuromojin";
import connectDB from "./db.js";
import fs from "fs/promises"

// Load the jmdict dictionary file for Japanese-English dictionary
const dict = JSON.parse(await fs.readFile("./data/jmdict-eng-common.json"));
const dictMap = new Map();

// Convert the JSON from jmdict to a map for word lookup
// Use dictMap.get() to get the reading and meaning of a word
dict.words.forEach((word) => {
    dictMap.set(word.kanji[0]?.text ?? word.kana[0].text, {
        word: word.kanji[0]?.text,
        reading: word.kana[0]?.text,
        meaning: word.sense[0].gloss[0].text,
    })
});

const db = await connectDB();

const app = express();
const port = 3000;

app.use(express.json());

const noun = "名詞";
const verb = "動詞";
const adjective = "副詞";

// Parts of Speech that we want to extract
const targetPOS = [noun, verb, adjective];

async function analyze(text, targetPOS) {
    if (!text) return [];
    const tokens = await tokenize(text);
    // Filter out useless parts of speech and duplicates
    let seen = [];
    const result = tokens
        .filter((token) => targetPOS.includes(token.pos))
        .filter((token) => {
            if (seen.includes(token.word_id)) {
                return false;
            }
            seen.push(token.word_id);
            return true;
        })
        .map((token) => token.basic_form);
    return result;
}

app.post("/api/analyze", async (req, res) => {
    const text = req.body.text;
    let words = await analyze(text, targetPOS);
    const result = words.map((word) => {
        return {
            word: word,
            reading: dictMap.get(word)?.reading,
            meaning: dictMap.get(word)?.meaning,
        }
    })
    res.json(result);
});

ViteExpress.listen(app, port, () => {
    console.log(`http://localhost:${port}`);
});