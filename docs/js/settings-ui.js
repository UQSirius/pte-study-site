import { settings, saveSettings, englishVoices, voicesReady, speak, h } from "./engine.js";

// Voice, speed and microphone options shared by the practice and mock pages.
export function settingsForm() {
  const voice = h("select");
  const fill = () => {
    voice.replaceChildren(...englishVoices().map((v) =>
      h("option", { value: v.name, selected: v.name === settings.voice }, `${v.name} (${v.lang})`)));
  };
  voicesReady().then(fill);
  speechSynthesis.addEventListener("voiceschanged", fill);
  voice.onchange = () => { settings.voice = voice.value; saveSettings(); };

  const rate = h("select", {}, [["0.9", "Slower"], ["1", "Normal"], ["1.1", "Faster"]].map(([v, label]) =>
    h("option", { value: v, selected: Number(v) === settings.rate }, label)));
  rate.onchange = () => { settings.rate = Number(rate.value); saveSettings(); };

  const autoClose = h("input", { type: "checkbox", checked: settings.autoClose });
  autoClose.onchange = () => { settings.autoClose = autoClose.checked; saveSettings(); };

  return h("div", {},
    h("div", { class: "row" },
      h("label", {}, "Voice", voice),
      h("label", {}, "Speed", rate),
      h("button", { type: "button", onclick: () => speak([{ text: "This is how the recordings will sound." }]) }, "Test voice")),
    h("div", { class: "row" },
      h("label", { class: "choice" }, autoClose, h("span", {}, "Close the microphone after 3 seconds of silence, as in the real test"))),
    h("p", { class: "small" }, "Recordings use your browser's own voices, which differ between devices. Group discussions use a different voice for each speaker when your device has several English voices."));
}
