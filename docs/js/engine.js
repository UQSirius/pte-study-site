// PTE practice engine: task definitions, audio, recording, rendering and scoring.
// Used by practice.html (one task at a time, with review) and mock.html (full test).

export const SECTIONS = ["Speaking & Writing", "Reading", "Listening"];

// time: seconds per phase. Real-test timings, approximate.
export const TYPES = {
  pi:    { name: "Personal Introduction", section: 0, prep: 25, record: 30, scored: false },
  ra:    { name: "Read Aloud", section: 0, prep: 35, record: 40 },
  rs:    { name: "Repeat Sentence", section: 0, prep: 0, record: 15 },
  di:    { name: "Describe Image", section: 0, prep: 25, record: 40 },
  rl:    { name: "Re-tell Lecture", section: 0, prep: 10, record: 40 },
  asq:   { name: "Answer Short Question", section: 0, prep: 0, record: 10 },
  sgd:   { name: "Summarize Group Discussion", section: 0, prep: 10, record: 120 },
  rts:   { name: "Respond to a Situation", section: 0, prep: 20, record: 40 },
  swt:   { name: "Summarize Written Text", section: 0, write: 600, words: [5, 75], oneSentence: true },
  we:    { name: "Write Essay", section: 0, write: 1200, words: [200, 300] },
  rwfib: { name: "Reading & Writing: Fill in the Blanks", section: 1, suggest: 120 },
  rmcm:  { name: "Multiple Choice, Multiple Answers", section: 1, suggest: 150 },
  ro:    { name: "Re-order Paragraphs", section: 1, suggest: 150 },
  rfib:  { name: "Reading: Fill in the Blanks", section: 1, suggest: 90 },
  rmcs:  { name: "Multiple Choice, Single Answer", section: 1, suggest: 90 },
  sst:   { name: "Summarize Spoken Text", section: 2, write: 600, words: [50, 70] },
  lmcm:  { name: "Multiple Choice, Multiple Answers", section: 2, suggest: 60 },
  lfib:  { name: "Fill in the Blanks", section: 2, suggest: 45 },
  hcs:   { name: "Highlight Correct Summary", section: 2, suggest: 60 },
  lmcs:  { name: "Multiple Choice, Single Answer", section: 2, suggest: 45 },
  smw:   { name: "Select Missing Word", section: 2, suggest: 30 },
  hiw:   { name: "Highlight Incorrect Words", section: 2, suggest: 30 },
  wfd:   { name: "Write from Dictation", section: 2, suggest: 45 },
};

export const INSTRUCTIONS = {
  pi: "Introduce yourself. You have 25 seconds to prepare and 30 seconds to speak. This task is not scored; it is sent to institutions with your score report.",
  ra: "Look at the text below. In 35 seconds, you must read this text aloud as naturally and clearly as possible. You have 40 seconds to read aloud.",
  rs: "You will hear a sentence. Please repeat the sentence exactly as you hear it. You will hear the sentence only once.",
  di: "Look at the image below. In 25 seconds, please speak into the microphone and describe in detail what the image is showing. You will have 40 seconds to give your response.",
  rl: "You will hear a lecture. After listening, in 10 seconds, please speak into the microphone and retell what you have just heard in your own words. You will have 40 seconds to give your response.",
  asq: "You will hear a question. Please give a simple and short answer. Often just one or a few words is enough.",
  sgd: "You will hear a group discussion. After listening, in 10 seconds, summarize the discussion, including the speakers' main points and where they agree or disagree. You will have 2 minutes to give your response.",
  rts: "Read and listen to the situation. You have 20 seconds to prepare. Then respond as if you are speaking to the person. You will have 40 seconds to give your response.",
  swt: "Read the passage below and summarize it using one sentence. Type your response in the box. You have 10 minutes. Your response will be judged on the quality of your writing and on how well it presents the key points.",
  we: "You will have 20 minutes to plan, write and revise an essay about the topic below. Your response will be judged on how well you develop a position, organize your ideas, present supporting details, and control the elements of standard written English. You should write 200–300 words.",
  rwfib: "Below is a text with blanks. Select the most appropriate answer for each blank.",
  rmcm: "Read the text and answer the question by selecting all the correct responses. More than one response is correct.",
  ro: "The text boxes are in a random order. Restore the original order using the arrows.",
  rfib: "In the text below some words are missing. Choose the right word for each blank from the word bank.",
  rmcs: "Read the text and answer the multiple-choice question by selecting the correct response. Only one response is correct.",
  sst: "You will hear a short lecture. Write a summary for a fellow student who was not present. You should write 50–70 words. You have 10 minutes to finish this task.",
  lmcm: "Listen to the recording and answer the question by selecting all the correct responses. More than one response is correct.",
  lfib: "You will hear a recording. Type the missing words in each blank.",
  hcs: "You will hear a recording. Select the paragraph that best summarizes the recording.",
  lmcs: "Listen to the recording and answer the multiple-choice question by selecting the correct response. Only one response is correct.",
  smw: "You will hear a recording. At the end of the recording the last word or group of words has been replaced by a beep. Select the correct option to complete the recording.",
  hiw: "You will hear a recording. Below is a transcription of the recording. Some words in the transcription differ from what the speaker said. Click on the words that are different.",
  wfd: "You will hear a sentence. Type the sentence in the box below exactly as you hear it. Write as much of the sentence as you can. You will hear the sentence only once.",
};

export function loadItems(type) {
  return fetch(`data/${type}.json`).then((r) => r.json());
}

// ---------------------------------------------------------------- settings

const SETTINGS_KEY = "pte-settings-v1";
export const settings = Object.assign(
  { voice: "", rate: 1, autoClose: true },
  JSON.parse(localStorage.getItem(SETTINGS_KEY) || "{}"),
);
export function saveSettings() {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

// ---------------------------------------------------------------- DOM helpers

export function h(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === "class") node.className = v;
    else if (k.startsWith("on")) node.addEventListener(k.slice(2), v);
    else if (v !== false && v != null) node.setAttribute(k, v === true ? "" : v);
  }
  node.append(...children.flat().filter((c) => c != null && c !== false));
  return node;
}

function paragraphs(text) {
  return text.split(/\n\n+/).map((p) => h("p", {}, p));
}

export function wordCount(text) {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function shuffle(array, seed) {
  // Seeded (mulberry32) so a reviewed item shows the same order every time.
  let t = seed;
  const random = () => {
    t = (t + 0x6d2b79f5) | 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
  const a = array.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function seedOf(id) {
  return [...id].reduce((n, c) => (Math.imul(n, 31) + c.charCodeAt(0)) | 0, 7);
}

// ---------------------------------------------------------------- audio

let audioContext = null;
function ctx() {
  audioContext = audioContext || new AudioContext();
  return audioContext;
}

export function beep(ms = 300) {
  const ac = ctx();
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.frequency.value = 880;
  gain.gain.value = 0.15;
  osc.connect(gain).connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + ms / 1000);
  return new Promise((resolve) => setTimeout(resolve, ms + 150));
}

export function englishVoices() {
  return speechSynthesis.getVoices().filter((v) => v.lang.startsWith("en"));
}

export function voicesReady() {
  if (englishVoices().length) return Promise.resolve();
  return new Promise((resolve) => {
    speechSynthesis.addEventListener("voiceschanged", resolve, { once: true });
    setTimeout(resolve, 1500);
  });
}

function pickVoice(offset = 0) {
  const voices = englishVoices();
  const chosen = Math.max(0, voices.findIndex((v) => v.name === settings.voice));
  return voices[(chosen + offset) % voices.length] || null;
}

// Chrome stops long utterances after ~15 s, so speak sentence by sentence.
function chunks(text) {
  return text.match(/[^.!?]+[.!?]*["')\]]*\s*/g) || [text];
}

let speaking = null;
export function stopSpeaking() {
  if (speaking) speaking.cancelled = true;
  speechSynthesis.cancel();
}

// parts: array of { text, voiceOffset }. Resolves when all have been spoken.
export async function speak(parts) {
  stopSpeaking();
  const run = { cancelled: false };
  speaking = run;
  for (const part of parts) {
    for (const sentence of chunks(part.text)) {
      if (run.cancelled) return;
      await new Promise((resolve) => {
        const u = new SpeechSynthesisUtterance(sentence);
        u.voice = pickVoice(part.voiceOffset || 0);
        u.rate = settings.rate;
        u.onend = resolve;
        u.onerror = resolve;
        speechSynthesis.speak(u);
      });
    }
  }
}

// ---------------------------------------------------------------- timers

// Shows "label: m:ss" counting down; resolves on time-out or when skip() is called.
export function countdown(el, label, seconds) {
  let skip;
  const done = new Promise((resolve) => {
    const end = performance.now() + seconds * 1000;
    const tick = () => {
      const left = Math.max(0, Math.ceil((end - performance.now()) / 1000));
      el.textContent = `${label}: ${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;
      if (left <= 0) finish();
    };
    const timer = setInterval(tick, 250);
    const finish = () => { clearInterval(timer); resolve(); };
    skip = finish;
    tick();
  });
  return { done, skip: () => skip() };
}

// ---------------------------------------------------------------- recording

let micStream = null;
export let micError = "";
// Resolves with the microphone stream, or null when there is no microphone or
// access was refused (micError says why); speaking tasks then run on the
// timer alone.
export async function micReady() {
  if (!micStream && !micError) {
    micStream = await navigator.mediaDevices.getUserMedia({ audio: true }).catch((e) => {
      micError = e.name === "NotAllowedError" ? "microphone access was refused" : "no microphone was found";
      return null;
    });
  }
  return micStream;
}

// Records up to `seconds`. Like the test, closes after ~3 s of silence when
// settings.autoClose is on. Resolves with an object URL of the recording.
export async function record(seconds, statusEl, stopButton) {
  const stream = await micReady();
  if (!stream) {
    const timer = countdown(statusEl, "Speak now (not recorded)", seconds);
    stopButton.onclick = () => timer.skip();
    stopButton.hidden = false;
    await timer.done;
    stopButton.hidden = true;
    statusEl.textContent = `Not recorded: ${micError}.`;
    return null;
  }
  const recorder = new MediaRecorder(stream);
  const pieces = [];
  recorder.ondataavailable = (e) => pieces.push(e.data);

  const analyser = ctx().createAnalyser();
  const source = ctx().createMediaStreamSource(stream);
  source.connect(analyser);
  const samples = new Float32Array(analyser.fftSize);
  let heardVoice = false;
  let lastSound = performance.now();

  const timer = countdown(statusEl, "Recording", seconds);
  const watch = setInterval(() => {
    analyser.getFloatTimeDomainData(samples);
    const rms = Math.sqrt(samples.reduce((s, x) => s + x * x, 0) / samples.length);
    if (rms > 0.02) { heardVoice = true; lastSound = performance.now(); }
    if (settings.autoClose && performance.now() - lastSound > 3000) {
      statusEl.dataset.closed = heardVoice ? "pause" : "silence";
      timer.skip();
    }
  }, 100);
  stopButton.onclick = () => timer.skip();
  stopButton.hidden = false;

  recorder.start();
  await timer.done;
  clearInterval(watch);
  source.disconnect();
  stopButton.hidden = true;
  const stopped = new Promise((resolve) => { recorder.onstop = resolve; });
  recorder.stop();
  await stopped;
  const closed = statusEl.dataset.closed;
  delete statusEl.dataset.closed;
  statusEl.textContent = closed === "silence"
    ? "Microphone closed: no speech for 3 seconds."
    : closed === "pause" ? "Microphone closed after a 3-second pause." : "Recording finished.";
  return URL.createObjectURL(new Blob(pieces, { type: recorder.mimeType }));
}

// ---------------------------------------------------------------- charts (Describe Image)

const SERIES = ["var(--series-1)", "var(--series-2)", "var(--series-3)"];
const SVG_NS = "http://www.w3.org/2000/svg";
function s(tag, attrs, parent, text) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  if (text != null) node.textContent = text;
  parent.append(node);
  return node;
}

// Axis maximum: four gridline steps of a round number × a power of ten.
function niceMax(v) {
  const raw = v / 4;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 7.5, 8, 10].map((m) => m * mag).find((x) => x >= raw);
  return step * 4;
}

export function renderChart(chart) {
  const wrap = h("figure", { class: "di-figure" }, h("figcaption", {}, chart.title));
  if (chart.kind === "table") {
    wrap.append(h("div", { class: "table-wrap" }, h("table", {},
      h("thead", {}, h("tr", {}, chart.columns.map((c) => h("th", {}, c)))),
      h("tbody", {}, chart.rows.map((r) => h("tr", {}, r.map((c) => h("td", {}, String(c)))))))));
    return wrap;
  }
  if (chart.kind === "process") {
    wrap.append(h("ol", { class: "process" }, chart.steps.map((step) => h("li", {}, step))));
    return wrap;
  }
  if (chart.yLabel) wrap.append(h("div", { class: "small" }, chart.yLabel));
  const W = 640, H = 340;
  const svg = s("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": chart.title }, wrap);
  if (chart.kind === "pie") {
    const cx = 170, cy = 170, r = 140;
    let angle = -Math.PI / 2;
    const total = chart.slices.reduce((t, x) => t + x.value, 0);
    chart.slices.forEach((slice, i) => {
      const a2 = angle + (slice.value / total) * 2 * Math.PI;
      const large = a2 - angle > Math.PI ? 1 : 0;
      const p = (a) => `${cx + r * Math.cos(a)},${cy + r * Math.sin(a)}`;
      s("path", { d: `M${cx},${cy} L${p(angle)} A${r},${r} 0 ${large} 1 ${p(a2)} Z`, class: "pie-slice",
        style: `fill: var(--cat-${i % 8})` }, svg);
      angle = a2;
      const y = 40 + i * 30;
      s("rect", { x: 350, y: y - 11, width: 14, height: 14, rx: 3, style: `fill: var(--cat-${i % 8})` }, svg);
      s("text", { x: 372, y, class: "chart-text" }, svg, `${slice.label}: ${slice.value}${chart.unit || ""}`);
    });
    return wrap;
  }
  // bar and line
  const left = 48, right = 16, top = chart.series.length > 1 ? 36 : 16, bottom = 56;
  const max = niceMax(Math.max(...chart.series.flatMap((x) => x.values)));
  const y = (v) => top + (1 - v / max) * (H - top - bottom);
  for (let i = 0; i <= 4; i++) {
    const v = (max / 4) * i;
    s("line", { x1: left, x2: W - right, y1: y(v), y2: y(v), class: "gridline" }, svg);
    s("text", { x: left - 6, y: y(v) + 4, "text-anchor": "end", class: "chart-text" }, svg, `${+v.toFixed(2)}`);
  }
  const n = chart.categories.length;
  const band = (W - left - right) / n;
  chart.categories.forEach((c, i) => {
    s("text", { x: left + band * (i + 0.5), y: H - bottom + 18, "text-anchor": "middle", class: "chart-text" }, svg, c);
  });
  if (chart.kind === "bar") {
    const k = chart.series.length;
    const bw = Math.min(40, (band * 0.7) / k);
    chart.series.forEach((series, si) => series.values.forEach((v, i) => {
      const x = left + band * (i + 0.5) - (bw * k) / 2 + si * bw;
      s("rect", { x: x + 1, y: y(v), width: bw - 2, height: y(0) - y(v), rx: 3, style: `fill: ${SERIES[si]}` }, svg);
    }));
  } else {
    chart.series.forEach((series, si) => {
      const pts = series.values.map((v, i) => [left + band * (i + 0.5), y(v)]);
      s("polyline", { points: pts.map((p) => p.join(",")).join(" "), class: "chart-line", style: `stroke: ${SERIES[si]}` }, svg);
      pts.forEach(([px, py]) => s("circle", { cx: px, cy: py, r: 4, class: "chart-dot", style: `fill: ${SERIES[si]}` }, svg));
    });
  }
  if (chart.series.length > 1) {
    let x = left;
    chart.series.forEach((series, si) => {
      s("rect", { x, y: 10, width: 14, height: 14, rx: 3, style: `fill: ${SERIES[si]}` }, svg);
      s("text", { x: x + 20, y: 22, class: "chart-text" }, svg, series.name);
      x += 34 + series.name.length * 7;
    });
  }
  return wrap;
}

// ---------------------------------------------------------------- task rendering

// The audio a listening/speaking item plays, as speak() parts.
function audioParts(type, item) {
  switch (type) {
    case "rs": case "wfd": return [{ text: item.text }];
    case "asq": return [{ text: item.question }];
    case "rl": case "sst": return [{ text: item.lecture }];
    case "rts": return [{ text: item.situation }];
    case "sgd": return item.turns.map((t) => ({ text: t.text, voiceOffset: "ABC".indexOf(t.speaker) }));
    case "lfib": return [{ text: item.transcript.replace(/\{\{(\d+)\}\}/g, (_, n) => item.blanks[n - 1].answer) }];
    case "hiw": return [{ text: item.transcript.replace(/\[([^|\]]+)\|([^\]]+)\]/g, "$2") }];
    case "lmcm": case "hcs": case "lmcs": case "smw": return [{ text: item.audio }];
    default: return null;
  }
}

function textWithBlanks(text, makeBlank) {
  const out = h("div", { class: "passage" });
  text.split(/\n\n+/).forEach((para) => {
    const p = h("p");
    para.split(/(\{\{\d+\}\})/).forEach((piece) => {
      const m = piece.match(/^\{\{(\d+)\}\}$/);
      p.append(m ? makeBlank(Number(m[1]) - 1) : piece);
    });
    out.append(p);
  });
  return out;
}

const LETTERS = "ABCDEFG";

function choiceList(name, options, multiple) {
  return h("div", { class: "choices" }, options.map((opt, i) =>
    h("label", { class: "choice" }, h("input", { type: multiple ? "checkbox" : "radio", name, value: i }),
      h("span", {}, h("strong", {}, `${LETTERS[i]} `), opt))));
}

function checkedIndices(root) {
  return [...root.querySelectorAll("input:checked")].map((x) => Number(x.value));
}

// Builds the question UI. Returns { body, collect } where collect() reads the
// candidate's answer.
function buildQuestion(type, item) {
  const body = h("div", { class: "q-body" });
  const name = `q-${item.id}`;
  switch (type) {
    case "pi": body.append(h("p", {}, item.prompt)); return { body, collect: () => ({}) };
    case "ra": body.append(h("div", { class: "passage big" }, paragraphs(item.text))); return { body, collect: () => ({}) };
    case "di": body.append(renderChart(item.chart)); return { body, collect: () => ({}) };
    case "rts": body.append(h("div", { class: "passage" }, paragraphs(item.situation))); return { body, collect: () => ({}) };
    case "rs": case "rl": case "asq": case "sgd": return { body, collect: () => ({}) };
    case "swt": case "we": case "sst": {
      if (type === "swt") body.append(h("div", { class: "passage" }, paragraphs(item.passage)));
      if (type === "we") body.append(h("div", { class: "passage" }, paragraphs(item.prompt)));
      const area = h("textarea", { spellcheck: "false", autocomplete: "off", class: "answer-box" });
      const count = h("div", { class: "small" }, "Total word count: 0");
      area.addEventListener("input", () => { count.textContent = `Total word count: ${wordCount(area.value)}`; });
      body.append(area, count);
      return { body, collect: () => ({ text: area.value }) };
    }
    case "rwfib": {
      const selects = [];
      body.append(textWithBlanks(item.text, (i) => {
        const sel = h("select", { class: "blank" }, h("option", { value: "" }, ""),
          item.blanks[i].options.map((o) => h("option", { value: o }, o)));
        selects[i] = sel;
        return sel;
      }));
      return { body, collect: () => ({ blanks: selects.map((x) => x.value) }) };
    }
    case "rfib": {
      const bank = shuffle(item.blanks.map((b) => b.answer).concat(item.distractors), seedOf(item.id));
      const selects = [];
      body.append(textWithBlanks(item.text, (i) => {
        const sel = h("select", { class: "blank" }, h("option", { value: "" }, ""), bank.map((o) => h("option", { value: o }, o)));
        selects[i] = sel;
        return sel;
      }));
      body.append(h("p", { class: "small" }, "Word bank: ", bank.join(" · ")));
      return { body, collect: () => ({ blanks: selects.map((x) => x.value) }) };
    }
    case "lfib": {
      const inputs = [];
      body.append(textWithBlanks(item.transcript, (i) => {
        const inp = h("input", { type: "text", class: "blank", autocomplete: "off", spellcheck: "false", size: 10 });
        inputs[i] = inp;
        return inp;
      }));
      return { body, collect: () => ({ blanks: inputs.map((x) => x.value) }) };
    }
    case "rmcm": case "rmcs": {
      body.append(h("div", { class: "passage" }, paragraphs(item.passage)), h("p", { class: "question" }, item.question));
      const list = choiceList(name, item.options, type === "rmcm");
      body.append(list);
      return { body, collect: () => ({ chosen: checkedIndices(list) }) };
    }
    case "lmcm": case "lmcs": case "hcs": case "smw": {
      if (item.question) body.append(h("p", { class: "question" }, item.question));
      const list = choiceList(name, item.options, type === "lmcm");
      body.append(list);
      return { body, collect: () => ({ chosen: checkedIndices(list) }) };
    }
    case "ro": {
      let order = shuffle(item.paragraphs.map((_, i) => i), seedOf(item.id));
      if (order.every((v, i) => v === i)) order = order.slice().reverse();
      const list = h("ol", { class: "reorder" });
      const draw = () => {
        list.replaceChildren(...order.map((p, pos) => h("li", {},
          h("span", { class: "ro-text" }, item.paragraphs[p]),
          h("span", { class: "ro-buttons" },
            h("button", { type: "button", "aria-label": "Move up", disabled: pos === 0,
              onclick: () => { [order[pos - 1], order[pos]] = [order[pos], order[pos - 1]]; draw(); } }, "↑"),
            h("button", { type: "button", "aria-label": "Move down", disabled: pos === order.length - 1,
              onclick: () => { [order[pos + 1], order[pos]] = [order[pos], order[pos + 1]]; draw(); } }, "↓")))));
      };
      draw();
      body.append(list);
      return { body, collect: () => ({ order: order.slice() }) };
    }
    case "hiw": {
      const p = h("p", { class: "passage hiw" });
      const words = [];
      item.transcript.split(/(\[[^\]]+\]|\s+)/).filter(Boolean).forEach((tok) => {
        if (/^\s+$/.test(tok)) { p.append(tok); return; }
        const m = tok.match(/^\[([^|\]]+)\|([^\]]+)\]$/);
        const w = h("span", { class: "hiw-word", role: "button", tabindex: 0 }, m ? m[1] : tok);
        w.dataset.wrong = m ? "1" : "";
        w.addEventListener("click", () => w.classList.toggle("on"));
        words.push(w);
        p.append(w);
      });
      body.append(p);
      return { body, collect: () => ({ clicked: words.map((w, i) => (w.classList.contains("on") ? i : -1)).filter((i) => i >= 0) }) };
    }
    case "wfd": {
      const inp = h("input", { type: "text", class: "answer-line", autocomplete: "off", spellcheck: "false" });
      body.append(inp);
      return { body, collect: () => ({ text: inp.value }) };
    }
  }
}

// ---------------------------------------------------------------- scoring

const norm = (w) => w.toLowerCase().replace(/^[^a-z0-9']+|[^a-z0-9']+$/g, "");

function hiwWrongIndices(item) {
  const out = [];
  item.transcript.split(/(\[[^\]]+\]|\s+)/).filter((t) => t && !/^\s+$/.test(t))
    .forEach((tok, i) => { if (tok.startsWith("[")) out.push(i); });
  return out;
}

// Returns { score, max } for machine-scored types, null for self-assessed ones.
export function score(type, item, r) {
  switch (type) {
    case "rwfib": case "rfib": case "lfib": {
      const got = item.blanks.filter((b, i) => norm(r.blanks[i] || "") === norm(b.answer)).length;
      return { score: got, max: item.blanks.length };
    }
    case "rmcm": case "lmcm": {
      const right = r.chosen.filter((c) => item.answers.includes(c)).length;
      return { score: Math.max(0, right - (r.chosen.length - right)), max: item.answers.length };
    }
    case "rmcs": case "lmcs": case "hcs": case "smw":
      return { score: r.chosen[0] === item.answer ? 1 : 0, max: 1 };
    case "ro": {
      let pairs = 0;
      for (let i = 0; i + 1 < r.order.length; i++) if (r.order[i + 1] === r.order[i] + 1) pairs++;
      return { score: pairs, max: item.paragraphs.length - 1 };
    }
    case "hiw": {
      const wrong = hiwWrongIndices(item);
      const right = r.clicked.filter((c) => wrong.includes(c)).length;
      return { score: Math.max(0, right - (r.clicked.length - right)), max: wrong.length };
    }
    case "wfd": {
      const pool = {};
      r.text.split(/\s+/).map(norm).filter(Boolean).forEach((w) => { pool[w] = (pool[w] || 0) + 1; });
      const ref = item.text.split(/\s+/).map(norm).filter(Boolean);
      const got = ref.filter((w) => (pool[w] ? pool[w]-- : 0)).length;
      return { score: got, max: ref.length };
    }
    default: return null;
  }
}

// Form check for writing tasks: word limits and, for SWT, one sentence.
export function formCheck(type, text) {
  const t = TYPES[type];
  const n = wordCount(text);
  const problems = [];
  if (n < t.words[0] || n > t.words[1]) problems.push(`${n} words; must be ${t.words[0]}–${t.words[1]}`);
  if (t.oneSentence) {
    const ends = (text.trim().match(/[.!?](\s|$)/g) || []).length;
    if (ends !== 1 || !/[.!?]$/.test(text.trim())) problems.push("must be exactly one sentence ending in a full stop");
  }
  return { words: n, problems };
}

// ---------------------------------------------------------------- review

function scoreLine(result) {
  return h("p", { class: "score-line" }, h("strong", {}, `${result.score} / ${result.max}`), " points");
}

// What the candidate saw, for reviewing after a mock test.
function questionContext(type, item) {
  switch (type) {
    case "pi": return h("p", {}, item.prompt);
    case "ra": return h("div", { class: "passage" }, paragraphs(item.text));
    case "di": return renderChart(item.chart);
    case "rts": return h("div", { class: "passage" }, paragraphs(item.situation));
    case "swt": return h("div", { class: "passage" }, paragraphs(item.passage));
    case "we": return h("div", { class: "passage" }, paragraphs(item.prompt));
    case "rmcm": case "rmcs": return h("div", {}, h("div", { class: "passage" }, paragraphs(item.passage)), h("p", { class: "question" }, item.question));
    case "rwfib": case "rfib": return h("div", { class: "passage" }, paragraphs(item.text.replace(/\{\{(\d+)\}\}/g, "($1) ____")));
    case "lmcm": case "lmcs": return h("p", { class: "question" }, item.question);
    default: return null;
  }
}

export function review(type, item, r, { withQuestion = false } = {}) {
  const out = h("div", { class: "review" });
  const context = withQuestion && questionContext(type, item);
  if (context) out.append(h("details", {}, h("summary", {}, "Question"), context));
  const result = score(type, item, r);
  if (result) out.append(scoreLine(result));
  if (r.audioUrl) out.append(h("p", {}, "Your response: "), h("audio", { controls: true, src: r.audioUrl }));
  if (r.text != null && TYPES[type].words) {
    const fc = formCheck(type, r.text);
    out.append(h("p", { class: fc.problems.length ? "status-bad" : "status-good" },
      fc.problems.length ? `Form: ✗ ${fc.problems.join("; ")}` : `Form: ✓ ${fc.words} words`));
    out.append(h("details", {}, h("summary", {}, "Your answer"), h("div", { class: "passage" }, paragraphs(r.text || "(empty)"))));
  }

  const key = h("div", { class: "answer-key" });
  switch (type) {
    case "ra": key.append(h("p", {}, "Words to rehearse: ", item.hardWords.join(", "))); break;
    case "rs": case "wfd": key.append(h("p", {}, "Sentence: ", h("strong", {}, item.text))); break;
    case "asq": key.append(h("p", {}, "Question: ", item.question), h("p", {}, "Accepted answers: ", h("strong", {}, item.answers.join(" / ")))); break;
    case "di": key.append(h("p", {}, "Key features:"), h("ul", {}, item.keyFeatures.map((f) => h("li", {}, f)))); break;
    case "rl": key.append(h("details", {}, h("summary", {}, "Lecture transcript"), paragraphs(item.lecture)),
      h("p", {}, "Key points:"), h("ul", {}, item.keyPoints.map((f) => h("li", {}, f)))); break;
    case "sst": key.append(h("details", {}, h("summary", {}, "Lecture transcript"), paragraphs(item.lecture))); break;
    case "sgd": key.append(h("details", {}, h("summary", {}, "Discussion transcript"),
      item.turns.map((t) => h("p", {}, h("strong", {}, `Speaker ${t.speaker}: `), t.text)))); break;
    case "rwfib": case "rfib": case "lfib":
      key.append(h("ol", {}, item.blanks.map((b, i) => {
        const ok = norm(r.blanks[i] || "") === norm(b.answer);
        return h("li", {}, h("strong", {}, b.answer), ok ? " ✓" : ` — you: ${r.blanks[i] || "(blank)"} ✗`);
      })));
      if (type === "lfib") key.append(h("details", {}, h("summary", {}, "Transcript"), h("p", {}, audioParts(type, item)[0].text)));
      break;
    case "rmcm": case "lmcm": case "rmcs": case "lmcs": case "hcs": case "smw": {
      const correct = item.answers || [item.answer];
      key.append(h("ul", { class: "options-review" }, item.options.map((o, i) => h("li", {
        class: correct.includes(i) ? "opt-right" : r.chosen.includes(i) ? "opt-wrong" : "",
      }, correct.includes(i) ? "✓ " : r.chosen.includes(i) ? "✗ " : "", `${LETTERS[i]} `, o))));
      if (item.audio) key.append(h("details", {}, h("summary", {}, "Transcript"), h("p", {}, item.audio)));
      break;
    }
    case "ro": key.append(h("p", {}, "Correct order:"), h("ol", {}, item.paragraphs.map((p) => h("li", {}, p)))); break;
    case "hiw": {
      const p = h("p", { class: "passage" });
      const clicked = new Set(r.clicked);
      let i = 0;
      item.transcript.split(/(\[[^\]]+\]|\s+)/).filter(Boolean).forEach((tok) => {
        if (/^\s+$/.test(tok)) { p.append(tok); return; }
        const m = tok.match(/^\[([^|\]]+)\|([^\]]+)\]$/);
        const cls = m ? (clicked.has(i) ? "opt-right" : "missing") : clicked.has(i) ? "opt-wrong" : "";
        p.append(h("span", { class: cls }, m ? `${m[1]} (said: ${m[2]})` : tok));
        i++;
      });
      key.append(p);
      break;
    }
  }
  if (item.sampleAnswer) key.append(h("details", { open: true }, h("summary", {}, "Sample answer"), paragraphs(item.sampleAnswer)));
  out.append(key, h("div", { class: "explanation" }, h("h3", {}, "Explanation"), paragraphs(item.explanation)));
  return out;
}

// ---------------------------------------------------------------- running one item

// Runs one item in `root`. mode "practice" allows replaying audio; "mock" plays
// once; in mock the reading and listening parts are timed by the caller.
// Resolves with the response object once the candidate moves on.
export async function runItem(type, item, root, { mode, nextLabel = "Next", abort = null }) {
  const t = TYPES[type];
  const status = h("div", { class: "phase", "aria-live": "polite" });
  const stopRec = h("button", { type: "button", hidden: true }, "Stop recording");
  const next = h("button", { type: "button", class: "primary" }, nextLabel);
  const { body, collect } = buildQuestion(type, item);
  const controls = h("div", { class: "row" }, stopRec);
  root.replaceChildren(
    h("p", { class: "instructions" }, INSTRUCTIONS[type]),
    h("div", { class: "status-box" }, status, controls),
    body,
    h("div", { class: "row" }, next),
  );

  const parts = audioParts(type, item);
  // abort: a promise (the mock test's section clock) that ends the question early.
  const nextClicked = Promise.race([new Promise((resolve) => { next.onclick = resolve; }), abort].filter(Boolean));

  // Speaking tasks: audio → prep → beep → record.
  if (t.record) {
    next.hidden = true;
    let prep = null;
    const skipPrep = h("button", { type: "button" }, "Skip preparation");
    if (parts) {
      status.textContent = "Playing…";
      if (type !== "rts") body.prepend(h("div", { class: "audio-note small" }, "Audio is read by your browser's voice."));
      await speak(parts);
    }
    if (t.prep) {
      controls.prepend(skipPrep);
      prep = countdown(status, "Preparation", t.prep);
      skipPrep.onclick = () => prep.skip();
      await prep.done;
      skipPrep.remove();
    }
    await beep();
    const audioUrl = await record(t.record, status, stopRec);
    next.hidden = false;
    await nextClicked;
    return { audioUrl, ...collect() };
  }

  // Writing tasks with their own clock (SWT, WE, SST).
  if (t.write) {
    if (parts) {
      status.textContent = "Playing…";
      await speak(parts);
      if (mode === "practice") controls.prepend(h("button", { type: "button", onclick: () => speak(parts) }, "Replay audio"));
    }
    const clock = countdown(status, "Time remaining", t.write);
    await Promise.race([clock.done, nextClicked]);
    clock.skip();
    return collect();
  }

  // Objective reading and listening tasks.
  if (parts) {
    const play = () => {
      status.textContent = "Playing…";
      return speak(parts).then(() => (type === "smw" ? beep(600) : null)).then(() => { status.textContent = "Audio finished."; });
    };
    play();
    if (mode === "practice") controls.prepend(h("button", { type: "button", onclick: play }, "Replay audio"));
  }
  if (mode === "practice") {
    const clock = h("div", { class: "small" });
    status.after(clock);
    const began = performance.now();
    const timer = setInterval(() => {
      const sec = Math.round((performance.now() - began) / 1000);
      clock.textContent = `Time on this question ${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")} · aim for about ${Math.floor(t.suggest / 60)}:${String(t.suggest % 60).padStart(2, "0")}`;
    }, 500);
    nextClicked.then(() => clearInterval(timer));
  }
  await nextClicked;
  stopSpeaking();
  return collect();
}
