// Exam timer ---------------------------------------------------------------

// [name, phases as [label, seconds]] — approximate test timings.
const TASKS = [
  ["Personal Introduction", [["Prepare", 25], ["Speak", 30]]],
  ["Read Aloud", [["Prepare", 35], ["Speak", 40]]],
  ["Repeat Sentence", [["Speak", 15]]],
  ["Describe Image", [["Prepare", 25], ["Speak", 40]]],
  ["Re-tell Lecture", [["Prepare", 10], ["Speak", 40]]],
  ["Answer Short Question", [["Speak", 10]]],
  ["Summarize Group Discussion", [["Prepare", 10], ["Speak", 120]]],
  ["Respond to a Situation", [["Prepare", 20], ["Speak", 40]]],
  ["Summarize Written Text", [["Write", 600]]],
  ["Write Essay", [["Write", 1200]]],
  ["Summarize Spoken Text", [["Write", 600]]],
];

const timerTask = document.getElementById("timer-task");
const timerPhase = document.getElementById("timer-phase");
const timerClock = document.getElementById("timer-clock");
TASKS.forEach(([name], i) => timerTask.add(new Option(name, i)));

let audioContext = null;
function beep() {
  audioContext = audioContext || new AudioContext();
  const osc = audioContext.createOscillator();
  const gain = audioContext.createGain();
  osc.frequency.value = 880;
  gain.gain.value = 0.15;
  osc.connect(gain).connect(audioContext.destination);
  osc.start();
  osc.stop(audioContext.currentTime + 0.25);
}

function formatTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
}

let timerHandle = null;
let phases = [];
let phaseIndex = 0;
let phaseEnd = 0;

function startPhase() {
  if (phaseIndex >= phases.length) {
    stopTimer("Time is up");
    beep();
    return;
  }
  const [label, seconds] = phases[phaseIndex];
  timerPhase.textContent = label + " (" + (phaseIndex + 1) + " of " + phases.length + ")";
  phaseEnd = performance.now() + seconds * 1000;
  beep();
  tick();
}

function tick() {
  const left = (phaseEnd - performance.now()) / 1000;
  timerClock.textContent = formatTime(left);
  if (left <= 0) {
    phaseIndex += 1;
    startPhase();
  }
}

function stopTimer(message) {
  clearInterval(timerHandle);
  timerHandle = null;
  timerPhase.textContent = message;
  timerClock.textContent = "0:00";
}

document.getElementById("timer-start").addEventListener("click", () => {
  clearInterval(timerHandle);
  phases = TASKS[timerTask.value][1];
  phaseIndex = 0;
  startPhase();
  timerHandle = setInterval(tick, 200);
});
document.getElementById("timer-skip").addEventListener("click", () => {
  if (timerHandle) {
    phaseIndex += 1;
    startPhase();
  }
});
document.getElementById("timer-stop").addEventListener("click", () => stopTimer("Stopped"));

// Word counter -------------------------------------------------------------

const LIMITS = {
  swt: { min: 5, max: 75, minutes: 10, oneSentence: true },
  we: { min: 200, max: 300, minutes: 20, oneSentence: false },
  sst: { min: 50, max: 70, minutes: 10, oneSentence: false },
};
const counterTask = document.getElementById("counter-task");
const counterText = document.getElementById("counter-text");
const counterResult = document.getElementById("counter-result");
const counterClock = document.getElementById("counter-clock");

function words(text) {
  return text.trim().split(/\s+/).filter(Boolean);
}

function updateCounter() {
  const limit = LIMITS[counterTask.value];
  const text = counterText.value.trim();
  const count = words(text).length;
  const problems = [];
  if (count < limit.min || count > limit.max) {
    problems.push("needs " + limit.min + "–" + limit.max + " words");
  }
  if (limit.oneSentence && text) {
    // Sentence ends: . ! ? followed by space or end of text.
    const ends = (text.match(/[.!?](\s|$)/g) || []).length;
    if (ends !== 1 || !/[.!?]$/.test(text)) {
      problems.push("must be exactly one sentence ending in a full stop");
    }
  }
  counterResult.innerHTML = "";
  const strong = document.createElement("span");
  strong.textContent = count + " words";
  counterResult.append(strong, " — ");
  const status = document.createElement("span");
  status.className = problems.length ? "status-bad" : "status-good";
  status.textContent = problems.length ? "✗ " + problems.join("; ") : "✓ within limits";
  counterResult.append(status);
}
counterText.addEventListener("input", updateCounter);
counterTask.addEventListener("change", updateCounter);
updateCounter();

let writingHandle = null;
document.getElementById("counter-timer").addEventListener("click", (event) => {
  clearInterval(writingHandle);
  const end = performance.now() + LIMITS[counterTask.value].minutes * 60000;
  event.target.textContent = "Restart writing timer";
  const update = () => {
    const left = (end - performance.now()) / 1000;
    counterClock.textContent = formatTime(left);
    if (left <= 0) {
      clearInterval(writingHandle);
      counterClock.textContent = "Time is up";
      beep();
    }
  };
  update();
  writingHandle = setInterval(update, 500);
});

// Dictation checker --------------------------------------------------------

const wfdRef = document.getElementById("wfd-ref");
const wfdAnswer = document.getElementById("wfd-answer");
const wfdVoice = document.getElementById("wfd-voice");
const wfdResult = document.getElementById("wfd-result");

function loadVoices() {
  const voices = speechSynthesis.getVoices().filter((v) => v.lang.startsWith("en"));
  wfdVoice.innerHTML = "";
  voices.forEach((v, i) => wfdVoice.add(new Option(v.name + " (" + v.lang + ")", i)));
  return voices;
}
let englishVoices = loadVoices();
speechSynthesis.addEventListener("voiceschanged", () => { englishVoices = loadVoices(); });

document.getElementById("wfd-play").addEventListener("click", () => {
  speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(wfdRef.value);
  utterance.voice = englishVoices[wfdVoice.value] || null;
  utterance.rate = Number(document.getElementById("wfd-rate").value);
  speechSynthesis.speak(utterance);
  wfdAnswer.focus();
});

document.getElementById("wfd-hide").addEventListener("click", (event) => {
  const hidden = wfdRef.type === "password";
  wfdRef.type = hidden ? "text" : "password";
  event.target.textContent = hidden ? "Hide sentence" : "Show sentence";
});

function normalise(word) {
  return word.toLowerCase().replace(/^[^a-z0-9']+|[^a-z0-9']+$/g, "");
}

document.getElementById("wfd-check").addEventListener("click", () => {
  const reference = words(wfdRef.value);
  const remaining = {};
  words(wfdAnswer.value).map(normalise).forEach((w) => {
    remaining[w] = (remaining[w] || 0) + 1;
  });
  let score = 0;
  const line = document.createElement("p");
  reference.forEach((word, i) => {
    const key = normalise(word);
    const span = document.createElement("span");
    span.textContent = word;
    if (remaining[key]) {
      remaining[key] -= 1;
      score += 1;
    } else {
      span.className = "missing";
    }
    line.append(span, i < reference.length - 1 ? " " : "");
  });
  const extra = Object.entries(remaining).filter(([, n]) => n > 0).map(([w]) => w);
  wfdResult.innerHTML = "";
  const summary = document.createElement("p");
  summary.innerHTML = "<strong>" + score + " / " + reference.length + "</strong> words correct";
  wfdResult.append(summary, line);
  if (extra.length) {
    const note = document.createElement("p");
    note.className = "small";
    note.textContent = "Not in the reference (check spelling): " + extra.join(", ");
    wfdResult.append(note);
  }
  wfdRef.type = "text";
  document.getElementById("wfd-hide").textContent = "Hide sentence";
});
