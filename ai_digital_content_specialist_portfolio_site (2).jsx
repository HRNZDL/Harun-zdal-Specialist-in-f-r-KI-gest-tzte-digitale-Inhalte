"use client";

/* eslint-disable @next/next/no-img-element */

import React, { useMemo, useState } from "react";
import {
  ArrowRight,
  BadgeCheck,
  Brain,
  Briefcase,
  Clapperboard,
  ExternalLink,
  FileText,
  Globe,
  Mail,
  MessageCircle,
  Play,
  Search,
  Sparkles,
  Video,
} from "lucide-react";

/**
 * Multi-language single-page portfolio (TR/DE/EN)
 * - Dark theme only (stable)
 * - No next/link, no next/navigation (runs in Next.js OR plain React previews)
 *
 * NOTE:
 * If you use Next.js App Router with /app/[lang]/page.tsx,
 * this component can accept params.lang. In other environments, it falls back to URL parsing.
 */

const SUPPORTED = ["tr", "de", "en"] as const;

type Lang = (typeof SUPPORTED)[number];

type Theme = "dark";

function safeLang(input?: string): Lang {
  const v = (input || "de").toLowerCase();
  return (SUPPORTED as readonly string[]).includes(v) ? (v as Lang) : "de";
}

function cn(...classes: Array<string | false | undefined | null>) {
  return classes.filter(Boolean).join(" ");
}

function normalizeHref(href: unknown, fallback = "#"): string {
  if (typeof href === "string" && href.trim()) return href;
  return fallback;
}

function isExternalHref(href: string): boolean {
  return (
    /^https?:\/\//i.test(href) ||
    /^mailto:/i.test(href) ||
    /^tel:/i.test(href) ||
    /^https?:\/\/wa\.me\//i.test(href)
  );
}

function A({
  href,
  className,
  children,
}: {
  href: unknown;
  className?: string;
  children: React.ReactNode;
}) {
  const h = normalizeHref(href);
  const external = isExternalHref(h);
  return (
    <a
      href={h}
      className={className}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : undefined)}
    >
      {children}
    </a>
  );
}

// ---------- URL language helpers (works without Next router) ----------

function buildLangPath(currentPath: string, next: Lang): string {
  const parts = currentPath.split("/").filter(Boolean);
  if (parts.length === 0) return `/${next}`;

  const first = safeLang(parts[0]);
  // If first segment is a supported lang, replace it.
  if ((SUPPORTED as readonly string[]).includes(parts[0].toLowerCase())) {
    parts[0] = next;
    return `/${parts.join("/")}`;
  }

  // Otherwise prefix the path.
  return `/${next}/${parts.join("/")}`;
}

function getLangFromWindow(): Lang {
  if (typeof window === "undefined") return "de";
  const path = window.location.pathname;
  const seg = path.split("/").filter(Boolean)[0];
  if (seg && (SUPPORTED as readonly string[]).includes(seg.toLowerCase())) return safeLang(seg);
  // fallback query (?lang=tr)
  const sp = new URLSearchParams(window.location.search);
  const q = sp.get("lang");
  return safeLang(q || undefined);
}

function setLangInUrlNoRouter(next: Lang) {
  if (typeof window === "undefined") return;
  const url = new URL(window.location.href);
  const nextPath = buildLangPath(url.pathname, next);
  url.pathname = nextPath;
  url.searchParams.delete("lang");
  window.history.pushState({}, "", url.toString());
}

// ---------- Lightweight runtime checks (dev only) ----------

function runRuntimeChecks() {
  if (process.env.NODE_ENV === "production") return;

  const langCases: Array<[unknown, Lang]> = [
    [undefined, "de"],
    ["de", "de"],
    ["EN", "en"],
    ["tr", "tr"],
    ["xx", "de"],
    [null, "de"],
  ];
  for (const [input, expected] of langCases) {
    const got = safeLang(typeof input === "string" ? input : undefined);
    if (got !== expected) {
      // eslint-disable-next-line no-console
      console.warn("safeLang test failed", { input, expected, got });
    }
  }

  const hrefCases: Array<[unknown, string]> = [
    ["/de", "/de"],
    ["", "#"],
    [null, "#"],
    [undefined, "#"],
    ["   ", "#"],
  ];
  for (const [input, expected] of hrefCases) {
    const got = normalizeHref(input);
    if (got !== expected) {
      // eslint-disable-next-line no-console
      console.warn("normalizeHref test failed", { input, expected, got });
    }
  }

  const externalCases: Array<[string, boolean]> = [
    ["https://example.com", true],
    ["http://example.com", true],
    ["mailto:test@example.com", true],
    ["tel:+491234", true],
    ["https://wa.me/491234", true],
    ["/de", false],
    ["#contact", false],
  ];
  for (const [input, expected] of externalCases) {
    const got = isExternalHref(input);
    if (got !== expected) {
      // eslint-disable-next-line no-console
      console.warn("isExternalHref test failed", { input, expected, got });
    }
  }

  // Added tests for path language switching
  const pathCases: Array<[string, Lang, string]> = [
    ["/de", "tr", "/tr"],
    ["/de/work", "en", "/en/work"],
    ["/", "de", "/de"],
    ["/portfolio", "tr", "/tr/portfolio"],
  ];
  for (const [path, next, expected] of pathCases) {
    const got = buildLangPath(path, next);
    if (got !== expected) {
      // eslint-disable-next-line no-console
      console.warn("buildLangPath test failed", { path, next, expected, got });
    }
  }
}

runRuntimeChecks();

function getInitialTheme(): Theme {
  return "dark";
}

function themeVars(_theme: Theme): React.CSSProperties {
  // Dark-only variables
  return {
    "--bg": "#070A12",
    "--text": "#FFFFFF",
    "--muted": "rgba(255,255,255,0.70)",
    "--muted2": "rgba(255,255,255,0.60)",
    "--muted3": "rgba(255,255,255,0.50)",
    "--soft": "rgba(255,255,255,0.05)",
    "--card": "rgba(255,255,255,0.04)",
    "--card2": "rgba(255,255,255,0.03)",
    "--cardHi": "rgba(255,255,255,0.07)",
    "--border": "rgba(255,255,255,0.10)",
    "--header": "rgba(0,0,0,0.20)",
    "--headerBorder": "rgba(255,255,255,0.10)",
    "--blob1": "rgba(255,255,255,0.06)",
    "--blob2": "rgba(255,255,255,0.05)",
    "--radial": "rgba(255,255,255,0.10)",
    "--primaryBg": "#FFFFFF",
    "--primaryText": "#000000",
    "--chipText": "rgba(255,255,255,0.80)",
  } as React.CSSProperties;
}

const SITE_URL =
  (typeof process !== "undefined" && process.env?.NEXT_PUBLIC_SITE_URL) ||
  "https://harunozdal.de";

const PERSON = {
  name: "Harun Özdal",
  title: {
    tr: "AI & Dijital İçerik Uzmanı",
    de: "Specialist:in für KI-gestützte digitale Inhalte",
    en: "AI & Digital Content Specialist",
  },
  locationShort: {
    tr: "Almanya · Remote",
    de: "Deutschland · Remote",
    en: "Germany · Remote",
  },
  email: "harunozdal.de@gmail.com",
  phone: "+49 178 756 3314",
  whatsapp: "+49 178 756 3314",
  baseCity: "Diez",
  links: {
    website: SITE_URL,
    instagram: "#",
    youtube: "#",
    linkedin: "#",
  },
} as const;

function digitsOnly(input: string) {
  return input.replace(/[^0-9]/g, "");
}

function buildWhatsAppLink(phone: string, lang: Lang, mode?: "direct" | "chatbot") {
  const num = digitsOnly(phone);
  const msg =
    mode === "chatbot"
      ? lang === "tr"
        ? "Merhaba Harun, sitedeki Chatbot butonundan yazıyorum. Kısaca projem: "
        : lang === "de"
          ? "Hallo Harun, ich schreibe über den Chatbot-Button auf deiner Website. Mein Projekt kurz: "
          : "Hi Harun, I’m reaching out via the chatbot button on your website. My project: "
      : lang === "tr"
        ? "Merhaba Harun, web sitenden yazıyorum. Kısaca projem: "
        : lang === "de"
          ? "Hallo Harun, ich schreibe über deine Website. Mein Projekt kurz: "
          : "Hi Harun, I’m reaching out from your website. My project: ";

  return `https://wa.me/${num}?text=${encodeURIComponent(msg)}`;
}

const copy = {
  tr: {
    nav: {
      work: "Portfolyo",
      services: "Hizmetler",
      contact: "İletişim",
    },
    heroTitle: "Yapay zekâ ile içerik üretimi, entegrasyon ve büyüme.",
    heroDesc:
      "Sosyal medya ve YouTube için görsel/video üretimi, SEO/AEO optimizasyonu ve kurum içi yapay zekâ araç entegrasyonu. Brief’ten yayına kadar uçtan uca.",
    ctaWork: "Çalışmalarımı gör",
    ctaTalk: "Proje konuşalım",
    stats: {
      focus: "Odak",
      format: "Format",
      optimization: "Optimizasyon",
      channels: "Kanallar",
    },
    statValues: {
      focus: "YZ + İçerik",
      format: "Video / Görsel",
      optimization: "SEO + AEO",
      channels: "YouTube / SM",
    },
    quickPack: "Hızlı teklif paketi",
    packItems: [
      "3x reklam videosu (15–30 sn)",
      "10x görsel + metin (platforma uygun)",
      "SEO/AEO başlık–açıklama şablonları",
    ],
    portfolioKicker: "Portfolyo",
    portfolioTitle: "Seçili işler",
    portfolioDesc:
      "Her projede hedef: hızlı üretim + tutarlı kalite + platform uyumu. Aşağıya kendi örneklerini ve bağlantılarını ekle.",
    searchPlaceholder: "Proje ara (ör. video, SEO, YouTube…)",
    servicesKicker: "Ne yapıyorum",
    servicesTitle: "Hizmetler",
    servicesDesc: "Kurumun ihtiyaçlarına göre paketlenebilir: üretim, optimizasyon, entegrasyon.",
    toolSetLabel: "Araç seti",
    caseStudy: "Örnek çalışma",
    customizeNote: "*Her müşteriye göre özelleştirilir.",
    contactKicker: "İletişim",
    contactTitle: "İletişim",
    contactDesc: "Kısa bir brief gönder: hedef, platform, süre, örnek referans, teslim tarihi.",
    contactBtn: "E-posta gönder",
    contactWhatsApp: "WhatsApp ile yaz",
    contactChatbot: "Sohbet botu",
    contactLinkedIn: "LinkedIn",
    langLabel: "Dil",
    labels: {
      email: "E-posta",
      phone: "Telefon",
      city: "Şehir",
      links: "Bağlantılar",
    },
    pills: {
      aiVideoAds: "YZ Reklam Videoları",
      genAI: "Üretken YZ",
      seoAeo: "SEO / AEO",
      toolIntegration: "Araç Entegrasyonu",
      youtubeSocial: "YouTube + Sosyal",
      nocode: "No-code Uygulamalar",
      n8n: "n8n İş Akışları",
      growth: "Büyüme",
    },
  },
  de: {
    nav: {
      work: "Portfolio",
      services: "Leistungen",
      contact: "Kontakt",
    },
    heroTitle: "KI-gestützte Content-Produktion, Integration und Wachstum.",
    heroDesc:
      "Visuelle/Video-Content-Produktion für Social Media & YouTube, SEO/AEO-Optimierung und Integration geeigneter KI-Tools im Unternehmen — von Briefing bis Publishing.",
    ctaWork: "Arbeiten ansehen",
    ctaTalk: "Projekt besprechen",
    stats: {
      focus: "Fokus",
      format: "Format",
      optimization: "Optimierung",
      channels: "Kanäle",
    },
    statValues: {
      focus: "KI + Content",
      format: "Video / Visual",
      optimization: "SEO + AEO",
      channels: "YouTube / SM",
    },
    quickPack: "Schnelles Angebotspaket",
    packItems: [
      "3x Ad-Video (15–30 Sek.)",
      "10x Visuals + Caption (plattformgerecht)",
      "SEO/AEO Titel- & Description-Templates",
    ],
    portfolioKicker: "Portfolio",
    portfolioTitle: "Ausgewählte Arbeiten",
    portfolioDesc:
      "Ziel: schnelle Produktion + konsistente Qualität + Plattform-Fit. Ersetze die Beispiele unten mit deinen echten Cases.",
    searchPlaceholder: "Suche (z. B. Video, SEO, YouTube…)",
    servicesKicker: "Leistungen",
    servicesTitle: "Leistungen",
    servicesDesc: "Modular nach Bedarf: Produktion, Optimierung, Integration.",
    toolSetLabel: "Tool-Set",
    caseStudy: "Case Study",
    customizeNote: "*Individuell je Kunde.",
    contactKicker: "Kontakt",
    contactTitle: "Kontakt",
    contactDesc: "Sende ein kurzes Briefing: Ziel, Plattform, Zeitraum, Referenz, Deadline.",
    contactBtn: "E-Mail senden",
    contactWhatsApp: "WhatsApp schreiben",
    contactChatbot: "Chatbot",
    contactLinkedIn: "LinkedIn",
    langLabel: "Sprache",
    labels: {
      email: "E-Mail",
      phone: "Telefon",
      city: "Ort",
      links: "Links",
    },
    pills: {
      aiVideoAds: "AI Video Ads",
      genAI: "Generative KI",
      seoAeo: "SEO / AEO",
      toolIntegration: "Tool Integration",
      youtubeSocial: "YouTube + Social",
      nocode: "No-code Apps",
      n8n: "n8n Workflows",
      growth: "Growth",
    },
  },
  en: {
    nav: {
      work: "Work",
      services: "Services",
      contact: "Contact",
    },
    heroTitle: "AI-powered content production, integration, and growth.",
    heroDesc:
      "Visual & video production for social media and YouTube, SEO/AEO optimization, and integrating the right AI tools into content workflows — end to end.",
    ctaWork: "See my work",
    ctaTalk: "Let’s talk",
    stats: {
      focus: "Focus",
      format: "Format",
      optimization: "Optimization",
      channels: "Channels",
    },
    statValues: {
      focus: "AI + Content",
      format: "Video / Visual",
      optimization: "SEO + AEO",
      channels: "YouTube / SM",
    },
    quickPack: "Quick offer package",
    packItems: [
      "3 ad video variations (15–30s)",
      "10 visuals + captions (platform-ready)",
      "SEO/AEO title & description templates",
    ],
    portfolioKicker: "Portfolio",
    portfolioTitle: "Selected work",
    portfolioDesc: "Goal: fast output + consistent quality + platform fit. Replace with your real cases and links.",
    searchPlaceholder: "Search (e.g., video, SEO, YouTube…)",
    servicesKicker: "What I do",
    servicesTitle: "Services",
    servicesDesc: "Packaged to match your needs: production, optimization, integration.",
    toolSetLabel: "Tool set",
    caseStudy: "Case study",
    customizeNote: "*Customize for each client.",
    contactKicker: "Let’s talk",
    contactTitle: "Contact",
    contactDesc: "Send a short brief: goal, platform, timeline, reference, deadline.",
    contactBtn: "Send email",
    contactWhatsApp: "Message on WhatsApp",
    contactChatbot: "Chatbot",
    contactLinkedIn: "LinkedIn",
    langLabel: "Language",
    labels: {
      email: "Email",
      phone: "Phone",
      city: "City",
      links: "Links",
    },
    pills: {
      aiVideoAds: "AI Video Ads",
      genAI: "Generative AI",
      seoAeo: "SEO / AEO",
      toolIntegration: "Tool Integration",
      youtubeSocial: "YouTube + Social",
      nocode: "No-code Apps",
      n8n: "n8n Workflows",
      growth: "Growth",
    },
  },
} as const;

const projectsSeed = [
  {
    id: "p1",
    title: {
      tr: "AI Reklam Videosu – Ürün Lansmanı",
      de: "KI Werbevideo – Produktlaunch",
      en: "AI Ad Video — Product Launch",
    },
    type: "Video Ad",
    platform: "Reels / TikTok",
    summary: {
      tr: "Brief’ten senaryoya, görsel üretimden montaja kadar uçtan uca KI destekli reklam videosu üretimi.",
      de: "End-to-end Produktion: Briefing → Script → Visuals → Schnitt — KI-gestützt und plattformoptimiert.",
      en: "End-to-end production: brief → script → visuals → edit — AI-assisted and platform-optimized.",
    },
    tags: ["Script", "Visual", "Editing", "Hook", "CTA"],
    metrics: ["3 variations", "15–30s", "Platform-ready"],
    link: "#",
    thumb:
      "https://images.unsplash.com/photo-1526948128573-703ee1aeb6fa?auto=format&fit=crop&w=1200&q=60",
  },
  {
    id: "p2",
    title: {
      tr: "YouTube Shorts Seri Üretimi",
      de: "YouTube Shorts Serienproduktion",
      en: "YouTube Shorts Series",
    },
    type: "Shorts Pipeline",
    platform: "YouTube Shorts",
    summary: {
      tr: "AEO/SEO uyumlu başlık–açıklama kurgusu + hızlı üretim pipeline’ı ile seri içerik.",
      de: "Serienproduktion mit AEO/SEO-Templates und schnellem Batch-Workflow.",
      en: "Series workflow with AEO/SEO templates and fast batch production.",
    },
    tags: ["AEO", "SEO", "Batching", "Thumbnail"],
    metrics: ["Weekly plan", "Trend research", "Multi-format"],
    link: "#",
    thumb:
      "https://images.unsplash.com/photo-1611162616305-c69b3fa7fbe0?auto=format&fit=crop&w=1200&q=60",
  },
  {
    id: "p3",
    title: {
      tr: "Kurumsal İçerik Sistemi",
      de: "Content-System im Unternehmen",
      en: "Company Content System",
    },
    type: "AI Integration",
    platform: "Instagram / LinkedIn",
    summary: {
      tr: "Hangi içerik için hangi KI aracı? Süreç tasarımı, şablonlar ve kalite kontrol.",
      de: "Tool-Auswahl je Use Case, Workflow-Design, Templates und Quality Checks.",
      en: "Tool selection per use case, workflow design, templates, and QA.",
    },
    tags: ["Tooling", "Workflow", "Guidelines", "Brand"],
    metrics: ["Documentation", "Prompt sets", "QA checklist"],
    link: "#",
    thumb:
      "https://images.unsplash.com/photo-1553877522-43269d4ea984?auto=format&fit=crop&w=1200&q=60",
  },
  {
    id: "p4",
    title: {
      tr: "SEO + AEO Optimizasyonu",
      de: "SEO + AEO Optimierung",
      en: "SEO + AEO Optimization",
    },
    type: "Content Optimization",
    platform: "Web / YouTube",
    summary: {
      tr: "Arama niyeti + cevap odaklı yapı: metin, açıklama, SSS ve yapılandırılmış içerik.",
      de: "Search-Intent + Answer-first Struktur: Texte, Descriptions, FAQs.",
      en: "Search intent + answer-first structure: copy, descriptions, FAQs.",
    },
    tags: ["Keyword", "SERP", "Snippet", "FAQ"],
    metrics: ["Structured content", "Internal links", "Templates"],
    link: "#",
    thumb:
      "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=60",
  },
];

const toolSet = [
  {
    key: "auto",
    label: {
      tr: "Otomasyon (n8n)",
      de: "Automatisierung (n8n)",
      en: "Automation (n8n)",
    },
    icon: Briefcase,
  },
  {
    key: "llm",
    label: { tr: "ChatGPT / LLM", de: "ChatGPT / LLM", en: "ChatGPT / LLM" },
    icon: Brain,
  },
  {
    key: "img",
    label: { tr: "Görsel Üretim", de: "Bild-Generierung", en: "Image Generation" },
    icon: Sparkles,
  },
  {
    key: "vid",
    label: { tr: "Video Üretim", de: "Video-Generierung", en: "Video Generation" },
    icon: Clapperboard,
  },
  {
    key: "syn",
    label: { tr: "Synthetic Media", de: "Synthetic Media", en: "Synthetic Media" },
    icon: Video,
  },
  {
    key: "seo",
    label: { tr: "SEO / AEO", de: "SEO / AEO", en: "SEO / AEO" },
    icon: Search,
  },
  {
    key: "ppt",
    label: { tr: "Sunum / Pitch", de: "Präsentation", en: "Presentations" },
    icon: FileText,
  },
] as const;

function Pill({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-full border border-[var(--border)] bg-[var(--soft)] px-3 py-1 text-xs text-[color:var(--chipText)]">
      {children}
    </span>
  );
}

function SectionTitle({
  kicker,
  title,
  desc,
}: {
  kicker?: string;
  title: string;
  desc?: string;
}) {
  return (
    <div className="mb-8">
      {kicker ? (
        <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--soft)] px-3 py-1 text-xs text-[color:var(--muted)]">
          <BadgeCheck className="h-4 w-4" />
          <span>{kicker}</span>
        </div>
      ) : null}
      <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-[var(--text)]">
        {title}
      </h2>
      {desc ? (
        <p className="mt-2 max-w-2xl text-sm md:text-base text-[color:var(--muted)]">
          {desc}
        </p>
      ) : null}
    </div>
  );
}

function ProjectCard({
  p,
  lang,
  t,
}: {
  p: (typeof projectsSeed)[number];
  lang: Lang;
  t: (typeof copy)[Lang];
}) {
  return (
    <div className="group rounded-2xl border border-[var(--border)] bg-gradient-to-b from-[var(--cardHi)] to-[var(--card2)] shadow-lg shadow-black/20 overflow-hidden">
      <div className="relative aspect-[16/10] overflow-hidden">
        <img
          src={p.thumb}
          alt={p.title[lang]}
          className="h-full w-full object-cover opacity-90 transition-transform duration-500 group-hover:scale-[1.04]"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-black/10" />
        <div className="absolute left-4 top-4 flex flex-wrap gap-2">
          <Pill>{p.type}</Pill>
          <Pill>{p.platform}</Pill>
        </div>
        <div className="absolute bottom-4 left-4 right-4">
          <div className="text-lg font-semibold text-[var(--text)] leading-snug">{p.title[lang]}</div>
          <div className="mt-1 text-sm text-[color:var(--muted)] line-clamp-2">{p.summary[lang]}</div>
        </div>
      </div>
      <div className="p-4">
        <div className="flex flex-wrap gap-2">
          {p.tags.map((t) => (
            <span
              key={t}
              className="text-xs rounded-full bg-[var(--soft)] border border-[var(--border)] px-2.5 py-1 text-[color:var(--muted)]"
            >
              {t}
            </span>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {p.metrics.map((m) => (
            <Pill key={m}>{m}</Pill>
          ))}
        </div>
        <div className="mt-4">
          <A
            href={p.link}
            className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--soft)] px-3 py-2 text-sm text-[color:var(--chipText)] hover:bg-[var(--card)]"
          >
            {t.caseStudy} <ExternalLink className="h-4 w-4" />
          </A>
        </div>
      </div>
    </div>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4">
      <div className="text-sm text-[color:var(--muted)]">{label}</div>
      <div className="mt-1 text-xl font-semibold text-[var(--text)]">{value}</div>
    </div>
  );
}

function LangSwitch({
  lang,
  onChange,
}: {
  lang: Lang;
  onChange: (l: Lang) => void;
}) {
  const t = copy[lang];
  return (
    <div className="flex items-center gap-2">
      <span className="hidden sm:inline text-xs text-[color:var(--muted2)]">{t.langLabel}</span>
      <div className="flex items-center rounded-2xl border border-[var(--border)] bg-[var(--soft)] p-1">
        {SUPPORTED.map((l) => (
          <button
            key={l}
            type="button"
            onClick={() => onChange(l)}
            className={cn(
              "px-3 py-1.5 text-xs rounded-xl",
              l === lang
                ? "bg-[var(--primaryBg)] text-[var(--primaryText)]"
                : "text-[color:var(--chipText)] hover:bg-[var(--card)]"
            )}
          >
            {l.toUpperCase()}
          </button>
        ))}
      </div>
    </div>
  );
}

// Next.js App Router recommended placement: /app/[lang]/page.tsx
// But this file can also be used in plain React previews.
export default function Page({ params }: { params?: { lang?: string } }) {
  const [theme] = useState<Theme>(() => getInitialTheme());

  const initial = safeLang(params?.lang);
  const [lang, setLang] = useState<Lang>(() => initial || getLangFromWindow());

  const t = copy[lang];

  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("All");

  const types = useMemo(() => {
    const unique = Array.from(new Set(projectsSeed.map((p) => p.type)));
    return ["All", ...unique];
  }, []);

  const projects = useMemo(() => {
    return projectsSeed
      .filter((p) => (filter === "All" ? true : p.type === filter))
      .filter((p) => {
        if (!q.trim()) return true;
        const s = `${p.title[lang]} ${p.summary[lang]} ${p.type} ${p.platform} ${p.tags.join(" ")}`.toLowerCase();
        return s.includes(q.toLowerCase());
      });
  }, [q, filter, lang]);

  const handleLang = (next: Lang) => {
    setLang(next);
    setLangInUrlNoRouter(next);
  };

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]" style={themeVars(theme)}>
      {/* Background */}
      <div className="pointer-events-none fixed inset-0">
        <div className="absolute -top-24 left-1/2 h-[520px] w-[520px] -translate-x-1/2 rounded-full bg-[var(--blob1)] blur-3xl" />
        <div className="absolute bottom-0 right-0 h-[460px] w-[460px] rounded-full bg-[var(--blob2)] blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,var(--radial),transparent_55%)]" />
      </div>

      {/* Navbar */}
      <header className="sticky top-0 z-30 backdrop-blur-xl bg-[var(--header)] border-b border-[var(--headerBorder)]">
        <div className="mx-auto max-w-6xl px-4 py-3 flex items-center justify-between gap-4">
          <a href="#" className="flex items-center gap-2">
            <div className="h-9 w-9 rounded-2xl bg-[var(--soft)] border border-[var(--border)] grid place-items-center">
              <Sparkles className="h-5 w-5" />
            </div>
            <div className="leading-tight">
              <div className="text-sm font-semibold">{PERSON.name}</div>
              <div className="text-xs text-[color:var(--muted2)]">{PERSON.title[lang]}</div>
            </div>
          </a>

          <nav className="hidden lg:flex items-center gap-6 text-sm text-[color:var(--muted2)]">
            <a className="hover:text-[var(--text)]" href="#work">
              {t.nav.work}
            </a>
            <a className="hover:text-[var(--text)]" href="#services">
              {t.nav.services}
            </a>
            <a className="hover:text-[var(--text)]" href="#contact">
              {t.nav.contact}
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <LangSwitch lang={lang} onChange={handleLang} />
            <a
              href="#contact"
              className="inline-flex items-center gap-2 rounded-2xl border border-[var(--border)] bg-[var(--soft)] px-3 py-2 text-sm text-[color:var(--chipText)] hover:bg-[var(--card)]"
            >
              <Mail className="h-4 w-4" />
              <span className="hidden sm:inline">{t.nav.contact}</span>
            </a>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative">
        <div className="mx-auto max-w-6xl px-4 pt-14 pb-10 md:pt-20">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            <div className="md:col-span-7">
              <h1 className="text-3xl md:text-5xl font-semibold tracking-tight">{t.heroTitle}</h1>
              <p className="mt-4 text-sm md:text-lg text-[color:var(--muted)] max-w-2xl">{t.heroDesc}</p>

              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href="#work"
                  className="inline-flex items-center gap-2 rounded-2xl bg-[var(--primaryBg)] text-[var(--primaryText)] px-4 py-2.5 text-sm font-medium hover:opacity-90"
                >
                  {t.ctaWork} <ArrowRight className="h-4 w-4" />
                </a>
                <a
                  href="#contact"
                  className="inline-flex items-center gap-2 rounded-2xl border border-[var(--border)] bg-[var(--soft)] px-4 py-2.5 text-sm text-[color:var(--chipText)] hover:bg-[var(--card)]"
                >
                  {t.ctaTalk} <Play className="h-4 w-4" />
                </a>
                <div className="flex items-center gap-2 text-[color:var(--muted2)] text-sm">
                  <Globe className="h-4 w-4" />
                  {PERSON.locationShort[lang]}
                </div>
              </div>

              <div className="mt-8 flex flex-wrap gap-2">
                <Pill>{t.pills.aiVideoAds}</Pill>
                <Pill>{t.pills.genAI}</Pill>
                <Pill>{t.pills.seoAeo}</Pill>
                <Pill>{t.pills.toolIntegration}</Pill>
                <Pill>{t.pills.youtubeSocial}</Pill>
                <Pill>{t.pills.nocode}</Pill>
                <Pill>{t.pills.n8n}</Pill>
                <Pill>{t.pills.growth}</Pill>
              </div>
            </div>

            <div className="md:col-span-5">
              <div className="rounded-3xl border border-[var(--border)] bg-gradient-to-b from-[var(--cardHi)] to-[var(--card2)] p-5 shadow-xl shadow-black/30">
                <div className="grid grid-cols-2 gap-3">
                  <MiniStat label={t.stats.focus} value={t.statValues.focus} />
                  <MiniStat label={t.stats.format} value={t.statValues.format} />
                  <MiniStat label={t.stats.optimization} value={t.statValues.optimization} />
                  <MiniStat label={t.stats.channels} value={t.statValues.channels} />
                </div>
                <div className="mt-4 rounded-2xl border border-[var(--border)] bg-[var(--header)] p-4">
                  <div className="text-sm text-[color:var(--muted)]">{t.quickPack}</div>
                  <ul className="mt-2 space-y-2 text-sm text-[color:var(--chipText)]">
                    {t.packItems.map((x) => (
                      <li key={x} className="flex items-start gap-2">
                        <span className="mt-1 inline-block h-1.5 w-1.5 rounded-full bg-[color:var(--muted2)]" />
                        {x}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-4 flex items-center justify-between">
                  <div className="text-xs text-[color:var(--muted2)]">{t.customizeNote}</div>
                  <a
                    href="#contact"
                    className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--soft)] px-3 py-2 text-sm text-[color:var(--chipText)] hover:bg-[var(--card)]"
                  >
                    {t.nav.contact} <Mail className="h-4 w-4" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Work */}
      <section id="work" className="relative">
        <div className="mx-auto max-w-6xl px-4 py-14">
          <SectionTitle kicker={t.portfolioKicker} title={t.portfolioTitle} desc={t.portfolioDesc} />

          <div className="flex flex-col md:flex-row md:items-center gap-3 md:gap-4 mb-6">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[color:var(--muted3)]" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={t.searchPlaceholder}
                className="w-full rounded-2xl border border-[var(--border)] bg-[var(--soft)] px-10 py-3 text-sm text-[var(--text)] placeholder:text-[color:var(--muted3)] outline-none focus:ring-2 focus:ring-white/20"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {types.map((x) => (
                <button
                  key={x}
                  onClick={() => setFilter(x)}
                  className={cn(
                    "rounded-2xl border px-3 py-2 text-sm",
                    filter === x
                      ? "border-[var(--border)] bg-[var(--primaryBg)] text-[var(--primaryText)]"
                      : "border-[var(--border)] bg-[var(--soft)] text-[color:var(--chipText)] hover:bg-[var(--card)]"
                  )}
                >
                  {x}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {projects.map((p) => (
              <ProjectCard key={p.id} p={p} lang={lang} t={t} />
            ))}
          </div>
        </div>
      </section>

      {/* Services */}
      <section id="services" className="relative">
        <div className="mx-auto max-w-6xl px-4 py-14">
          <SectionTitle kicker={t.servicesKicker} title={t.servicesTitle} desc={t.servicesDesc} />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {(
              [
                {
                  icon: Clapperboard,
                  title:
                    lang === "tr"
                      ? "AI Video + Reklam Üretimi"
                      : lang === "de"
                        ? "KI Video + Werbeproduktion"
                        : "AI Video + Ad Production",
                  sub:
                    lang === "tr" ? "Reels / Shorts / Reklam" : lang === "de" ? "Reels / Shorts / Ads" : "Reels / Shorts / Ads",
                  items: [
                    lang === "tr"
                      ? "Hook–CTA kurgusu, storyboard"
                      : lang === "de"
                        ? "Hook–CTA Struktur, Storyboard"
                        : "Hook–CTA structure, storyboard",
                    lang === "tr"
                      ? "AI destekli görsel/video + kurgu"
                      : lang === "de"
                        ? "KI-gestützte Visuals/Videos + Schnitt"
                        : "AI-assisted visuals/video + editing",
                    lang === "tr"
                      ? "Platform formatları (9:16, 1:1, 16:9)"
                      : lang === "de"
                        ? "Plattform-Formate (9:16, 1:1, 16:9)"
                        : "Platform formats (9:16, 1:1, 16:9)",
                  ],
                },
                {
                  icon: Search,
                  title: "SEO + AEO",
                  sub: "YouTube / Web",
                  items: [
                    lang === "tr"
                      ? "Başlık/açıklama şablonları"
                      : lang === "de"
                        ? "Titel/Description-Templates"
                        : "Title/description templates",
                    lang === "tr"
                      ? "FAQ / snippet odaklı yapı"
                      : lang === "de"
                        ? "FAQ / Snippet-orientierte Struktur"
                        : "FAQ / snippet-oriented structure",
                    lang === "tr"
                      ? "Keyword + trend araştırması"
                      : lang === "de"
                        ? "Keyword- & Trend-Recherche"
                        : "Keyword & trend research",
                  ],
                },
                {
                  icon: Brain,
                  title:
                    lang === "tr" ? "AI Araç Entegrasyonu" : lang === "de" ? "KI-Tool-Integration" : "AI Tool Integration",
                  sub: lang === "tr" ? "Araçlar + Rehberler" : lang === "de" ? "Tooling + Guidelines" : "Tooling + Guidelines",
                  items: [
                    lang === "tr"
                      ? "Use case’e göre araç seçimi"
                      : lang === "de"
                        ? "Tool-Auswahl je Use Case"
                        : "Tool selection per use case",
                    lang === "tr"
                      ? "Prompt setleri + kalite kontrol listesi"
                      : lang === "de"
                        ? "Prompt-Sets + QA-Checkliste"
                        : "Prompt sets + QA checklist",
                    lang === "tr"
                      ? "Mini eğitimler + dokümantasyon"
                      : lang === "de"
                        ? "Mini-Schulungen + Dokumentation"
                        : "Mini trainings + documentation",
                    lang === "tr"
                      ? "Kalite kontrol + marka tutarlılığı"
                      : lang === "de"
                        ? "Qualitätskontrolle + Brand-Konsistenz"
                        : "Quality control & brand consistency",
                  ],
                },
              ] as const
            ).map((card) => (
              <div key={card.title} className="rounded-3xl border border-[var(--border)] bg-[var(--card)] p-6">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-2xl bg-[var(--soft)] border border-[var(--border)] grid place-items-center">
                    <card.icon className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="font-semibold">{card.title}</div>
                    <div className="text-sm text-[color:var(--muted)]">{card.sub}</div>
                  </div>
                </div>
                <ul className="mt-4 space-y-2 text-sm text-[color:var(--chipText)]">
                  {card.items.map((it) => (
                    <li key={it}>{it}</li>
                  ))}
                </ul>
              </div>
            ))}

            {/* Tool set card */}
            <div className="lg:col-span-3 rounded-3xl border border-[var(--border)] bg-gradient-to-b from-[var(--cardHi)] to-[var(--card2)] p-6">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                  <div className="text-sm text-[color:var(--muted)]">{t.toolSetLabel}</div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {toolSet.map((x) => (
                      <Pill key={x.key}>
                        <span className="inline-flex items-center gap-2">
                          <x.icon className="h-4 w-4" />
                          {x.label[lang]}
                        </span>
                      </Pill>
                    ))}
                  </div>
                </div>
                <a
                  href="#contact"
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[var(--primaryBg)] text-[var(--primaryText)] px-5 py-3 text-sm font-medium hover:opacity-90"
                >
                  {t.nav.contact} <ArrowRight className="h-4 w-4" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="relative">
        <div className="mx-auto max-w-6xl px-4 py-14">
          <SectionTitle kicker={t.contactKicker} title={t.contactTitle} desc={t.contactDesc} />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="rounded-3xl border border-[var(--border)] bg-[var(--card)] p-6">
              <div className="text-sm text-[color:var(--muted)]">{t.labels.email}</div>
              <div className="mt-1 text-lg font-semibold">{PERSON.email}</div>
              <div className="mt-4 text-sm text-[color:var(--muted)]">{t.labels.phone}</div>
              <div className="mt-1 text-lg font-semibold">{PERSON.phone}</div>
              <div className="mt-4 text-sm text-[color:var(--muted)]">{t.labels.city}</div>
              <div className="mt-1 text-lg font-semibold">{PERSON.baseCity}</div>
            </div>

            <div className="rounded-3xl border border-[var(--border)] bg-[var(--card)] p-6">
              <div className="text-sm text-[color:var(--muted)]">{t.labels.links}</div>
              <div className="mt-3 flex flex-col gap-2">
                <A
                  href={`mailto:${PERSON.email}`}
                  className="inline-flex items-center gap-2 rounded-2xl border border-[var(--border)] bg-[var(--soft)] px-4 py-3 text-sm text-[color:var(--chipText)] hover:bg-[var(--card)]"
                >
                  <Mail className="h-4 w-4" /> {t.contactBtn}
                </A>

                <A
                  href={buildWhatsAppLink(PERSON.whatsapp, lang, "direct")}
                  className="inline-flex items-center gap-2 rounded-2xl border border-[var(--border)] bg-[var(--soft)] px-4 py-3 text-sm text-[color:var(--chipText)] hover:bg-[var(--card)]"
                >
                  <MessageCircle className="h-4 w-4" /> {t.contactWhatsApp}
                </A>

                <A
                  href={buildWhatsAppLink(PERSON.whatsapp, lang, "chatbot")}
                  className="inline-flex items-center justify-between gap-2 rounded-2xl border border-[var(--border)] bg-[var(--soft)] px-4 py-3 text-sm text-[color:var(--chipText)] hover:bg-[var(--card)]"
                >
                  <span className="inline-flex items-center gap-2">
                    <Brain className="h-4 w-4" /> {t.contactChatbot}
                  </span>
                  <span className="text-xs text-[color:var(--muted3)]">Beta</span>
                </A>

                <A
                  href={PERSON.links.linkedin}
                  className="inline-flex items-center gap-2 rounded-2xl border border-[var(--border)] bg-[var(--soft)] px-4 py-3 text-sm text-[color:var(--chipText)] hover:bg-[var(--card)]"
                >
                  {t.contactLinkedIn} <ExternalLink className="h-4 w-4" />
                </A>
              </div>

              <div className="mt-4 text-xs text-[color:var(--muted3)]">
                {lang === "tr"
                  ? "Not: Growth & monetization çalışmaları partner ile yürütülür. Garanti verilmez; hedef optimizasyon ve süreç desteğidir."
                  : lang === "de"
                    ? "Hinweis: Growth & Monetarisierung erfolgt mit Partner. Keine Garantie; Fokus auf Optimierung und Prozess."
                    : "Note: Growth & monetization is done with a partner. No guarantees; focus is optimization and process."}
              </div>
            </div>
          </div>

          <div className="mt-10 text-center text-xs text-[color:var(--muted3)]">
            © {new Date().getFullYear()} {PERSON.name} · {SITE_URL}
          </div>
        </div>
      </section>
    </div>
  );
}
