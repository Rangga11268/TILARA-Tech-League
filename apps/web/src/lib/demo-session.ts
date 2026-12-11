export interface DemoSession {
  ownerName: string;
  businessName: string;
  email: string;
  merchantSlug: "kedai-kopi-dramaga" | "warung-berkah-umi";
  tier: "UKM_REGULER" | "UMI";
  provider: "email" | "google_demo" | "instant_demo";
  createdAt: string;
}

const STORAGE_KEY = "tilara_demo_session";

export function saveDemoSession(session: DemoSession): void {
  if (typeof window === "undefined") return;
  try {
    const raw = JSON.stringify(session);
    window.localStorage.setItem(STORAGE_KEY, raw);
    document.cookie = `${STORAGE_KEY}=${encodeURIComponent(session.merchantSlug)}; path=/; max-age=604800; SameSite=Lax`;
  } catch {
    // Ignore storage quota errors in private mode
  }
}

export function getDemoSession(): DemoSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as DemoSession;
  } catch {
    return null;
  }
}

export function clearDemoSession(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    document.cookie = `${STORAGE_KEY}=; path=/; max-age=0; SameSite=Lax`;
  } catch {
    // Ignore
  }
}
