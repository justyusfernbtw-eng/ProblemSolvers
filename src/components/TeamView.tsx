import React, { useState } from "react";
import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { SpecialistId } from "../types/letters";
import { SPECIALIST_LIST } from "../data/specialists";
import { WaxSeal } from "./WaxSeal";

interface TeamViewProps {
  onWriteToSpecialist: (specialistId: SpecialistId) => void;
}

export const TeamView: React.FC<TeamViewProps> = ({ onWriteToSpecialist }) => {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 md:pt-24 pb-12 space-y-12">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="max-w-3xl mx-auto text-center space-y-3 border-b border-[#D6CEBE] pb-8"
      >
        <p className="font-mono text-xs uppercase tracking-widest text-[#78350F]">
          ProblemSolvers Masaları
        </p>
        <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold text-[#1C1917]">
          <span className="text-[#8B1E1E]">Ekibimiz:</span> Üç Uzman Bakış Açısı
        </h1>
        <p className="text-[15px] leading-relaxed text-[#57534E]">
          Mektubunuzu doğrudan bir uzmana ithaf edebilir ya da postahanenin sorununuzun içeriğine
          göre en uygun masaya yönlendirmesini seçebilirsiniz.
        </p>
      </motion.div>

      {/* 3-in-a-Row Editorial Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {SPECIALIST_LIST.map((spec, idx) => (
          <motion.article
            key={spec.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: idx * 0.08 }}
            whileHover={{ y: -4 }}
            className="paper-texture rounded-xl border border-[#D6CEBE] p-6 flex flex-col justify-between shadow-[0_6px_20px_rgba(28,25,23,0.04)]"
          >
            <div>
              {/* Square 1:1 Archival Portrait */}
              <div className="relative aspect-square w-full rounded-lg overflow-hidden border border-[#D6CEBE] bg-[#EFE9DC] mb-6">
                {!failedImages[spec.id] ? (
                  <img
                    src={spec.imageUrl}
                    alt={`${spec.name} — ${spec.roleTitle}`}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedImages((prev) => ({ ...prev, [spec.id]: true }))
                    }
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <WaxSeal monogram={spec.monogram} color={spec.sealColor} size="lg" />
                  </div>
                )}
              </div>

              {/* Unboxed Metadata */}
              <div className="flex items-center justify-between gap-3 mb-2">
                <span className="font-mono text-[11px] uppercase tracking-widest text-[#78350F]">
                  {spec.deskLabel}
                </span>
                <WaxSeal monogram={spec.monogram} color={spec.sealColor} size="sm" />
              </div>

              <h2 className="font-display text-2xl font-semibold text-[#1C1917]">
                {spec.name}
              </h2>
              <p className="text-xs text-[#57534E] mb-4">{spec.roleTitle}</p>

              <p className="font-display text-lg italic text-[#292524] border-y border-[#E6DFD1] py-3 mb-4">
                “{spec.motto}”
              </p>

              <p className="text-sm leading-relaxed text-[#44403C] mb-5">{spec.bio}</p>

              <div className="space-y-2 mb-6">
                <p className="font-mono text-[11px] uppercase tracking-widest text-[#78350F]">
                  Uzmanlık Alanları
                </p>
                <ul className="space-y-1.5 text-xs text-[#44403C]">
                  {spec.bestFor.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span className="text-[#8B1E1E]" aria-hidden="true">
                        ·
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onWriteToSpecialist(spec.id)}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-[#FBF9F5] bg-[#8B1E1E] hover:bg-[#721717] rounded-md transition-colors cursor-pointer whitespace-nowrap"
            >
              Bu Uzmana Mektup Yaz
              <ArrowRight className="w-4 h-4" />
            </button>
          </motion.article>
        ))}
      </div>
    </div>
  );
};
