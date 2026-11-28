import React, { useState } from "react";
import { motion } from "motion/react";
import { Search, Trash2, MailOpen, RotateCw } from "lucide-react";
import { CorrespondenceThread, SpecialistId } from "../types/letters";
import { SPECIALISTS, SPECIALIST_LIST } from "../data/specialists";
import { formatTurkishDate } from "../utils/storage";

interface ArchiveViewProps {
  threads: CorrespondenceThread[];
  onOpenThread: (threadId: string) => void;
  onDeleteThread: (threadId: string) => void;
  onGoToWrite: () => void;
  onRetryThread: (threadId: string) => void;
}

export const ArchiveView: React.FC<ArchiveViewProps> = ({
  threads,
  onOpenThread,
  onDeleteThread,
  onGoToWrite,
  onRetryThread,
}) => {
  const [statusFilter, setStatusFilter] = useState<"all" | "sealed" | "opened">("all");
  const [specialistFilter, setSpecialistFilter] = useState<"all" | SpecialistId>("all");
  const [query, setQuery] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filtered = threads.filter((thread) => {
    if (statusFilter === "sealed" && thread.envelopeState !== "sealed") return false;
    if (statusFilter === "opened" && thread.envelopeState !== "opened") return false;
    if (specialistFilter !== "all" && thread.assignedSpecialist !== specialistFilter) {
      return false;
    }
    if (query.trim()) {
      const q = query.trim().toLocaleLowerCase("tr-TR");
      const haystack = `${thread.subject} ${thread.parcelCode} ${thread.senderName} ${thread.messages
        .map((m) => (m.kind === "user" ? m.body : m.paragraphs.join(" ")))
        .join(" ")}`.toLocaleLowerCase("tr-TR");
      return haystack.includes(q);
    }
    return true;
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 md:pt-24 pb-12 space-y-8"
    >
      <div className="border-b border-[#D6CEBE] pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-[#78350F]">
            Yerel Posta Kutusu Kayıtları
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1C1917] mt-1">
            Mektup Arşivi
          </h1>
          <p className="text-sm text-[#57534E] mt-1">
            Gönderdiğiniz tüm mektuplar ve aldığınız çözüm yanıtları tarayıcınızda güvenle saklanır.
          </p>
        </div>

        {/* Search input */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-[#78716C] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Konu veya içerik ara..."
            aria-label="Mektuplarda ara"
            className="w-full pl-9 pr-3 py-2 text-sm rounded-md border border-[#C9BFA9] bg-[#FBF9F5] text-[#1C1917] placeholder:text-[#8C857B] focus:border-[#8B1E1E] focus:outline-none"
          />
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div
          role="group"
          aria-label="Zarf durumu filtresi"
          className="inline-flex items-center gap-1 p-1 bg-[#EAE3D5] rounded-lg border border-[#D6CEBE] self-start"
        >
          {[
            { id: "all", label: "Tümü" },
            { id: "sealed", label: "Mühürlü" },
            { id: "opened", label: "Açılmış" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id as "all" | "sealed" | "opened")}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                statusFilter === tab.id
                  ? "bg-[#FBF9F5] text-[#1C1917] shadow-xs"
                  : "text-[#57534E] hover:text-[#1C1917]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div
          role="group"
          aria-label="Uzman filtresi"
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#EAE3D5] rounded-lg border border-[#D6CEBE] self-start"
        >
          <button
            type="button"
            onClick={() => setSpecialistFilter("all")}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              specialistFilter === "all"
                ? "bg-[#FBF9F5] text-[#1C1917] shadow-xs"
                : "text-[#57534E] hover:text-[#1C1917]"
            }`}
          >
            Tüm Ekip
          </button>
          {SPECIALIST_LIST.map((spec) => (
            <button
              key={spec.id}
              type="button"
              onClick={() => setSpecialistFilter(spec.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                specialistFilter === spec.id
                  ? "bg-[#FBF9F5] text-[#1C1917] shadow-xs"
                  : "text-[#57534E] hover:text-[#1C1917]"
              }`}
            >
              {spec.name}
            </button>
          ))}
        </div>
      </div>

      {/* Archival Ledger List */}
      {filtered.length === 0 ? (
        <div className="paper-texture rounded-md border border-[#D6CEBE] p-10 text-center space-y-4">
          <p className="font-display text-2xl text-[#1C1917]">
            Seçili ölçütlere uyan bir mektup bulunamadı.
          </p>
          <p className="text-sm text-[#57534E]">
            Filtreleri temizleyebilir veya Yazı Masası'ndan yeni bir mektup gönderebilirsiniz.
          </p>
          <button
            type="button"
            onClick={onGoToWrite}
            className="px-5 py-2.5 text-sm font-medium text-[#FBF9F5] bg-[#8B1E1E] hover:bg-[#721717] rounded-md transition-colors cursor-pointer"
          >
            Yeni Mektup Yaz
          </button>
        </div>
      ) : (
        <div className="paper-texture rounded-md border border-[#D6CEBE] divide-y divide-[#D6CEBE]">
          {filtered.map((thread) => {
            const specialist = SPECIALISTS[thread.assignedSpecialist];
            const isConfirmingDelete = confirmDeleteId === thread.id;
            const statusText =
              thread.envelopeState === "sealed"
                ? "Mühürlü Zarf"
                : thread.envelopeState === "processing"
                  ? "İşleniyor"
                  : "Açılmış Mektup";

            return (
              <div
                key={thread.id}
                className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#F7F4EE]/70 transition-colors"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#57534E]">
                    <span className="font-mono tabular-nums text-[#78350F]">
                      {thread.parcelCode}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={
                        thread.envelopeState === "sealed"
                          ? "font-semibold text-[#8B1E1E]"
                          : "text-[#57534E]"
                      }
                    >
                      {statusText}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {specialist.name} ({specialist.roleTitle})
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {formatTurkishDate(thread.updatedAt)}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenThread(thread.id)}
                    className="font-display text-2xl font-semibold text-[#1C1917] hover:text-[#8B1E1E] transition-colors text-left block truncate max-w-full cursor-pointer"
                  >
                    {thread.subject}
                  </button>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  {thread.envelopeState !== "processing" ? (
                    <button
                      type="button"
                      onClick={() => onOpenThread(thread.id)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#1C1917] border border-[#C9BFA9] hover:bg-[#EFE9DC] rounded-md transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <MailOpen className="w-3.5 h-3.5" />
                      {thread.envelopeState === "sealed" ? "Zarfı Aç" : "Mektubu Oku"}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onRetryThread(thread.id)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#FBF9F5] bg-[#8B1E1E] hover:bg-[#721717] rounded-md transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <RotateCw className="w-3.5 h-3.5" />
                      Tekrar Gönder
                    </button>
                  )}

                  {!isConfirmingDelete ? (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(thread.id)}
                      aria-label={`${thread.subject} mektubunu sil`}
                      className="p-2 text-[#78716C] hover:text-[#8B1E1E] transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  ) : (
                    <div className="inline-flex items-center gap-2 text-xs">
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteThread(thread.id);
                          setConfirmDeleteId(null);
                        }}
                        className="px-2.5 py-1.5 font-medium text-[#FBF9F5] bg-[#8B1E1E] hover:bg-[#721717] rounded-md cursor-pointer"
                      >
                        Silmeyi Onayla
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2 py-1.5 text-[#57534E] hover:text-[#1C1917] cursor-pointer"
                      >
                        Vazgeç
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </motion.div>
  );
};
