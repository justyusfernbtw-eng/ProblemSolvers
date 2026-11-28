/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from "react";
import { MotionConfig } from "motion/react";
import {
  AppView,
  CorrespondenceThread,
  RequestedSpecialist,
  SpecialistId,
  TeamReplyMessage,
  UserLetterMessage,
} from "./types/letters";
import { generateParcelCode, loadThreads, saveThreads } from "./utils/storage";
import { TopBar } from "./components/TopBar";
import { WriteDeskView } from "./components/WriteDeskView";
import { PostOfficeView } from "./components/PostOfficeView";
import { TeamView } from "./components/TeamView";
import { ArchiveView } from "./components/ArchiveView";
import { EnvelopeOpenerModal } from "./components/EnvelopeOpenerModal";

interface ApiReplyResponse {
  specialistId: SpecialistId;
  specialistName: string;
  specialistRole: string;
  postmarkLocation: string;
  salutation: string;
  paragraphs: string[];
  actionSteps: string[];
  closing: string;
  signatureTitle: string;
  error?: string;
}

export default function App() {
  const [threads, setThreads] = useState<CorrespondenceThread[]>(() => loadThreads());
  const [activeView, setActiveView] = useState<AppView>("write");
  const [selectedSpecialist, setSelectedSpecialist] = useState<RequestedSpecialist>("auto");
  const [activeEnvelopeId, setActiveEnvelopeId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [retryingThreadId, setRetryingThreadId] = useState<string | null>(null);
  const [deskScrollTrigger, setDeskScrollTrigger] = useState(0);

  useEffect(() => {
    saveThreads(threads);
  }, [threads]);

  const sealedCount = threads.filter((t) => t.envelopeState === "sealed").length;
  const activeThread = threads.find((t) => t.id === activeEnvelopeId) || null;

  const requestSpecialistReply = async (params: {
    subject: string;
    letterBody: string;
    senderName: string;
    requestedSpecialist: RequestedSpecialist;
    history?: {
      role: "user" | "team";
      authorName: string;
      body: string;
      createdAt: string;
    }[];
  }): Promise<ApiReplyResponse> => {
    const response = await fetch("/api/letters/respond", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
    });

    const data = (await response.json()) as ApiReplyResponse;
    if (!response.ok) {
      throw new Error(data.error || "Postahane yanıt mektubunu hazırlarken bir sorun oluştu.");
    }
    return data;
  };

  const handleSubmitNewLetter = async (payload: {
    subject: string;
    senderName: string;
    letterBody: string;
    requestedSpecialist: RequestedSpecialist;
    existingThreadId?: string | null;
  }): Promise<{ ok: boolean; error?: string; threadId?: string }> => {
    const now = new Date().toISOString();
    const threadId = payload.existingThreadId || `thread-${Date.now()}`;
    const parcelCode = generateParcelCode(threads.length);

    const userMsg: UserLetterMessage = {
      id: `msg-user-${Date.now()}`,
      kind: "user",
      authorName: payload.senderName,
      body: payload.letterBody,
      createdAt: now,
    };

    const initialSpecialist: SpecialistId =
      payload.requestedSpecialist === "auto" ? "psychologist" : payload.requestedSpecialist;

    if (payload.existingThreadId) {
      setThreads((prev) =>
        prev.map((t) =>
          t.id === payload.existingThreadId
            ? {
                ...t,
                subject: payload.subject,
                senderName: payload.senderName,
                requestedSpecialist: payload.requestedSpecialist,
                assignedSpecialist: initialSpecialist,
                messages: [userMsg],
                updatedAt: now,
                errorMessage: undefined,
              }
            : t
        )
      );
    } else {
      const newThread: CorrespondenceThread = {
        id: threadId,
        parcelCode,
        subject: payload.subject,
        senderName: payload.senderName,
        requestedSpecialist: payload.requestedSpecialist,
        assignedSpecialist: initialSpecialist,
        envelopeState: "processing",
        messages: [userMsg],
        createdAt: now,
        updatedAt: now,
      };
      setThreads((prev) => [newThread, ...prev]);
    }

    setIsSubmitting(true);

    try {
      const reply = await requestSpecialistReply({
        subject: payload.subject,
        letterBody: payload.letterBody,
        senderName: payload.senderName,
        requestedSpecialist: payload.requestedSpecialist,
      });

      const replyTime = new Date().toISOString();
      const teamMsg: TeamReplyMessage = {
        id: `msg-team-${Date.now()}`,
        kind: "team",
        specialistId: reply.specialistId,
        specialistName: reply.specialistName,
        specialistRole: reply.specialistRole,
        postmarkLocation: reply.postmarkLocation,
        salutation: reply.salutation,
        paragraphs: reply.paragraphs,
        actionSteps: reply.actionSteps,
        closing: reply.closing,
        signatureTitle: reply.signatureTitle,
        createdAt: replyTime,
      };

      setThreads((prev) =>
        prev.map((t) =>
          t.id === threadId
            ? {
                ...t,
                assignedSpecialist: reply.specialistId,
                envelopeState: "sealed",
                messages: [...t.messages, teamMsg],
                updatedAt: replyTime,
                errorMessage: undefined,
              }
            : t
        )
      );

      setIsSubmitting(false);
      setActiveView("postoffice");
      return { ok: true, threadId };
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Mektup gönderilirken bir aksaklık oluştu.";
      setThreads((prev) =>
        prev.map((t) =>
          t.id === threadId
            ? {
                ...t,
                errorMessage: message,
              }
            : t
        )
      );
      setIsSubmitting(false);
      return { ok: false, error: message, threadId };
    }
  };

  const handleRetryThread = async (threadId: string) => {
    const target = threads.find((t) => t.id === threadId);
    if (!target) return;

    const lastUserMsg = [...target.messages]
      .reverse()
      .find((m): m is UserLetterMessage => m.kind === "user");
    if (!lastUserMsg) return;

    setRetryingThreadId(threadId);
    setThreads((prev) =>
      prev.map((t) => (t.id === threadId ? { ...t, errorMessage: undefined } : t))
    );

    try {
      const history = target.messages.slice(0, -1).map((m) => ({
        role: m.kind === "user" ? ("user" as const) : ("team" as const),
        authorName: m.kind === "user" ? m.authorName : m.specialistName,
        body: m.kind === "user" ? m.body : `${m.salutation}\n${m.paragraphs.join("\n\n")}`,
        createdAt: m.createdAt,
      }));

      const reply = await requestSpecialistReply({
        subject: target.subject,
        letterBody: lastUserMsg.body,
        senderName: target.senderName,
        requestedSpecialist: target.requestedSpecialist,
        history,
      });

      const replyTime = new Date().toISOString();
      const teamMsg: TeamReplyMessage = {
        id: `msg-team-${Date.now()}`,
        kind: "team",
        specialistId: reply.specialistId,
        specialistName: reply.specialistName,
        specialistRole: reply.specialistRole,
        postmarkLocation: reply.postmarkLocation,
        salutation: reply.salutation,
        paragraphs: reply.paragraphs,
        actionSteps: reply.actionSteps,
        closing: reply.closing,
        signatureTitle: reply.signatureTitle,
        createdAt: replyTime,
      };

      setThreads((prev) =>
        prev.map((t) =>
          t.id === threadId
            ? {
                ...t,
                assignedSpecialist: reply.specialistId,
                envelopeState: "sealed",
                messages: [...t.messages, teamMsg],
                updatedAt: replyTime,
                errorMessage: undefined,
              }
            : t
        )
      );
      setRetryingThreadId(null);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Tekrar deneme sırasında bir aksaklık oluştu.";
      setThreads((prev) =>
        prev.map((t) => (t.id === threadId ? { ...t, errorMessage: message } : t))
      );
      setRetryingThreadId(null);
    }
  };

  const handleSendFollowUp = async (threadId: string, body: string): Promise<boolean> => {
    const target = threads.find((t) => t.id === threadId);
    if (!target) return false;

    const now = new Date().toISOString();
    const userMsg: UserLetterMessage = {
      id: `msg-user-${Date.now()}`,
      kind: "user",
      authorName: target.senderName,
      body,
      createdAt: now,
    };

    const history = target.messages.map((m) => ({
      role: m.kind === "user" ? ("user" as const) : ("team" as const),
      authorName: m.kind === "user" ? m.authorName : m.specialistName,
      body: m.kind === "user" ? m.body : `${m.salutation}\n${m.paragraphs.join("\n\n")}`,
      createdAt: m.createdAt,
    }));

    try {
      const reply = await requestSpecialistReply({
        subject: target.subject,
        letterBody: body,
        senderName: target.senderName,
        requestedSpecialist: target.assignedSpecialist,
        history,
      });

      const replyTime = new Date().toISOString();
      const teamMsg: TeamReplyMessage = {
        id: `msg-team-${Date.now()}`,
        kind: "team",
        specialistId: reply.specialistId,
        specialistName: reply.specialistName,
        specialistRole: reply.specialistRole,
        postmarkLocation: reply.postmarkLocation,
        salutation: reply.salutation,
        paragraphs: reply.paragraphs,
        actionSteps: reply.actionSteps,
        closing: reply.closing,
        signatureTitle: reply.signatureTitle,
        createdAt: replyTime,
      };

      setThreads((prev) =>
        prev.map((t) =>
          t.id === threadId
            ? {
                ...t,
                envelopeState: "sealed",
                messages: [...t.messages, userMsg, teamMsg],
                updatedAt: replyTime,
              }
            : t
        )
      );

      return true;
    } catch {
      return false;
    }
  };

  const handleMarkOpened = (threadId: string) => {
    setThreads((prev) =>
      prev.map((t) => (t.id === threadId ? { ...t, envelopeState: "opened" } : t))
    );
  };

  const handleDeleteThread = (threadId: string) => {
    setThreads((prev) => prev.filter((t) => t.id !== threadId));
    if (activeEnvelopeId === threadId) {
      setActiveEnvelopeId(null);
    }
  };

  const handleWriteToSpecialist = (specId: SpecialistId) => {
    setSelectedSpecialist(specId);
    setActiveView("write");
    setDeskScrollTrigger((n) => n + 1);
  };

  const handleGoToWriteDesk = () => {
    setActiveView("write");
    setDeskScrollTrigger((n) => n + 1);
  };

  const handleNavigate = (view: AppView) => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-[#F7F4EE] text-[#1C1917]">
        <TopBar
          activeView={activeView}
          onNavigate={handleNavigate}
          onWriteCta={handleGoToWriteDesk}
          sealedCount={sealedCount}
          totalCount={threads.length}
        />

        <main className="flex-1">
          {activeView === "write" && (
            <WriteDeskView
              selectedSpecialist={selectedSpecialist}
              onSelectSpecialist={setSelectedSpecialist}
              onSubmitLetter={handleSubmitNewLetter}
              isSubmitting={isSubmitting}
              onGoToPostOffice={() => handleNavigate("postoffice")}
              sealedCount={sealedCount}
              scrollTrigger={deskScrollTrigger}
            />
          )}

          {activeView === "postoffice" && (
            <PostOfficeView
              threads={threads}
              onOpenEnvelope={(id) => setActiveEnvelopeId(id)}
              onGoToWrite={() => setActiveView("write")}
              onRetryThread={handleRetryThread}
              retryingThreadId={retryingThreadId}
            />
          )}

          {activeView === "team" && (
            <TeamView onWriteToSpecialist={handleWriteToSpecialist} />
          )}

          {activeView === "archive" && (
            <ArchiveView
              threads={threads}
              onOpenThread={(id) => setActiveEnvelopeId(id)}
              onDeleteThread={handleDeleteThread}
              onGoToWrite={() => setActiveView("write")}
              onRetryThread={(id) => {
                setActiveView("postoffice");
                void handleRetryThread(id);
              }}
            />
          )}
        </main>

        <footer className="border-t border-[#D6CEBE] mt-16">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#57534E]">
            <p className="font-display text-base font-semibold text-[#1C1917]">
              ProblemSolvers Postahanesi
            </p>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => setActiveView("write")}
                className="hover:text-[#1C1917] transition-colors cursor-pointer"
              >
                Mektup Yaz
              </button>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => setActiveView("postoffice")}
                className="hover:text-[#1C1917] transition-colors cursor-pointer"
              >
                Postahane
              </button>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => setActiveView("team")}
                className="hover:text-[#1C1917] transition-colors cursor-pointer"
              >
                Ekip
              </button>
            </div>
          </div>
        </footer>

        {activeThread && (
          <EnvelopeOpenerModal
            thread={activeThread}
            onClose={() => setActiveEnvelopeId(null)}
            onMarkOpened={handleMarkOpened}
            onSendFollowUp={handleSendFollowUp}
          />
        )}
      </div>
    </MotionConfig>
  );
}
