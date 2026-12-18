# Question data format

Each task type has one file `docs/data/<type>.json`: a JSON array of items. Every item has
`id` (`<type>-01` …), `topic` (short label such as "Marine biology") and `explanation`
(English, plain text; `\n` for line breaks). The engine loads these files with `fetch`, so
they must be strict JSON (double quotes, no comments, no trailing commas).

All items are **original**: written for this site, never copied or paraphrased from Pearson
material, commercial question banks or recalled exam questions. Text is English with
consistent British spelling. Audio is produced by the browser's speech synthesis from the
text fields, so write text that reads well aloud: no abbreviations the voice would mangle,
numbers written as they should be spoken where it matters, no stage directions.

Difficulty and length match the real test. Topics are academic and general interest, spread
across natural sciences, health, technology, environment, history, social sciences,
business, arts and campus life; no two items in a file share a topic.

`explanation` is the study value: why the answer is right, why tempting wrong options are
wrong (quote the passage), the skill being tested, and a transferable tip. 40–120 words for
objective items; for productive tasks, what a high-scoring response must contain.

## Speaking & Writing

| type | fields |
|---|---|
| `pi` Personal Introduction | `prompt` (instructions shown to the candidate), `sampleAnswer` (~70 words) |
| `ra` Read Aloud | `text` (40–60 words, one paragraph), `hardWords` (array of words worth rehearsing) |
| `rs` Repeat Sentence | `text` (one sentence, 8–16 words, lecture/campus register) |
| `di` Describe Image | `chart` (see below), `sampleAnswer` (75–100 words, fits 40 s), `keyFeatures` (array of 3–4 strings) |
| `rl` Re-tell Lecture | `lecture` (180–230 words, one speaker), `keyPoints` (3–4 strings), `sampleAnswer` (75–100 words) |
| `asq` Answer Short Question | `question` (one sentence), `answers` (accepted answers, lower case, shortest first) |
| `sgd` Summarize Group Discussion | `turns`: array of `{ "speaker": "A" \| "B" \| "C", "text": … }` (3 speakers, 6–9 turns, 280–380 words total), `sampleAnswer` (180–230 words, fits 2 min) |
| `rts` Respond to a Situation | `situation` (60–90 words, second person, ends with what to say and to whom), `sampleAnswer` (70–100 words, fits 40 s) |
| `swt` Summarize Written Text | `passage` (220–300 words, 3–4 paragraphs separated by `\n\n`), `sampleAnswer` (one sentence, 30–50 words, one full stop) |
| `we` Write Essay | `prompt` (2–3 sentences ending in the question), `essayType` (`agree-disagree` \| `advantages-disadvantages` \| `problem-solution` \| `discuss-both-views`), `sampleAnswer` (240–280 words, paragraphs separated by `\n\n`) |

`chart` for Describe Image, one of:

```json
{ "kind": "bar",  "title": "…", "unit": "%", "yLabel": "…", "categories": ["…"], "series": [{ "name": "…", "values": [1, 2] }] }
{ "kind": "line", "title": "…", "unit": "…", "yLabel": "…", "categories": ["2010", "2015"], "series": [{ "name": "…", "values": [1, 2] }] }
{ "kind": "pie",  "title": "…", "unit": "%", "slices": [{ "label": "…", "value": 40 }] }
{ "kind": "table","title": "…", "columns": ["…"], "rows": [["…", "…"]] }
{ "kind": "process", "title": "…", "steps": ["…", "…"] }
```

Bar and line: `yLabel` is shown as the axis title and includes the unit, e.g. "Visitors (thousands)". 1–3 series, 3–8 categories, every `values` array as long as `categories`.
Pie slices sum to 100. Process: 4–7 short steps. Use a mix of kinds across the 10 items
(at least 3 bar, 2 line, 2 pie, 1 table, 1 process).

## Reading

Blanks inside text are written `{{1}}`, `{{2}}`, … in order, numbered from 1.

| type | fields |
|---|---|
| `rwfib` Reading & Writing Fill in the Blanks | `text` (120–180 words with 4–6 blanks), `blanks`: array of `{ "options": [4 words], "answer": "…" }` (answer is one of options) |
| `rmcm` Multiple Choice, Multiple Answers | `passage` (220–300 words), `question`, `options` (5–7), `answers` (array of 0-based indices, 2–3 correct) |
| `ro` Reorder Paragraphs | `paragraphs` (4–5 sentences/short paragraphs **in the correct order**; the engine shuffles them) |
| `rfib` Reading Fill in the Blanks | `text` (80–130 words with 4–5 blanks), `blanks`: array of `{ "answer": "…" }`, `distractors` (3 words that fit nowhere) |
| `rmcs` Multiple Choice, Single Answer | `passage` (150–250 words), `question`, `options` (4–5), `answer` (0-based index) |

## Listening

| type | fields |
|---|---|
| `sst` Summarize Spoken Text | `lecture` (220–300 words), `sampleAnswer` (50–70 words) |
| `lmcm` Multiple Choice, Multiple Answers | `audio` (150–220 words), `question`, `options` (5–7), `answers` (indices, 2–3 correct) |
| `lfib` Fill in the Blanks | `transcript` (90–140 words with 5–7 blanks `{{n}}`), `blanks`: array of `{ "answer": "…" }` (single words; audio = transcript with blanks filled) |
| `hcs` Highlight Correct Summary | `audio` (150–220 words), `options` (4 summaries, 35–55 words each), `answer` (index) |
| `lmcs` Multiple Choice, Single Answer | `audio` (120–200 words), `question`, `options` (4–5), `answer` (index) |
| `smw` Select Missing Word | `audio` (100–160 words, stops just before the missing words), `options` (4–5 endings of 1–5 words), `answer` (index of the ending that was cut) |
| `hiw` Highlight Incorrect Words | `transcript` (80–120 words); each word that differs is written `[shown\|spoken]`, e.g. `the [rapid\|gradual] decline`; 3–5 such words, single words only, same part of speech so the shown text stays grammatical |
| `wfd` Write from Dictation | `text` (one sentence, 8–14 words) |
