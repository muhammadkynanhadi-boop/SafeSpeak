import type { Quote } from "./search-quotes";

/**
 * Quotes that connect to the song itself, for songs opened from "Search a song". We never use
 * lyrics (they're copyrighted); instead a quote follows a theme word in the song's title, or
 * else the song's genre. "{title}" and "{artist}" are filled in; lines that name the song are
 * skipped when its title is too long to read well. If nothing fits, the general lines in
 * search-quotes.ts are used. Written by the SafeSpeak team.
 */

/** Themes found in song titles, in English, Indonesian and Mandarin. First match wins. */
export const themeQuotes: { theme: string; match: RegExp; quotes: Quote[] }[] = [
  {
    theme: "rain",
    match: /\brain|hujan|gerimis|雨/i,
    quotes: [
      { en: "Rain on the outside, \"{title}\" on the inside.", id: "Di luar hujan, di telinga \"{title}\".", "zh-TW": "外面下雨，耳邊是〈{title}〉。" },
      { en: "Every rain runs out eventually. Let this one fall.", id: "Setiap hujan pasti reda. Biarin yang ini turun dulu.", "zh-TW": "每場雨都會停，先讓這場落下吧。" },
      { en: "A rainy song for a grey day. Grey days end too.", id: "Lagu hujan buat hari kelabu. Hari kelabu juga lewat kok.", "zh-TW": "灰色的日子配一首雨的歌，灰色也會過去。" },
      { en: "Listen like you're watching rain from a warm window.", id: "Dengerin kayak lagi lihat hujan dari jendela yang hangat.", "zh-TW": "像在溫暖的窗邊看雨那樣聽吧。" },
    ],
  },
  {
    theme: "home",
    match: /\bhome|rumah|pulang|kampung|家/i,
    quotes: [
      { en: "\"{title}\" for anyone looking for a way back home.", id: "\"{title}\" buat yang lagi nyari jalan pulang.", "zh-TW": "〈{title}〉，給正在找回家路的人。" },
      { en: "Home can be a place, a person, or a song like this one.", id: "Rumah bisa tempat, orang, atau lagu kayak gini.", "zh-TW": "家可以是一個地方、一個人，或一首這樣的歌。" },
      { en: "Wherever you are, this one sounds like coming home.", id: "Di mana pun kamu, lagu ini rasanya kayak pulang.", "zh-TW": "不管你在哪，這首聽起來都像回家。" },
      { en: "You're allowed to go home and rest.", id: "Kamu boleh pulang dan istirahat.", "zh-TW": "你可以回家，好好休息。" },
    ],
  },
  {
    theme: "night",
    match: /night|midnight|malam|tengah malam|夜|晚安|晚上/i,
    quotes: [
      { en: "A night song. The night is long, but it isn't forever.", id: "Lagu malam. Malam memang panjang, tapi gak selamanya.", "zh-TW": "一首夜裡的歌，夜很長，但不是永遠。" },
      { en: "\"{title}\" for the late hours when your head is loud.", id: "\"{title}\" buat jam-jam larut saat pikiran lagi berisik.", "zh-TW": "〈{title}〉，給腦袋很吵的深夜。" },
      { en: "Let the dark be quiet and the song be warm.", id: "Biar gelapnya tenang dan lagunya hangat.", "zh-TW": "讓黑夜安靜，讓這首歌溫暖。" },
      { en: "Morning always comes after this part.", id: "Setelah bagian ini, pagi pasti datang.", "zh-TW": "這段過後，早晨一定會來。" },
    ],
  },
  {
    theme: "sky",
    match: /\bfly|flying|\bsky|wings?\b|terbang|langit|sayap|飛|天空|翅膀/i,
    quotes: [
      { en: "\"{title}\" for the days you want to fly a little higher.", id: "\"{title}\" buat hari-hari kamu pengen terbang lebih tinggi.", "zh-TW": "〈{title}〉，給想飛高一點的日子。" },
      { en: "Look up for a minute. The sky is still big.", id: "Lihat ke atas sebentar. Langitnya masih luas.", "zh-TW": "抬頭看一下，天空還是很大。" },
      { en: "Your wings are still there, even on heavy days.", id: "Sayapmu masih ada, walau harinya berat.", "zh-TW": "就算日子很重，你的翅膀也還在。" },
      { en: "Let this one lift you off the ground for a bit.", id: "Biar lagu ini angkat kamu sebentar dari tanah.", "zh-TW": "讓這首歌帶你離地一下。" },
    ],
  },
  {
    theme: "star",
    match: /\bstars?\b|light|shine|glow|bintang|cahaya|terang|sinar|星|光|亮/i,
    quotes: [
      { en: "\"{title}\": a little light for a dim day.", id: "\"{title}\": sedikit cahaya buat hari yang redup.", "zh-TW": "〈{title}〉，給昏暗日子的一點光。" },
      { en: "Stars only show up when it's dark. So do good songs.", id: "Bintang cuma kelihatan pas gelap. Lagu bagus juga.", "zh-TW": "星星只在天黑時出現，好歌也是。" },
      { en: "You shine more than you notice.", id: "Kamu bersinar lebih dari yang kamu sadari.", "zh-TW": "你比自己發現的還要閃亮。" },
      { en: "Keep a small light on. This song can be it.", id: "Nyalakan satu cahaya kecil. Lagu ini bisa jadi itu.", "zh-TW": "留一盞小燈，這首歌就可以是那盞。" },
    ],
  },
  {
    theme: "sun",
    match: /\bsun|sunny|sunshine|morning|matahari|pagi|cerah|太陽|陽光|晴|早晨|早安/i,
    quotes: [
      { en: "\"{title}\" sounds like the sun coming back.", id: "\"{title}\" kedengerannya kayak matahari yang balik lagi.", "zh-TW": "〈{title}〉聽起來像太陽回來了。" },
      { en: "Clear skies are on their way. This is the warm-up.", id: "Langit cerah lagi otw. Ini pemanasannya.", "zh-TW": "晴天在路上了，這是暖身。" },
      { en: "Open a window, let some light in, press play.", id: "Buka jendela, biarin cahaya masuk, terus putar.", "zh-TW": "打開窗，讓光進來，按下播放。" },
      { en: "A bright song for a fresh start.", id: "Lagu cerah buat mulai lagi.", "zh-TW": "一首明亮的歌，重新開始。" },
    ],
  },
  {
    theme: "dream",
    match: /dream|mimpi|夢|梦/i,
    quotes: [
      { en: "\"{title}\" for anyone still holding on to a dream.", id: "\"{title}\" buat yang masih megang mimpinya.", "zh-TW": "〈{title}〉，給還抓著夢想的人。" },
      { en: "Your dreams don't have a deadline.", id: "Mimpimu gak punya tenggat waktu.", "zh-TW": "你的夢想沒有截止日。" },
      { en: "Dream big, rest often.", id: "Mimpi yang besar, istirahat yang sering.", "zh-TW": "夢想要大，休息要多。" },
      { en: "Keep the dream, even if the plan changes.", id: "Simpan mimpinya, walau rencananya berubah.", "zh-TW": "計畫可以改，夢想留著。" },
    ],
  },
  {
    theme: "friend",
    match: /friend|buddy|teman|sahabat|kawan|朋友|好友|兄弟/i,
    quotes: [
      { en: "\"{title}\": for the friend who always shows up.", id: "\"{title}\": buat teman yang selalu ada.", "zh-TW": "〈{title}〉，給總會出現的朋友。" },
      { en: "Send this one to someone who gets you.", id: "Kirim lagu ini ke orang yang ngerti kamu.", "zh-TW": "把這首傳給懂你的人。" },
      { en: "Good friends are like good songs. You find them again.", id: "Teman baik kayak lagu bagus. Kamu bakal nemu lagi.", "zh-TW": "好朋友像好歌，總會再遇見。" },
      { en: "You deserve friends who make you feel this way.", id: "Kamu layak punya teman yang bikin kamu ngerasa kayak gini.", "zh-TW": "你值得擁有讓你有這種感覺的朋友。" },
    ],
  },
  {
    theme: "brave",
    match: /brave|strong|fight|hero|warrior|courage|berani|kuat|pejuang|juara|勇敢|勇氣|堅強|英雄/i,
    quotes: [
      { en: "\"{title}\" for when you need to borrow some courage.", id: "\"{title}\" buat saat kamu butuh pinjam keberanian.", "zh-TW": "〈{title}〉，給需要借一點勇氣的時候。" },
      { en: "Brave doesn't mean loud. Sometimes it means you kept going.", id: "Berani gak harus keras. Kadang artinya kamu terus jalan.", "zh-TW": "勇敢不一定大聲，有時只是你沒有停下。" },
      { en: "You've been stronger than you gave yourself credit for.", id: "Kamu udah lebih kuat dari yang kamu akui.", "zh-TW": "你一直比自己承認的還要堅強。" },
      { en: "Stand a little taller for this one.", id: "Berdiri sedikit lebih tegak buat lagu ini.", "zh-TW": "聽這首的時候，站直一點。" },
    ],
  },
  {
    theme: "road",
    match: /\broad|walk|\brun|journey|\bway\b|jalan|langkah|perjalanan|路|走|旅/i,
    quotes: [
      { en: "\"{title}\": one step, then the next one.", id: "\"{title}\": satu langkah, terus langkah berikutnya.", "zh-TW": "〈{title}〉，一步，再一步。" },
      { en: "You don't have to see the whole road to keep walking.", id: "Gak harus lihat seluruh jalannya buat terus melangkah.", "zh-TW": "不用看見整條路，也能繼續走。" },
      { en: "Slow walking still gets you there.", id: "Jalan pelan juga tetap sampai.", "zh-TW": "慢慢走也會到的。" },
      { en: "A good song for the walk home.", id: "Lagu yang pas buat jalan pulang.", "zh-TW": "很適合走回家時聽的歌。" },
    ],
  },
  {
    theme: "time",
    match: /tomorrow|forever|today|yesterday|\btime\b|besok|selamanya|hari ini|waktu|明天|永遠|今天|時間|昨天/i,
    quotes: [
      { en: "\"{title}\" for anyone waiting on a better tomorrow.", id: "\"{title}\" buat yang lagi nunggu besok yang lebih baik.", "zh-TW": "〈{title}〉，給在等更好明天的人。" },
      { en: "Today is just one page. Tomorrow is a new one.", id: "Hari ini cuma satu halaman. Besok halaman baru.", "zh-TW": "今天只是一頁，明天是新的一頁。" },
      { en: "Take your time. There's more of it than it feels like.", id: "Pelan-pelan aja. Waktunya lebih banyak dari yang kerasa.", "zh-TW": "慢慢來，時間比你感覺的還多。" },
      { en: "This moment counts. So does the next one.", id: "Momen ini berarti. Yang berikutnya juga.", "zh-TW": "這一刻很重要，下一刻也是。" },
    ],
  },
  {
    theme: "smile",
    match: /smile|happy|happiness|joy|senyum|bahagia|senang|ceria|笑|快樂|幸福|開心/i,
    quotes: [
      { en: "\"{title}\": a smile you can press play on.", id: "\"{title}\": senyum yang bisa kamu putar.", "zh-TW": "〈{title}〉，一個按下播放就有的微笑。" },
      { en: "Happy can be small. This counts.", id: "Bahagia boleh kecil. Ini juga dihitung.", "zh-TW": "快樂可以很小，這也算。" },
      { en: "Let yourself smile at this one, even a little.", id: "Biarin dirimu senyum dengerin ini, walau dikit.", "zh-TW": "聽這首的時候，讓自己笑一下，一點點也好。" },
      { en: "Joy is allowed, even on a hard week.", id: "Boleh kok senang, walau minggunya berat.", "zh-TW": "就算這週很辛苦，也可以快樂。" },
    ],
  },
  {
    theme: "sea",
    match: /\bsea\b|ocean|wave|beach|laut|ombak|pantai|海|浪/i,
    quotes: [
      { en: "\"{title}\": breathe with it like waves coming in.", id: "\"{title}\": bernapas bareng lagunya kayak ombak datang.", "zh-TW": "〈{title}〉，像浪來一樣跟著它呼吸。" },
      { en: "Waves go out and always come back. So does calm.", id: "Ombak pergi dan selalu balik. Tenang juga gitu.", "zh-TW": "浪會退也會回來，平靜也是。" },
      { en: "Let your thoughts drift out with the tide for a while.", id: "Biar pikiranmu hanyut sebentar bareng ombak.", "zh-TW": "讓思緒跟著潮水漂一會兒。" },
      { en: "Big feelings can be like the sea: deep, and still okay.", id: "Perasaan besar kayak laut: dalam, tapi tetap oke.", "zh-TW": "很大的感覺就像海，很深，但沒關係。" },
    ],
  },
  {
    theme: "heart",
    match: /\blove|heart|cinta|hati|sayang|rindu|愛|心|想你/i,
    quotes: [
      { en: "\"{title}\" for every heart that's working hard right now.", id: "\"{title}\" buat setiap hati yang lagi berjuang.", "zh-TW": "〈{title}〉，給此刻正努力著的每顆心。" },
      { en: "Be as gentle with your heart as this song is.", id: "Lembut sama hatimu, selembut lagu ini.", "zh-TW": "像這首歌一樣，溫柔對待你的心。" },
      { en: "Missing someone means you know how to care.", id: "Kangen seseorang artinya kamu tahu cara peduli.", "zh-TW": "會想念一個人，代表你懂得在乎。" },
      { en: "You have a lot of love in you. Save some for yourself.", id: "Kamu punya banyak sayang. Sisain sedikit buat dirimu.", "zh-TW": "你心裡有好多愛，也留一點給自己。" },
    ],
  },
];

/** When the title has no theme word: lines that fit the kind of song it is. */
export const genreQuotes: Record<string, Quote[]> = {
  rock: [
    { en: "\"{title}\": turn it up and let it shake the day off you.", id: "\"{title}\": kerasin dan biarin hari ini rontok dari bahumu.", "zh-TW": "〈{title}〉，開大聲，把今天甩掉。" },
    { en: "Loud guitars, quiet mind. Fair trade.", id: "Gitarnya keras, pikirannya tenang. Adil kok.", "zh-TW": "吉他很大聲，腦袋很安靜，很划算。" },
    { en: "Some feelings need a drum fill. This one has it.", id: "Ada perasaan yang butuh hentakan drum. Lagu ini punya.", "zh-TW": "有些情緒需要一段鼓聲，這首剛好有。" },
  ],
  "hip-hop": [
    { en: "\"{title}\": nod along. You've got this.", id: "\"{title}\": ikut ngangguk. Kamu pasti bisa.", "zh-TW": "〈{title}〉，跟著點頭，你可以的。" },
    { en: "Walk like this beat is following you.", id: "Jalan kayak ketukan ini lagi ngikutin kamu.", "zh-TW": "走路像這段節奏在跟著你。" },
    { en: "Your story counts, every verse of it.", id: "Ceritamu berarti, setiap baitnya.", "zh-TW": "你的故事很重要，每一段都是。" },
  ],
  "r&b": [
    { en: "\"{title}\": slow and smooth, for a softer hour.", id: "\"{title}\": pelan dan halus, buat satu jam yang lebih lembut.", "zh-TW": "〈{title}〉，又慢又柔，給溫柔一點的時光。" },
    { en: "Let the groove slow your breathing down.", id: "Biar alunannya bikin napasmu lebih pelan.", "zh-TW": "讓這段律動把呼吸放慢。" },
    { en: "Soft songs for a heart that's been through a lot.", id: "Lagu lembut buat hati yang udah ngelewatin banyak hal.", "zh-TW": "溫柔的歌，給經歷了很多的心。" },
  ],
  mandopop: [
    { en: "\"{title}\" by {artist}: a song a lot of people grew up with.", id: "\"{title}\" dari {artist}: lagu yang nemenin banyak orang tumbuh.", "zh-TW": "{artist} 的〈{title}〉，陪很多人長大的歌。" },
    { en: "Sing along, even if you don't know every word.", id: "Ikut nyanyi, walau gak hafal semua liriknya.", "zh-TW": "跟著唱吧，就算不是每個字都記得。" },
    { en: "Some songs feel like a friend who's known you for years.", id: "Ada lagu yang rasanya kayak teman lama.", "zh-TW": "有些歌就像認識你很多年的朋友。" },
  ],
  "indo pop": [
    { en: "\"{title}\" by {artist}: put it on, sing the chorus loud.", id: "\"{title}\" dari {artist}: putar, nyanyiin reff-nya keras-keras.", "zh-TW": "{artist} 的〈{title}〉，放出來，大聲唱副歌。" },
    { en: "A local favourite for a long day.", id: "Lagu andalan buat hari yang panjang.", "zh-TW": "一首陪你度過漫長一天的在地好歌。" },
    { en: "You know the words. Let them out.", id: "Kamu hafal liriknya. Keluarin aja.", "zh-TW": "你知道歌詞，就唱出來吧。" },
  ],
  "k-pop": [
    { en: "\"{title}\": a little sparkle for a dull day.", id: "\"{title}\": sedikit kilau buat hari yang biasa aja.", "zh-TW": "〈{title}〉，給平淡日子一點閃亮。" },
    { en: "Dance in your room. No one's grading it.", id: "Joget aja di kamar. Gak ada yang menilai.", "zh-TW": "在房間跳舞吧，沒有人在打分數。" },
    { en: "Bright songs are allowed on heavy days too.", id: "Lagu ceria juga boleh di hari yang berat.", "zh-TW": "辛苦的日子也可以聽明亮的歌。" },
  ],
  soundtrack: [
    { en: "\"{title}\": the music plays and you're the main character.", id: "\"{title}\": musiknya main dan kamu tokoh utamanya.", "zh-TW": "〈{title}〉，音樂響起，你就是主角。" },
    { en: "Every story has a hard chapter before the good part.", id: "Setiap cerita punya bab berat sebelum bagian bagusnya.", "zh-TW": "每個故事在好的部分前，都有一段難熬的章節。" },
    { en: "Picture the scene where things start getting better.", id: "Bayangin adegan di mana semuanya mulai membaik.", "zh-TW": "想像一切開始變好的那一幕。" },
  ],
  indie: [
    { en: "\"{title}\": a quiet find for a loud week.", id: "\"{title}\": temuan tenang buat minggu yang berisik.", "zh-TW": "〈{title}〉，給吵鬧一週的安靜發現。" },
    { en: "Good taste. Keep it for the days you need it.", id: "Seleramu bagus. Simpan buat hari-hari kamu butuh.", "zh-TW": "品味很好，留給需要的日子。" },
    { en: "Some songs are small and still say a lot.", id: "Ada lagu yang sederhana tapi tetap ngomong banyak.", "zh-TW": "有些歌很小，卻說了很多。" },
  ],
  "singer/songwriter": [
    { en: "\"{title}\": just a voice and a story. Sometimes that's enough.", id: "\"{title}\": cuma suara dan cerita. Kadang itu cukup.", "zh-TW": "〈{title}〉，只有聲音和故事，有時這樣就夠了。" },
    { en: "Let someone else's words hold yours for a while.", id: "Biar kata-kata orang lain nemenin kata-katamu sebentar.", "zh-TW": "讓別人的歌詞陪你的心事一會兒。" },
    { en: "A gentle song from someone who's felt it too.", id: "Lagu lembut dari orang yang juga pernah ngerasain.", "zh-TW": "一首溫柔的歌，來自也有過這種感覺的人。" },
  ],
  pop: [
    { en: "\"{title}\" by {artist}: three minutes of feeling a bit lighter.", id: "\"{title}\" dari {artist}: tiga menit buat ngerasa lebih ringan.", "zh-TW": "{artist} 的〈{title}〉，輕鬆一點的三分鐘。" },
    { en: "Catchy songs are allowed to fix a mood.", id: "Lagu yang nempel boleh banget benerin mood.", "zh-TW": "好聽上口的歌，也可以修好心情。" },
    { en: "Sing the chorus. Out loud counts double.", id: "Nyanyiin reff-nya. Kalau keras, dihitung dua kali.", "zh-TW": "唱出副歌，大聲唱算兩次。" },
  ],
  alternative: [
    { en: "\"{title}\": for feeling everything a bit louder.", id: "\"{title}\": buat ngerasain semuanya sedikit lebih kencang.", "zh-TW": "〈{title}〉，讓一切感受大聲一點。" },
    { en: "Not every good song is a happy one. That's okay.", id: "Gak semua lagu bagus itu lagu ceria. Gak apa-apa.", "zh-TW": "不是每首好歌都很快樂，這沒關係。" },
    { en: "Let this one say the messy parts for you.", id: "Biar lagu ini yang ngomongin bagian-bagian berantakannya.", "zh-TW": "讓這首歌替你說出那些亂七八糟的部分。" },
  ],
};
