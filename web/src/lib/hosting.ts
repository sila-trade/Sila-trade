import type { Tri } from "./i18n";

/**
 * Where Sila's data is held, said the same in the FAQ and in the privacy policy (audit 228 KBS-07), as render.yaml and
 * the database's project have it. Its own module: the policy is read by the server too, which has none of the site's
 * icons (site.ts).
 */
export const HOSTING: Tri = {
  en: "Render in Frankfurt for the application, Neon in the European Union for the database",
  ar: "‏Render في فرانكفورت للتطبيق، و‏Neon في الاتحاد الأوروبي لقاعدة البيانات",
  ru: "Render во Франкфурте для приложения, Neon в Евросоюзе для базы данных",
};
