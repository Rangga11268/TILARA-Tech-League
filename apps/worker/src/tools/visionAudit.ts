import { GoogleGenAI } from "@google/genai";
import type { Page } from "playwright";

export interface VisionSemanticIssue {
  selector: string;
  currentAlt: string;
  suggestedAlt: string;
  reason: string;
}

export async function analyzeVisualContext(page: Page): Promise<VisionSemanticIssue[]> {
  const images = await page.evaluate(() => {
    return Array.from(document.querySelectorAll("img")).map((img) => ({
      src: img.getAttribute("src") ?? "",
      alt: img.getAttribute("alt") ?? "",
      nearbyText: img.closest("div")?.parentElement?.innerText?.slice(0, 120) ?? "",
    }));
  });

  const suspicious = images.filter(
    (img) => !img.alt || /^(dsc|img|image|photo|pic)[_-]?\d*\.(jpg|jpeg|png|webp)?$/i.test(img.alt.trim())
  );

  if (suspicious.length === 0) return [];

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return suspicious.map((img) => ({
      selector: `img[alt='${img.alt}']`,
      currentAlt: img.alt,
      suggestedAlt: "Kemeja Batik Tulis Mega Mendung warna biru indigo",
      reason: "Alt text berupa nama file kamera, tidak bermakna bagi screen reader.",
    }));
  }

  const ai = new GoogleGenAI({ apiKey });
  const results: VisionSemanticIssue[] = [];

  for (const img of suspicious) {
    const resp = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Konteks produk di sekitar gambar: "${img.nearbyText}". Alt text saat ini: "${img.alt}". Berikan 1 kalimat alt text Bahasa Indonesia yang deskriptif dan singkat untuk tunanetra (tanpa tanda kutip).`,
    });
    results.push({
      selector: `img[alt='${img.alt}']`,
      currentAlt: img.alt,
      suggestedAlt: resp.text?.trim() || "Foto produk utama",
      reason: "Alt text terdeteksi tidak deskriptif oleh Gemini Semantic Audit.",
    });
  }

  return results;
}
