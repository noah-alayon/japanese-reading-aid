import express from "express";
import ViteExpress from "vite-express";
import { tokenize } from "kuromojin";
import connectDB from "./db.js";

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
    const result = tokens
        .filter((token) => targetPOS.includes(token.pos))
        .map((token) => token.basic_form);
    return result;
}

app.post("/api/analyze", async (req, res) => {
    const text = req.body.text;
    const words = await analyze(text, targetPOS);
    res.json(words);
});

ViteExpress.listen(app, port, () => {
    console.log(`http://localhost:${port}`);
});