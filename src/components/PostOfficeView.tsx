import React from "react";
import { motion } from "motion/react";
import { MailOpen, PenLine, AlertCircle, RotateCw } from "lucide-react";
import { CorrespondenceThread } from "../types/letters";
import { SPECIALISTS } from "../data/specialists";
import { formatTurkishDate } from "../utils/storage";
import { WaxSeal } from "./WaxSeal";

interface PostOfficeViewProps {
  threads: CorrespondenceThread[];
  onOpenEnvelope: (threadId: string) => void;
  onGoToWrite: () => void;
  onRetryThread: (threadId: string) => void;
  retryingThreadId?: string | null;
}

export const PostOfficeView: React.FC<PostOfficeViewProps> = ({
  threads,
  onOpenEnvelope,
  onGoToWrite,
  onRetryThread,
  retryingThreadId,
}) => {
  const processingThreads = threads.filter((t) => t.envelopeState === "processing");
  const sealedThreads = threads.filter((t) => t.envelopeState === "sealed");
  const openedThreads = threads.filter((t) => t.envelopeState === "opened");

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 md:pt-24 pb-12 space-y-12">
      {/* Centered Editorial Header */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="max-w-3xl mx-auto text-center space-y-3 border-b border-[#D6CEBE] pb-8"
      >
        <p className="font-mono text-xs uppercase tracking-widest text-[#78350F]">
          Teslimat ve Dağıtım Gişesi
        </p>
        <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold text-[#1C1917]">
          <span className="text-[#8B1E1E]">Postahane:</span> Mühürlü Zarflarınız
        </h1>
        <p className="text-sm sm:text-[15px] text-[#57534E] leading-relaxed">
          ProblemSolvers ekibinden gelen mühürlü zarflarınızı buradan teslim alıp balmumu
          mührünü kırarak açabilirsiniz.
        </p>
        <div className="pt-2">
          <button
            type="button"
            onClick={onGoToWrite}
            className="inline-flex items-center gap-2 px-5 py-2 text-sm font-medium text-[#1C1917] border border-[#C9BFA9] bg-[#FBF9F5] hover:bg-[#EFE9DC] rounded-full transition-colors cursor-pointer whitespace-nowrap"
          >
            <PenLine className="w-4 h-4 text-[#8B1E1E]" />
            Yeni Mektup Bırak
          </button>
        </div>
      </motion.div>

      {/* Currently Processing / Error Letters */}
      {processingThreads.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-display text-2xl font-semibold text-[#1C1917]">
            Dağıtım Masasındaki Mektuplar
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {processingThreads.map((thread) => {
              const userMessage = thread.messages.find((m) => m.kind === "user");
              const isRetrying = retryingThreadId === thread.id;
              return (
                <motion.div
                  key={thread.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="paper-texture rounded-xl border border-[#D6CEBE] p-6 space-y-3"
                >
                  <div className="flex items-center justify-between text-xs font-mono tabular-nums text-[#78350F]">
                    <span>{thread.parcelCode}</span>
                    <span>{formatTurkishDate(thread.createdAt)}</span>
                  </div>
                  <h3 className="font-display text-xl font-semibold text-[#1C1917]">
                    {thread.subject}
                  </h3>

                  {userMessage && userMessage.kind === "user" && (
                    <p className="text-xs text-[#57534E] line-clamp-3 leading-relaxed border-t border-[#E6DFD1] pt-2">
                      {userMessage.body}
                    </p>
                  )}

                  {thread.errorMessage && !isRetrying ? (
                    <div className="space-y-3 pt-2">
                      <div className="flex items-start gap-2 text-sm text-[#8B1E1E]">
                        <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                        <span>{thread.errorMessage}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRetryThread(thread.id)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-[#FBF9F5] bg-[#8B1E1E] hover:bg-[#721717] rounded-md transition-colors cursor-pointer"
                      >
                        <RotateCw className="w-3.5 h-3.5" />
                        Tekrar Gönder
                      </button>
                    </div>
                  ) : (
                    <p className="text-sm text-[#57534E] italic">
                      Mektubunuz ilgili uzmanın masasında okunuyor ve çözüm yanıtı mühürleniyor...
                    </p>
                  )}
                </motion.div>
              );
            })}
          </div>
        </section>
      )}

      {/* Sealed Envelopes Waiting Pickup */}
      <section className="space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-semibold text-[#1C1917]">
            Teslim Alınmayı Bekleyen Zarflar ({sealedThreads.length})
          </h2>
        </div>

        {sealedThreads.length === 0 ? (
          <div className="paper-texture rounded-xl border border-[#D6CEBE] p-10 text-center space-y-4">
            <p className="font-display text-2xl text-[#1C1917]">
              Şu an gişede bekleyen yeni bir zarf yok.
            </p>
            <p className="text-sm text-[#57534E] max-w-md mx-auto">
              Yeni bir sorununuzu ya da aklınızdaki bir meseleyi mektup olarak bırakın; ekibimiz
              hemen okuyup size mühürlü bir yanıt hazırlasın.
            </p>
            <button
              type="button"
              onClick={onGoToWrite}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-[#FBF9F5] bg-[#8B1E1E] hover:bg-[#721717] rounded-md transition-colors cursor-pointer"
            >
              Yazı Masasına Git
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {sealedThreads.map((thread, idx) => {
              const specialist = SPECIALISTS[thread.assignedSpecialist];
              return (
                <motion.button
                  key={thread.id}
                  type="button"
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: idx * 0.05 }}
                  whileHover={{ y: -3 }}
                  onClick={() => onOpenEnvelope(thread.id)}
                  className="group text-left envelope-kraft rounded-xl border border-[#C9BFA9] hover:border-[#8B1E1E]/60 shadow-[0_6px_20px_rgba(28,25,23,0.08)] hover:shadow-[0_14px_30px_rgba(28,25,23,0.14)] transition-colors duration-200 p-6 sm:p-7 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8B1E1E]"
                >
                  <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#D3C9B4]">
                    <div>
                      <div className="flex items-center gap-2 text-xs font-mono tabular-nums text-[#78350F]">
                        <span>{thread.parcelCode}</span>
                        <span aria-hidden="true">·</span>
                        <span>Mühürlü Zarf</span>
                      </div>
                      <h3 className="font-display text-2xl font-semibold text-[#1C1917] mt-1 group-hover:text-[#8B1E1E] transition-colors">
                        {thread.subject}
                      </h3>
                    </div>

                    <div className="shrink-0 transform transition-transform duration-200 group-hover:scale-105 group-hover:rotate-3">
                      <WaxSeal
                        monogram={specialist.monogram}
                        color={specialist.sealColor}
                        size="sm"
                      />
                    </div>
                  </div>

                  <div className="pt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-[#57534E]">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-[#1C1917]">{specialist.name}</span>
                      <span aria-hidden="true">·</span>
                      <span>{specialist.roleTitle}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {formatTurkishDate(thread.updatedAt)}
                      </span>
                    </div>

                    <span className="inline-flex items-center gap-1.5 font-medium text-[#8B1E1E]">
                      <MailOpen className="w-3.5 h-3.5" />
                      Zarfı Aç
                    </span>
                  </div>
                </motion.button>
              );
            })}
          </div>
        )}
      </section>

      {/* Recently Opened Letters */}
      {openedThreads.length > 0 && (
        <section className="space-y-4 pt-4 border-t border-[#D6CEBE]">
          <h2 className="font-display text-2xl font-semibold text-[#1C1917]">
            Daha Önce Açılan Mektuplar
          </h2>
          <div className="divide-y divide-[#D6CEBE] border-y border-[#D6CEBE]">
            {openedThreads.slice(0, 5).map((thread) => {
              const specialist = SPECIALISTS[thread.assignedSpecialist];
              return (
                <div
                  key={thread.id}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <button
                      type="button"
                      onClick={() => onOpenEnvelope(thread.id)}
                      className="font-display text-xl font-semibold text-[#1C1917] hover:text-[#8B1E1E] transition-colors text-left cursor-pointer"
                    >
                      {thread.subject}
                    </button>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#57534E] mt-0.5">
                      <span className="font-mono tabular-nums">{thread.parcelCode}</span>
                      <span aria-hidden="true">·</span>
                      <span>{specialist.name}</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatTurkishDate(thread.updatedAt)}</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenEnvelope(thread.id)}
                    className="text-xs font-medium text-[#78350F] hover:text-[#1C1917] underline underline-offset-4 cursor-pointer self-start sm:self-center whitespace-nowrap"
                  >
                    Mektubu Oku ve Yanıtla
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};
