import React, { useEffect, useState } from "react";
import { AppView } from "../types/letters";

interface TopBarProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  onWriteCta: () => void;
  sealedCount: number;
  totalCount: number;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeView,
  onNavigate,
  onWriteCta,
  sealedCount,
  totalCount,
}) => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isOverDarkHero = activeView === "write" && !scrolled;

  const navItems: { id: AppView; label: string }[] = [
    { id: "write", label: "Ana Sayfa" },
    {
      id: "postoffice",
      label: sealedCount > 0 ? `Postahane (${sealedCount})` : "Postahane",
    },
    { id: "team", label: "Ekip" },
    {
      id: "archive",
      label: totalCount > 0 ? `Arşiv (${totalCount})` : "Arşiv",
    },
  ];

  return (
    <header
      className={`fixed top-0 inset-x-0 z-30 transition-all duration-300 ${
        isOverDarkHero
          ? "bg-transparent"
          : "bg-[#F7F4EE]/95 backdrop-blur-md border-b border-[#D6CEBE] shadow-[0_4px_20px_rgba(28,25,23,0.06)]"
      }`}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => onNavigate("write")}
          className={`font-display text-2xl font-bold tracking-tight whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8B1E1E] ${
            isOverDarkHero ? "text-[#FBF9F5]" : "text-[#1C1917]"
          }`}
        >
          ProblemSolvers
        </button>

        {/* Zone 2: 4 concise single-line nav links */}
        <nav
          aria-label="Ana gezinme"
          className={`hidden md:flex items-center gap-7 text-sm font-medium transition-colors duration-200 ${
            isOverDarkHero ? "text-[#E6DFD1]" : "text-[#57534E]"
          }`}
        >
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8B1E1E] ${
                  isActive
                    ? isOverDarkHero
                      ? "text-[#FBF9F5] font-semibold after:absolute after:left-0 after:right-0 after:-bottom-0.5 after:h-[1.5px] after:bg-[#D9A15B]"
                      : "text-[#1C1917] font-semibold after:absolute after:left-0 after:right-0 after:-bottom-0.5 after:h-[1.5px] after:bg-[#8B1E1E]"
                    : isOverDarkHero
                      ? "hover:text-white"
                      : "hover:text-[#1C1917]"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary CTA */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onWriteCta}
            className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8B1E1E] ${
              isOverDarkHero
                ? "text-[#1C1917] bg-[#FBF9F5] hover:bg-white"
                : "text-[#FBF9F5] bg-[#8B1E1E] hover:bg-[#721717]"
            }`}
          >
            Mektup Yaz
          </button>
        </div>
      </div>

      {/* Compact mobile navigation row */}
      <nav
        aria-label="Mobil gezinme"
        className={`md:hidden border-t px-4 py-2 flex items-center justify-between gap-2 overflow-x-auto text-xs font-medium transition-colors ${
          isOverDarkHero
            ? "border-[#F7F4EE]/15 text-[#E6DFD1] bg-[#1A120E]/60"
            : "border-[#E6DFD1] text-[#57534E]"
        }`}
      >
        {navItems.map((item) => {
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`px-2 py-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                isActive
                  ? isOverDarkHero
                    ? "text-[#FBF9F5] font-semibold underline underline-offset-4"
                    : "text-[#8B1E1E] font-semibold underline underline-offset-4"
                  : isOverDarkHero
                    ? "hover:text-white"
                    : "hover:text-[#1C1917]"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
};
