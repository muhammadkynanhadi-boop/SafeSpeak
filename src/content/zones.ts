/**
 * PLACEHOLDER zones used until the database is connected (and as seed data).
 * Staff can add, rename and reorder zones in the staff area.
 * id and zh-TW names are machine translations: see messages/TRANSLATION_REVIEW.md.
 */
export type Zone = {
  id: string;
  name_en: string;
  name_id: string;
  name_zh: string;
  sort: number;
};

export const seedZones: Zone[] = [
  { id: "z-main-gate", name_en: "Main gate", name_id: "Gerbang utama", name_zh: "校門口", sort: 10 },
  { id: "z-library", name_en: "Library", name_id: "Perpustakaan", name_zh: "圖書館", sort: 20 },
  { id: "z-lecture", name_en: "Lecture buildings", name_id: "Gedung kuliah", name_zh: "教學大樓", sort: 30 },
  { id: "z-canteen", name_en: "Canteen", name_id: "Kantin", name_zh: "學生餐廳", sort: 40 },
  { id: "z-sports", name_en: "Sports hall and field", name_id: "Gedung olahraga dan lapangan", name_zh: "體育館與操場", sort: 50 },
  { id: "z-dorm-path", name_en: "Path to dormitories", name_id: "Jalan menuju asrama", name_zh: "往宿舍的路", sort: 60 },
  { id: "z-parking", name_en: "Parking area", name_id: "Area parkir", name_zh: "停車場", sort: 70 },
  { id: "z-bus-stop", name_en: "Bus stop", name_id: "Halte bus", name_zh: "公車站", sort: 80 },
  { id: "z-prayer", name_en: "Prayer rooms", name_id: "Musala dan ruang ibadah", name_zh: "祈禱室", sort: 90 },
  { id: "z-back-road", name_en: "Back road and side entrance", name_id: "Jalan belakang dan pintu samping", name_zh: "後門與側邊小路", sort: 100 },
];
