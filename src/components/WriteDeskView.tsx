import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Send, AlertCircle, Star, ArrowUp, Feather, MailOpen, Sparkles } from "lucide-react";
import { RequestedSpecialist } from "../types/letters";
import { EXAMPLE_PROMPTS, HERO_DESK_IMAGE, SPECIALIST_LIST } from "../data/specialists";
import { READER_REVIEWS_ROW_1, READER_REVIEWS_ROW_2 } from "../data/reviews";
import { clearDraft, formatTurkishDate, loadDraft, saveDraft } from "../utils/storage";
import { WaxSeal } from "./WaxSeal";

interface WriteDeskViewProps {
  selectedSpecialist: RequestedSpecialist;
  onSelectSpecialist: (spec: RequestedSpecialist) => void;
  onSubmitLetter: (payload: {
    subject: string;
    senderName: string;
    letterBody: string;
    requestedSpecialist: RequestedSpecialist;
    existingThreadId?: string | null;
  }) => Promise<{ ok: boolean; error?: string; threadId?: string }>;
  isSubmitting: boolean;
  onGoToPostOffice: () => void;
  sealedCount: number;
  scrollTrigger?: number;
}

const TOPIC_NODES = [
  { label: "Kariyer Kararları", specialist: "strategist" as const, exampleIndex: 0 },
  { label: "Uyku ve Tükenmişlik", specialist: "psychologist" as const, exampleIndex: 1 },
  { label: "Yarım Kalan Planlar", specialist: "architect" as const, exampleIndex: 2 },
  { label: "İlişki Düğümleri", specialist: "psychologist" as const, exampleIndex: 1 },
];

export const WriteDeskView: React.FC<WriteDeskViewProps> = ({
  selectedSpecialist,
  onSelectSpecialist,
  onSubmitLetter,
  isSubmitting,
  onGoToPostOffice,
  sealedCount,
  scrollTrigger = 0,
}) => {
  const initialDraft = loadDraft();
  const [subject, setSubject] = useState(initialDraft.subject);
  const [senderName, setSenderName] = useState(initialDraft.senderName);
  const [letterBody, setLetterBody] = useState(initialDraft.letterBody);
  const [pendingThreadId, setPendingThreadId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [heroImgError, setHeroImgError] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);

  const deskRef = useRef<HTMLElement>(null);
  const overviewRef = useRef<HTMLElement>(null);

  useEffect(() => {
    saveDraft({ subject, senderName, letterBody });
  }, [subject, senderName, letterBody]);

  useEffect(() => {
    if (scrollTrigger > 0) {
      deskRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [scrollTrigger]);

  useEffect(() => {
    const onScroll = () => {
      setShowScrollTop(window.scrollY > 420);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollToDesk = () => {
    deskRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const scrollToOverview = () => {
    overviewRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const applyExample = (example: (typeof EXAMPLE_PROMPTS)[number]) => {
    setSubject(example.subject);
    setLetterBody(example.body);
    onSelectSpecialist(example.specialist);
    setPendingThreadId(null);
    setError(null);
    scrollToDesk();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (letterBody.trim().length < 12) {
      setError("Mektubunuz biraz kısa kaldı; derdinizi birkaç cümleyle daha açar mısınız?");
      return;
    }

    const result = await onSubmitLetter({
      subject: subject.trim() || "İsimsiz Mektup",
      senderName: senderName.trim() || "Mektup Arkadaşı",
      letterBody: letterBody.trim(),
      requestedSpecialist: selectedSpecialist,
      existingThreadId: pendingThreadId,
    });

    if (result.ok) {
      setSubject("");
      setLetterBody("");
      setPendingThreadId(null);
      clearDraft();
    } else {
      if (result.threadId) {
        setPendingThreadId(result.threadId);
      }
      if (result.error) {
        setError(result.error);
      }
    }
  };

  const todayLabel = formatTurkishDate(new Date().toISOString());

  const deskTargetText =
    selectedSpecialist === "auto"
      ? "Postahane Genel Dağıtım · En Uygun Uzmana Yönlendirilir"
      : `${SPECIALIST_LIST.find((s) => s.id === selectedSpecialist)?.name} · ${
          SPECIALIST_LIST.find((s) => s.id === selectedSpecialist)?.roleTitle
        }`;

  return (
    <div className="space-y-20 pb-8">
      {/* 1. Full-Bleed Atmospheric Warm Hero */}
      <section className="relative overflow-hidden bg-[#1D1510] text-[#FBF9F5] min-h-[100svh] flex items-center">
        {/* Background Desk Photograph */}
        {!heroImgError && (
          <img
            src={HERO_DESK_IMAGE}
            alt="Parşömen kağıt, dolma kalem ve kırmızı balmumu mührüyle nostaljik postahane yazı masası"
            referrerPolicy="no-referrer"
            onError={() => setHeroImgError(true)}
            className="absolute inset-0 w-full h-full object-cover object-center opacity-80"
          />
        )}

        {/* Warm Espresso-Mahogany Contrast Scrim */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#19120D] via-[#221711]/90 to-[#19120D]/25"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#19120D]/60 via-transparent to-[#19120D]/75"
        />

        <div className="relative z-10 max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-28 pb-16 sm:pt-32 sm:pb-20">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-2xl"
          >
            {/* Unboxed Inline Rating & Postmark Line */}
            <div className="flex flex-wrap items-center gap-2.5 text-xs sm:text-sm text-[#E6DFD1] mb-5">
              <div className="flex items-center gap-0.5 text-[#D9A15B]" aria-hidden="true">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-current" />
                ))}
              </div>
              <span className="font-mono tabular-nums font-medium text-[#FBF9F5]">4.9</span>
              <span aria-hidden="true">·</span>
              <span>İstanbul Merkez Postahanesi</span>
              <span aria-hidden="true">·</span>
              <span>Balmumu Mühürlü Yanıtlar</span>
            </div>

            {/* Display Headline with Hand-Drawn Animated Bronze Swoosh */}
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.6rem] font-semibold leading-[1.08] tracking-tight text-[#FBF9F5]">
              Derdini Kağıda Dök,
              <span className="block mt-1">Çözümün Mühürle Gelsin</span>
            </h1>

            {/* Animated Hand-Drawn Bronze Swoosh Underline */}
            <div className="w-64 sm:w-80 mt-2 mb-3">
              <svg
                viewBox="0 0 320 20"
                fill="none"
                className="w-full h-auto overflow-visible"
                aria-hidden="true"
              >
                <motion.path
                  d="M4 13 C 62 7, 130 5, 198 9 C 160 12, 132 14, 108 16 C 170 13, 244 10, 314 11"
                  stroke="#D9A15B"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 0.9, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
                />
              </svg>
            </div>

            <p className="font-display text-2xl sm:text-3xl italic text-[#E8D7BC] mb-5">
              ProblemSolvers Çözüm Postahanesi
            </p>

            <p className="text-[15px] sm:text-[16px] leading-relaxed text-[#E6DFD1] max-w-xl">
              Hızlı sohbet pencereleri yerine durup düşünebileceğiniz sıcak bir yazı masası.
              Sorununuzu mektup olarak bırakın; Mimar, Psikolog ve Stratejistten oluşan ekibimiz
              mektubunuzu okuyup size özel çözümü mühürlü zarfla göndersin.
            </p>

            {/* Dual Action Buttons */}
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={scrollToDesk}
                className="px-6 py-3 text-sm font-semibold text-[#8B1E1E] bg-[#FBF9F5] hover:bg-white rounded-full shadow-md transition-transform duration-150 hover:-translate-y-0.5 cursor-pointer whitespace-nowrap"
              >
                Mektup Yazmaya Başla
              </button>

              {sealedCount > 0 ? (
                <button
                  type="button"
                  onClick={onGoToPostOffice}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium text-[#FBF9F5] bg-[#FBF9F5]/12 hover:bg-[#FBF9F5]/20 border border-[#FBF9F5]/40 rounded-full backdrop-blur-xs transition-all duration-150 hover:-translate-y-0.5 cursor-pointer whitespace-nowrap"
                >
                  <MailOpen className="w-4 h-4" />
                  Postahanede {sealedCount} Zarf Var
                </button>
              ) : (
                <button
                  type="button"
                  onClick={scrollToOverview}
                  className="px-6 py-3 text-sm font-medium text-[#FBF9F5] bg-[#FBF9F5]/12 hover:bg-[#FBF9F5]/20 border border-[#FBF9F5]/40 rounded-full backdrop-blur-xs transition-all duration-150 hover:-translate-y-0.5 cursor-pointer whitespace-nowrap"
                >
                  Keşfet
                </button>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. Centered Editorial Overview + 2 Connected Node-Diagram Cards */}
      <section
        ref={overviewRef}
        className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 scroll-mt-24"
      >
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.45 }}
          className="max-w-3xl mx-auto text-center space-y-4"
        >
          <p className="font-mono text-xs uppercase tracking-widest text-[#78350F]">
            ProblemSolvers Nedir?
          </p>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold text-[#1C1917]">
            <span className="text-[#8B1E1E]">ProblemSolvers:</span> Kişisel Çözüm Postahanesi
          </h2>
          <p className="text-[15px] sm:text-[16px] leading-relaxed text-[#57534E]">
            ProblemSolvers; gündelik hayat karmaşasından kariyer ikilemlerine kadar her türlü
            derdinizi parşömen kağıda dökebileceğiniz, ekibimizin ise üç farklı uzmanlık gözüyle
            kaleme aldığı çözüm mektuplarını balmumu mühürle teslim aldığınız edebi bir rehberlik
            masasıdır.
          </p>
        </motion.div>

        {/* 2 Side-by-Side Connected Diagram Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Diagram Card: What You Can Write About */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.45 }}
            className="paper-texture rounded-xl border border-[#D6CEBE] p-6 sm:p-8 flex flex-col justify-between"
          >
            <div className="relative rounded-lg border border-[#E6DFD1] bg-[#F7F4EE]/90 p-5 sm:p-6 mb-6 overflow-hidden">
              {/* Subtle connecting curves SVG */}
              <svg
                viewBox="0 0 420 200"
                className="hidden sm:block absolute inset-0 w-full h-full pointer-events-none"
                aria-hidden="true"
              >
                <path
                  d="M 110 46 C 155 46, 165 100, 210 100"
                  fill="none"
                  stroke="#C9BFA9"
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                />
                <path
                  d="M 110 154 C 155 154, 165 100, 210 100"
                  fill="none"
                  stroke="#C9BFA9"
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                />
                <path
                  d="M 310 46 C 265 46, 255 100, 210 100"
                  fill="none"
                  stroke="#C9BFA9"
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                />
                <path
                  d="M 310 154 C 265 154, 255 100, 210 100"
                  fill="none"
                  stroke="#C9BFA9"
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                />
              </svg>

              <div className="relative z-10 grid grid-cols-2 gap-y-10 gap-x-4 items-center">
                {TOPIC_NODES.map((node, idx) => (
                  <button
                    key={node.label}
                    type="button"
                    onClick={() => applyExample(EXAMPLE_PROMPTS[node.exampleIndex])}
                    className={`group flex items-center gap-2 px-3.5 py-2.5 rounded-lg border border-[#D6CEBE] bg-[#FBF9F5] hover:border-[#8B1E1E]/60 shadow-xs transition-all duration-150 hover:-translate-y-0.5 cursor-pointer text-left ${
                      idx % 2 === 0 ? "justify-self-start" : "justify-self-end"
                    }`}
                  >
                    <Feather className="w-3.5 h-3.5 text-[#8B1E1E] shrink-0" />
                    <span className="text-xs font-medium text-[#1C1917] group-hover:text-[#8B1E1E] whitespace-nowrap">
                      {node.label}
                    </span>
                  </button>
                ))}
              </div>

              {/* Center Hub Seal */}
              <div className="hidden sm:flex absolute inset-0 items-center justify-center pointer-events-none">
                <div className="rounded-xl bg-[#F7F4EE] p-1.5 shadow-sm border border-[#D6CEBE]">
                  <WaxSeal monogram="PS" size="md" />
                </div>
              </div>
            </div>

            <div>
              <h3 className="font-display text-2xl font-semibold text-[#1C1917]">
                Her Dertten Bir Mektup
              </h3>
              <p className="text-sm leading-relaxed text-[#57534E] mt-1.5">
                İş tıkanıklıkları, duygusal yorgunluk ya da kritik hayat kararları... Konulardan
                birine tıklayarak örnek bir taslak açabilir ya da kendi cümlelerinizle yazabilirsiniz.
              </p>
            </div>
          </motion.div>

          {/* Right Diagram Card: 3 Specialist Desks */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.45, delay: 0.08 }}
            className="paper-texture rounded-xl border border-[#D6CEBE] p-6 sm:p-8 flex flex-col justify-between"
          >
            <div className="relative rounded-lg border border-[#E6DFD1] bg-[#F7F4EE]/90 p-5 sm:p-6 mb-6 flex flex-col items-center justify-between gap-8">
              {/* Top Center ProblemSolvers Hub */}
              <button
                type="button"
                onClick={() => {
                  onSelectSpecialist("auto");
                  scrollToDesk();
                }}
                className="relative z-10 inline-flex items-center gap-2.5 px-4 py-2 rounded-lg border border-[#D6CEBE] bg-[#FBF9F5] hover:border-[#8B1E1E] shadow-xs transition-all duration-150 hover:-translate-y-0.5 cursor-pointer"
              >
                <WaxSeal monogram="PS" size="sm" />
                <span className="font-display text-lg font-semibold text-[#1C1917]">
                  Otomatik Dağıtım
                </span>
              </button>

              {/* Connecting lines */}
              <svg
                viewBox="0 0 420 44"
                className="hidden sm:block w-full h-10 -my-5 pointer-events-none"
                aria-hidden="true"
              >
                <path
                  d="M 210 0 C 210 22, 68 18, 68 44"
                  fill="none"
                  stroke="#C9BFA9"
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                />
                <path
                  d="M 210 0 L 210 44"
                  fill="none"
                  stroke="#C9BFA9"
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                />
                <path
                  d="M 210 0 C 210 22, 352 18, 352 44"
                  fill="none"
                  stroke="#C9BFA9"
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                />
              </svg>

              {/* 3 Specialist Nodes */}
              <div className="relative z-10 w-full grid grid-cols-1 sm:grid-cols-3 gap-3">
                {SPECIALIST_LIST.map((spec) => {
                  const isSelected = selectedSpecialist === spec.id;
                  return (
                    <button
                      key={spec.id}
                      type="button"
                      onClick={() => {
                        onSelectSpecialist(spec.id);
                        scrollToDesk();
                      }}
                      className={`p-3 rounded-lg border text-center transition-all duration-150 hover:-translate-y-0.5 cursor-pointer ${
                        isSelected
                          ? "border-[#8B1E1E] bg-[#FBF9F5] shadow-sm"
                          : "border-[#D6CEBE] bg-[#FBF9F5] hover:border-[#8B1E1E]/55"
                      }`}
                    >
                      <p className="font-display text-base font-semibold text-[#1C1917]">
                        {spec.name}
                      </p>
                      <p className="text-[11px] text-[#78350F] mt-0.5">{spec.roleTitle}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <h3 className="font-display text-2xl font-semibold text-[#1C1917]">
                Üç Farklı Uzman Masası
              </h3>
              <p className="text-sm leading-relaxed text-[#57534E] mt-1.5">
                Dilerseniz doğrudan Mimar, Psikolog veya Stratejist masasına yazın; dilerseniz
                otomatik dağıtımı seçip sorununuzun ruhuna en uygun uzmana ulaşın.
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 3. Main Parchment Letter Writing Desk */}
      <section
        ref={deskRef}
        id="writing-desk"
        className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-24 space-y-6"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-[#78350F]">
              Mektup Kaleme Alma Alanı
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#1C1917] mt-1">
              Yazı Masası
            </h2>
            <p className="text-sm text-[#57534E] mt-1">
              Mektubunuzu kime yönlendirmek istediğinizi seçin ve kağıda dökün.
            </p>
          </div>

          {/* Interactive Specialist Segmented Filter Bar */}
          <div
            role="group"
            aria-label="Muhatap uzmanı seçin"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#EAE3D5] rounded-lg border border-[#D6CEBE]"
          >
            <button
              type="button"
              onClick={() => onSelectSpecialist("auto")}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedSpecialist === "auto"
                  ? "bg-[#FBF9F5] text-[#1C1917] shadow-xs"
                  : "text-[#57534E] hover:text-[#1C1917]"
              }`}
            >
              Otomatik Dağıtım
            </button>
            {SPECIALIST_LIST.map((spec) => (
              <button
                key={spec.id}
                type="button"
                onClick={() => onSelectSpecialist(spec.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedSpecialist === spec.id
                    ? "bg-[#FBF9F5] text-[#1C1917] shadow-xs"
                    : "text-[#57534E] hover:text-[#1C1917]"
                }`}
              >
                {spec.name} · {spec.roleTitle}
              </button>
            ))}
          </div>
        </div>

        {/* Example prompt quick-fill links (zero pills) */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#57534E]">
          <span>İlham için örnek konular:</span>
          {EXAMPLE_PROMPTS.map((example, idx) => (
            <React.Fragment key={example.label}>
              {idx > 0 && <span aria-hidden="true">·</span>}
              <button
                type="button"
                onClick={() => applyExample(example)}
                className="text-[#78350F] hover:text-[#8B1E1E] underline underline-offset-4 cursor-pointer transition-colors"
              >
                {example.label}
              </button>
            </React.Fragment>
          ))}
        </div>

        {/* Parchment Letter Sheet */}
        <motion.form
          onSubmit={handleSubmit}
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.45 }}
          className="paper-texture rounded-md border border-[#D6CEBE] shadow-[0_12px_36px_rgba(28,25,23,0.06)] p-6 sm:p-10 lg:p-12"
        >
          {/* Stationery Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-6 mb-8 border-b border-[#D6CEBE]">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#57534E]">
              <span className="font-mono tabular-nums text-[#78350F]">{todayLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{deskTargetText}</span>
            </div>
            <span className="font-mono text-[11px] uppercase tracking-widest text-[#78350F]">
              Parşömen No. 04
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
            <div>
              <label
                htmlFor="letter-subject"
                className="block text-xs font-medium uppercase tracking-wider text-[#57534E] mb-2"
              >
                Mektubun Konusu
              </label>
              <input
                id="letter-subject"
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Örn. Kariyer yönü veya zihnimdeki karmaşa"
                maxLength={120}
                className="w-full bg-transparent border-b border-[#C9BFA9] py-2 text-base font-display font-semibold text-[#1C1917] placeholder:text-[#A8A29E] placeholder:font-normal focus:border-[#8B1E1E] focus:outline-none transition-colors"
              />
            </div>

            <div>
              <label
                htmlFor="letter-sender"
                className="block text-xs font-medium uppercase tracking-wider text-[#57534E] mb-2"
              >
                İmzanız / Rumuzunuz
              </label>
              <input
                id="letter-sender"
                type="text"
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                placeholder="Örn. Deniz veya Gece Yolcusu"
                maxLength={60}
                className="w-full bg-transparent border-b border-[#C9BFA9] py-2 text-base font-display font-semibold text-[#1C1917] placeholder:text-[#A8A29E] placeholder:font-normal focus:border-[#8B1E1E] focus:outline-none transition-colors"
              />
            </div>
          </div>

          <div className="mb-6">
            <label
              htmlFor="letter-body"
              className="block text-xs font-medium uppercase tracking-wider text-[#57534E] mb-2"
            >
              Mektubunuz
            </label>
            <textarea
              id="letter-body"
              rows={9}
              value={letterBody}
              onChange={(e) => setLetterBody(e.target.value)}
              placeholder="Sevgili ProblemSolvers ekibi, bugünlerde aklımı kurcalayan mesele şu..."
              className="w-full rounded-md border border-[#DED5C3] bg-[#F7F4EE]/55 p-4 sm:p-5 text-[16px] leading-[1.8] text-[#1C1917] placeholder:text-[#8C857B] focus:border-[#8B1E1E] focus:bg-[#FBF9F5] focus:outline-none transition-colors"
            />
          </div>

          {error && (
            <div
              role="alert"
              className="mb-6 flex items-start gap-2.5 p-3.5 rounded-md border border-[#8B1E1E]/30 bg-[#8B1E1E]/5 text-sm text-[#8B1E1E]"
            >
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-[#E6DFD1]">
            <p className="text-xs text-[#57534E]">
              Gönderdiğiniz mektup bu tarayıcıdaki yerel posta kutunuzda güvenle saklanır.
            </p>

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center justify-center gap-2.5 px-6 py-3 text-sm font-medium text-[#FBF9F5] bg-[#8B1E1E] hover:bg-[#721717] disabled:opacity-65 rounded-md transition-all duration-150 hover:-translate-y-0.5 cursor-pointer whitespace-nowrap"
            >
              {isSubmitting ? (
                <Sparkles className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
              {isSubmitting
                ? "Mektup Mühürleniyor ve Yanıt Hazırlanıyor..."
                : "Mühürle ve Postahaneye Bırak"}
            </button>
          </div>
        </motion.form>
      </section>

      {/* 4. Reader Testimonials Dual-Row Marquee (Warm Archival Style) */}
      <section className="space-y-10 pt-4">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center space-y-3">
          <p className="font-mono text-xs uppercase tracking-widest text-[#78350F]">
            Geri Bildirimler
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#1C1917]">
            Okur Deneyimleri
          </h2>
          <p className="text-sm sm:text-[15px] leading-relaxed text-[#57534E]">
            Postahanemize mektup bırakan ve balmumu mühürlü çözüm yanıtlarını açan okurların
            izlenimleri.
          </p>
        </div>

        <div className="relative overflow-hidden marquee-group space-y-5 py-2">
          {/* Soft Edge Fade Scrims */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-12 sm:w-28 z-10 bg-gradient-to-r from-[#F7F4EE] to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-12 sm:w-28 z-10 bg-gradient-to-l from-[#F7F4EE] to-transparent"
          />

          {/* Row 1 */}
          <div className="flex w-max gap-5 animate-marquee-left">
            {[...READER_REVIEWS_ROW_1, ...READER_REVIEWS_ROW_1].map((item, idx) => (
              <article
                key={`r1-${idx}`}
                className="w-[310px] sm:w-[370px] shrink-0 paper-texture rounded-xl border border-[#D6CEBE] p-6 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-0.5 text-[#D9A15B]" aria-hidden="true">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-current" />
                      ))}
                    </div>
                    <span
                      aria-hidden="true"
                      className="font-display text-3xl leading-none text-[#D6CEBE] select-none"
                    >
                      ”
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed text-[#292524]">“{item.quote}”</p>
                </div>

                <div className="flex items-center gap-2 text-xs text-[#57534E]">
                  <span className="font-semibold text-[#1C1917]">{item.author}</span>
                  <span aria-hidden="true">·</span>
                  <span>{item.role}</span>
                </div>
              </article>
            ))}
          </div>

          {/* Row 2 */}
          <div className="flex w-max gap-5 animate-marquee-right">
            {[...READER_REVIEWS_ROW_2, ...READER_REVIEWS_ROW_2].map((item, idx) => (
              <article
                key={`r2-${idx}`}
                className="w-[310px] sm:w-[370px] shrink-0 paper-texture rounded-xl border border-[#D6CEBE] p-6 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-0.5 text-[#D9A15B]" aria-hidden="true">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-current" />
                      ))}
                    </div>
                    <span
                      aria-hidden="true"
                      className="font-display text-3xl leading-none text-[#D6CEBE] select-none"
                    >
                      ”
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed text-[#292524]">“{item.quote}”</p>
                </div>

                <div className="flex items-center gap-2 text-xs text-[#57534E]">
                  <span className="font-semibold text-[#1C1917]">{item.author}</span>
                  <span aria-hidden="true">·</span>
                  <span>{item.role}</span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Floating Scroll-to-Top Button */}
      <AnimatePresence>
        {showScrollTop && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 12, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.9 }}
            transition={{ duration: 0.2 }}
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            aria-label="Yukarı çık"
            className="fixed bottom-6 right-6 z-20 w-11 h-11 rounded-full bg-[#8B1E1E] hover:bg-[#721717] text-[#FBF9F5] shadow-lg flex items-center justify-center transition-transform hover:-translate-y-0.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8B1E1E]"
          >
            <ArrowUp className="w-5 h-5" />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
};
