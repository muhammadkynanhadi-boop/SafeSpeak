/**
 * Detects words that suggest danger (threats, blackmail, weapons, suicide, self-harm)
 * in English, Indonesian and Chinese. A match only changes what the person sees
 * (help numbers right away) and flags the report for staff. It never makes an
 * automated decision about anyone.
 *
 * The Indonesian and Chinese terms are an initial list: ask native speakers and
 * campus counsellors to review and extend them.
 */

export type UrgentCategory = "threat" | "blackmail" | "weapon" | "suicide" | "self_harm";

const PATTERNS: Record<UrgentCategory, RegExp[]> = {
  threat: [
    /\bthreat/i, // threat, threats, threaten, threatened, threatening
    /\bancam/i, // ancam, ancaman, (dia) ancam
    /\b(mengancam|diancam|terancam)\b/i,
    /威脅|威胁|恐嚇|恐吓/,
  ],
  blackmail: [
    /\bblackmail/i,
    /\bextort/i,
    /\bsextortion\b/i,
    // Whole words only: "peras" is inside "perasaan" (feeling).
    /\b(peras|memeras|diperas|pemerasan)\b/i,
    /勒索|敲詐|敲诈/,
  ],
  weapon: [
    /\bweapons?\b/i,
    /\bknife\b|\bknives\b/i,
    /\bguns?\b/i,
    /\b(senjata|pisau|pistol|senjata tajam|sajam)\b/i,
    /武器|持刀|拿刀|刀子|槍|枪/,
  ],
  suicide: [
    /\bsuicid/i, // suicide, suicidal
    /\bkill(ing)? myself\b/i,
    /\bend(ing)? my life\b/i,
    /\bwant to die\b/i,
    /\bbunuh diri\b/i,
    /\b(ingin|mau|pengen|pingin) mati\b/i,
    /自殺|自杀|輕生|轻生|想死|不想活/,
  ],
  self_harm: [
    /\bself[\s-]?harm/i,
    /\bhurt(ing)? myself\b/i,
    /\bcut(ting)? myself\b/i,
    /\b(menyakiti|melukai) diri\b/i,
    /自殘|自残|自傷|自伤|傷害自己|伤害自己|割腕/,
  ],
};

export function detectUrgent(text: string | null | undefined): { urgent: boolean; categories: UrgentCategory[] } {
  if (!text) return { urgent: false, categories: [] };
  const normalized = text.normalize("NFKC");
  const categories = (Object.keys(PATTERNS) as UrgentCategory[]).filter((cat) =>
    PATTERNS[cat].some((re) => re.test(normalized)),
  );
  return { urgent: categories.length > 0, categories };
}
