"use client";

import Link from "next/link";
import { createContext, useContext, useEffect, useId, useRef, useState } from "react";
import { ArrowUp, Loader2, MessageCircle, Mic, RotateCcw, Square, Volume2, VolumeX, X } from "lucide-react";
import { Masthead } from "./Chrome";
import { LANGS, speakText, stopSpeaking, useLang, useSpeaking } from "./Language";
import { PalitawMark } from "./PalitawMark";
import { citedBills, plainText, RichText } from "./RichText";
import { personas, talkCopy } from "./talk-copy";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { startRecording, type Recording } from "@/lib/voice";
import { cn } from "@/lib/utils";

export type TalkBill = { bill_no: string; slug: string; short_title: string };
type Turn = { role: "user" | "assistant"; content: string };
// Tap to talk: connecting (opening the mic), listening, hearing (speech detected), transcribing.
type VoicePhase = "connecting" | "listening" | "hearing" | "transcribing";
type VoiceState = "idle" | VoicePhase;

const TalkContext = createContext<{ ask: (text: string) => void }>({ ask: () => undefined });

// Lets a bill card start a conversation in the shared chat panel.
export function useTalk() {
  return useContext(TalkContext);
}

export function TalkShell({ bills, children }: { bills: TalkBill[]; children: React.ReactNode }) {
  const { copy, lang } = useLang();
  const ui = talkCopy(lang);
  const langLabel = LANGS.find((item) => item.id === lang)?.label ?? "Filipino";
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [voice, setVoice] = useState<VoiceState>("idle");
  const [note, setNote] = useState("");
  // Phones show the chat as a full-screen sheet; wide screens always show it beside the page.
  const [sheetOpen, setSheetOpen] = useState(false);
  const [reading, setReading] = useState<number | null>(null);
  const [level, setLevel] = useState(0);
  // Mute: when off, voice answers are not read aloud.
  const [voiceOn, setVoiceOn] = useState(true);
  const voiceOnRef = useRef(true);
  const recordingRef = useRef<Recording | null>(null);
  // Each recording gets a number so late events from an ended one are ignored.
  const sessionRef = useRef(0);
  const endRef = useRef<HTMLDivElement>(null);
  const speaking = useSpeaking();

  // Leaving the talk pages closes the mic.
  useEffect(() => () => recordingRef.current?.cancel(), []);
  useEffect(() => {
    if (speaking === "idle") setReading(null);
  }, [speaking]);
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end", behavior: "smooth" });
  }, [turns, busy, voice]);

  function stopVoice() {
    sessionRef.current += 1;
    recordingRef.current?.cancel();
    recordingRef.current = null;
    setVoice("idle");
    setLevel(0);
  }

  function toggleVoiceOn() {
    voiceOnRef.current = !voiceOnRef.current;
    setVoiceOn(voiceOnRef.current);
    if (!voiceOnRef.current) stopSpeaking();
  }

  function newChat() {
    stopSpeaking();
    stopVoice();
    setTurns([]);
    setNote("");
  }

  async function send(text: string): Promise<{ answer: string; index: number } | null> {
    const content = text.trim();
    if (!content || busy) return null;
    const next = [...turns, { role: "user" as const, content }];
    setTurns(next);
    setDraft("");
    setBusy(true);
    setNote("");
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next, lang }),
      });
      const data = (await response.json()) as { answer?: string };
      const answer = data.answer || copy.voiceFail;
      setTurns([...next, { role: "assistant", content: answer }]);
      return { answer, index: next.length };
    } catch {
      setTurns([...next, { role: "assistant", content: copy.voiceFail }]);
      return null;
    } finally {
      setBusy(false);
    }
  }

  function ask(text: string) {
    setSheetOpen(true);
    void send(text);
  }

  async function toggleMic() {
    if (voice === "listening" || voice === "hearing") return void finishRecording(sessionRef.current);
    if (voice !== "idle") return stopVoice();
    setNote("");
    setSheetOpen(true);
    // The mic only opens when Palitaw is quiet, so its voice is never recorded as a question.
    stopSpeaking();
    setVoice("connecting");
    const session = ++sessionRef.current;
    const live = () => sessionRef.current === session;
    try {
      const recording = await startRecording(
        (value) => live() && setLevel(value),
        () => live() && setVoice("hearing"),
        () => live() && void finishRecording(session),
      );
      if (!live()) return recording.cancel();
      recordingRef.current = recording;
      setVoice("listening");
    } catch (error) {
      if (!live()) return;
      stopVoice();
      setNote(micProblem(error));
    }
  }

  // Tell people what to do: in-app browsers (WhatsApp, Messenger) have no mic, and a denied permission stays denied until changed.
  function micProblem(error: unknown) {
    const name = error instanceof DOMException ? error.name : "";
    if (!navigator.mediaDevices?.getUserMedia) return ui.micUnsupported;
    // Chrome says "Permission denied by system" when the computer, not the site setting, blocks the mic.
    if (name === "NotAllowedError" && /system/i.test((error as DOMException).message)) return ui.micSystem;
    if (name === "NotAllowedError" || name === "SecurityError") return ui.micBlocked;
    if (name === "NotFoundError" || name === "OverconstrainedError") return ui.micMissing;
    if (name === "NotReadableError" || name === "AbortError") return ui.micBusy;
    // The error name lets us tell causes apart from a screenshot.
    const detail = error instanceof Error ? error.name || error.message : String(error);
    return `${copy.voiceFail} (${detail.slice(0, 60)})`;
  }

  // Stop recording, turn the speech into text, ask Palitaw, then read the answer aloud.
  async function finishRecording(session: number) {
    const recording = recordingRef.current;
    if (session !== sessionRef.current || !recording) return;
    recordingRef.current = null;
    const wav = recording.finish();
    setLevel(0);
    if (!wav) {
      setVoice("idle");
      setNote(ui.noSpeech);
      return;
    }
    setVoice("transcribing");
    let text = "";
    try {
      const response = await fetch(`/api/transcribe?lang=${lang}`, { method: "POST", headers: { "Content-Type": "audio/wav" }, body: wav });
      const data = (await response.json()) as { text?: string };
      if (!response.ok) throw new Error(String(response.status));
      text = data.text?.trim() ?? "";
    } catch {
      if (session === sessionRef.current) {
        setVoice("idle");
        setNote(copy.voiceFail);
      }
      return;
    }
    if (session !== sessionRef.current) return;
    setVoice("idle");
    if (!text) return setNote(ui.noSpeech);
    const result = await send(text);
    if (result && voiceOnRef.current && session === sessionRef.current) {
      setReading(result.index);
      void speakText(plainText(result.answer), lang);
    }
  }

  function readAloud(index: number, text: string) {
    if (reading === index && speaking !== "idle") {
      stopSpeaking();
      return;
    }
    setReading(index);
    void speakText(plainText(text), lang);
  }

  // Shown wherever audio is loading or playing, including Read aloud on a bill page.
  const playback =
    speaking !== "idle" ? (
      <div className="mx-3 mb-2 flex items-center gap-3 rounded-xl border border-[#d5deee] bg-white px-3 py-2" role="status">
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#e8f0fe] text-[#0b4fd9]">
          {speaking === "loading" ? <Loader2 className="size-4 animate-spin" /> : <Equalizer />}
        </span>
        <p className="flex-1 text-[0.9rem]">{speaking === "loading" ? ui.preparing : ui.readingAloud}</p>
        <Button variant="outline" className="h-10" onClick={stopSpeaking}>
          <Square /> {copy.stop}
        </Button>
      </div>
    ) : null;

  const composer = (
    <Composer
      draft={draft}
      setDraft={setDraft}
      onSend={() => (sheetOpen ? void send(draft) : ask(draft))}
      busy={busy}
      voice={voice}
      level={level}
      onMic={() => void toggleMic()}
      labels={{ ask: copy.ask, send: copy.send, speak: copy.speak, listening: copy.listening }}
    />
  );

  return (
    <TalkContext.Provider value={{ ask }}>
      <div className="flex h-dvh flex-col bg-white">
        <Masthead />
        <div className="flex min-h-0 flex-1">
          {/* relative: screen-reader-only labels are absolute, and without it they stretch the window below the layout. */}
          <main className="relative min-w-0 flex-1 overflow-y-auto">
            <div className="mx-auto max-w-5xl px-4 pb-10 pt-6">{children}</div>
          </main>

          <aside
            aria-label={ui.panel}
            className={cn(
              "flex-col bg-[#f6f8fc] lg:static lg:z-auto lg:flex lg:w-[440px] lg:shrink-0 lg:border-l lg:border-[#d5deee]",
              sheetOpen ? "fixed inset-0 z-50 flex" : "hidden",
            )}
          >
            <div className="flex items-center gap-3 border-b border-[#d5deee] bg-white px-4 py-3">
              <PalitawMark size={36} />
              <div className="min-w-0 flex-1">
                <p className="font-[family-name:var(--font-display)] text-[1.05rem] font-semibold leading-tight">Palitaw AI</p>
                <p className="text-[0.8rem] text-[#3d4d66]">
                  {ui.answersIn} {langLabel}
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon-lg"
                className={cn("size-11", !voiceOn && "text-[#3d4d66]")}
                aria-pressed={voiceOn}
                aria-label={ui.voiceOn}
                title={ui.voiceOn}
                onClick={toggleVoiceOn}
              >
                {voiceOn ? <Volume2 /> : <VolumeX />}
              </Button>
              {turns.length ? (
                <Button variant="ghost" className="h-10 text-[0.85rem]" onClick={newChat}>
                  <RotateCcw /> {ui.newChat}
                </Button>
              ) : null}
              <Button variant="ghost" size="icon-lg" className="size-11 lg:hidden" aria-label={ui.close} onClick={() => setSheetOpen(false)}>
                <X />
              </Button>
            </div>

            <div className="relative min-h-0 flex-1 overflow-y-auto px-4 py-4" aria-live="polite">
              {turns.length === 0 && voice === "idle" ? (
                <div className="space-y-4">
                  <p className="leading-relaxed text-[#3d4d66]">{ui.intro}</p>
                  <p className="text-[0.85rem] font-medium">{ui.tryThese}</p>
                  <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                    {personas(lang).map((item) => (
                      <button
                        key={item.who}
                        type="button"
                        className="flex min-h-11 flex-col gap-1 rounded-xl border border-[#d5deee] bg-white px-4 py-3 text-left transition hover:border-[#0b4fd9] hover:shadow-sm"
                        onClick={() => ask(item.q)}
                      >
                        <span className="flex items-center gap-2 text-[0.8rem] font-semibold text-[#0b4fd9]">
                          <MessageCircle className="size-4" /> {item.who}
                        </span>
                        <span className="text-[0.9rem] leading-snug text-[#0c1b33]">{item.q}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}

              <ol className="space-y-4">
                {turns.map((turn, index) =>
                  turn.role === "user" ? (
                    <li key={index} className="flex justify-end">
                      <p className="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-md bg-[#0c1b33] px-4 py-2.5 text-[0.95rem] text-white">
                        {turn.content}
                      </p>
                    </li>
                  ) : (
                    <li key={index} className="flex gap-2">
                      <span className="mt-1 shrink-0">
                        <PalitawMark size={28} />
                      </span>
                      <div className="min-w-0 max-w-[90%] rounded-2xl rounded-tl-md border border-[#d5deee] bg-white px-4 py-3 text-[0.95rem]">
                        <RichText text={turn.content} />
                        <Citations bills={citedBills(turn.content, bills)} label={ui.cited} onOpen={() => setSheetOpen(false)} />
                        <Button
                          variant="ghost"
                          className="-ml-2 mt-2 h-10 text-[0.85rem] text-[#0b4fd9]"
                          aria-pressed={reading === index && speaking !== "idle"}
                          onClick={() => readAloud(index, turn.content)}
                        >
                          {reading !== index || speaking === "idle" ? (
                            <>
                              <Volume2 /> {copy.read}
                            </>
                          ) : speaking === "loading" ? (
                            <>
                              <Loader2 className="animate-spin" /> {ui.preparing}
                            </>
                          ) : (
                            <>
                              <Equalizer /> {copy.stop}
                            </>
                          )}
                        </Button>
                      </div>
                    </li>
                  ),
                )}
              </ol>

              {busy ? (
                <div className="mt-4 flex items-center gap-2" role="status">
                  <PalitawMark size={28} />
                  <p className="flex items-center gap-3 rounded-2xl rounded-tl-md border border-[#d5deee] bg-white px-4 py-3 text-[0.9rem] text-[#3d4d66]">
                    <Dots /> {ui.thinking}
                  </p>
                </div>
              ) : null}
              <div ref={endRef} />
            </div>

            {voice !== "idle" ? (
              <VoiceBanner
                voice={voice}
                level={level}
                labels={{
                  connecting: ui.connecting,
                  listening: ui.listeningNow,
                  hearing: ui.hearing,
                  transcribing: ui.transcribing,
                  end: ui.endVoice,
                  send: copy.send,
                }}
                onEnd={stopVoice}
                onSend={() => void finishRecording(sessionRef.current)}
              />
            ) : null}
            {playback}
            {note ? (
              <p role="alert" className="mx-4 mb-2 text-[0.9rem] text-[#3d4d66]">
                {note}
              </p>
            ) : null}
            {composer}
          </aside>
        </div>

        {!sheetOpen ? (
          <div className="border-t border-[#d5deee] bg-white pt-2 lg:hidden">
            {playback}
            {turns.length ? (
              <Button variant="ghost" className="h-11 w-full rounded-none border-b border-[#d5deee] text-[#0b4fd9]" onClick={() => setSheetOpen(true)}>
                <MessageCircle /> {ui.resume} ({turns.length})
              </Button>
            ) : null}
            {composer}
          </div>
        ) : null}
      </div>
    </TalkContext.Provider>
  );
}

function Citations({ bills, label, onOpen }: { bills: TalkBill[]; label: string; onOpen: () => void }) {
  if (!bills.length) return null;
  return (
    <div className="mt-3 flex flex-wrap items-center gap-1.5">
      <span className="text-[0.75rem] text-[#3d4d66]">{label}:</span>
      {bills.map((bill) => (
        <Link
          key={bill.bill_no}
          href={`/bills/${bill.slug}`}
          onClick={onOpen}
          title={bill.short_title}
          className="inline-flex min-h-8 items-center rounded-full border border-[#0b4fd9]/30 bg-[#e8f0fe] px-2.5 font-[family-name:var(--font-mono)] text-[0.75rem] text-[#0b4fd9] no-underline hover:bg-[#d6e4fd]"
        >
          {bill.bill_no}
        </Link>
      ))}
    </div>
  );
}

function Composer({
  draft,
  setDraft,
  onSend,
  busy,
  voice,
  level,
  onMic,
  labels,
}: {
  draft: string;
  setDraft: (value: string) => void;
  onSend: () => void;
  busy: boolean;
  voice: VoiceState;
  level: number;
  onMic: () => void;
  labels: { ask: string; send: string; speak: string; listening: string };
}) {
  const id = useId();
  return (
    <form
      className="flex items-end gap-2 border-t border-[#d5deee] bg-white p-3"
      onSubmit={(event) => {
        event.preventDefault();
        onSend();
      }}
    >
      <label className="sr-only" htmlFor={id}>
        {labels.ask}
      </label>
      <Textarea
        id={id}
        rows={1}
        value={draft}
        placeholder={labels.ask}
        className="max-h-40 min-h-12 flex-1 resize-none rounded-2xl bg-white px-4 py-3 text-[1rem] md:text-[1rem]"
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            onSend();
          }
        }}
      />
      <Button
        type="button"
        className={cn("relative size-12 shrink-0 rounded-full", voice !== "idle" && "bg-[#0c1b33] hover:bg-[#0c1b33]/90")}
        aria-pressed={voice !== "idle"}
        disabled={busy && voice === "idle"}
        aria-label={voice !== "idle" ? labels.listening : labels.speak}
        onClick={onMic}
      >
        {voice === "listening" || voice === "hearing" ? (
          <span className="absolute inset-0 rounded-full motion-safe:animate-pulse" style={{ boxShadow: `0 0 0 ${3 + level * 10}px rgb(11 79 217 / 0.25)` }} />
        ) : null}
        {voice === "connecting" ? <Loader2 className="size-5 animate-spin" /> : voice !== "idle" ? <Square className="size-5" /> : <Mic className="size-5" />}
      </Button>
      <Button
        type="submit"
        variant="outline"
        className="size-12 shrink-0 rounded-full"
        disabled={busy || !draft.trim()}
        aria-label={labels.send}
      >
        <ArrowUp className="size-5" />
      </Button>
    </form>
  );
}

function Equalizer() {
  return (
    <span className="palitaw-eq inline-flex h-4 items-end gap-[3px]" aria-hidden="true">
      <span className="h-full w-[3px] rounded-full bg-current" />
      <span className="h-full w-[3px] rounded-full bg-current" />
      <span className="h-full w-[3px] rounded-full bg-current" />
      <span className="h-full w-[3px] rounded-full bg-current" />
    </span>
  );
}

function Dots() {
  return (
    <span className="palitaw-dots inline-flex gap-1" aria-hidden="true">
      <span className="size-1.5 rounded-full bg-[#0b4fd9]" />
      <span className="size-1.5 rounded-full bg-[#0b4fd9]" />
      <span className="size-1.5 rounded-full bg-[#0b4fd9]" />
    </span>
  );
}

// Live mic level: five bars that follow the loudness of the user's voice.
function LevelBars({ level }: { level: number }) {
  const shape = [0.5, 0.8, 1, 0.8, 0.5];
  return (
    <span className="inline-flex h-5 items-center gap-[3px]" aria-hidden="true">
      {shape.map((weight, index) => (
        <span
          key={index}
          className="w-[3px] rounded-full bg-[#0b4fd9] transition-[height] duration-100"
          style={{ height: `${Math.max(15, Math.min(100, level * weight * 140))}%` }}
        />
      ))}
    </span>
  );
}

function VoiceBanner({
  voice,
  level,
  labels,
  onEnd,
  onSend,
}: {
  voice: VoicePhase;
  level: number;
  labels: Record<VoicePhase | "end" | "send", string>;
  onEnd: () => void;
  onSend: () => void;
}) {
  const userTurn = voice === "listening" || voice === "hearing";
  return (
    <div className="mx-3 mb-2 flex items-center gap-3 rounded-xl border border-[#0b4fd9]/30 bg-[#e8f0fe] px-3 py-2.5" role="status">
      <span className="relative grid size-10 shrink-0 place-items-center rounded-full bg-[#0b4fd9] text-white">
        {voice === "hearing" ? <span className="absolute inset-0 rounded-full bg-[#0b4fd9]/40 motion-safe:animate-ping" /> : null}
        {voice === "connecting" ? (
          <Loader2 className="size-4 animate-spin" />
        ) : voice === "transcribing" ? (
          <span className="palitaw-dots inline-flex gap-0.5" aria-hidden="true">
            <span className="size-1.5 rounded-full bg-white" />
            <span className="size-1.5 rounded-full bg-white" />
            <span className="size-1.5 rounded-full bg-white" />
          </span>
        ) : (
          <Mic className="relative size-4" />
        )}
      </span>
      <p className="flex-1 text-[0.9rem] font-medium">{labels[voice]}</p>
      {userTurn ? <LevelBars level={level} /> : null}
      {userTurn ? (
        <Button className="h-10" onClick={onSend}>
          <ArrowUp /> {labels.send}
        </Button>
      ) : (
        <Button variant="outline" className="h-10 bg-white" onClick={onEnd}>
          <Square /> {labels.end}
        </Button>
      )}
    </div>
  );
}
