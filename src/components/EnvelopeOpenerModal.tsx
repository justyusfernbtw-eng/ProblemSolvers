import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, RotateCcw, Send, ChevronDown, ChevronUp, ArrowRight } from "lucide-react";
import { CorrespondenceThread, TeamReplyMessage } from "../types/letters";
import { SPECIALISTS } from "../data/specialists";
import { formatTurkishDate, formatTurkishDateTime } from "../utils/storage";
import { WaxSeal } from "./WaxSeal";

interface EnvelopeOpenerModalProps {
  thread: CorrespondenceThread;
  onClose: () => void;
  onMarkOpened: (threadId: string) => void;
  onSendFollowUp: (threadId: string, body: string) => Promise<boolean>;
}

type Stage =
  | "sealed"
  | "cracking"
  | "flap-opening"
  | "letter-rising"
  | "unfolding"
  | "reading";

export const EnvelopeOpenerModal: React.FC<EnvelopeOpenerModalProps> = ({
  thread,
  onClose,
  onMarkOpened,
  onSendFollowUp,
}) => {
  const [stage, setStage] = useState<Stage>(
    thread.envelopeState === "sealed" ? "sealed" : "reading"
  );
  const [showThreadHistory, setShowThreadHistory] = useState(false);
  const [showFollowUpBox, setShowFollowUpBox] = useState(false);
  const [followUpText, setFollowUpText] = useState("");
  const [isSendingFollowUp, setIsSendingFollowUp] = useState(false);
  const [followUpError, setFollowUpError] = useState<string | null>(null);
  const [portraitFailed, setPortraitFailed] = useState(false);

  const timersRef = useRef<number[]>([]);
  const specialist = SPECIALISTS[thread.assignedSpecialist];

  const teamMessages = thread.messages.filter(
    (m): m is TeamReplyMessage => m.kind === "team"
  );
  const latestReply = teamMessages[teamMessages.length - 1];

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      clearTimers();
    };
  }, [onClose]);

  const startOpeningRitual = () => {
    if (stage !== "sealed") return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      setStage("reading");
      onMarkOpened(thread.id);
      return;
    }

    clearTimers();
    setStage("cracking");

    timersRef.current.push(
      window.setTimeout(() => setStage("flap-opening"), 460),
      window.setTimeout(() => setStage("letter-rising"), 1140),
      window.setTimeout(() => setStage("unfolding"), 1920),
      window.setTimeout(() => {
        setStage("reading");
        onMarkOpened(thread.id);
      }, 2350)
    );
  };

  const replayRitual = () => {
    clearTimers();
    setStage("sealed");
  };

  const handleFollowUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFollowUpError(null);
    if (followUpText.trim().length < 12) {
      setFollowUpError(
        "Devam mektubunuzun biraz daha açıklayıcı olması için en az birkaç cümle yazın."
      );
      return;
    }

    setIsSendingFollowUp(true);
    const ok = await onSendFollowUp(thread.id, followUpText.trim());
    setIsSendingFollowUp(false);

    if (ok) {
      setFollowUpText("");
      setShowFollowUpBox(false);
      setStage("sealed");
    } else {
      setFollowUpError("Mektup gönderilirken bir aksaklık oldu. Lütfen tekrar deneyin.");
    }
  };

  const isFlapOpen =
    stage === "flap-opening" || stage === "letter-rising" || stage === "unfolding";

  return (
    <div
      className="fixed inset-0 z-50 bg-[#181411]/85 backdrop-blur-xs overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={`Mektup: ${thread.subject}`}
    >
      <div className="min-h-full px-4 py-6 sm:py-10 flex flex-col items-center">
        {/* Top bar inside modal */}
        <div className="w-full max-w-3xl flex items-center justify-between mb-6 text-[#F7F4EE]">
          <div className="flex items-center gap-2 text-xs font-mono tabular-nums text-[#E6DFD1]">
            <span>{thread.parcelCode}</span>
            <span aria-hidden="true">·</span>
            <span>{formatTurkishDate(thread.updatedAt)}</span>
          </div>

          <div className="flex items-center gap-4">
            {stage === "reading" && (
              <button
                type="button"
                onClick={replayRitual}
                className="inline-flex items-center gap-1.5 text-xs text-[#E6DFD1] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Zarfı Tekrar Aç
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Kapat"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#1C1917] bg-[#F7F4EE] hover:bg-white rounded-md transition-colors cursor-pointer whitespace-nowrap"
            >
              <X className="w-4 h-4" />
              Masadan Kalk
            </button>
          </div>
        </div>

        {/* Stage 0–4: Physical 3D Layered Envelope Ritual */}
        <AnimatePresence mode="wait">
          {stage !== "reading" ? (
            <motion.div
              key="envelope-stage"
              initial={{ opacity: 0, y: 18, scale: 0.97 }}
              animate={
                stage === "unfolding"
                  ? { opacity: 0, y: 110, scale: 0.94 }
                  : isFlapOpen
                    ? { opacity: 1, y: 72, scale: 1 }
                    : { opacity: 1, y: 0, scale: 1 }
              }
              exit={{ opacity: 0, y: 110, scale: 0.95 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="w-full max-w-[540px] my-auto pt-28 sm:pt-32 pb-16"
            >
              {/* 3D Perspective Stage */}
              <div className="relative w-full aspect-[1.52/1] perspective-1200 select-none">
                {/* LAYER 1 (z-10): Envelope Back Wall & Vintage Striped Interior Lining */}
                <div
                  className="absolute inset-0 z-10 rounded-md border border-[#BFB39B] shadow-[0_28px_70px_rgba(0,0,0,0.55)] overflow-hidden"
                  style={{
                    backgroundColor: "#E0D6C1",
                    backgroundImage:
                      "repeating-linear-gradient(-45deg, rgba(120, 53, 15, 0.045) 0px, rgba(120, 53, 15, 0.045) 2px, transparent 2px, transparent 10px)",
                  }}
                />

                {/* LAYER 2 (z-20): Folded Parchment Letter Inside the Pocket */}
                <motion.div
                  initial={{ y: 34, opacity: 0.98, scale: 0.97 }}
                  animate={
                    stage === "letter-rising"
                      ? { y: -150, opacity: 1, scale: 1 }
                      : stage === "unfolding"
                        ? { y: -185, opacity: 0, scale: 1.03 }
                        : { y: 34, opacity: 0.98, scale: 0.97 }
                  }
                  transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-x-6 top-6 bottom-5 z-20 paper-texture rounded-sm border border-[#D4CBB8] shadow-[0_-4px_18px_rgba(28,25,23,0.14)] px-6 sm:px-8 pt-6 pb-8 overflow-hidden pointer-events-none"
                >
                  {/* Realistic horizontal fold crease across emerging parchment */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 top-[52%] h-px bg-gradient-to-r from-transparent via-[#B8AC96]/55 to-transparent"
                  />
                  <div className="flex items-center justify-between border-b border-[#E3DAC8] pb-2.5 mb-3">
                    <span className="font-mono text-[10px] uppercase tracking-widest text-[#78350F]">
                      {latestReply?.postmarkLocation}
                    </span>
                    <span className="font-mono text-[10px] tabular-nums text-[#78716C]">
                      {thread.parcelCode}
                    </span>
                  </div>
                  <p className="font-display text-2xl italic text-[#1C1917] mb-2">
                    {latestReply?.salutation}
                  </p>
                  <p className="text-[13px] sm:text-sm leading-relaxed text-[#44403C] line-clamp-4">
                    {latestReply?.paragraphs[0]}
                  </p>
                </motion.div>

                {/* LAYER 3 (z-30): Front Kraft Pocket (Left, Right & Bottom Folded Flaps) */}
                <div className="absolute inset-0 z-30 pointer-events-none rounded-md overflow-hidden">
                  <svg
                    viewBox="0 0 560 368"
                    preserveAspectRatio="none"
                    className="w-full h-full"
                    aria-hidden="true"
                  >
                    <defs>
                      <linearGradient id="leftPocketGrad" x1="0" y1="0" x2="1" y2="0.5">
                        <stop offset="0%" stopColor="#ECE3D0" />
                        <stop offset="100%" stopColor="#E1D6C0" />
                      </linearGradient>
                      <linearGradient id="rightPocketGrad" x1="1" y1="0" x2="0" y2="0.5">
                        <stop offset="0%" stopColor="#EAE1CE" />
                        <stop offset="100%" stopColor="#DDD2BB" />
                      </linearGradient>
                      <linearGradient id="bottomPocketGrad" x1="0.5" y1="1" x2="0.5" y2="0">
                        <stop offset="0%" stopColor="#EFE8D8" />
                        <stop offset="80%" stopColor="#E7DEC9" />
                        <stop offset="100%" stopColor="#DFD4BC" />
                      </linearGradient>
                    </defs>

                    {/* Left fold */}
                    <polygon
                      points="0,0 280,192 0,368"
                      fill="url(#leftPocketGrad)"
                      stroke="#C9BDA4"
                      strokeWidth="1.2"
                    />
                    {/* Right fold */}
                    <polygon
                      points="560,0 280,192 560,368"
                      fill="url(#rightPocketGrad)"
                      stroke="#C9BDA4"
                      strokeWidth="1.2"
                    />
                    {/* Bottom overlap pocket */}
                    <polygon
                      points="0,368 232,168 328,168 560,368"
                      fill="url(#bottomPocketGrad)"
                      stroke="#C4B89E"
                      strokeWidth="1.5"
                    />
                  </svg>

                  {/* Envelope Pocket Printed Postmark & Recipient Metadata */}
                  <div className="absolute inset-x-0 bottom-0 px-6 sm:px-8 pb-5 pt-10 flex items-end justify-between gap-4">
                    <div className="space-y-0.5 min-w-0">
                      <p className="font-mono text-[10px] uppercase tracking-widest text-[#78350F]">
                        {thread.parcelCode} · İadeli Taahhütlü
                      </p>
                      <p className="font-display text-xl sm:text-2xl font-semibold text-[#1C1917] truncate">
                        Sayın {thread.senderName}
                      </p>
                      <p className="text-xs text-[#57534E] truncate max-w-[260px]">
                        {thread.subject}
                      </p>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="inline-flex flex-col items-end border border-[#8B1E1E]/35 bg-[#FBF9F5]/65 px-2.5 py-1.5 rounded-xs">
                        <span className="font-mono text-[9px] uppercase tracking-widest text-[#8B1E1E]">
                          ProblemSolvers Posta
                        </span>
                        <span className="font-display text-sm font-semibold text-[#1C1917]">
                          {specialist.name}
                        </span>
                        <span className="text-[10px] text-[#57534E]">
                          {specialist.roleTitle}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* LAYER 4: Top Hinged Flap (z-40 while lifting 0->90deg, then z-15 behind emerging letter) */}
                <motion.div
                  initial={{ rotateX: 0, zIndex: 40 }}
                  animate={{
                    rotateX: isFlapOpen ? 176 : 0,
                    zIndex: isFlapOpen ? 15 : 40,
                  }}
                  transition={{
                    rotateX: { duration: 0.64, ease: [0.22, 1, 0.36, 1] },
                    zIndex: { delay: isFlapOpen ? 0.24 : 0, duration: 0.01 },
                  }}
                  style={{
                    transformOrigin: "top center",
                  }}
                  className="absolute inset-x-0 top-0 h-[56%] preserve-3d pointer-events-none"
                >
                  {/* Front (Outer) Flap Surface */}
                  <div
                    className="absolute inset-0"
                    style={{ backfaceVisibility: "hidden" }}
                  >
                    <svg
                      viewBox="0 0 560 206"
                      preserveAspectRatio="none"
                      className="w-full h-full drop-shadow-[0_6px_10px_rgba(28,25,23,0.16)]"
                      aria-hidden="true"
                    >
                      <defs>
                        <linearGradient id="topFlapOuter" x1="0.5" y1="0" x2="0.5" y2="1">
                          <stop offset="0%" stopColor="#EFE8D7" />
                          <stop offset="100%" stopColor="#E4DAC4" />
                        </linearGradient>
                      </defs>
                      <path
                        d="M0,0 L560,0 L294,194 Q280,204 266,194 Z"
                        fill="url(#topFlapOuter)"
                        stroke="#C4B79D"
                        strokeWidth="1.5"
                      />
                    </svg>
                  </div>

                  {/* Back (Inner Lined) Flap Surface — inverted Y coords so wide base stays welded to top hinge */}
                  <div
                    className="absolute inset-0"
                    style={{
                      backfaceVisibility: "hidden",
                      transform: "rotateX(180deg)",
                    }}
                  >
                    <svg
                      viewBox="0 0 560 206"
                      preserveAspectRatio="none"
                      className="w-full h-full"
                      aria-hidden="true"
                    >
                      <defs>
                        <pattern
                          id="innerLiningPattern"
                          width="12"
                          height="12"
                          patternUnits="userSpaceOnUse"
                          patternTransform="rotate(45)"
                        >
                          <line
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="12"
                            stroke="rgba(120, 53, 15, 0.08)"
                            strokeWidth="2"
                          />
                        </pattern>
                      </defs>
                      <path
                        d="M0,206 L560,206 L294,12 Q280,2 266,12 Z"
                        fill="#DFD4BD"
                        stroke="#C4B79D"
                        strokeWidth="1.5"
                      />
                      <path
                        d="M0,206 L560,206 L294,12 Q280,2 266,12 Z"
                        fill="url(#innerLiningPattern)"
                      />
                    </svg>
                  </div>
                </motion.div>

                {/* LAYER 5 (z-50): Interactive Crimson Wax Seal */}
                <motion.div
                  initial={{ opacity: 1, scale: 1, y: 0 }}
                  animate={
                    stage === "cracking"
                      ? { scale: [1, 1.07, 0.98], rotate: [0, -5, 3], opacity: 1 }
                      : isFlapOpen
                        ? { opacity: 0, scale: 0.78, y: 12 }
                        : { opacity: 1, scale: 1, y: 0 }
                  }
                  transition={{ duration: 0.36 }}
                  className="absolute left-1/2 top-[53%] -translate-x-1/2 -translate-y-1/2 z-50"
                >
                  <WaxSeal
                    monogram={specialist.monogram}
                    color={specialist.sealColor}
                    size="lg"
                    cracked={stage === "cracking"}
                    interactive={stage === "sealed"}
                    onClick={startOpeningRitual}
                    ariaLabel="Balmumu mührünü kır ve mektubu aç"
                  />
                </motion.div>
              </div>

              {/* Action Prompt Below Envelope */}
              <div className="mt-8 text-center">
                {stage === "sealed" ? (
                  <div className="space-y-3">
                    <p className="text-sm text-[#E6DFD1]">
                      Zarfı açmak için kırmızı balmumu mührüne dokunun.
                    </p>
                    <button
                      type="button"
                      onClick={startOpeningRitual}
                      className="px-6 py-2.5 text-sm font-medium text-[#FBF9F5] bg-[#8B1E1E] hover:bg-[#721717] rounded-md transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F7F4EE]"
                    >
                      Mührü Kır ve Mektubu Aç
                    </button>
                  </div>
                ) : (
                  <p className="text-sm text-[#E6DFD1] font-serif italic">
                    {stage === "cracking" && "Balmumu mühür kırılıyor..."}
                    {stage === "flap-opening" && "Zarf kapağı açılıyor..."}
                    {(stage === "letter-rising" || stage === "unfolding") &&
                      "Parşömen mektup çıkarılıp açılıyor..."}
                  </p>
                )}
              </div>
            </motion.div>
          ) : (
            /* Stage 5: Unfolded Archival Parchment Reading View */
            <motion.article
              key="reading-stage"
              initial={{ opacity: 0, y: 28, scaleY: 0.92 }}
              animate={{ opacity: 1, y: 0, scaleY: 1 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              style={{ transformOrigin: "top center" }}
              className="relative w-full max-w-3xl paper-texture rounded-md border border-[#D6CEBE] shadow-[0_24px_60px_rgba(0,0,0,0.45)] p-6 sm:p-12"
            >
              {/* Subtle physical horizontal fold creases from being inside the envelope */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-[33%] h-px bg-gradient-to-r from-transparent via-[#C9BEA8]/35 to-transparent"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-[66%] h-px bg-gradient-to-r from-transparent via-[#C9BEA8]/35 to-transparent"
              />

              {/* Letterhead */}
              <header className="border-b border-[#D6CEBE] pb-6 mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-full overflow-hidden border border-[#D6CEBE] bg-[#EFE9DC] shrink-0 flex items-center justify-center">
                    {!portraitFailed ? (
                      <img
                        src={specialist.imageUrl}
                        alt={specialist.name}
                        referrerPolicy="no-referrer"
                        onError={() => setPortraitFailed(true)}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="font-display text-xl font-bold text-[#78350F]">
                        {specialist.monogram}
                      </span>
                    )}
                  </div>
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-widest text-[#78350F]">
                      {latestReply?.postmarkLocation || specialist.deskLabel}
                    </p>
                    <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1C1917] mt-0.5">
                      {thread.subject}
                    </h2>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#57534E] mt-1">
                      <span>{specialist.name}</span>
                      <span aria-hidden="true">·</span>
                      <span>{specialist.roleTitle}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{thread.parcelCode}</span>
                    </div>
                  </div>
                </div>

                <div className="shrink-0 self-start sm:self-center">
                  <WaxSeal
                    monogram={specialist.monogram}
                    color={specialist.sealColor}
                    size="sm"
                  />
                </div>
              </header>

              {/* Toggle earlier correspondence if user has sent letters */}
              {thread.messages.length > 1 && (
                <div className="mb-8 border-b border-[#E6DFD1] pb-4">
                  <button
                    type="button"
                    onClick={() => setShowThreadHistory((prev) => !prev)}
                    className="inline-flex items-center gap-2 text-xs font-medium text-[#78350F] hover:text-[#1C1917] transition-colors cursor-pointer"
                  >
                    {showThreadHistory ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                    <span>
                      {showThreadHistory
                        ? "Önceki yazışmaları gizle"
                        : `Bu zincirdeki önceki mektupları gör (${thread.messages.length - 1})`}
                    </span>
                  </button>

                  {showThreadHistory && (
                    <div className="mt-4 space-y-6 pt-4 border-t border-[#E6DFD1]">
                      {thread.messages.slice(0, -1).map((msg) => (
                        <div key={msg.id} className="max-w-prose">
                          <div className="flex items-center gap-2 text-xs text-[#57534E] mb-2">
                            <span className="font-semibold text-[#1C1917]">
                              {msg.kind === "user"
                                ? `${msg.authorName} (Sizin Mektubunuz)`
                                : `${msg.specialistName} (${msg.specialistRole})`}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">
                              {formatTurkishDateTime(msg.createdAt)}
                            </span>
                          </div>
                          {msg.kind === "user" ? (
                            <p className="text-sm text-[#44403C] whitespace-pre-line leading-relaxed">
                              {msg.body}
                            </p>
                          ) : (
                            <div className="space-y-2 text-sm text-[#44403C] leading-relaxed">
                              <p className="italic">{msg.salutation}</p>
                              {msg.paragraphs.map((p, idx) => (
                                <p key={idx}>{p}</p>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Latest Solution Letter Prose */}
              {latestReply && (
                <div className="max-w-prose mx-auto">
                  <p className="font-display text-2xl italic text-[#1C1917] mb-6">
                    {latestReply.salutation}
                  </p>

                  <div className="space-y-5 text-[16px] leading-[1.8] text-[#292524]">
                    {latestReply.paragraphs.map((paragraph, index) => (
                      <p
                        key={index}
                        className={
                          index === 0
                            ? "first-letter:font-display first-letter:text-5xl first-letter:font-bold first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:leading-none first-letter:text-[#8B1E1E]"
                            : ""
                        }
                      >
                        {paragraph}
                      </p>
                    ))}
                  </div>

                  {/* Concrete Action Steps ("Masa Notu") */}
                  {latestReply.actionSteps.length > 0 && (
                    <section className="mt-10 pt-8 border-t border-[#D6CEBE]">
                      <h3 className="font-display text-xl font-semibold text-[#1C1917] mb-4">
                        Masa Notu: Önerilen Çözüm Adımları
                      </h3>
                      <ol className="space-y-3">
                        {latestReply.actionSteps.map((step, idx) => (
                          <li
                            key={idx}
                            className="flex items-start gap-3 text-[15px] leading-relaxed text-[#292524]"
                          >
                            <span className="font-mono tabular-nums text-xs font-medium text-[#8B1E1E] pt-1 shrink-0">
                              {String(idx + 1).padStart(2, "0")}.
                            </span>
                            <span>{step}</span>
                          </li>
                        ))}
                      </ol>
                    </section>
                  )}

                  {/* Signature */}
                  <footer className="mt-10 pt-6 border-t border-[#E6DFD1] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                    <div>
                      <p className="text-[15px] italic text-[#44403C]">
                        {latestReply.closing}
                      </p>
                      <p className="font-display text-2xl font-semibold italic text-[#1C1917] mt-1">
                        {latestReply.signatureTitle}
                      </p>
                    </div>
                    <p className="font-mono text-xs tabular-nums text-[#78350F]">
                      {formatTurkishDate(latestReply.createdAt)}
                    </p>
                  </footer>
                </div>
              )}

              {/* Follow-up Reply Action */}
              <div className="max-w-prose mx-auto mt-10 pt-8 border-t border-[#D6CEBE]">
                {!showFollowUpBox ? (
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <p className="text-sm text-[#57534E]">
                      Bu konuda sormak veya eklemek istediğiniz yeni bir şey var mı?
                    </p>
                    <button
                      type="button"
                      onClick={() => setShowFollowUpBox(true)}
                      className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-[#FBF9F5] bg-[#8B1E1E] hover:bg-[#721717] rounded-md transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Cevap Mektubu Yaz
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleFollowUpSubmit} className="space-y-4">
                    <div className="flex items-center justify-between">
                      <label
                        htmlFor="followup-body"
                        className="font-display text-xl font-semibold text-[#1C1917]"
                      >
                        {specialist.name} için Devam Mektubu
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setShowFollowUpBox(false);
                          setFollowUpError(null);
                        }}
                        className="text-xs text-[#57534E] hover:text-[#1C1917] cursor-pointer"
                      >
                        Vazgeç
                      </button>
                    </div>

                    <textarea
                      id="followup-body"
                      rows={5}
                      value={followUpText}
                      onChange={(e) => setFollowUpText(e.target.value)}
                      placeholder="Önceki mektuba eklemek istediklerinizi veya denedikten sonra neler hissettiğinizi yazın..."
                      className="w-full rounded-md border border-[#C9BFA9] bg-[#F7F4EE] px-4 py-3 text-[15px] leading-relaxed text-[#1C1917] placeholder:text-[#8C857B] focus:border-[#8B1E1E] focus:outline-none"
                    />

                    {followUpError && (
                      <p className="text-xs text-[#8B1E1E] font-medium">{followUpError}</p>
                    )}

                    <div className="flex items-center justify-end gap-3">
                      <button
                        type="submit"
                        disabled={isSendingFollowUp}
                        className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-[#FBF9F5] bg-[#8B1E1E] hover:bg-[#721717] disabled:opacity-60 rounded-md transition-colors cursor-pointer"
                      >
                        <Send className="w-4 h-4" />
                        {isSendingFollowUp ? "Postahaneye İletiliyor..." : "Mühürle ve Gönder"}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </motion.article>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
