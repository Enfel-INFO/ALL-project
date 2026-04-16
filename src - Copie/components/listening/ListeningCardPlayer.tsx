"use client";
// src/components/listening/ListeningCardPlayer.tsx

import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Pause, RotateCcw, Eye, EyeOff, Loader2, ChevronDown } from "lucide-react";
import { ListeningCard } from "@/types/listeningCards";

interface Props { card: ListeningCard; }

const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 2];

export function ListeningCardPlayer({ card }: Props) {
  const audioRef      = useRef<HTMLAudioElement>(null);
  const progressRef   = useRef<HTMLDivElement>(null);
  const speedBtnRef   = useRef<HTMLButtonElement>(null);
  const shouldPlayRef = useRef(false);

  const [playing,     setPlaying]     = useState(false);
  const [isLoading,   setIsLoading]   = useState(false);
  const [audioUrl,    setAudioUrl]    = useState<string | null>(card.audio_url ?? null);
  const [provider,    setProvider]    = useState<string | null>(null);
  const [progress,    setProgress]    = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration,    setDuration]    = useState(0);
  const [speed,       setSpeed]       = useState(1);
  const [speedOpen,   setSpeedOpen]   = useState(false);
  const [dropdownPos, setDropdownPos] = useState({ top: 0, right: 0 });
  const [showTx,      setShowTx]      = useState(false);
  const [selected,    setSelected]    = useState<string | null>(null);
  const [showAns,     setShowAns]     = useState(false);
  const [clicked,     setClicked]     = useState<Set<string>>(new Set());
  const [notes,       setNotes]       = useState<Record<string, string>>({});
  const [answers,     setAnswers]     = useState<Record<string, string>>({});

  const stageColors: Record<number, string> = { 1: "#6366f1", 2: "#06b6d4", 3: "#a855f7", 4: "#f43f5e" };
  const stageColor = stageColors[card.card_stage] ?? "#6366f1";
  const isCorrect  = selected === card.correct_answer;
  const hasAudio   = !!(audioUrl || card.tts_text || card.transcript);

  const fmt = (s: number) => {
    if (!isFinite(s)) return "0:00";
    return `${Math.floor(s / 60)}:${Math.floor(s % 60).toString().padStart(2, "0")}`;
  };

  // ── Audio event listeners ─────────────────────────────────────────────
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const onTime = () => {
      setCurrentTime(audio.currentTime);
      setProgress(audio.duration ? (audio.currentTime / audio.duration) * 100 : 0);
    };
    const onMeta  = () => setDuration(audio.duration);
    const onEnd   = () => setPlaying(false);
    const onWait  = () => setIsLoading(true);
    const onCan   = () => setIsLoading(false);
    audio.addEventListener("timeupdate",     onTime);
    audio.addEventListener("loadedmetadata", onMeta);
    audio.addEventListener("ended",          onEnd);
    audio.addEventListener("waiting",        onWait);
    audio.addEventListener("canplay",        onCan);
    return () => {
      audio.removeEventListener("timeupdate",     onTime);
      audio.removeEventListener("loadedmetadata", onMeta);
      audio.removeEventListener("ended",          onEnd);
      audio.removeEventListener("waiting",        onWait);
      audio.removeEventListener("canplay",        onCan);
    };
  }, [audioUrl]);

  // ── Speed dropdown outside click ──────────────────────────────────────
  useEffect(() => {
    if (!speedOpen) return;
    const handler = (e: MouseEvent) => {
      if (!(e.target as Node)?.isConnected) return;
      const root = speedBtnRef.current?.closest("[data-speed-root]");
      if (!root?.contains(e.target as Node)) setSpeedOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [speedOpen]);

  // ── Safe play ─────────────────────────────────────────────────────────
  const safePlay = useCallback(async (audio: HTMLAudioElement) => {
    try { await audio.play(); setPlaying(true); }
    catch (e: any) { if (e?.name !== "AbortError") console.warn("play failed", e); }
  }, []);

  // ── Browser TTS fallback ──────────────────────────────────────────────
  const speakWithBrowser = useCallback(() => {
    const text = card.tts_text || card.transcript;
    if (!text) return;
    setProvider("webspeech");
    setIsLoading(false);
    const u = new SpeechSynthesisUtterance(text);
    u.rate = 0.9;
    const voices = speechSynthesis.getVoices();
    const v = voices.find(v => v.lang === "en-US" && v.name.includes("Google"))
           || voices.find(v => v.lang === "en-US") || voices[0];
    if (v) u.voice = v;
    u.onend = () => setPlaying(false);
    speechSynthesis.speak(u);
    setPlaying(true);
  }, [card.tts_text, card.transcript]);

  // ── Generate TTS ──────────────────────────────────────────────────────
  const generateTTS = useCallback(async () => {
    const text = card.tts_text || card.transcript;
    if (!text) return;
    setIsLoading(true);
    shouldPlayRef.current = true;
    try {
      const res  = await fetch("/api/listening-cards/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, cardId: card.id, voice: "en-US-GuyNeural" }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.message);
      if (data.provider === "webspeech") { speakWithBrowser(); return; }
      setProvider(data.provider);
      setAudioUrl(data.audioUrl);
    } catch { speakWithBrowser(); }
  }, [card.tts_text, card.transcript, card.id, speakWithBrowser]);

  // ── Play after TTS generates audioUrl ────────────────────────────────
  useEffect(() => {
    if (!shouldPlayRef.current || !audioUrl || !audioRef.current) return;
    shouldPlayRef.current = false;
    setIsLoading(false);
    const audio = audioRef.current;
    audio.src   = audioUrl;
    const onReady = () => {
      audio.removeEventListener("canplaythrough", onReady);
      safePlay(audio);
    };
    audio.addEventListener("canplaythrough", onReady);
    audio.load();
    return () => audio.removeEventListener("canplaythrough", onReady);
  }, [audioUrl, safePlay]);

  // ── Cleanup ───────────────────────────────────────────────────────────
  useEffect(() => {
    return () => {
      speechSynthesis.cancel();
      if (audioRef.current) { audioRef.current.pause(); audioRef.current.src = ""; }
    };
  }, []);

  // ── Toggle play ───────────────────────────────────────────────────────
  const togglePlay = async () => {
    if (speechSynthesis.speaking) { speechSynthesis.cancel(); setPlaying(false); return; }
    if (playing) { audioRef.current?.pause(); setPlaying(false); return; }
    if (audioUrl) {
      if (audioRef.current) { audioRef.current.src = audioUrl; await safePlay(audioRef.current); }
    } else { await generateTTS(); }
  };

  // ── Seek ──────────────────────────────────────────────────────────────
  const seek = (e: React.MouseEvent<HTMLDivElement>) => {
    const audio = audioRef.current;
    const bar   = progressRef.current;
    if (!audio || !bar || !audio.duration) return;
    const rect  = bar.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    audio.currentTime = ratio * audio.duration;
    setProgress(ratio * 100);
  };

  // ── Restart ───────────────────────────────────────────────────────────
  const restart = () => {
    speechSynthesis.cancel();
    setPlaying(false);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setProgress(0);
      setCurrentTime(0);
    }
  };

  // ── Speed ─────────────────────────────────────────────────────────────
  const openSpeed = () => {
    if (speedBtnRef.current) {
      const rect = speedBtnRef.current.getBoundingClientRect();
      setDropdownPos({
        top:   rect.top - (SPEEDS.length * 38 + 8),
        right: window.innerWidth - rect.right,
      });
    }
    setSpeedOpen(o => !o);
  };

  const applySpeed = (s: number) => {
    setSpeed(s);
    setSpeedOpen(false);
    if (audioRef.current) audioRef.current.playbackRate = s;
  };

  return (
    <>
      {/* ── Speed dropdown — rendered at document level ── */}
      <AnimatePresence>
        {speedOpen && (
          <>
            <div onClick={() => setSpeedOpen(false)}
              style={{ position: "fixed", inset: 0, zIndex: 999 }} />
            <motion.div
              initial={{ opacity: 0, y: 6, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 6, scale: 0.95 }}
              transition={{ duration: 0.15 }}
              className="glass-x"
              style={{
                position: "fixed",
                top: dropdownPos.top,
                right: dropdownPos.right,
                zIndex: 1000, borderRadius: 14,
                minWidth: 100, padding: "4px 0", overflow: "hidden",
              }}>
              {SPEEDS.map(s => (
                <button key={s} onClick={() => applySpeed(s)}
                  style={{
                    width: "100%", padding: "9px 18px",
                    background: speed === s ? "rgba(99,102,241,0.2)" : "transparent",
                    border: "none", cursor: "pointer",
                    fontSize: 13, fontWeight: speed === s ? 700 : 400,
                    color: speed === s ? "#818cf8" : "var(--txt-2)",
                    textAlign: "left", display: "block", transition: "background 0.1s",
                  }}
                  onMouseEnter={e => { if (speed !== s) (e.currentTarget).style.background = "var(--gl-fill-md)"; }}
                  onMouseLeave={e => { if (speed !== s) (e.currentTarget).style.background = "transparent"; }}>
                  {s}x
                </button>
              ))}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <div className="glass" style={{ borderRadius: 20, overflow: "visible" }}>

        {/* ── Header ── */}
        <div style={{
          display: "flex", alignItems: "center", gap: 12,
          padding: "14px 20px",
          borderBottom: "1px solid var(--gl-stroke)",
          background: "var(--gl-fill)",
          borderRadius: "20px 20px 0 0",
        }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10, flexShrink: 0,
            background: `${stageColor}22`, border: `1px solid ${stageColor}44`,
            display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16,
          }}>🎧</div>
          <div style={{ flex: 1 }}>
            <div style={{ display: "flex", gap: 6, marginBottom: 4, flexWrap: "wrap" }}>
              <span style={{
                fontSize: 10, fontWeight: 700, padding: "2px 8px", borderRadius: 99,
                background: `${stageColor}22`, border: `1px solid ${stageColor}44`, color: stageColor,
              }}>Stage {card.card_stage}</span>
              <span style={{
                fontSize: 10, fontWeight: 700, padding: "2px 8px", borderRadius: 99,
                background: "var(--gl-fill-md)", border: "1px solid var(--gl-stroke)", color: "var(--txt-3)",
              }}>Card {String(card.card_type).padStart(2, "0")}</span>
            </div>
            <p style={{ fontSize: 13, fontWeight: 700, color: "var(--txt)", margin: 0 }}>{card.title}</p>
          </div>
        </div>

        {/* ── Body ── */}
        <div style={{ padding: "20px" }}>

          {/* ── Pre-teach words ── */}
          {card.pre_teach_words && card.pre_teach_words.length > 0 && (
            <div className="glass" style={{ borderRadius: 14, padding: "14px 16px", marginBottom: 16 }}>
              <p style={{ fontSize: 10, fontWeight: 700, color: "var(--txt-3)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 10 }}>
                Vocabulary to Know First
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {card.pre_teach_words.map((pw, i) => (
                  <span key={i} style={{
                    padding: "6px 12px", borderRadius: 20, fontSize: 13,
                    background: "var(--gl-fill-md)", border: "1px solid var(--gl-stroke)",
                  }}>
                    <strong style={{ color: "var(--txt)" }}>{pw.word}</strong>
                    <span style={{ color: "var(--txt-3)" }}> — {pw.definition}</span>
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* ── Layers ── */}
          {card.layers && card.layers.filter(Boolean).length > 0 && (
            <div style={{ marginBottom: 16, display: "flex", flexDirection: "column", gap: 8 }}>
              {card.layers.filter(Boolean).map((layer, i) => (
                <motion.div key={i} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  style={{
                    padding: "12px 16px", borderRadius: 12,
                    background: "var(--gl-fill)", border: "1px solid var(--gl-stroke)",
                    borderLeftColor: stageColor, borderLeftWidth: 3,
                  }}>
                  <p style={{ fontSize: 10, color: "var(--txt-3)", marginBottom: 4, fontWeight: 700 }}>Layer {i + 1}</p>
                  <p style={{ fontSize: 13, color: "var(--txt)", margin: 0 }}>{layer}</p>
                </motion.div>
              ))}
            </div>
          )}

          {/* ── Audio Player ── */}
          {hasAudio && (
            <div style={{
              borderRadius: 16, marginBottom: 16,
              background: "var(--gl-fill-md)",
              border: `1px solid ${stageColor}33`,
              padding: "16px 18px",
            }}>
              <audio ref={audioRef} onError={() => speakWithBrowser()} />

              {/* Controls row */}
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>

                {/* Play/Pause */}
                <motion.button whileTap={{ scale: 0.92 }} onClick={togglePlay}
                  disabled={isLoading} className="btn-primary"
                  style={{ width: 44, height: 44, borderRadius: "50%", padding: 0, flexShrink: 0 }}>
                  {isLoading
                    ? <Loader2 style={{ width: 16, height: 16 }} className="animate-spin" />
                    : playing
                    ? <Pause   style={{ width: 16, height: 16 }} />
                    : <Play    style={{ width: 16, height: 16, marginLeft: 2 }} />}
                </motion.button>

                {/* Restart */}
                <button onClick={restart} className="btn-glass"
                  style={{ width: 32, height: 32, padding: 0, borderRadius: "50%", flexShrink: 0,
                    display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <RotateCcw style={{ width: 12, height: 12 }} />
                </button>

                {/* Current time */}
                <span style={{ fontSize: 11, color: "var(--txt-3)", flexShrink: 0, fontVariantNumeric: "tabular-nums" }}>
                  {fmt(currentTime)}
                </span>

                {/* Seek bar */}
                <div ref={progressRef} onClick={seek}
                  style={{
                    flex: 1, height: 5,
                    background: "var(--gl-fill-md)",
                    border: "1px solid var(--gl-stroke)",
                    borderRadius: 99, cursor: "pointer", position: "relative",
                  }}>
                  <div style={{
                    height: "100%", width: `${progress}%`,
                    background: `linear-gradient(90deg, ${stageColor}, ${stageColor}aa)`,
                    borderRadius: 99, transition: "width 0.1s linear",
                    position: "relative",
                  }}>
                    <div style={{
                      position: "absolute", right: -5, top: "50%",
                      transform: "translateY(-50%)",
                      width: 11, height: 11, borderRadius: "50%",
                      background: "#fff",
                      boxShadow: `0 0 8px ${stageColor}99`,
                      opacity: progress > 0 ? 1 : 0,
                      transition: "opacity 0.2s",
                    }} />
                  </div>
                </div>

                {/* Duration */}
                <span style={{ fontSize: 11, color: "var(--txt-3)", flexShrink: 0, fontVariantNumeric: "tabular-nums" }}>
                  {fmt(duration)}
                </span>

                {/* Speed picker */}
                <div data-speed-root style={{ position: "relative", flexShrink: 0 }}>
                  <button ref={speedBtnRef} onClick={openSpeed} className="btn-glass"
                    style={{
                      height: 28, padding: "0 10px", borderRadius: 8,
                      fontSize: 11, fontWeight: 700, gap: 3,
                      display: "flex", alignItems: "center",
                      color: speed !== 1 ? stageColor : "var(--txt-2)",
                    }}>
                    {speed}x
                    <ChevronDown style={{
                      width: 10, height: 10,
                      transform: speedOpen ? "rotate(180deg)" : "none",
                      transition: "transform 0.2s",
                    }} />
                  </button>
                </div>
              </div>

              {/* Waveform visualization */}
              <div style={{ display: "flex", alignItems: "center", gap: 3, height: 28, justifyContent: "center" }}>
                {Array.from({ length: 32 }).map((_, i) => {
                  const baseH  = Math.max(4, 4 + Math.sin(i * 0.8) * 9 + Math.cos(i * 1.4) * 5);
                  const filled = (i / 32 * 100) < progress;
                  return (
                    <div key={i} style={{
                      width: 3, borderRadius: 99, flexShrink: 0,
                      height: playing ? undefined : `${baseH}px`,
                      background: filled ? stageColor : "var(--gl-stroke)",
                      animationName: playing ? "lcpWave" : "none",
                      animationDuration: `${0.4 + (i % 5) * 0.1}s`,
                      animationDelay: `${(i % 7) * 0.07}s`,
                      animationTimingFunction: "ease-in-out",
                      animationIterationCount: "infinite",
                      animationDirection: "alternate",
                      transition: "background 0.15s",
                    } as React.CSSProperties} />
                  );
                })}
              </div>
              <style>{`@keyframes lcpWave { from { height: 4px; } to { height: 24px; } }`}</style>

              {/* Provider label */}
              <p style={{ fontSize: 10, color: "var(--txt-3)", marginTop: 10, marginBottom: 0, textAlign: "center" }}>
                {isLoading
                  ? "⏳ Generating voice…"
                  : provider === "edge-tts" ? "🎙 Edge Neural Voice"
                  : provider === "webspeech" ? "🌐 Browser Voice"
                  : audioUrl ? "🎵 Pre-recorded"
                  : "🎙 Click play to generate voice"}
              </p>
            </div>
          )}

          {/* ── Word bank ── */}
          {card.word_bank && card.word_bank.length > 0 && (
            <div style={{ marginBottom: 16 }}>
              <p style={{ fontSize: 11, fontWeight: 700, color: "var(--txt-3)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 10 }}>
                Click each word as you hear it
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {card.word_bank.map(word => (
                  <motion.button key={word} whileTap={{ scale: 0.94 }}
                    onClick={() => setClicked(prev => {
                      const next = new Set(prev);
                      next.has(word) ? next.delete(word) : next.add(word);
                      return next;
                    })}
                    style={{
                      padding: "6px 14px", borderRadius: 20, fontSize: 13, cursor: "pointer",
                      background: clicked.has(word) ? "rgba(52,211,153,0.15)" : "var(--gl-fill)",
                      border: clicked.has(word) ? "1.5px solid #34d399" : "1px solid var(--gl-stroke)",
                      color: clicked.has(word) ? "#34d399" : "var(--txt)",
                      transition: "all 0.15s",
                    }}>
                    {word} {clicked.has(word) && "✓"}
                  </motion.button>
                ))}
              </div>
            </div>
          )}

          {/* ── Multiple choice ── */}
          {card.options && card.options.length > 0 && (
            <div style={{ marginBottom: 16 }}>
              <p style={{ fontSize: 11, fontWeight: 700, color: "var(--txt-3)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 10 }}>
                Select your answer
              </p>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {card.options.map(opt => {
                  const chosen  = selected === opt.id;
                  const correct = showAns && opt.id === card.correct_answer;
                  const wrong   = showAns && chosen && !correct;
                  return (
                    <motion.button key={opt.id} whileTap={{ scale: 0.98 }}
                      onClick={() => { setSelected(opt.id); setShowAns(false); }}
                      style={{
                        padding: "11px 16px", borderRadius: 12, textAlign: "left",
                        cursor: "pointer", fontSize: 13, fontWeight: chosen ? 600 : 400,
                        background: correct ? "rgba(52,211,153,0.1)" : wrong ? "rgba(248,113,113,0.1)" : chosen ? `${stageColor}18` : "var(--gl-fill)",
                        border: correct ? "1.5px solid #34d399" : wrong ? "1.5px solid #f87171" : chosen ? `1.5px solid ${stageColor}` : "1px solid var(--gl-stroke)",
                        color: correct ? "#34d399" : wrong ? "#f87171" : "var(--txt)",
                        transition: "all 0.15s",
                      }}>
                      {opt.text}
                    </motion.button>
                  );
                })}
              </div>
              {selected && !showAns && (
                <button onClick={() => setShowAns(true)} className="btn-glass"
                  style={{ marginTop: 10, padding: "8px 20px", fontSize: 13 }}>
                  Check Answer
                </button>
              )}
              {showAns && (
                <p style={{ marginTop: 10, fontSize: 13, color: isCorrect ? "#34d399" : "#f87171" }}>
                  {isCorrect ? "✓ Correct!" : `✗ Correct answer: ${card.options.find(o => o.id === card.correct_answer)?.text}`}
                </p>
              )}
            </div>
          )}

          {/* ── Note template ── */}
          {card.note_template && Object.keys(card.note_template).length > 0 && (
            <div style={{ marginBottom: 16 }}>
              <p style={{ fontSize: 11, fontWeight: 700, color: "var(--txt-3)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 10 }}>
                Fill in while listening
              </p>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 10 }}>
                {Object.keys(card.note_template).map(key => (
                  <div key={key}>
                    <label style={{ fontSize: 11, fontWeight: 600, color: "var(--txt-3)", display: "block", marginBottom: 4, textTransform: "capitalize" }}>
                      {key.replace(/([A-Z])/g, " $1")}
                    </label>
                    <input value={notes[key] ?? ""} onChange={e => setNotes(n => ({ ...n, [key]: e.target.value }))}
                      placeholder={`Your ${key}…`}
                      style={{
                        width: "100%", boxSizing: "border-box", padding: "9px 12px",
                        borderRadius: 8, fontSize: 13, outline: "none",
                        background: "var(--gl-fill)", border: "1px solid var(--gl-stroke)",
                        color: "var(--txt)",
                      }} />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── Comprehension questions ── */}
          {card.questions && card.questions.length > 0 && (
            <div style={{ marginBottom: 16 }}>
              <p style={{ fontSize: 11, fontWeight: 700, color: "var(--txt-3)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 10 }}>
                Comprehension
              </p>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {card.questions.map((q, i) => (
                  <div key={q.id} className="glass" style={{ borderRadius: 12, padding: "14px 16px" }}>
                    <p style={{ fontSize: 13, color: "var(--txt-2)", marginBottom: 10 }}>
                      <span style={{ color: stageColor, fontWeight: 700, marginRight: 6 }}>{i + 1}.</span>
                      {q.question}
                    </p>
                    <input value={answers[q.id] ?? ""} onChange={e => setAnswers(a => ({ ...a, [q.id]: e.target.value }))}
                      placeholder="Your answer…"
                      style={{
                        width: "100%", boxSizing: "border-box", padding: "9px 12px",
                        borderRadius: 8, fontSize: 13, outline: "none",
                        background: "var(--gl-fill)", border: "1px solid var(--gl-stroke)",
                        color: "var(--txt)",
                      }} />
                    {q.answer && answers[q.id] && (
                      <p style={{ fontSize: 11, color: "var(--txt-3)", marginTop: 8 }}>
                        Model: {q.answer}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── Transcript ── */}
          {card.transcript && (
            <div>
              <button onClick={() => setShowTx(v => !v)} className="btn-glass"
                style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 16px", fontSize: 13 }}>
                {showTx ? <EyeOff style={{ width: 14, height: 14 }} /> : <Eye style={{ width: 14, height: 14 }} />}
                {showTx ? "Hide Transcript" : "Show Transcript"}
              </button>
              <AnimatePresence>
                {showTx && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }} style={{ overflow: "hidden" }}>
                    <div className="glass" style={{ marginTop: 10, padding: "14px 16px", borderRadius: 12 }}>
                      <p style={{ fontSize: 10, fontWeight: 700, color: "var(--txt-3)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>
                        Transcript
                      </p>
                      <p style={{ fontSize: 13, color: "var(--txt-2)", lineHeight: 1.7, margin: 0 }}>
                        {card.transcript}
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

        </div>
      </div>
    </>
  );
}