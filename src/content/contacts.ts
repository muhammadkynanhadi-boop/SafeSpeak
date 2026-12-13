/**
 * Help contacts. This file is the seed for the `contacts` table; once the database
 * is connected, staff edit contacts in the staff area and this list is only a fallback.
 *
 * verified_at is null until a person has called or checked the official source.
 * The page then shows "Not checked yet". Do not set a date you have not checked yourself.
 */
export type Country = "ID" | "TW";
export type ContactKind = "emergency" | "support" | "campus";

export type Contact = {
  id: string;
  country: Country;
  kind: ContactKind;
  title_en: string;
  title_id: string;
  title_zh: string;
  note_en?: string;
  note_id?: string;
  note_zh?: string;
  phone?: string;
  /** Digits dialled by a tel: link, if different from the display number. */
  dial?: string;
  url?: string;
  verified_at: string | null;
};

export const seedContacts: Contact[] = [
  // Indonesia
  {
    id: "id-112",
    country: "ID",
    kind: "emergency",
    title_en: "National emergency number",
    title_id: "Nomor darurat nasional",
    title_zh: "全國緊急電話",
    note_en: "Police, ambulance and fire.",
    note_id: "Polisi, ambulans, dan pemadam kebakaran.",
    note_zh: "警察、救護車與消防。",
    phone: "112",
    verified_at: null,
  },
  {
    id: "id-sapa-129",
    country: "ID",
    kind: "support",
    title_en: "SAPA 129 (Ministry of Women's Empowerment and Child Protection)",
    title_id: "SAPA 129 (Kementerian Pemberdayaan Perempuan dan Perlindungan Anak)",
    title_zh: "SAPA 129（印尼婦女賦權與兒童保護部）",
    note_en: "Support for violence against women and children.",
    note_id: "Layanan untuk kekerasan terhadap perempuan dan anak.",
    note_zh: "針對婦女與兒童遭受暴力的協助。",
    phone: "129",
    verified_at: null,
  },
  {
    id: "id-komdigi",
    country: "ID",
    kind: "support",
    title_en: "Komdigi: report harmful online content",
    title_id: "Komdigi: aduan konten negatif",
    title_zh: "Komdigi：檢舉有害網路內容",
    note_en: "Official complaint page of the Ministry of Communication and Digital Affairs.",
    note_id: "Halaman pengaduan resmi Kementerian Komunikasi dan Digital.",
    note_zh: "印尼通訊與數位事務部的官方檢舉頁面。",
    url: "https://aduankonten.id",
    verified_at: null,
  },
  // Taiwan
  {
    id: "tw-110",
    country: "TW",
    kind: "emergency",
    title_en: "Police",
    title_id: "Polisi",
    title_zh: "報案（警察）",
    phone: "110",
    verified_at: null,
  },
  {
    id: "tw-119",
    country: "TW",
    kind: "emergency",
    title_en: "Fire and ambulance",
    title_id: "Pemadam kebakaran dan ambulans",
    title_zh: "消防與救護車",
    phone: "119",
    verified_at: null,
  },
  {
    id: "tw-113",
    country: "TW",
    kind: "support",
    title_en: "113 Protection hotline",
    title_id: "113 Saluran perlindungan",
    title_zh: "113 保護專線",
    note_en: "Domestic violence, sexual violence, and child and youth protection. 24 hours.",
    note_id: "Kekerasan dalam rumah tangga, kekerasan seksual, serta perlindungan anak dan remaja. 24 jam.",
    note_zh: "家庭暴力、性暴力、兒少保護。24 小時。",
    phone: "113",
    verified_at: null,
  },
  {
    id: "tw-cwlf",
    country: "TW",
    kind: "support",
    title_en: "Child Welfare League Foundation anti-bullying hotline",
    title_id: "Saluran anti-perundungan Child Welfare League Foundation",
    title_zh: "兒童福利聯盟文教基金會 反霸凌專線",
    phone: "04-2202-5399 #4",
    dial: "0422025399,4",
    verified_at: null,
  },
  // Campus (PLACEHOLDERS: replace with the real campus contacts)
  {
    id: "campus-security",
    country: "ID",
    kind: "campus",
    title_en: "Campus security (placeholder)",
    title_id: "Keamanan kampus (contoh)",
    title_zh: "校園保全（範例）",
    note_en: "Replace with the real number in the staff area.",
    note_id: "Ganti dengan nomor asli di area staf.",
    note_zh: "請在工作人員區更換為真實號碼。",
    phone: "000-000-0000",
    verified_at: null,
  },
  {
    id: "campus-counselling",
    country: "TW",
    kind: "campus",
    title_en: "Counselling centre (placeholder)",
    title_id: "Pusat konseling (contoh)",
    title_zh: "諮商中心（範例）",
    note_en: "Replace with the real number in the staff area.",
    note_id: "Ganti dengan nomor asli di area staf.",
    note_zh: "請在工作人員區更換為真實號碼。",
    phone: "000-000-0000",
    verified_at: null,
  },
];

/** Contacts shown on the "under 18" screen of the age check. */
export const youthContactIds = ["id-sapa-129", "id-112", "tw-113", "tw-cwlf", "tw-110"];
