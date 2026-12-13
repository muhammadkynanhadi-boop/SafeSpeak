import type { SchoolId } from "@/config/site";

export type School = {
  id: SchoolId;
  country: "ID" | "TW";
  /** Official names; only Feng-Hsin has a separate Chinese name. */
  name: { en: string; id: string; zh: string };
};

export const schools: School[] = [
  {
    id: "labschool-jakarta",
    country: "ID",
    name: { en: "SMA Labschool Jakarta", id: "SMA Labschool Jakarta", zh: "SMA Labschool Jakarta" },
  },
  {
    id: "fenghsin",
    country: "TW",
    name: {
      en: "National Feng-Hsin Senior High School",
      id: "National Feng-Hsin Senior High School",
      zh: "國立鳳新高級中學",
    },
  },
];

export function getSchool(id: string): School | undefined {
  return schools.find((s) => s.id === id);
}

/** The school a visitor most likely belongs to, from the page language. */
export function defaultSchoolFor(locale: string): School {
  return schools.find((s) => s.country === (locale === "zh-TW" ? "TW" : "ID")) ?? schools[0];
}
