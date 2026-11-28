import "dotenv/config";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type, ThinkingLevel } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

interface HistoryTurn {
  role: "user" | "team";
  authorName: string;
  body: string;
  createdAt: string;
}

interface RespondRequestBody {
  subject?: string;
  letterBody?: string;
  senderName?: string;
  requestedSpecialist?: "auto" | "architect" | "psychologist" | "strategist";
  history?: HistoryTurn[];
}

const SPECIALIST_PERSONAS = {
  architect: {
    name: "Selim Kara",
    roleTitle: "Baş Mimar",
    deskLabel: "Masa I · Yapısal Planlama",
    postmarkLocation: "İstanbul Merkez Postahanesi · Masa I",
    signatureTitle: "Selim Kara — ProblemSolvers Baş Mimarı",
    instructions:
      "Sen ProblemSolvers ekibinin Baş Mimarı Selim Kara'sın. Karmaşık sorunları yük taşıyan kolonlar ve net kat planları gibi parçalara ayırırsın. Somut, düzenli, uygulanabilir adım adım yapılar kurarsın. Üslubun sıcak, güven veren, ölçülü ve pratik zekalıdır.",
  },
  psychologist: {
    name: "Defne Yılmaz",
    roleTitle: "Klinik Danışman",
    deskLabel: "Masa II · İçgörü ve Denge",
    postmarkLocation: "İstanbul Merkez Postahanesi · Masa II",
    signatureTitle: "Defne Yılmaz — ProblemSolvers Danışmanı",
    instructions:
      "Sen ProblemSolvers ekibinin Psikoloğu Defne Yılmaz'sın. Mektup yazarının satır aralarındaki duygusal yükü, kaygıyı, ilişkisel sınırları veya tükenmişliği şefkatle ve yargılamadan duyarsın. İçsel netlik ve duygusal dayanıklılık sağlayan içgörüler ve yumuşak ama dürüst çözüm adımları sunarsın.",
  },
  strategist: {
    name: "Kerem Arslan",
    roleTitle: "Kıdemli Stratejist",
    deskLabel: "Masa III · Karar ve Hamle",
    postmarkLocation: "İstanbul Merkez Postahanesi · Masa III",
    signatureTitle: "Kerem Arslan — ProblemSolvers Baş Stratejisti",
    instructions:
      "Sen ProblemSolvers ekibinin Kıdemli Stratejisti Kerem Arslan'sın. Belirsizlik, kariyer seçimi, zaman yönetimi, çatışma veya kritik dönüm noktalarında seçenekleri, ödünleşimleri ve en yüksek kaldıraçlı hamleleri berraklaştırırsın. Üslubun zeki, sakin, net ve kararlıdır.",
  },
} as const;

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  app.post("/api/letters/respond", async (req, res) => {
    try {
      const {
        subject = "",
        letterBody = "",
        senderName = "",
        requestedSpecialist = "auto",
        history = [],
      } = (req.body || {}) as RespondRequestBody;

      const cleanBody = letterBody.trim();
      const cleanSubject = subject.trim() || "İsimsiz Mektup";
      const cleanSender = senderName.trim() || "Değerli Mektup Arkadaşımız";

      if (cleanBody.length < 12) {
        res.status(400).json({
          error:
            "Mektubunuz biraz kısa kaldı; ekibimizin size gerçekten yardımcı olabilmesi için derdinizi birkaç cümleyle daha açar mısınız?",
        });
        return;
      }

      const ai = getGeminiClient();
      if (!ai) {
        res.status(503).json({
          error:
            "Postahane telgraf hattı şu an anahtar bekliyor. Lütfen Settings > Secrets panelinden GEMINI_API_KEY ayarını kontrol edin.",
        });
        return;
      }

      const specialistDirective =
        requestedSpecialist !== "auto" && requestedSpecialist in SPECIALIST_PERSONAS
          ? `Kullanıcı bu mektubu özellikle "${SPECIALIST_PERSONAS[requestedSpecialist].name} (${SPECIALIST_PERSONAS[requestedSpecialist].roleTitle})" için kaleme aldı. Yanıtı kesinlikle "${requestedSpecialist}" kimliğiyle ve onun üslubuyla yaz.`
          : `Kullanıcı mektubu genel postahaneye bıraktı ("auto"). Sorunun özüne bakarak en uygun uzmanı seç:
- "architect" (Selim Kara): İş/proje düzeni, alışkanlık inşası, dağınıklık, zaman/planlama, sistem kurma.
- "psychologist" (Defne Yılmaz): Duygusal yük, kaygı, özgüven, aile/arkadaş/romantik ilişkiler, içsel çatışmalar.
- "strategist" (Kerem Arslan): Kariyer değişikliği, kritik kararlar, müzakere, finansal/taktiksel ikilemler, yön seçimi.`;

      const historyContext =
        Array.isArray(history) && history.length > 0
          ? `\n\nÖnceki Yazışma Geçmişi:\n${history
              .map(
                (turn) =>
                  `[${turn.role === "user" ? `Gönderen (${turn.authorName})` : `Ekip (${turn.authorName})`}] ${turn.body}`
              )
              .join("\n---\n")}`
          : "";

      const systemInstruction = `Sen "ProblemSolvers Postahanesi"nin edebi, içten ve çözüm odaklı yapay zeka mektup ekibisin.
Kullanıcılar sana sohbet botu gibi değil, gerçek bir mektup arkadaşına yazar gibi dertlerini ve sorunlarını anlatır.
Sen de onlara eski postahanelerin özenli mektup kültürüyle, samimi, akıcı, derinlikli ve gerçekten işe yarayan çözüm mektupları yazarsın.

Ekip Üyeleri:
1) architect — ${SPECIALIST_PERSONAS.architect.instructions}
2) psychologist — ${SPECIALIST_PERSONAS.psychologist.instructions}
3) strategist — ${SPECIALIST_PERSONAS.strategist.instructions}

Kurallar:
- Daima doğal, akıcı ve edebi Türkçe yaz. Klişe yapay zeka ifadelerinden ("Harika bir soru", "Elbette yardımcı olabilirim" vb.) kesinlikle kaçın.
- Mektubu gerçek bir kağıt mektup gibi kurgula: içten bir hitap, derdi gerçekten anladığını gösteren bir giriş, sorunun köküne inen analiz, somut çözüm perspektifi ve umut veren kapanış.
- actionSteps alanında mektubun altına iliştirilecek 3 adet uygulanabilir, net ve kısa "Masa Notu" adımı ver (her biri 1-2 cümle).
- Eğer sorun ciddi bir tıbbi/psikiyatrik acil durum içeriyorsa, şefkatle profesyonel/tıbbi destek almasını da hatırlat.
- ${specialistDirective}`;

      const userPrompt = `Mektup Konusu: ${cleanSubject}
Gönderenin Adı/Rumuzu: ${cleanSender}${historyContext}

Yeni Gelen Mektup:
"""
${cleanBody}
"""

Bu mektuba ProblemSolvers ekibi adına yanıt mektubu hazırla.`;

      const configBase = {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            specialistId: {
              type: Type.STRING,
              description: "Yanıtı yazan uzmanın kimliği: architect, psychologist veya strategist",
            },
            salutation: {
              type: Type.STRING,
              description: "Mektup başlangıç hitabı, örn: Sevgili Deniz,",
            },
            paragraphs: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "3 ila 5 paragraftan oluşan sıcak, edebi ve çözüm odaklı mektup gövdesi",
            },
            actionSteps: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Mektup sonundaki Masa Notu için 3 somut, uygulanabilir çözüm adımı",
            },
            closing: {
              type: Type.STRING,
              description: "Mektup kapanış dileği, örn: Kalemin ve zihnin açık olsun,",
            },
          },
          required: ["specialistId", "salutation", "paragraphs", "actionSteps", "closing"],
        },
      };

      const isTransientError = (err: unknown): boolean => {
        const e = err as { status?: number; message?: string };
        const msg = e?.message || "";
        return (
          e?.status === 503 ||
          e?.status === 500 ||
          e?.status === 504 ||
          msg.includes('"code":503') ||
          msg.includes("UNAVAILABLE") ||
          msg.includes("high demand") ||
          msg.includes("overloaded")
        );
      };

      const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

      const callModelWithRetry = async (
        model: string,
        useLowThinking: boolean,
        maxAttempts: number
      ) => {
        let lastErr: unknown;
        for (let attempt = 1; attempt <= maxAttempts; attempt++) {
          try {
            return await ai.models.generateContent({
              model,
              contents: userPrompt,
              config: {
                ...configBase,
                ...(useLowThinking
                  ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
                  : {}),
              },
            });
          } catch (err) {
            lastErr = err;
            if (!isTransientError(err) || attempt === maxAttempts) {
              throw err;
            }
            await sleep(500 * attempt);
          }
        }
        throw lastErr;
      };

      let response;
      try {
        response = await callModelWithRetry("gemini-4-hydrogen", true, 1);
      } catch (primaryErr) {
        if (isTransientError(primaryErr)) {
          console.warn(
            "gemini-4-hydrogen unavailable (high demand), falling back immediately to gemini-3.1-flash-lite"
          );
          response = await callModelWithRetry("gemini-3.1-flash-lite", false, 2);
        } else {
          throw primaryErr;
        }
      }

      const rawText = (response.text ?? "").trim();
      if (!rawText) {
        res.status(502).json({
          error: "Postahane yanıt mektubunu oluştururken beklenmedik boş bir çıktı döndü. Lütfen tekrar deneyin.",
        });
        return;
      }

      const parsed = JSON.parse(rawText) as {
        specialistId?: string;
        salutation?: string;
        paragraphs?: string[];
        actionSteps?: string[];
        closing?: string;
      };

      const resolvedId =
        parsed.specialistId === "architect" ||
        parsed.specialistId === "psychologist" ||
        parsed.specialistId === "strategist"
          ? parsed.specialistId
          : requestedSpecialist !== "auto"
            ? requestedSpecialist
            : "psychologist";

      const persona = SPECIALIST_PERSONAS[resolvedId];

      res.json({
        specialistId: resolvedId,
        specialistName: persona.name,
        specialistRole: persona.roleTitle,
        postmarkLocation: persona.postmarkLocation,
        salutation: parsed.salutation || `Sevgili ${cleanSender},`,
        paragraphs:
          Array.isArray(parsed.paragraphs) && parsed.paragraphs.length > 0
            ? parsed.paragraphs
            : [rawText],
        actionSteps: Array.isArray(parsed.actionSteps) ? parsed.actionSteps : [],
        closing: parsed.closing || "Saygı ve dostlukla,",
        signatureTitle: persona.signatureTitle,
      });
    } catch (error: unknown) {
      console.error("ProblemSolvers letter generation error:", error);
      const errObj = error as { status?: number; message?: string };
      const message = errObj?.message || "Mektup hazırlanırken bir aksaklık oluştu.";

      if (errObj?.status === 403 || message.includes("API_KEY_INVALID") || message.includes("PERMISSION_DENIED")) {
        res.status(403).json({
          error: "Gemini API anahtarı doğrulanamadı. Lütfen Settings > Secrets panelinden anahtarınızı kontrol edin.",
        });
        return;
      }

      if (errObj?.status === 429 || message.includes("RESOURCE_EXHAUSTED")) {
        res.status(429).json({
          error: "Postahane şu an yoğun talep altında (kota sınırı). Kısa bir süre bekleyip tekrar gönderin.",
        });
        return;
      }

      if (
        errObj?.status === 503 ||
        message.includes('"code":503') ||
        message.includes("UNAVAILABLE") ||
        message.includes("high demand")
      ) {
        res.status(503).json({
          error:
            "Postahane sunucuları şu an yoğun talep görüyor (503). Mektubunuz güvende, lütfen birkaç saniye sonra Tekrar Gönder'e basın.",
        });
        return;
      }

      res.status(500).json({
        error: "Mektup yanıtlanırken geçici bir sunucu hatası oluştu. Lütfen tekrar deneyin.",
      });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`ProblemSolvers server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
