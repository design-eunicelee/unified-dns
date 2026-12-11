export interface DesignHubConfig {
  product: { slug: string; name: string; shortName: string };
  shell: { title: string; subtitle: string };
  features: { capacity: boolean };
}

/** Product-owned identity only; operational data stays in Supabase. */
export const designHubConfig = {
  product: {
    slug: "foundation-template",
    name: "Design Hub Template",
    shortName: "Template",
  },
  shell: {
    title: "Design Hub Template",
    subtitle: "Plan projects across quarters and keep their UX health visible.",
  },
  features: { capacity: false },
} as const satisfies DesignHubConfig;
