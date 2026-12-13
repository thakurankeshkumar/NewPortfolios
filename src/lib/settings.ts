import { unstable_cache } from "next/cache";
import { notFound } from "next/navigation";
import { db } from "./db";
import { Settings } from "@/models";

export interface Service {
  title: string;
  promise: string;
  bullets: string;
  timeline: string;
  price: string;
  active: boolean
}
export interface SiteSettings {
  siteName: string;
  seo: {
    description: string
  };
  maintenance: {
    enabled: boolean;
    message: string
  };
  contact: {
    receivingEnabled: boolean
  };
  sections: Record<string, boolean>;
  hero: {
    headline: string;
    intro: string;
    location: string;
    availability: string;
    status: string
  };
  home: {
    blocks: Record<"work" | "services" | "about" | "currently" | "writing" | "cta", boolean>;
    aboutShort: string;
    ctaLine: string;
    replyTime: string
  };
  currently: {
    building: string;
    learning: string;
    reading: string;
    updatedAt: string
  };
  socials: {
    email: string;
    github: string;
    linkedin: string;
    x: string
  };
  about: {
    intro: string;
    story: string;
    beyond: string;
    learning: string;
    stack: {
      label: string;
      items: string
    }[];
    timeline: {
      year: string;
      title: string;
      text: string
    }[]
  };
  services: {
    intro: string;
    showPrices: boolean;
    items: Service[];
    steps: {
      title: string;
      text: string
    }[];
    faqs: {
      q: string;
      a: string
    }[]
  };
  resume: {
    role: string;
    pdfUrl: string;
    updatedAt: string;
    achievements: string;
    skills: {
      label: string;
      items: string
    }[];
    education: {
      school: string;
      degree: string;
      period: string;
      notes: string
    }[];
    experience: {
      org: string;
      role: string;
      period: string;
      bullets: string
    }[];
    projects: {
      title: string;
      stack: string;
      bullets: string;
      link: string
    }[];
  };
  content: {
    intro: string;
    items: {
      title: string;
      url: string;
      platform: string;
      kind: "video" | "short" | "reel" | "post";
      duration: string;
      thumbId: string;
      note: string;
      date: string;
      visible: boolean
    }[]
  };
}

export const D: SiteSettings = {
  siteName: "Ankesh",
  seo: {
    description: "Full-stack developer and CS student. Case studies, writing and freelance work."
  },
  maintenance: {
    enabled: false,
    message: "Back soon."
  },
  contact: {
    receivingEnabled: true
  },
  sections: {
    resume: true,
    services: true,
    writing: true,
    content: true
  },
  hero: {
    headline: "I build things for the web, and I like *finishing* them.",
    intro: "CS student writing full-stack products. Here is what I made, how it works, and what went wrong along the way.",
    location: "Punjab, India",
    availability: "open to internships",
    status: "Open to internships and freelance work",
  },
  home: {
    blocks: {
      work: true,
      services: true,
      about: true,
      currently: true,
      writing: true,
      cta: true
    },
    aboutShort: "",
    ctaLine: "Have a role or a project in mind? Tell me about it.",
    replyTime: "Usually replies within 24 hours."
  },
  currently: {
    building: "",
    learning: "",
    reading: "",
    updatedAt: ""
  },
  socials: {
    email: "",
    github: "",
    linkedin: "",
    x: ""
  },
  about: {
    intro: "",
    story: "",
    beyond: "",
    learning: "",
    stack: [],
    timeline: []
  },
  services: {
    intro: "",
    showPrices: true,
    items: [],
    steps: [],
    faqs: []
  },
  resume: {
    role: "",
    pdfUrl: "",
    updatedAt: "",
    achievements: "",
    skills: [],
    education: [],
    experience: [],
    projects: []
  },
  content: { 
    intro: "", 
    items: [] 
  },
};

/* eslint-disable @typescript-eslint/no-explicit-any */
export const getSettings = unstable_cache(
  async (): Promise<SiteSettings> => {
    await db();
    const s: any = await Settings.findOneAndUpdate({ key: "main" }, { $setOnInsert: { key: "main" } }, { upsert: true, new: true, setDefaultsOnInsert: true })
      .select("-secretCodeHash")
      .lean();
    const out: any = { siteName: s?.siteName ?? D.siteName };
    for (const k of Object.keys(D) as (keyof SiteSettings)[]) {
      if (k === "siteName") continue;
      out[k] = { ...(D as any)[k], ...(s?.[k] ?? {}) };
    }
    out.home.blocks = { ...D.home.blocks, ...(s?.home?.blocks ?? {}) };
    out.content.items = (out.content.items ?? []).map((item: any) => ({
      ...item,
      kind: ["video", "short", "reel", "post"].includes(item.kind) ? item.kind : "video",
      duration: item.duration ?? "",
    }));
    return JSON.parse(JSON.stringify(out)) as SiteSettings;
  },
  ["site-settings"],
  { tags: ["settings"] }
);

export async function requireSection(key: "resume" | "services" | "writing" | "content") {
  const s = await getSettings();
  if (s.sections[key] === false) notFound();
  return s;
}
export const lines = (t: string) => t.split("\n").map((x) => x.trim()).filter(Boolean);
