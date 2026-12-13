/**
 * Figures shown on "The data" page. Edit this file to update or add sources.
 *
 * - `statement.en` is the exact wording supplied by the project owner. Do not paraphrase it.
 * - `statement.id` and `statement.zh` are MACHINE TRANSLATIONS awaiting native-speaker review.
 * - who / where / when / sample: use "not_stated" when the source does not say, rather than guessing.
 * - `when` is the publication year unless the data-collection year is known.
 */
import type { Country } from "./contacts";

type L10n = { en: string; id: string; zh: string };

export type Study = {
  id: string;
  country: Country;
  statement: L10n;
  who: L10n;
  where: L10n;
  when: L10n;
  sample: L10n | "not_stated";
  citation: string;
  url?: string;
  /** Fields the project owner should double-check against the original source. */
  toVerify?: string[];
};

export const studies: Study[] = [
  {
    id: "id-ministry-lecturers",
    country: "ID",
    statement: {
      en: "63% of lecturers who said sexual violence occurred on their campus did not report the cases they knew about.",
      id: "63% dosen yang menyatakan pernah terjadi kekerasan seksual di kampusnya tidak melaporkan kasus yang mereka ketahui.",
      zh: "表示自己校園曾發生性暴力的講師中，有 63% 沒有通報他們所知道的案件。",
    },
    who: { en: "University lecturers", id: "Dosen perguruan tinggi", zh: "大學講師" },
    where: { en: "Indonesia", id: "Indonesia", zh: "印尼" },
    when: { en: "Survey reported in 2021", id: "Survei dilaporkan pada 2021", zh: "調查於 2021 年公布" },
    sample: "not_stated",
    citation: "Ministry of Education survey, via VOI",
    toVerify: ["when", "sample", "url"],
  },
  {
    id: "id-bengkulu",
    country: "ID",
    statement: {
      en: "28.4% prevalence among 525 students in Bengkulu City, and only 4.7% of victims reported to campus authorities.",
      id: "Prevalensi 28,4% di antara 525 mahasiswa di Kota Bengkulu, dan hanya 4,7% korban yang melapor ke pihak kampus.",
      zh: "明古魯市 525 名大學生中盛行率為 28.4%，且只有 4.7% 的受害者向校方通報。",
    },
    who: { en: "University students", id: "Mahasiswa", zh: "大學生" },
    where: { en: "Bengkulu City, Indonesia", id: "Kota Bengkulu, Indonesia", zh: "印尼明古魯市" },
    when: { en: "Published 2026", id: "Terbit 2026", zh: "2026 年發表" },
    sample: { en: "525 students", id: "525 mahasiswa", zh: "525 名學生" },
    citation: "Kosvianti and Pratiwi, 2026, Avicenna: Jurnal Ilmiah, 21(2)",
    url: "https://doi.org/10.36085/avicenna.v21i2.11439",
  },
  {
    id: "id-east-java",
    country: "ID",
    statement: {
      en: "56.8% of 155 undergraduates in East Java reported experiencing sexual violence.",
      id: "56,8% dari 155 mahasiswa S1 di Jawa Timur melaporkan pernah mengalami kekerasan seksual.",
      zh: "東爪哇 155 名大學部學生中，有 56.8% 表示曾經歷性暴力。",
    },
    who: { en: "Undergraduate students", id: "Mahasiswa S1", zh: "大學部學生" },
    where: { en: "East Java, Indonesia", id: "Jawa Timur, Indonesia", zh: "印尼東爪哇" },
    when: { en: "Published 2024", id: "Terbit 2024", zh: "2024 年發表" },
    sample: { en: "155 undergraduates", id: "155 mahasiswa S1", zh: "155 名大學部學生" },
    citation: "Winingsih et al., 2024, Jurnal Konseling dan Pendidikan, 12(4)",
    url: "https://doi.org/10.29210/1129100",
  },
  {
    id: "tw-college-assault",
    country: "TW",
    statement: {
      en: "6% of 617 college students reported sexual assault while in college, only 23% of survivors sought formal help.",
      id: "6% dari 617 mahasiswa melaporkan mengalami kekerasan seksual selama kuliah, dan hanya 23% penyintas yang mencari bantuan formal.",
      zh: "617 名大學生中有 6% 表示在大學期間曾遭受性侵害，而只有 23% 的倖存者尋求正式協助。",
    },
    who: { en: "College students", id: "Mahasiswa", zh: "大學生" },
    where: { en: "Taiwan", id: "Taiwan", zh: "臺灣" },
    when: { en: "Published 2021", id: "Terbit 2021", zh: "2021 年發表" },
    sample: { en: "617 college students", id: "617 mahasiswa", zh: "617 名大學生" },
    citation: "Wang and Huang, 2021, Bulletin of Educational Psychology, 53(1)",
    url: "https://doi.org/10.6251/BEP.202109_53(1).0003",
  },
  {
    id: "tw-taipei-cyberbullying",
    country: "TW",
    statement: {
      en: "19.3% of 2,028 Taipei high-school students were involved in cyberbullying in any role.",
      id: "19,3% dari 2.028 siswa SMA di Taipei terlibat dalam perundungan siber dalam peran apa pun.",
      zh: "2,028 名臺北高中生中，有 19.3% 以任何角色涉入網路霸凌。",
    },
    who: { en: "High-school students", id: "Siswa SMA", zh: "高中生" },
    where: { en: "Taipei, Taiwan", id: "Taipei, Taiwan", zh: "臺灣臺北" },
    when: { en: "Published 2019", id: "Terbit 2019", zh: "2019 年發表" },
    sample: { en: "2,028 students", id: "2.028 siswa", zh: "2,028 名學生" },
    citation: "Wang et al., 2019, BMC Public Health, 19:1756",
    url: "https://doi.org/10.1186/s12889-019-8116-z",
  },
  {
    id: "tw-illumination",
    country: "TW",
    statement: {
      en: "Illumination was the most important factor in perceived safety in the evening and after 23:00.",
      id: "Pencahayaan adalah faktor terpenting bagi rasa aman pada malam hari dan setelah pukul 23.00.",
      zh: "在傍晚與 23:00 之後，照明是影響安全感最重要的因素。",
    },
    who: { en: "Study participants (see source)", id: "Peserta penelitian (lihat sumber)", zh: "研究參與者（見原文）" },
    where: { en: "Taiwan", id: "Taiwan", zh: "臺灣" },
    when: { en: "Published 2019", id: "Terbit 2019", zh: "2019 年發表" },
    sample: "not_stated",
    citation: "Chang, 2019, Journal of Architecture, 109, 93-110",
    url: "https://doi.org/10.3966/101632122019090109006",
    toVerify: ["who", "sample"],
  },
  {
    id: "id-middle-school-cyberbullying",
    country: "ID",
    statement: {
      en: "Cyberbullying was the most prevalent form of bullying among middle school students after the pandemic.",
      id: "Perundungan siber adalah bentuk perundungan yang paling banyak terjadi di kalangan siswa SMP setelah pandemi.",
      zh: "疫情後，網路霸凌是國中生之間最普遍的霸凌形式。",
    },
    who: { en: "Middle school students", id: "Siswa SMP", zh: "國中生" },
    where: { en: "Indonesia", id: "Indonesia", zh: "印尼" },
    when: { en: "Published 2024 (after the pandemic)", id: "Terbit 2024 (setelah pandemi)", zh: "2024 年發表（疫情後）" },
    sample: { en: "N = 943", id: "N = 943", zh: "N = 943" },
    citation: "Borualogo et al., 2024, Jurnal Psikologi, 51(1)",
    url: "https://doi.org/10.22146/jpsi.90980",
  },
];
