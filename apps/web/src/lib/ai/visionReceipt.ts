import { GoogleGenAI } from "@google/genai";

export interface ExtractedReceiptData {
  rrn: string | null;
  amount_idr: number | null;
  pjp: string | null;
  time: string | null;
  confidence: number;
  visual_warnings: string[];
}

function parseAmountIdr(raw: unknown): number | null {
  if (typeof raw === "number" && Number.isFinite(raw) && raw > 0) {
    return Math.round(raw);
  }
  if (typeof raw === "string") {
    const cleaned = raw.replace(/[^\d]/g, "");
    if (!cleaned) return null;
    const num = Number(cleaned);
    return Number.isFinite(num) && num > 0 ? Math.round(num) : null;
  }
  return null;
}

export async function extractReceiptFromImage(params: {
  imageBase64: string;
  mimeType: string;
}): Promise<ExtractedReceiptData> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return {
      rrn: null,
      amount_idr: null,
      pjp: null,
      time: null,
      confidence: 0,
      visual_warnings: ["GEMINI_API_KEY belum tersedia di server."],
    };
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      config: {
        responseMimeType: "application/json",
        temperature: 0.1,
      },
      contents: [
        {
          role: "user",
          parts: [
            {
              inlineData: {
                mimeType: params.mimeType,
                data: params.imageBase64,
              },
            },
            {
              text: `Ekstrak data dari gambar bukti pembayaran QRIS / transfer Indonesia ini (misalnya GoPay, BCA, DANA, ShopeePay, OVO, BRI, Mandiri, Xendit, Midtrans).
Cari kode referensi transaksi dari label apa pun seperti: RRN, Reference Number, No. Referensi, Ref No, Transaction ID, ID Transaksi, Order ID, atau Approval Code.
Cari nominal pembayaran utama (Total Payment / Total Pembayaran / Total Bayar / Nominal) dalam rupiah bilangan bulat.

Kembalikan HANYA objek JSON valid dengan kunci persis berikut:
{
  "rrn": "string kode referensi/Transaction ID/RRN atau null jika benar-benar tidak ada",
  "amount_idr": 100000,
  "pjp": "nama PJP/bank/gateway (mis. Xendit, GoPay, BCA, DANA, ShopeePay, OVO, BRI) atau null",
  "time": "waktu transaksi jika terlihat atau null",
  "confidence": 0.95,
  "visual_warnings": ["peringatan singkat Bahasa Indonesia hanya jika ada tanda editan palsu/anomali visual"]
}`,
            },
          ],
        },
      ],
    });

    const raw = (response.text ?? "")
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/```$/i, "")
      .trim();

    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const rrnVal = typeof parsed.rrn === "string" && parsed.rrn.trim() ? parsed.rrn.trim() : null;
    const amountVal = parseAmountIdr(parsed.amount_idr);
    const pjpVal = typeof parsed.pjp === "string" && parsed.pjp.trim() ? parsed.pjp.trim() : null;
    const timeVal = typeof parsed.time === "string" && parsed.time.trim() ? parsed.time.trim() : null;

    return {
      rrn: rrnVal,
      amount_idr: amountVal,
      pjp: pjpVal,
      time: timeVal,
      confidence:
        typeof parsed.confidence === "number"
          ? Math.min(1, Math.max(0, parsed.confidence))
          : rrnVal || amountVal
          ? 0.85
          : 0.3,
      visual_warnings: Array.isArray(parsed.visual_warnings)
        ? parsed.visual_warnings.map((w) => String(w)).slice(0, 4)
        : [],
    };
  } catch (err) {
    const errMsg = err instanceof Error ? err.message : "Error tidak diketahui";
    console.error("[visionReceipt] Gemini extraction failed:", errMsg);
    return {
      rrn: null,
      amount_idr: null,
      pjp: null,
      time: null,
      confidence: 0.2,
      visual_warnings: [
        `Gagal memproses gambar lewat Gemini Vision (${errMsg.slice(0, 80)}). Pastikan foto tajam dan nomor referensi terlihat.`,
      ],
    };
  }
}
