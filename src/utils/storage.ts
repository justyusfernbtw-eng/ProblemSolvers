import { CorrespondenceThread } from "../types/letters";

const STORAGE_KEY = "problemsolvers_threads_v1";
const INITIALIZED_KEY = "problemsolvers_initialized_v1";

const WELCOME_PARAGRAPHS = [
  "ProblemSolvers Postahanesi'nin sıcak yazı masasına hoş geldiniz. Bazen zihnimizdeki düğümler hızlı sohbet pencerelerine sığmaz; derdimizi kağıda dökmek için biraz durmaya, cümlelerimizi tartmaya ihtiyaç duyarız.",
  "Buraya bıraktığınız her mektup ekibimiz tarafından özenle okunur. Sorununuzun doğasına göre Baş Mimar Selim yapısal bir plan kurar, Kıdemli Stratejist Kerem seçeneklerinizi tartar ya da ben satır aralarındaki yükü sizinle birlikte hafifletirim.",
  "Eski postahanelerin en kıymetli yanı acele etmemesiydi. Bir zarfı kapatıp mühürlediğinizde, aslında kendi düşüncelerinize de nefes alacak bir alan açmış olursunuz. Bu masada kimse sizden anında kusursuz kararlar beklemez; sadece dürüstçe kelimelere dökülen bir dert, karşısında sabırla düşünen üç farklı zihin bulur.",
  "Her çözüm mektubu, yalnızca sorunu çözmeye değil, sizin kendi sesinizi daha berrak duymanıza da eşlik etmek için yazılır. İster tek bir konuda yol haritası isteyin, ister haftalar içinde biriken düşüncelerinizi parça parça anlatın; gelen her yanıtı aynı zarf zinciri üzerinden sürdürebilir, arşivinizde yıllarca saklanacak bir defter gibi biriktirebilirsiniz.",
  "Şu an elinizde tuttuğunuz bu ilk zarf, postahanemizin size açılış armağanıdır. Dilediğiniz zaman Yazı Masası'na geçip ilk mektubunuzu mühürleyebilir, yanıtınızı bu masadan aynı törenle açabilirsiniz.",
];

const WELCOME_ACTION_STEPS = [
  "Yazı Masası'na geçin ve zihninizi en çok meşgul eden tek bir meseleyi seçin.",
  "Kendinizi sansürlemeden, bir dosta yazar gibi birkaç paragrafta derdinizi anlatın.",
  "İsterseniz mektubu doğrudan Mimar, Psikolog veya Stratejist masasına ithaf edin ya da otomatik dağıtıma bırakın.",
  "Mektubu mühürleyip gönderin ve Postahane rafından gelecek balmumu mühürlü zarfınızı teslim alın.",
];

function createWelcomeThread(): CorrespondenceThread {
  const now = new Date().toISOString();
  return {
    id: "welcome-thread-001",
    parcelCode: "PS-2026-001",
    subject: "Postahanemize Hoş Geldiniz",
    senderName: "Misafirimiz",
    requestedSpecialist: "auto",
    assignedSpecialist: "psychologist",
    envelopeState: "sealed",
    createdAt: now,
    updatedAt: now,
    messages: [
      {
        id: "welcome-msg-team",
        kind: "team",
        specialistId: "psychologist",
        specialistName: "Defne Yılmaz",
        specialistRole: "Klinik Danışman",
        postmarkLocation: "İstanbul Merkez Postahanesi · Masa II",
        salutation: "Sevgili Mektup Arkadaşımız,",
        paragraphs: WELCOME_PARAGRAPHS,
        actionSteps: WELCOME_ACTION_STEPS,
        closing: "Kaleminiz ferah, yolunuz açık olsun,",
        signatureTitle: "Defne Yılmaz — ProblemSolvers Danışmanı",
        createdAt: now,
      },
    ],
  };
}

export function loadThreads(): CorrespondenceThread[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const initialized = window.localStorage.getItem(INITIALIZED_KEY);

    if (!raw && !initialized) {
      const initial = [createWelcomeThread()];
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      window.localStorage.setItem(INITIALIZED_KEY, "1");
      return initial;
    }

    if (!raw) {
      return [];
    }

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }

    return (parsed as CorrespondenceThread[]).map((thread) => {
      if (
        thread.id === "welcome-thread-001" &&
        thread.messages.length === 1 &&
        thread.messages[0].kind === "team" &&
        thread.messages[0].paragraphs.length < WELCOME_PARAGRAPHS.length
      ) {
        return {
          ...thread,
          messages: [
            {
              ...thread.messages[0],
              paragraphs: WELCOME_PARAGRAPHS,
              actionSteps: WELCOME_ACTION_STEPS,
            },
          ],
        };
      }
      return thread;
    });
  } catch {
    return [];
  }
}

export function saveThreads(threads: CorrespondenceThread[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(threads));
    window.localStorage.setItem(INITIALIZED_KEY, "1");
  } catch {
    // Ignore storage quota errors gracefully
  }
}

const DRAFT_KEY = "problemsolvers_draft_v1";

export interface LetterDraft {
  subject: string;
  senderName: string;
  letterBody: string;
}

export function loadDraft(): LetterDraft {
  try {
    const raw = window.localStorage.getItem(DRAFT_KEY);
    if (!raw) return { subject: "", senderName: "", letterBody: "" };
    const parsed = JSON.parse(raw) as Partial<LetterDraft>;
    return {
      subject: typeof parsed.subject === "string" ? parsed.subject : "",
      senderName: typeof parsed.senderName === "string" ? parsed.senderName : "",
      letterBody: typeof parsed.letterBody === "string" ? parsed.letterBody : "",
    };
  } catch {
    return { subject: "", senderName: "", letterBody: "" };
  }
}

export function saveDraft(draft: LetterDraft): void {
  try {
    window.localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function clearDraft(): void {
  try {
    window.localStorage.removeItem(DRAFT_KEY);
  } catch {
    // Ignore storage errors gracefully
  }
}

export function generateParcelCode(existingCount: number): string {
  const year = new Date().getFullYear();
  const seq = String(existingCount + 1).padStart(3, "0");
  return `PS-${year}-${seq}`;
}

export function formatTurkishDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("tr-TR", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function formatTurkishDateTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat("tr-TR", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}
