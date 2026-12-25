import type { SongCountry } from "@/lib/song-types";

/**
 * The SafeSpeak team's starter playlist: well-known, clean songs for a hard day, in English,
 * Indonesian and Mandarin. Each note is written by the team in all three site languages, so
 * every page shows notes in its own language. The player labels these "Picked by the SafeSpeak
 * team"; they are never presented as student notes. Apple details (title, cover, preview, link)
 * are looked up by ID on the server. Checked against Apple's stores on 2026-12-25.
 */
export type StarterNote = { en: string; id: string; "zh-TW": string };

export const starterPlaylist: { trackId: number; country: SongCountry; note: StarterNote }[] = [
  // Fix You — Coldplay
  { trackId: 1123076826, country: "us", note: { en: "For when you tried your best and it still went wrong.", id: "Buat saat kamu udah berusaha sebaik mungkin, tapi tetap gagal.", "zh-TW": "給已經盡力了，事情還是不順的你。" } },
  // Lean On Me — Bill Withers
  { trackId: 391725484, country: "us", note: { en: "You can ask for help. Really.", id: "Kamu boleh minta tolong. Beneran.", "zh-TW": "你可以開口求助，真的。" } },
  // Count on Me — Bruno Mars
  { trackId: 576655102, country: "us", note: { en: "For the new kid. It gets easier.", id: "Buat anak baru. Nanti makin gampang kok.", "zh-TW": "給剛轉來的你，會越來越好的。" } },
  // Vienna — Billy Joel
  { trackId: 158618071, country: "us", note: { en: "You're not behind. Slow down.", id: "Kamu gak ketinggalan. Pelan-pelan aja.", "zh-TW": "你沒有落後，慢慢來。" } },
  // Unwritten — Natasha Bedingfield
  { trackId: 430514893, country: "us", note: { en: "Today is still unwritten. So is tomorrow.", id: "Hari ini belum ditulis. Besok juga.", "zh-TW": "今天還沒寫完，明天也是。" } },
  // Magic Shop — BTS
  { trackId: 1598730988, country: "us", note: { en: "A song that says: you can rest here.", id: "Lagu yang bilang: kamu boleh istirahat di sini.", "zh-TW": "這首歌在說：你可以在這裡休息。" } },
  // Here Comes the Sun — The Beatles
  { trackId: 1441164589, country: "us", note: { en: "It's been a long, cold week. The sun still comes back.", id: "Minggu ini panjang dan dingin. Mataharinya tetap balik.", "zh-TW": "這週又長又冷，但太陽還是會回來。" } },
  // Three Little Birds — Bob Marley & The Wailers
  { trackId: 1469575900, country: "us", note: { en: "Every little thing is gonna be alright. Breathe.", id: "Semuanya bakal baik-baik aja. Tarik napas.", "zh-TW": "一切都會好起來的，深呼吸。" } },
  // Keep Your Head Up — Andy Grammer
  { trackId: 1836434440, country: "us", note: { en: "Bad days don't get the final say.", id: "Hari yang buruk gak berhak menentukan akhirnya.", "zh-TW": "糟糕的日子不會是結局。" } },
  // Rise Up — Andra Day
  { trackId: 996788062, country: "us", note: { en: "For when getting up is the whole achievement.", id: "Buat hari-hari saat bisa bangun aja udah pencapaian.", "zh-TW": "給光是起床就很了不起的日子。" } },
  // Fight Song — Rachel Platten
  { trackId: 1061182684, country: "us", note: { en: "Turn it up when you need to feel brave.", id: "Putar keras-keras pas kamu butuh berani.", "zh-TW": "需要勇氣的時候，把音量開大。" } },
  // Breathe (2 AM) — Anna Nalick
  { trackId: 153438355, country: "us", note: { en: "Just breathe. That's enough for right now.", id: "Bernapas aja dulu. Itu udah cukup buat sekarang.", "zh-TW": "先呼吸就好，現在這樣就夠了。" } },
  // Let It Be — The Beatles
  { trackId: 1441164738, country: "us", note: { en: "Some things you don't have to fix tonight.", id: "Ada hal yang gak harus kamu beresin malam ini.", "zh-TW": "有些事不用今晚就解決。" } },
  // Bridge Over Troubled Water — Simon & Garfunkel
  { trackId: 324127934, country: "us", note: { en: "Someone will be there. Let them.", id: "Akan ada yang nemenin. Biarin mereka bantu.", "zh-TW": "會有人陪著你，讓他們幫你。" } },
  // Everybody Hurts — R.E.M.
  { trackId: 1440949865, country: "us", note: { en: "Everybody hurts sometimes. You're not alone in it.", id: "Semua orang pernah terluka. Kamu gak sendirian.", "zh-TW": "每個人都會受傷，你並不孤單。" } },
  // The Climb — Miley Cyrus
  { trackId: 1440632860, country: "us", note: { en: "It's okay that it's hard. Keep climbing.", id: "Gak apa-apa kalau rasanya berat. Terus mendaki.", "zh-TW": "很難也沒關係，繼續往上爬。" } },
  // Shake It Out — Florence + the Machine
  { trackId: 1440766994, country: "us", note: { en: "Shake off the day. Start again tomorrow.", id: "Lepasin hari ini. Mulai lagi besok.", "zh-TW": "把今天甩掉，明天重新開始。" } },
  // Put Your Records On — Corinne Bailey Rae
  { trackId: 724884380, country: "us", note: { en: "Put this on, let your hair down, relax.", id: "Putar ini, lepasin semuanya, santai dulu.", "zh-TW": "放這首歌，好好放鬆一下。" } },
  // Rainbow — Kacey Musgraves
  { trackId: 1440918405, country: "us", note: { en: "The storm is over, even if it doesn't feel like it yet.", id: "Badainya udah lewat, walau belum kerasa.", "zh-TW": "暴風雨已經過去了，就算你還沒感覺到。" } },
  // Brave — Sara Bareilles
  { trackId: 1440504730, country: "us", note: { en: "Say what you need to say. Your voice matters.", id: "Bilang apa yang perlu kamu bilang. Suaramu penting.", "zh-TW": "說出你想說的話，你的聲音很重要。" } },
  // Firework — Katy Perry
  { trackId: 716192625, country: "us", note: { en: "You were never meant to blend in.", id: "Kamu gak harus sama kayak yang lain.", "zh-TW": "你本來就不需要跟別人一樣。" } },
  // Hold On — Wilson Phillips
  { trackId: 723895262, country: "us", note: { en: "Hold on for one more day. Things can change.", id: "Bertahan satu hari lagi. Semuanya bisa berubah.", "zh-TW": "再撐一天，事情會改變的。" } },
  // You Will Be Found — Ben Platt, Kristolyn Lloyd, Will Roland, Laura Dreyfuss & Original Broadway Cast of Dear Evan Hansen
  { trackId: 1178260067, country: "us", note: { en: "Even when you feel alone, someone sees you.", id: "Walau kamu merasa sendirian, ada yang melihatmu.", "zh-TW": "就算覺得孤單，也有人看見你。" } },
  // This Is Me — Keala Settle & The Greatest Showman Ensemble
  { trackId: 1299856916, country: "us", note: { en: "For anyone who's been told they're too much.", id: "Buat yang pernah dibilang terlalu berlebihan.", "zh-TW": "給曾經被說「太過頭」的你。" } },
  // Somewhere Only We Know — Keane
  { trackId: 1445287036, country: "us", note: { en: "A quiet song for a loud day.", id: "Lagu tenang buat hari yang berisik.", "zh-TW": "給吵雜的一天，一首安靜的歌。" } },
  // Saturn — Sleeping At Last
  { trackId: 1205882985, country: "us", note: { en: "Slow, soft, and good for lying on the floor.", id: "Pelan, lembut, enak didengerin sambil rebahan.", "zh-TW": "很慢、很輕，適合躺在地上聽。" } },
  // golden hour — JVKE
  { trackId: 1640157165, country: "us", note: { en: "Something warm for a grey day.", id: "Sesuatu yang hangat buat hari yang kelabu.", "zh-TW": "給灰灰的一天，一點溫暖。" } },
  // breathin — Ariana Grande
  { trackId: 1399204219, country: "us", note: { en: "When your head is loud, just keep breathing.", id: "Kalau pikiranmu lagi berisik, terus bernapas aja.", "zh-TW": "腦袋很吵的時候，就繼續呼吸。" } },
  // Be Alright — Dean Lewis
  { trackId: 1435118880, country: "us", note: { en: "It doesn't feel like it now, but you'll be alright.", id: "Sekarang belum kerasa, tapi kamu bakal baik-baik aja.", "zh-TW": "現在還感覺不到，但你會沒事的。" } },
  // Keep Holding On — Avril Lavigne
  { trackId: 268993837, country: "us", note: { en: "Hold on. You're not going through this alone.", id: "Bertahan ya. Kamu gak ngelewatin ini sendirian.", "zh-TW": "撐住，你不是一個人在面對。" } },
  // Scars to Your Beautiful — Alessia Cara
  { trackId: 1440827194, country: "us", note: { en: "You don't need to change to be worth it.", id: "Kamu gak perlu berubah biar berharga.", "zh-TW": "你不需要改變，也值得被珍惜。" } },
  // Who You Are — Jessie J
  { trackId: 1440808688, country: "us", note: { en: "It's okay not to be okay.", id: "Gak apa-apa kalau lagi gak baik-baik aja.", "zh-TW": "不好也沒關係。" } },
  // I Lived — OneRepublic
  { trackId: 1471704329, country: "us", note: { en: "Hope you get to say you lived. Every bit.", id: "Semoga kamu bisa bilang kamu benar-benar hidup.", "zh-TW": "希望你能說，自己好好活過每一刻。" } },
  // Shake It Off — Taylor Swift
  { trackId: 1440933651, country: "us", note: { en: "For when people talk. Let them.", id: "Buat saat orang-orang ngomongin kamu. Biarin aja.", "zh-TW": "別人在說閒話的時候，就讓他們說吧。" } },
  // Rehat — Kunto Aji
  { trackId: 1509862732, country: "id", note: { en: "Take a break. Try again tomorrow.", id: "Istirahat dulu. Besok lagi.", "zh-TW": "先休息一下，明天再繼續。" } },
  // Secukupnya — Hindia
  { trackId: 1461737327, country: "id", note: { en: "It's okay to be sad. You don't have to hold it in.", id: "Sedih boleh kok, gak usah ditahan.", "zh-TW": "難過也可以，不用忍著。" } },
  // Manusia Kuat — Tulus
  { trackId: 1137907564, country: "id", note: { en: "Look how far you've already come.", id: "Kamu udah sejauh ini lho.", "zh-TW": "你已經走了這麼遠了。" } },
  // Diri — Tulus
  { trackId: 1612164680, country: "id", note: { en: "For anyone being way too hard on themselves.", id: "Buat yang lagi keras banget sama dirinya sendiri.", "zh-TW": "給對自己太嚴格的你。" } },
  // Pilu Membiru — Kunto Aji
  { trackId: 1509862728, country: "id", note: { en: "If you're missing someone, listen to this slowly.", id: "Kalau lagi kangen seseorang, dengerin ini pelan-pelan.", "zh-TW": "想念某個人的時候，慢慢聽這首。" } },
  // Evaluasi — Hindia
  { trackId: 1456264904, country: "id", note: { en: "It's okay if you haven't figured it all out yet.", id: "Gak apa-apa belum jadi apa-apa.", "zh-TW": "還沒有成為什麼也沒關係。" } },
  // Rumah Ke Rumah — Hindia
  { trackId: 1481804589, country: "id", note: { en: "For anyone looking for a place to come home to.", id: "Buat yang lagi nyari tempat buat pulang.", "zh-TW": "給正在找地方回家的你。" } },
  // Membasuh (feat. Rara Sekar) — Hindia
  { trackId: 1481804581, country: "id", note: { en: "Let today pass. We'll try again tomorrow.", id: "Biar hari ini lewat dulu, besok kita coba lagi.", "zh-TW": "讓今天先過去，明天再試一次。" } },
  // Gajah — Tulus
  { trackId: 823622718, country: "id", note: { en: "For anyone who's been teased. You're more than their words.", id: "Buat yang pernah diejek. Kamu lebih dari kata mereka.", "zh-TW": "給被嘲笑過的你，你不只是他們說的那樣。" } },
  // Monokrom — Tulus
  { trackId: 1137907946, country: "id", note: { en: "Remember the people who've always been there for you.", id: "Inget lagi orang-orang yang selalu ada buat kamu.", "zh-TW": "想想那些一直陪著你的人。" } },
  // Tujuh Belas — Tulus
  { trackId: 1612164136, country: "id", note: { en: "Being young is messy. Take it slowly.", id: "Masa muda memang berantakan. Nikmati pelan-pelan.", "zh-TW": "青春本來就很亂，慢慢享受。" } },
  // Langit Abu-Abu — Tulus
  { trackId: 1137907715, country: "id", note: { en: "Grey skies clear up too.", id: "Langit abu-abu juga nanti cerah lagi.", "zh-TW": "灰色的天空也會再放晴。" } },
  // Pulang — Float
  { trackId: 1861872428, country: "id", note: { en: "If you're tired, go home and rest. Nothing wrong with that.", id: "Kalau capek, pulang dulu. Gak ada yang salah.", "zh-TW": "累了就先回家，這沒有錯。" } },
  // Sementara — Float
  { trackId: 1846365033, country: "id", note: { en: "This heavy feeling is only for now.", id: "Yang berat ini cuma sementara.", "zh-TW": "這份沉重只是暫時的。" } },
  // Bertaut — Nadin Amizah
  { trackId: 1512861068, country: "id", note: { en: "For when you miss a hug from your mum.", id: "Buat yang lagi kangen dipeluk ibu.", "zh-TW": "給想念媽媽擁抱的你。" } },
  // Sorai — Nadin Amizah
  { trackId: 1446698618, country: "id", note: { en: "A gentle song for a tired heart.", id: "Lagu lembut buat hati yang lagi capek.", "zh-TW": "給疲憊的心，一首溫柔的歌。" } },
  // Semua Aku Dirayakan — Nadin Amizah
  { trackId: 1695703750, country: "id", note: { en: "You, flaws and all, deserve to be celebrated.", id: "Kamu, dengan semua kurangnya, tetap layak dirayakan.", "zh-TW": "就算不完美，你也值得被好好慶祝。" } },
  // Kita Usahakan Lagi — Batas Senja
  { trackId: 1805708768, country: "id", note: { en: "Failing today doesn't mean it's over.", id: "Gagal hari ini bukan berarti selesai.", "zh-TW": "今天失敗，不代表就結束了。" } },
  // Laskar Pelangi — Nidji
  { trackId: 766160395, country: "id", note: { en: "Your dreams are still allowed to be big.", id: "Mimpi kamu masih boleh besar.", "zh-TW": "你的夢想還是可以很大。" } },
  // Jangan Menyerah — D’MASIV
  { trackId: 1753916451, country: "id", note: { en: "Be thankful for what you have. Don't give up yet.", id: "Syukuri yang ada. Jangan menyerah dulu.", "zh-TW": "珍惜擁有的，先不要放棄。" } },
  // Sahabat Sejati — Sheila On 7
  { trackId: 472229093, country: "id", note: { en: "For the friend who's always there.", id: "Buat sahabat yang selalu nemenin.", "zh-TW": "給一直陪在身邊的好朋友。" } },
  // Sebuah Kisah Klasik — Sheila On 7
  { trackId: 472229097, country: "id", note: { en: "For the friends who make school worth it.", id: "Buat teman-teman yang bikin sekolah jadi berarti.", "zh-TW": "給讓學校生活有意義的朋友們。" } },
  // Melukis Senja — Budi Doremi
  { trackId: 1882693855, country: "id", note: { en: "You don't have to face everything alone.", id: "Kamu gak harus ngadepin semuanya sendiri.", "zh-TW": "你不用一個人面對所有事。" } },
  // Satu-Satu — Idgitaf
  { trackId: 1695942715, country: "id", note: { en: "One thing at a time. It doesn't all have to be done today.", id: "Satu-satu aja. Gak harus beres semuanya hari ini.", "zh-TW": "一件一件來，不用今天全部做完。" } },
  // Takut — Idgitaf
  { trackId: 1582402644, country: "id", note: { en: "Being scared of growing up is completely normal.", id: "Takut tumbuh dewasa itu wajar banget.", "zh-TW": "害怕長大是很正常的。" } },
  // Tutur Batin — Yura Yunita
  { trackId: 1586629457, country: "id", note: { en: "Try being as kind to yourself as you are to others.", id: "Coba sayangi dirimu seperti kamu sayang orang lain.", "zh-TW": "試著像愛別人一樣愛自己。" } },
  // Hal Hebat — Govinda
  { trackId: 1496907912, country: "id", note: { en: "You can get through this. Slowly.", id: "Kamu bisa melewati ini. Pelan-pelan.", "zh-TW": "你可以撐過去的，慢慢來。" } },
  // Ojo Dibandingke — Denny Caknan & Abah Lala
  { trackId: 1790150942, country: "id", note: { en: "Don't let them compare you. You're you.", id: "Jangan dibanding-bandingin. Kamu ya kamu.", "zh-TW": "不要被比較，你就是你。" } },
  // Bahagia — GAC (Gamaliél Audrey Cantika)
  { trackId: 921594530, country: "id", note: { en: "Happiness is allowed to be simple.", id: "Bahagia itu boleh sederhana.", "zh-TW": "快樂可以很簡單。" } },
  // Bunga Maaf — The Lantis
  { trackId: 1778455708, country: "id", note: { en: "For anyone learning to forgive, including themselves.", id: "Buat yang lagi belajar memaafkan, termasuk diri sendiri.", "zh-TW": "給正在學習原諒的你，也包括原諒自己。" } },
  // Bebas — Iwa K
  { trackId: 1753304062, country: "id", note: { en: "Let yourself be free for a bit. Put the weight down.", id: "Bebas aja dulu, lepasin bebannya.", "zh-TW": "先讓自己自由一下，把重擔放下。" } },
  // 稻香 — 周杰倫
  { trackId: 1624001324, country: "tw", note: { en: "Today was bad, and that's okay. Start with this one.", id: "Hari ini buruk juga gak apa-apa. Dengerin ini dulu.", "zh-TW": "今天很糟也沒關係，先聽這首。" } },
  // 倔強 — 五月天
  { trackId: 183919743, country: "tw", note: { en: "You don't have to become who they want you to be.", id: "Kamu gak harus jadi seperti yang mereka mau.", "zh-TW": "你不用變成他們喜歡的樣子。" } },
  // 憨人 — 五月天
  { trackId: 1207223050, country: "tw", note: { en: "It's okay to keep going, even if it looks silly. Take your time.", id: "Gak apa-apa terus bertahan walau kelihatan konyol. Pelan-pelan.", "zh-TW": "傻傻地堅持也沒關係，慢慢來。" } },
  // 知足 — 五月天
  { trackId: 1207222578, country: "tw", note: { en: "If you're tired, stop for a bit. You're already enough.", id: "Kalau capek, berhenti sebentar. Kamu udah cukup kok.", "zh-TW": "累了就停一下，你已經很好了。" } },
  // 頑固 — 五月天
  { trackId: 1158763997, country: "tw", note: { en: "For anyone still pushing through. You've worked hard.", id: "Buat kamu yang masih berusaha bertahan. Kamu hebat.", "zh-TW": "給還在硬撐的你，辛苦了。" } },
  // 平凡之路 — 朴樹
  { trackId: 1438422297, country: "tw", note: { en: "Ordinary is good too. You don't have to compete with anyone.", id: "Biasa-biasa aja juga bagus. Gak perlu bersaing sama siapa pun.", "zh-TW": "平凡也很好，你不用跟誰比。" } },
  // 夜空中最亮的星 — 逃跑計劃
  { trackId: 1542187391, country: "tw", note: { en: "Even on the darkest night, there's always a star.", id: "Segelap apa pun, selalu ada satu bintang.", "zh-TW": "就算很暗，也總有一顆星在。" } },
  // 隱形的翅膀 — 張韶涵
  { trackId: 535741167, country: "tw", note: { en: "You're braver than you think.", id: "Kamu lebih berani dari yang kamu kira.", "zh-TW": "你比自己以為的還要勇敢。" } },
  // 我的未來不是夢 — 張雨生
  { trackId: 1444992246, country: "tw", note: { en: "Hard now doesn't mean hard forever.", id: "Berat sekarang bukan berarti berat selamanya.", "zh-TW": "現在很難，不代表以後也是。" } },
  // 真心英雄 — 成龍, 周華健, 李宗盛 & 黃耀明
  { trackId: 376538320, country: "tw", note: { en: "No rain, no rainbow.", id: "Tanpa hujan, gak ada pelangi.", "zh-TW": "不經歷風雨，怎麼見彩虹。" } },
  // 陽光總在風雨後 — 許美靜
  { trackId: 1442686129, country: "tw", note: { en: "The rain will stop. The sun will come back.", id: "Hujannya bakal berhenti. Mataharinya bakal balik.", "zh-TW": "雨會停的，陽光會回來。" } },
  // 勇氣 — 梁靜茹
  { trackId: 181204540, country: "tw", note: { en: "Listen to this when you need a little courage.", id: "Dengerin ini pas kamu butuh sedikit keberanian.", "zh-TW": "需要一點勇氣的時候，聽這首。" } },
  // 孤勇者 (《英雄聯盟:雙城之戰》動畫劇集中文主題曲) — 陳奕迅
  { trackId: 1596938779, country: "tw", note: { en: "For everyone quietly holding on.", id: "Buat semua yang diam-diam tetap bertahan.", "zh-TW": "給每個默默撐著的人。" } },
  // 聽媽媽的話 — 周杰倫
  { trackId: 536285258, country: "tw", note: { en: "When you miss home, play this.", id: "Kalau kangen rumah, putar ini.", "zh-TW": "想家的時候，就聽這首吧。" } },
  // 蝸牛 (Live) — 周杰倫
  { trackId: 536110585, country: "tw", note: { en: "One step at a time. Slow is fine.", id: "Selangkah demi selangkah. Pelan juga gak apa-apa.", "zh-TW": "一步一步往上爬，慢也沒關係。" } },
  // 晴天 — 周杰倫
  { trackId: 535824738, country: "tw", note: { en: "For when you miss the old days.", id: "Buat kamu yang lagi kangen masa lalu.", "zh-TW": "給想念以前的你。" } },
  // 怎麼了 — 周興哲
  { trackId: 1448253831, country: "tw", note: { en: "Someone is asking: are you okay?", id: "Ada yang nanya: kamu baik-baik aja?", "zh-TW": "有人在問：你還好嗎？" } },
  // 你,好不好?(TVBS連續劇【遺憾拼圖】片尾曲) — 周興哲
  { trackId: 1112093259, country: "tw", note: { en: "When you can't say it, let a song say it for you.", id: "Kalau gak bisa diucapin, biar lagu yang ngomong.", "zh-TW": "說不出口的話，就讓歌替你說。" } },
  // 無與倫比的美麗 — 蘇打綠
  { trackId: 1443209403, country: "tw", note: { en: "You're beautiful just the way you are.", id: "Kamu udah indah apa adanya.", "zh-TW": "你本來的樣子就很美。" } },
  // 小情歌 — 蘇打綠
  { trackId: 1461046348, country: "tw", note: { en: "A gentle song to keep you company for a bit.", id: "Lagu lembut buat nemenin kamu sebentar.", "zh-TW": "一首溫柔的歌，陪你一下。" } },
  // 綠光 — 孫燕姿
  { trackId: 297994309, country: "tw", note: { en: "Hope is always there, even when you can't see it.", id: "Harapan selalu ada, walau kadang gak kelihatan.", "zh-TW": "希望一直都在，只是有時候看不見。" } },
  // 遇見 — 孫燕姿
  { trackId: 280911996, country: "tw", note: { en: "You'll meet people who understand you.", id: "Nanti kamu bakal ketemu orang yang ngerti kamu.", "zh-TW": "會遇見懂你的人的。" } },
  // 天黑黑 — 孫燕姿
  { trackId: 280798622, country: "tw", note: { en: "It's okay that it's dark. It'll get light again.", id: "Gak apa-apa kalau lagi gelap. Nanti terang lagi.", "zh-TW": "天黑了也沒關係，會再亮的。" } },
  // 不為誰而作的歌 — 林俊傑
  { trackId: 1871400637, country: "tw", note: { en: "Just be yourself. You don't have to change for anyone.", id: "Jadi dirimu aja. Gak perlu berubah demi siapa pun.", "zh-TW": "做自己就好，不用為誰改變。" } },
  // 那些你很冒險的夢 — 林俊傑
  { trackId: 1663699423, country: "tw", note: { en: "Your dreams are still there. Don't give up on them.", id: "Mimpimu masih ada. Jangan dilepas.", "zh-TW": "你的夢想還在，別放棄它。" } },
  // 最初的夢想 — 范瑋琪
  { trackId: 536489361, country: "tw", note: { en: "Remember your first dream? It's still there.", id: "Masih ingat mimpi pertamamu? Itu masih ada.", "zh-TW": "還記得最初的夢想嗎？它還在。" } },
  // 寶貝 (In a Day) — 張懸
  { trackId: 300117920, country: "tw", note: { en: "Can't sleep? Try this lullaby.", id: "Susah tidur? Coba dengerin lagu nina bobo ini.", "zh-TW": "睡不著的時候，聽聽這首搖籃曲。" } },
  // 起風了 — 吳青峰
  { trackId: 1743713726, country: "tw", note: { en: "The wind is picking up. Keep taking good care of your days.", id: "Anginnya mulai bertiup. Jalani harimu baik-baik.", "zh-TW": "風起了，日子還是要好好過。" } },
  // 想自由 — 林宥嘉
  { trackId: 545229971, country: "tw", note: { en: "When you're tired, let yourself do nothing.", id: "Kalau capek, izinkan dirimu gak ngapa-ngapain.", "zh-TW": "累的時候，允許自己什麼都不做。" } },
  // 小幸運 (電影《我的少女時代》主題曲) — 田馥甄
  { trackId: 1017697311, country: "tw", note: { en: "Wishing you lots of small good things.", id: "Semoga kamu ketemu banyak hal baik kecil.", "zh-TW": "願你遇到很多小小的好事。" } },
  // 飛得更高 — 汪峯
  { trackId: 345721173, country: "tw", note: { en: "For anyone who wants to fly higher.", id: "Buat kamu yang mau terbang lebih tinggi.", "zh-TW": "給想要飛得更高的你。" } },
];
