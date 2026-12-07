# Japanese Reading Aide

Japanese Reading Aide is a web application designed to help Japanese language learners improve their reading comprehension and vocabulary. Users can analyze Japanese text, discover unfamiliar words, save readings, and review vocabulary using interactive flashcards.

## Key Features

- Paste or upload Japanese text.
- Analyze Japanese vocabulary and view readings and English definitions.
- View vocabulary in the context of the original reading.
- Save, edit, and organize readings for later review.
- Create and manage a personal vocabulary collection.
- Study vocabulary using interactive flashcards.
- Track vocabulary coverage and learning progress.
- Create an account to save readings and study progress.
- Switch between light and dark mode.

## Project Pages

- **Home:** Introduction to the website.
- **Analyze:** Upload or paste Japanese text for analysis.
- **Results:** View vocabulary analysis, definitions, and reading coverage.
- **Study:** Review vocabulary using flashcards and track study progress.
- **My Vocabulary:** View, search, add, edit, and delete saved vocabulary.
- **My Readings:** Access and manage previously saved readings.
- **Account:** Register, sign in, or log out.
- **About:** Learn more about the project.

## How to Use

### Analyze a Reading

1. Navigate to the Analyze page.
2. Enter an optional title for your reading.
3. Paste Japanese text or upload a UTF-8 `.txt` file.
4. Click **Analyze Reading** to process the text.

### View Analysis Results

1. Review the vocabulary identified in the Japanese text.
2. Select highlighted words to view their readings and English definitions.
3. Mark familiar words as known to update your vocabulary coverage.
4. Add vocabulary to your personal collection.
5. Save the reading for future review.

### Manage Vocabulary

1. Navigate to the My Vocabulary page.
2. Browse and search your saved vocabulary.
3. Filter words by known or unknown status.
4. Manually add, edit, or delete vocabulary entries.

### Study Vocabulary

1. Navigate to the Study page.
2. Review vocabulary using interactive flashcards.
3. Reveal the reading and English definition of each word.
4. Select **Knew It** or **Did Not Know**.
5. Review your study results and practice missed words.
6. Track your learning progress through completed study sessions.

### Access Saved Readings

1. Navigate to the My Readings page.
2. Browse and search previously saved readings.
3. Reopen readings to review vocabulary and track progress.
4. Edit readings, mark favorites, or update their reading status.
5. Delete readings that are no longer needed.

### Create an Account

1. Navigate to the Account page.
2. Register using a username and password.
3. Sign in to access your saved readings, vocabulary, and study progress.

### Switch Between Light and Dark Mode

1. Click the theme toggle button in the navigation bar.
2. Your selected theme will be saved for future visits.

## Technologies Used

- **Frontend:** HTML, CSS, JavaScript, React, and Vite
- **Backend:** Node.js and Express.js
- **Database:** MongoDB
- **Japanese Text Analysis:** Kuromojin
- **Japanese Dictionary:** JMdict

## Installation and Setup

### Requirements

- Node.js 22.12 or newer
- MongoDB
- npm

### Run Locally

1. Clone the repository and open the project directory.

2. Install the required dependencies:

   `npm ci`

3. Create the environment configuration file:

   `cp .env.example .env`

4. Start MongoDB and configure the connection in the `.env` file if necessary.

5. Import the Japanese dictionary:

   `npm run import:dictionary`

6. Start the application:

   `npm run dev`

7. Open http://127.0.0.1:3000 in your browser.

The dictionary only needs to be imported once per database. MongoDB is required to save readings, vocabulary, accounts, and study progress.

## Dictionary Attribution

Japanese vocabulary definitions are provided by JMdict, maintained by the Electronic Dictionary Research and Development Group (EDRDG).

This project uses the jmdict-simplified dataset and Kuromojin for Japanese text analysis.

See [DICTIONARY-NOTICE.md](DICTIONARY-NOTICE.md) for additional licensing and attribution information.
