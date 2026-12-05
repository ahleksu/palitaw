"use client";

import { createContext, useContext, useEffect, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import type { Lang } from "@/lib/types";

export const LANGS: { id: Lang; label: string }[] = [
  { id: "fil", label: "Filipino" },
  { id: "en", label: "English" },
  { id: "ceb", label: "Cebuano" },
  { id: "ilo", label: "Ilocano" },
  { id: "hil", label: "Hiligaynon" },
  { id: "war", label: "Waray" },
  { id: "bik", label: "Bikol" },
];

type Copy = {
  speak: string;
  listening: string;
  browse: string;
  compare: string;
  ask: string;
  send: string;
  read: string;
  original: string;
  aiNote: string;
  machine: string;
  notLaw: string;
  proposals: string;
  back: string;
  obligations: string;
  rights: string;
  voiceFail: string;
  stop: string;
  translating: string;
  notice: string;
  jasper: { key: "J" | "A" | "S" | "P" | "E" | "R"; q: string }[];
};

const COPY: Record<Lang, Copy> = {
  fil: {
    speak: "Pindutin at magsalita",
    listening: "Nakikinig. Pindutin para tumigil.",
    browse: "Tingnan ang mga panukala",
    compare: "Ikumpara ang mga panukala",
    ask: "Itanong ang tungkol sa panukalang AI",
    send: "Ipadala",
    read: "Basahin nang malakas",
    original: "Tingnan ang orihinal",
    aiNote: "Buod ng AI. Suriin sa orihinal.",
    machine: "Isinalin ng makina",
    notLaw: "Panukala pa lang ito. Hindi pa batas. Hindi ito legal advice.",
    proposals: "Mga panukala",
    back: "Bumalik",
    obligations: "Dapat gawin",
    rights: "Karapatan ko",
    voiceFail: "Hindi gumana ang boses. Puwede pa ring mag-type, at basahin nang malakas ang sagot.",
    stop: "Ihinto ang boses",
    translating: "Isinasalin...",
    notice: "Naka-off muna ang voice at AI chat. May tanong? Sumulat sa",
    jasper: [
      { key: "J", q: "Saan at kanino ito sasaklaw?" },
      { key: "A", q: "Sino ang may-akda at ano ang layunin?" },
      { key: "S", q: "Anong klaseng AI ang sakop?" },
      { key: "P", q: "Ano ang parusa?" },
      { key: "E", q: "Sino ang magpapatupad?" },
      { key: "R", q: "Ano ang dapat gawin, at ano ang karapatan ko?" },
    ],
  },
  en: {
    speak: "Tap and speak",
    listening: "Listening. Tap to stop.",
    browse: "See the bills",
    compare: "Compare the bills",
    ask: "Ask about an AI bill",
    send: "Send",
    read: "Read aloud",
    original: "See the original",
    aiNote: "AI summary. Check the original.",
    machine: "Machine translated",
    notLaw: "This is still a bill. It is not law yet. This is not legal advice.",
    proposals: "Bills",
    back: "Back",
    obligations: "What must be done",
    rights: "My rights",
    voiceFail: "Voice did not start. You can still type, and read the answer aloud.",
    stop: "Stop audio",
    translating: "Translating...",
    notice: "Voice and AI chat are off for now. Questions? Write on",
    jasper: [
      { key: "J", q: "Where and who does it cover?" },
      { key: "A", q: "Who wrote it and what is the aim?" },
      { key: "S", q: "What kind of AI does it cover?" },
      { key: "P", q: "What is the penalty?" },
      { key: "E", q: "Who will enforce it?" },
      { key: "R", q: "What must be done, and what are my rights?" },
    ],
  },
  ceb: {
    speak: "Pindota ug sulti",
    listening: "Gapaminaw. Pindota aron mohunong.",
    browse: "Tan-awa ang mga balaodnon",
    compare: "Itandi ang mga balaodnon",
    ask: "Pangutana bahin sa balaodnon sa AI",
    send: "Ipadala",
    read: "Basaha og kusog",
    original: "Tan-awa ang orihinal",
    aiNote: "Sumaryo sa AI. Susiha ang orihinal.",
    machine: "Gihubad sa makina",
    notLaw: "Balaodnon pa kini. Dili pa balaod. Dili kini legal advice.",
    proposals: "Mga balaodnon",
    back: "Balik",
    obligations: "Angay buhaton",
    rights: "Akong katungod",
    voiceFail: "Wala mogana ang tingog. Puwede gihapon mag-type, ug basahon og kusog ang tubag.",
    stop: "Hunonga ang tingog",
    translating: "Ginahubad...",
    notice: "Gipalong sa karon ang voice ug AI chat. Naay pangutana? Pagsulat sa",
    jasper: [
      { key: "J", q: "Asa ug kinsa ang sakop niini?" },
      { key: "A", q: "Kinsa ang naghimo ug unsa ang tumong?" },
      { key: "S", q: "Unsa nga klase sa AI ang sakop?" },
      { key: "P", q: "Unsa ang silot?" },
      { key: "E", q: "Kinsa ang mopatuman?" },
      { key: "R", q: "Unsa ang angay buhaton, ug unsa ang akong katungod?" },
    ],
  },
  ilo: {
    speak: "Piduten ken agsao",
    listening: "Agdengngeg. Piduten tapno agsardeng.",
    browse: "Kitaen dagiti panukala",
    compare: "Idilig dagiti panukala",
    ask: "Saludsuden maipapan iti panukala ti AI",
    send: "Ipatulod",
    read: "Basaen a napigsa",
    original: "Kitaen ti orihinal",
    aiNote: "Pakabuklan ti AI. Kitaen ti orihinal.",
    machine: "Impatarus ti makina",
    notLaw: "Panukala pay laeng daytoy. Saan pay a linteg. Saan a legal advice daytoy.",
    proposals: "Dagiti panukala",
    back: "Agsubli",
    obligations: "Rumbeng nga aramiden",
    rights: "Karbengak",
    voiceFail: "Saan a nagrugi ti timek. Mabalin latta ti ag-type, ken basaen a napigsa ti sungbat.",
    stop: "Isardeng ti timek",
    translating: "Maiyulog...",
    notice: "Naiddep pay ti voice ken AI chat. Adda saludsodmo? Agsurat iti",
    jasper: [
      { key: "J", q: "Sadino ken sino ti saklawna?" },
      { key: "A", q: "Sino ti nangisurat ken ania ti panggepna?" },
      { key: "S", q: "Ania a kita ti AI ti saklawna?" },
      { key: "P", q: "Ania ti dusa?" },
      { key: "E", q: "Sino ti mangipatungpal?" },
      { key: "R", q: "Ania ti rumbeng nga aramiden, ken ania ti karbengak?" },
    ],
  },
  hil: {
    speak: "Pinduta kag magsiling",
    listening: "Nagapamati. Pinduta agod mag-untat.",
    browse: "Tan-awa ang mga panukala",
    compare: "Ikompara ang mga panukala",
    ask: "Pamangkot parte sa panukala sa AI",
    send: "Ipadala",
    read: "Basaha sing mabaskog",
    original: "Tan-awa ang orihinal",
    aiNote: "Sumaryo sang AI. Tan-awa ang orihinal.",
    machine: "Ginbadbad sang makina",
    notLaw: "Panukala pa ini. Wala pa ini balaod. Indi ini legal advice.",
    proposals: "Mga panukala",
    back: "Balik",
    obligations: "Dapat himuon",
    rights: "Akon kinamatarung",
    voiceFail: "Wala nagsugod ang tingog. Sarang gihapon mag-type, kag basahon sing mabaskog ang sabat.",
    stop: "Untata ang tingog",
    translating: "Ginahubad...",
    notice: "Ginpatay anay ang voice kag AI chat. May pamangkot ka? Magsulat sa",
    jasper: [
      { key: "J", q: "Diin kag sin-o ang nasakupan?" },
      { key: "A", q: "Sin-o ang nagsulat kag ano ang tuyo?" },
      { key: "S", q: "Ano nga klase sang AI ang nasakupan?" },
      { key: "P", q: "Ano ang silot?" },
      { key: "E", q: "Sin-o ang magapatuman?" },
      { key: "R", q: "Ano ang dapat himuon, kag ano ang akon kinamatarung?" },
    ],
  },
  war: {
    speak: "Pinduta ngan igsumat",
    listening: "Nangangarit. Pinduta basi umundang.",
    browse: "Kitaa an mga panukala",
    compare: "Igkumpara an mga panukala",
    ask: "Pakiana parte han panukala ha AI",
    send: "Ipadara",
    read: "Basaha hin kusog",
    original: "Kitaa an orihinal",
    aiNote: "Sumaryo han AI. Kitaa an orihinal.",
    machine: "Ginhubad han makina",
    notLaw: "Panukala pa la ini. Diri pa balaod. Diri ini legal advice.",
    proposals: "Mga panukala",
    back: "Balik",
    obligations: "Angay buhaton",
    rights: "Akon katungod",
    voiceFail: "Waray tumikang an tingog. Puwede pa mag-type, ngan basahon hin kusog an baton.",
    stop: "Pundoha an tingog",
    translating: "Ginhuhubad...",
    notice: "Gin-off anay an voice ngan AI chat. May pakiana ka? Pagsurat ha",
    jasper: [
      { key: "J", q: "Hain ngan hin-o an nasakupan?" },
      { key: "A", q: "Hin-o an nagsurat ngan ano an katuyoan?" },
      { key: "S", q: "Ano nga klase han AI an nasakupan?" },
      { key: "P", q: "Ano an silot?" },
      { key: "E", q: "Hin-o an magpapatuman?" },
      { key: "R", q: "Ano an angay buhaton, ngan ano an akon katungod?" },
    ],
  },
  bik: {
    speak: "Pindoton asin magsabi",
    listening: "Nagdadangog. Pindoton tangani magpondo.",
    browse: "Hilingon an mga panukala",
    compare: "Ikompara an mga panukala",
    ask: "Maghapot manungod sa panukala sa AI",
    send: "Ipadara",
    read: "Basahon nin kusog",
    original: "Hilingon an orihinal",
    aiNote: "Sumaryo kan AI. Hilingon an orihinal.",
    machine: "Trinadusir kan makina",
    notLaw: "Panukala pa ini. Bakong ley pa. Bakong legal advice ini.",
    proposals: "Mga panukala",
    back: "Balik",
    obligations: "Dapat gibohon",
    rights: "Sakong karapatan",
    voiceFail: "Dai nagpoon an tingog. Puwede pa mag-type, asin basahon nin kusog an simbag.",
    stop: "Pundoha an tingog",
    translating: "Pigtatradusir...",
    notice: "Pinaraong muna an voice asin AI chat. May hapot ka? Magsurat sa",
    jasper: [
      { key: "J", q: "Sain asin sisay an sakop?" },
      { key: "A", q: "Sisay an nagsurat asin ano an katuyuhan?" },
      { key: "S", q: "Anong klase nin AI an sakop?" },
      { key: "P", q: "Ano an padusa?" },
      { key: "E", q: "Sisay an magpapatupad?" },
      { key: "R", q: "Ano an dapat gibohon, asin ano an sakong karapatan?" },
    ],
  },
};

const LanguageContext = createContext<{
  lang: Lang;
  setLang: (lang: Lang) => void;
  copy: Copy;
}>({
  lang: "fil",
  setLang: () => undefined,
  copy: COPY.fil,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("fil");
  const pathname = usePathname();

  // Leaving a page or closing the tab stops Read aloud.
  useEffect(() => stopSpeaking(), [pathname]);
  useEffect(() => {
    window.addEventListener("pagehide", stopSpeaking);
    return () => window.removeEventListener("pagehide", stopSpeaking);
  }, []);

  useEffect(() => {
    const saved = window.localStorage.getItem("palitaw-lang") as Lang | null;
    if (saved && COPY[saved]) setLangState(saved);
  }, []);

  function setLang(next: Lang) {
    setLangState(next);
    window.localStorage.setItem("palitaw-lang", next);
  }

  return (
    <LanguageContext.Provider value={{ lang, setLang, copy: COPY[lang] }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLang() {
  return useContext(LanguageContext);
}

let playing: HTMLAudioElement | null = null;
let speakId = 0;
// loading: the Grok voice is being fetched. playing: audio is coming out of the speaker.
export type SpeakState = "idle" | "loading" | "playing";
let speaking: SpeakState = "idle";
const listeners = new Set<() => void>();

function setSpeaking(next: SpeakState) {
  speaking = next;
  listeners.forEach((listener) => listener());
}

export function useSpeaking() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    () => speaking,
    () => "idle" as SpeakState,
  );
}

export function stopSpeaking() {
  speakId += 1;
  playing?.pause();
  playing = null;
  if (typeof window !== "undefined") window.speechSynthesis?.cancel();
  setSpeaking("idle");
}

// Server voice first (Gemini, then Grok), because phones rarely have a Cebuano, Ilocano, Hiligaynon, Waray, or Bikol voice.
// If a server voice fails to load or play, the device voice reads the rest of the answer.
// Long answers can go in parts, and the next part loads while one plays.
export async function speakText(text: string, lang: Lang) {
  if (typeof window === "undefined") return;
  stopSpeaking();
  const id = ++speakId;
  setSpeaking("loading");
  const parts = splitForSpeech(text);
  const load = (part: string) =>
    fetch("/api/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: part, lang }),
    }).then((response) => (response.ok ? response.blob() : Promise.reject(new Error(String(response.status)))));
  let next = load(parts[0]);
  for (let index = 0; index < parts.length; index += 1) {
    let blob: Blob;
    try {
      blob = await next;
    } catch {
      if (id !== speakId) return;
      return speakWithPhone(parts.slice(index).join(" "), lang);
    }
    if (id !== speakId) return;
    if (index + 1 < parts.length) {
      next = load(parts[index + 1]);
      next.catch(() => undefined);
    }
    const url = URL.createObjectURL(blob);
    const audio = new Audio(url);
    playing = audio;
    const played = await new Promise<boolean>((resolve) => {
      audio.onended = () => resolve(true);
      audio.onpause = () => resolve(true);
      audio.onerror = () => resolve(false);
      audio.play().then(
        () => {
          if (id === speakId) setSpeaking("playing");
        },
        () => resolve(false),
      );
    });
    URL.revokeObjectURL(url);
    if (id !== speakId) return;
    if (!played) return speakWithPhone(parts.slice(index).join(" "), lang);
  }
  playing = null;
  setSpeaking("idle");
}

// A short first part lets the voice start sooner, and later parts load while it plays.
// This needs Gemini billing: the free tier allows only 3 voice requests a minute per model.
const FIRST_SPEECH_PART = 160;
const MAX_SPEECH_PART = 400;

function splitForSpeech(text: string) {
  const sentences = text.replace(/\s+/g, " ").match(/[^.!?]+[.!?]*/g) ?? [text];
  const parts: string[] = [];
  let current = "";
  for (const sentence of sentences) {
    const limit = parts.length ? MAX_SPEECH_PART : FIRST_SPEECH_PART;
    if (current && (current + sentence).length > limit) {
      parts.push(current.trim());
      current = "";
    }
    current += sentence;
  }
  if (current.trim()) parts.push(current.trim());
  return parts.length ? parts : [text];
}

// Devices almost never have a regional voice, and a Filipino voice reads them far better than an English one.
const PHONE_VOICES: Record<Lang, string[]> = {
  fil: ["fil", "tl"],
  en: ["en-ph", "en"],
  ceb: ["ceb", "fil", "tl"],
  ilo: ["ilo", "fil", "tl"],
  hil: ["hil", "fil", "tl"],
  war: ["war", "fil", "tl"],
  bik: ["bik", "fil", "tl"],
};

export function pickPhoneVoice(voices: { lang: string }[], lang: Lang) {
  for (const code of PHONE_VOICES[lang]) {
    const voice = voices.find((item) => item.lang.toLowerCase().replace("_", "-").startsWith(code));
    if (voice) return voice;
  }
  return null;
}

function speakWithPhone(text: string, lang: Lang) {
  if (!window.speechSynthesis) return setSpeaking("idle");
  const utterance = new SpeechSynthesisUtterance(text);
  const voice = pickPhoneVoice(window.speechSynthesis.getVoices(), lang);
  if (voice) utterance.voice = voice as SpeechSynthesisVoice;
  utterance.lang = voice?.lang ?? (lang === "en" ? "en-PH" : "fil-PH");
  utterance.rate = 0.95;
  utterance.onstart = () => setSpeaking("playing");
  utterance.onend = () => setSpeaking("idle");
  utterance.onerror = () => setSpeaking("idle");
  window.speechSynthesis.speak(utterance);
}

export function OffNotice() {
  const { copy } = useLang();
  return (
    <p role="note" className="border-b border-border bg-accent px-4 py-2 text-center text-sm text-accent-foreground">
      {copy.notice}{" "}
      <a className="font-medium underline" href="https://github.com/ahleksu/palitaw/issues">
        GitHub
      </a>
      .
    </p>
  );
}
