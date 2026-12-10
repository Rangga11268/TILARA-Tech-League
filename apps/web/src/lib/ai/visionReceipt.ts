import { GoogleGenAI } from "@google/genai";

export interface ExtractedReceiptData {
  rrn: string | null;
  amount_idr: number | null;
  pjp: string | null;
  time: string | null;
  confidence: number;
  visual_warnings: string[];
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
      model: "gemini-2.5-flash",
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
              text: `Ekstrak informasi dari bukti pembayaran QRIS Indonesia pada gambar ini.
Kembalikan HANYA JSON valid tanpa markdown dengan struktur persis berikut:
{
  "rrn": "kode RRN / No Referensi / ID Transaksi jika terlihat, atau null",
  "amount_idr": angka nominal rupiah integer tanpa titik/koma atau null,
  "pjp": "nama aplikasi pembayaran (GoPay/BCA/DANA/ShopeePay/BRI/OVO) atau null",
  "time": "waktu transaksi jika terlihat atau null",
  "confidence": angka 0.0 sampai 1.0,
  "visual_warnings": ["daftar peringatan singkat Bahasa Indonesia jika ada font tidak konsisten, crop mencurigakan, atau tidak tampak nomor referensi resmi"]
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

    const parsed = JSON.parse(raw) as Partial<ExtractedReceiptData>;
    return {
      rrn: typeof parsed.rrn === "string" && parsed.rrn.trim() ? parsed.rrn.trim() : null,
      amount_idr:
        typeof parsed.amount_idr === "number" && Number.isFinite(parsed.amount_idr)
          ? Math.round(parsed.amount_idr)
          : null,
      pjp: typeof parsed.pjp === "string" && parsed.pjp.trim() ? parsed.pjp.trim() : null,
      time: typeof parsed.time === "string" && parsed.time.trim() ? parsed.time.trim() : null,
      confidence:
        typeof parsed.confidence === "number"
          ? Math.min(1, Math.max(0, parsed.confidence))
          : 0.75,
      visual_warnings: Array.isArray(parsed.visual_warnings)
        ? parsed.visual_warnings.map((w) => String(w)).slice(0, 4)
        : [],
    };
  } catch {
    return {
      rrn: null,
      amount_idr: null,
      pjp: null,
      time: null,
      confidence: 0.2,
      visual_warnings: [
        "Gambar tidak dapat diekstrak secara penuh; pastikan kode RRN dan nominal terlihat jelas.",
      ],
    };
  }
}
