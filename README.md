# Japanese Reading Aide

Japanese Reading Aide helps Japanese learners understand what they read and build vocabulary from their own texts. Paste a passage or upload a UTF-8 `.txt` file to see unfamiliar words in context, look up readings and English definitions, and turn saved words into flashcards.

## Key Features

- **Analyze Japanese text** and see word readings, English definitions, and frequency in the original passage.
- **Track vocabulary coverage** by marking words you know.
- **Save readings** to reopen, edit, search, sort, or mark as favorites.
- **Manage vocabulary** by searching, filtering, adding, editing, and deleting saved words.
- **Study with flashcards**, review missed words, and see completed sessions and overall progress.
- **Switch between light and dark mode.** The app remembers your preference in your browser.

## Run Locally

You’ll need Node.js 22.12 or newer, npm, and a running MongoDB instance for dictionary lookups and saved progress.

1. Clone the repository and open the folder containing `package.json` in VS Code.
2. In the VS Code terminal, install dependencies and create the local configuration file.

   ```sh
   npm ci
   cp -n .env.example .env
   ```

3. Start MongoDB. If it runs somewhere other than `mongodb://127.0.0.1:27017`, update `MONGO_URI` in `.env`.
4. Import JMdict and start the application.

   ```sh
   npm run import:dictionary
   npm run dev
   ```

   The importer reads `data/jmdict-eng-3.6.2.json.gz` directly. Keep the file compressed. If JMdict is already imported into the configured database, skip the import.

5. Open [http://127.0.0.1:3000](http://127.0.0.1:3000) or the URL shown in your terminal.

## How to Use

1. **Try a sample.** On the homepage, click **Try a sample** to open Analyze with a Japanese passage already filled in. To use your own text, click **Analyze a reading**, enter an optional title, and paste text or upload a UTF-8 `.txt` file up to 1 MB.
2. **Review the results.** Click **Analyze Reading**, then select a highlighted word to see its reading and definition. Mark familiar words as known to update your coverage.
3. **Save what you want to revisit.** Click **Save this Reading** to find the passage under **My Readings**. Use **Add to Vocabulary** to save words without starting a study session.
4. **Practice unfamiliar words.** Choose **Study unfamiliar words** on Results, or open **Study** to review saved flashcards. Reveal each answer, choose **Knew It** or **Did Not Know**, and review missed words at the end.

### Accounts

Anyone can analyze a passage. Create an account with a username and password to keep your saved readings, vocabulary, and completed study sessions together when you sign in again. During local development, guest data stays associated with the browser where it was saved and stays separate from account data.

## Technologies Used

- **Frontend** — HTML, CSS, JavaScript, React, and Vite
- **Backend** — Node.js and Express
- **Database** — MongoDB
- **Japanese tokenization** — Kuromojin
- **Dictionary** — JMdict via jmdict-simplified

For a production build, run `npm run build` and then `npm start`. Express serves the built frontend and API from the same address.

## Dictionary Attribution

English definitions come from **JMdict**, copyright the Electronic Dictionary Research and Development Group (EDRDG). This project uses the English JSON conversion from jmdict-simplified. See [DICTIONARY-NOTICE.md](DICTIONARY-NOTICE.md) for licensing and attribution details.
