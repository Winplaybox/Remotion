import { P, StoryDioramaSchema, type StoryDiorama, type StoryDioramaInput, type StoryLayer } from "../../engines/story-diorama/src/model";
import CAST from "./cast.json";

/**
 * MINDNEST TALES — original animal fables with Chintu (cheetah cub) and his mother Rani, ONE master story rendered in
 * every language channel: same scenes and art, only narration, captions and titles change. That is what keeps 7+
 * language channels on schedule (the old setup made each one separately and most stopped on 13-21 Oct 2026).
 * Story-diorama engine, storybook finish, no comment ask (children's content: comments are off on "made for kids").
 * Five scenes: once upon a time -> problem -> mistake / try -> turn -> moral (card) + subscribe line.
 * Add a language: one entry in LANGS + a `text` entry in every fable + a channel in channels/channels.ts.
 */

export const MINDNEST_LANGS = ["hi", "es", "ar", "de", "ja", "ko", "fil", "en", "pt", "fr", "vi"] as const;
export type MindNestLang = (typeof MINDNEST_LANGS)[number];

interface LangInfo {
  /** YouTube defaultLanguage. */
  code: string;
  name: string;
  handle: string;
  /** "Moral" label on the card. */
  moral: string;
  /** Last line spoken after the moral: the daily "see you tomorrow" return line (made for kids: no comment / subscribe push). `{m}` = the moral. */
  outro: string;
  /** StoryVisualEngine V2 episode: closing line inviting kids back tomorrow (made for kids: no subscribe ask). */
  goodbye: string;
  /** Latin script: headlines can split words; others are kept as one unit per line (bidi / CJK safe). */
  latin: boolean;
  hashtags: string;
  series: string;
}

export const LANGS: Record<MindNestLang, LangInfo> = {
  hi: { code: "hi", name: "Hindi", handle: "@HindiMindNestTales", moral: "आज की सीख", outro: "आज की सीख: {m} कल फिर मिलेंगे, एक नई कहानी के साथ!", goodbye: "कल फिर मिलेंगे, एक नई कहानी के साथ!", latin: false, hashtags: "#kahani #bachonkikahani #moralstories #hindistories #shorts", series: "Bachchon ki Kahani" },
  es: { code: "es", name: "Spanish", handle: "@SpanishMindNestTales", moral: "MORALEJA", outro: "La moraleja de hoy: {m} ¡Mañana volvemos con un cuento nuevo!", goodbye: "¡Nos vemos mañana con un cuento nuevo!", latin: true, hashtags: "#cuentos #cuentosinfantiles #fabulas #cuentosparaniños #shorts", series: "Cuentos" },
  ar: { code: "ar", name: "Arabic", handle: "@ArabicMindNestTales", moral: "العبرة", outro: "عبرة اليوم: {m} نلتقي غدًا مع قصة جديدة!", goodbye: "نلتقي غدًا مع قصة جديدة!", latin: false, hashtags: "#قصص_اطفال #حكايات #قصص #shorts", series: "قصص أطفال" },
  de: { code: "de", name: "German", handle: "@GermanMindNestTales", moral: "DIE MORAL", outro: "Die Moral von heute: {m} Morgen gibt es eine neue Geschichte!", goodbye: "Bis morgen, mit einer neuen Geschichte!", latin: true, hashtags: "#gutenachtgeschichte #kindergeschichten #fabeln #märchen #shorts", series: "Geschichten" },
  ja: { code: "ja", name: "Japanese", handle: "@JapaneseMindNestTales", moral: "きょうのおしえ", outro: "きょうのおしえ。{m} あしたも、あたらしいおはなしで、あおうね！", goodbye: "またあした、あたらしいおはなしで あおうね！", latin: false, hashtags: "#絵本 #童話 #読み聞かせ #子供向け #shorts", series: "おはなし" },
  ko: { code: "ko", name: "Korean", handle: "@KoreanMindNestTales", moral: "오늘의 교훈", outro: "오늘의 교훈: {m} 내일 새로운 이야기로 다시 만나요!", goodbye: "내일 새로운 이야기로 또 만나요!", latin: false, hashtags: "#동화 #어린이동화 #교훈 #동화책 #shorts", series: "동화" },
  en: { code: "en", name: "English", handle: "@EnglishMindNestTales", moral: "MORAL", outro: "Today's moral: {m} See you tomorrow with a brand-new story!", goodbye: "See you tomorrow with a brand-new story!", latin: true, hashtags: "#bedtimestories #kidsstories #moralstories #fables #shorts", series: "Bedtime Stories" },
  pt: { code: "pt", name: "Portuguese", handle: "@PortugueseMindNestTales", moral: "MORAL", outro: "A moral de hoje: {m} Até amanhã com uma nova história!", goodbye: "Até amanhã com uma nova história!", latin: true, hashtags: "#historinhas #historiasinfantis #fabulas #historiaparadormir #shorts", series: "Historinhas" },
  fr: { code: "fr", name: "French", handle: "@FrenchMindNestTales", moral: "LA MORALE", outro: "La morale du jour : {m} À demain pour une nouvelle histoire !", goodbye: "À demain pour une nouvelle histoire !", latin: true, hashtags: "#histoirepourenfants #contes #fables #histoiredusoir #shorts", series: "Histoires" },
  vi: { code: "vi", name: "Vietnamese", handle: "@VietnameseMindNestTales", moral: "BÀI HỌC", outro: "Bài học hôm nay: {m} Hẹn gặp lại ngày mai với một câu chuyện mới nhé!", goodbye: "Hẹn gặp lại ngày mai với một câu chuyện mới nhé!", latin: true, hashtags: "#truyenthieunhi #truyenngungon #truyenkechobe #shorts", series: "Truyện thiếu nhi" },
  fil: { code: "fil", name: "Filipino", handle: "@FilipinoMindNestTales", moral: "ARAL", outro: "Ang aral ngayon: {m} Bukas, may bagong kuwento ulit!", goodbye: "Kita-kits bukas sa isang bagong kuwento!", latin: true, hashtags: "#kwentongpambata #pabula #kwento #aralingbuhay #shorts", series: "Kwentong Pambata" }
};

interface Text { title: [string, string]; s: [string, string, string, string]; moral: [string, string] }
interface Fable { id: string; scenes: (() => StoryLayer[])[]; skies: [string, string][]; night: boolean[]; text: Record<MindNestLang, Text> }

const A = (kind: string, x: number, y: number, extra: Record<string, unknown> = {}, layer: Partial<StoryLayer> = {}) =>
  P("animal", x, y, { depth: 0.9, enter: "rise", idle: "bob", ...layer, data: { kind, ...extra } }) as StoryLayer;
const CHINTU = (x: number, y: number, mood = "happy", layer: Partial<StoryLayer> = {}) => A("cheetah", x, y, { small: true, mood, scarf: "#F0533F" }, layer);
const RANI = (x: number, y: number, mood = "happy", layer: Partial<StoryLayer> = {}) => A("cheetah", x, y, { mood }, layer);
const meadow = (night = false): StoryLayer[] => [
  P(night ? "moon" : "sun", 820, 640, { depth: 0.1, idle: "pulse" }) as StoryLayer,
  P("clouds", 540, 760, { depth: 0.2, idle: "drift" }) as StoryLayer,
  P("hills", 540, 1380, { depth: 0.3, data: { color: night ? "#2C4A3E" : "#6FB86A" } }) as StoryLayer,
  P("tree", 110, 1480, { depth: 0.5, scale: 0.85, idle: "sway" }) as StoryLayer,
  P("tree", 990, 1470, { depth: 0.5, scale: 0.75, idle: "sway" }) as StoryLayer
];
const DAY: [string, string] = ["#8FD3F0", "#D9F2D0"];
const DUSK: [string, string] = ["#F6B27A", "#F7D9A8"];
const NIGHT: [string, string] = ["#1B2550", "#3A3F7A"];
const STORM: [string, string] = ["#2A2F45", "#4A5070"];

/** Seven fables = one week on every language channel. Public-domain motifs (thirsty crow) retold originally. */
const FABLES: Fable[] = [
  {
    id: "patience",
    skies: [DAY, DAY, DAY, DAY, DAY], night: [false, false, false, false, false],
    scenes: [
      () => [...meadow(), RANI(330, 1560), CHINTU(700, 1580)],
      () => [...meadow(), P("butterfly", 600, 1000, { depth: 0.8, enter: "pop" }) as StoryLayer, CHINTU(380, 1580, "proud")],
      () => [...meadow(), P("water", 540, 1600, { depth: 0.6, data: { color: "#7A5A3A" } }) as StoryLayer, CHINTU(540, 1600, "sad"), P("butterfly", 760, 900, { depth: 0.8 }) as StoryLayer],
      () => [...meadow(), RANI(300, 1560), CHINTU(680, 1580, "sleepy"), P("butterfly", 680, 1310, { depth: 1, at: 2.5, enter: "drop", data: { path: "rest" } }) as StoryLayer],
      () => [...meadow(), RANI(260, 1580), CHINTU(820, 1600), P("moralCard", 540, 1020, { depth: 0.8, at: 0.3, enter: "pop" }) as StoryLayer]
    ],
    text: {
      hi: { title: ["चिंटू ने", "सीखा सब्र"], moral: ["सब्र का फल", "मीठा होता है।"], s: [
        "एक हरे भरे जंगल में, चिंटू नाम का एक छोटा सा चीता अपनी माँ रानी के साथ रहता था। चिंटू को तेज़ दौड़ना बहुत पसंद था।",
        "एक सुबह उसने एक चमकती नीली तितली देखी। मैं इसे पकड़ूँगा! वो चिल्लाया, और उसके पीछे भागा।",
        "पर वो जितना तेज़ भागता, तितली उतनी तेज़ उड़ती। छपाक! चिंटू फिसला और कीचड़ में गिर गया।",
        "रानी मुस्कुराई। चुपचाप बैठो और इंतज़ार करो, बेटा। चिंटू शांत बैठा, और तितली धीरे से उसकी नाक पर आ बैठी!"] },
      es: { title: ["Chintu aprende", "a esperar"], moral: ["La paciencia trae", "cosas buenas."], s: [
        "En un bosque verde vivía Chintu, un pequeño cachorro de guepardo, con su mamá Rani. A Chintu le encantaba correr rápido.",
        "Una mañana vio una mariposa azul brillante. ¡La voy a atrapar!, gritó, y corrió tras ella.",
        "Pero cuanto más rápido corría, más rápido volaba ella. ¡Plaf! Chintu resbaló y cayó en el lodo.",
        "Rani sonrió. Quédate quieto y espera, mi amor. Chintu se sentó en silencio... ¡y la mariposa se posó suavemente en su nariz!"] },
      ar: { title: ["شينتو", "يتعلم الصبر"], moral: ["الصبر مفتاح", "الفرج."], s: [
        "في غابة خضراء، عاش شينتو، شبل فهد صغير، مع أمه راني. كان شينتو يحب الركض بسرعة.",
        "في صباح ما، رأى فراشة زرقاء لامعة. صاح: سأمسك بها! وركض خلفها.",
        "لكن كلما ركض أسرع، طارت هي أسرع. طاخ! انزلق شينتو ووقع في الطين.",
        "ابتسمت راني وقالت: اجلس بهدوء وانتظر يا صغيري. جلس شينتو بهدوء، فحطت الفراشة برفق على أنفه!"] },
      de: { title: ["Chintu lernt", "zu warten"], moral: ["Geduld bringt", "Gutes."], s: [
        "In einem grünen Wald lebte Chintu, ein kleines Gepardenjunges, mit seiner Mama Rani. Chintu rannte für sein Leben gern schnell.",
        "Eines Morgens sah er einen leuchtend blauen Schmetterling. Den fange ich!, rief er und rannte hinterher.",
        "Doch je schneller er rannte, desto schneller flog der Schmetterling. Platsch! Chintu rutschte aus und fiel in den Matsch.",
        "Rani lächelte. Sitz still und warte, mein Schatz. Chintu saß ganz ruhig... und der Schmetterling landete sanft auf seiner Nase!"] },
      ja: { title: ["チントゥの", "がまん"], moral: ["まつことで、", "いいことがくる。"], s: [
        "みどりの森に、チーターの子ども、チントゥが、ママのラニとくらしていました。チントゥは、はやく走るのが大すき。",
        "ある朝、きらきら光る青いちょうちょを見つけました。「つかまえるぞ！」チントゥはさけんで、走りだしました。",
        "でも、はやく走れば走るほど、ちょうちょもはやくとんでいきます。ばしゃん！チントゥはすべって、どろの中へ。",
        "ラニはにっこり。「じっとすわって、まってごらん。」チントゥがしずかにまっていると、ちょうちょがそっと鼻にとまりました！"] },
      ko: { title: ["기다림을", "배운 친투"], moral: ["기다리면", "좋은 일이 와요."], s: [
        "푸른 숲속에 아기 치타 친투가 엄마 라니와 함께 살았어요. 친투는 빨리 달리는 걸 정말 좋아했어요.",
        "어느 아침, 친투는 반짝이는 파란 나비를 보았어요. 내가 잡을 거야! 친투는 외치며 달려갔어요.",
        "하지만 빨리 달릴수록 나비도 더 빨리 날아갔어요. 철퍼덕! 친투는 미끄러져 진흙에 넘어졌어요.",
        "라니가 웃으며 말했어요. 가만히 앉아서 기다려 보렴. 친투가 조용히 기다리자, 나비가 살포시 코에 앉았어요!"] },
      fil: { title: ["Si Chintu at", "ang Paghihintay"], moral: ["Ang pasensya ay", "may magandang bunga."], s: [
        "Sa isang luntiang gubat, nakatira si Chintu, isang maliit na batang cheetah, kasama ang nanay niyang si Rani. Mahilig tumakbo nang mabilis si Chintu.",
        "Isang umaga, nakakita siya ng makintab na asul na paru-paro. Huhulihin kita! sigaw niya, at hinabol niya ito.",
        "Pero habang pabilis siya nang pabilis, pabilis din ang lipad ng paru-paro. Plak! Nadulas si Chintu at nahulog sa putik.",
        "Ngumiti si Rani. Umupo ka lang at maghintay, anak. Tahimik na naghintay si Chintu... at dahan-dahang dumapo ang paru-paro sa ilong niya!"] },
      en: { title: ["Chintu Learns", "to Wait"], moral: ["Patience brings", "good things."], s: [
        "In a green forest lived Chintu, a little cheetah cub, with his mother Rani. Chintu loved to run fast.",
        "One morning he saw a bright blue butterfly. I will catch it! he shouted, and rushed after it.",
        "But the faster he ran, the faster it flew. Splash! Chintu slipped and fell into the mud.",
        "Rani smiled. Sit still and wait, my dear. Chintu sat quietly... and the butterfly landed softly on his nose!"] },
      pt: { title: ["Chintu aprende", "a esperar"], moral: ["A paciência traz", "coisas boas."], s: [
        "Numa floresta verde vivia Chintu, um filhotinho de guepardo, com sua mamãe Rani. Chintu adorava correr rápido.",
        "Uma manhã, ele viu uma borboleta azul brilhante. Vou pegar você!, gritou, e correu atrás dela.",
        "Mas quanto mais rápido ele corria, mais rápido ela voava. Splash! Chintu escorregou e caiu na lama.",
        "Rani sorriu. Fique quietinho e espere, meu amor. Chintu sentou em silêncio... e a borboleta pousou de leve no nariz dele!"] },
      fr: { title: ["Chintu apprend", "à attendre"], moral: ["La patience apporte", "de belles choses."], s: [
        "Dans une forêt verte vivait Chintu, un petit bébé guépard, avec sa maman Rani. Chintu adorait courir vite.",
        "Un matin, il vit un papillon bleu tout brillant. Je vais l'attraper !, cria-t-il, et il courut derrière lui.",
        "Mais plus il courait vite, plus le papillon volait vite. Splash ! Chintu glissa et tomba dans la boue.",
        "Rani sourit. Assieds-toi sans bouger et attends, mon chéri. Chintu s'assit tout calme... et le papillon se posa doucement sur son nez !"] },
      vi: { title: ["Chintu học", "cách chờ đợi"], moral: ["Kiên nhẫn sẽ mang lại", "điều tốt đẹp."], s: [
        "Trong một khu rừng xanh, có chú báo con Chintu sống cùng mẹ Rani. Chintu rất thích chạy thật nhanh.",
        "Một buổi sáng, cậu thấy một chú bướm xanh lấp lánh. Mình sẽ bắt được nó! cậu reo lên, rồi chạy theo.",
        "Nhưng cậu chạy càng nhanh, bướm càng bay nhanh. Bõm! Chintu trượt chân ngã xuống bùn.",
        "Mẹ Rani mỉm cười. Con ngồi yên và chờ nhé. Chintu ngồi im lặng... và chú bướm nhẹ nhàng đậu lên mũi cậu!"] }
    }
  },
  {
    id: "kindness",
    skies: [DUSK, DUSK, DUSK, DUSK, DUSK], night: [false, false, false, false, false],
    scenes: [
      () => [...meadow(), CHINTU(320, 1580), A("rabbit", 760, 1600, { mood: "sad" }, { at: 1.2 })],
      () => [...meadow(), CHINTU(300, 1580), A("rabbit", 760, 1600, { mood: "scared" })],
      () => [...meadow(), CHINTU(420, 1580, "proud"), A("rabbit", 800, 1600, { mood: "happy" })],
      () => [...meadow(), P("tree", 540, 1480, { depth: 0.6, scale: 1.6 }) as StoryLayer, A("rabbit", 320, 1600, { color: "#D9CFC2" }), A("rabbit", 470, 1610, { small: true }), A("rabbit", 640, 1600, {}), CHINTU(880, 1600, "proud")],
      () => [...meadow(), CHINTU(300, 1600), A("rabbit", 800, 1600, {}), P("moralCard", 540, 1020, { depth: 0.8, at: 0.3, enter: "pop" }) as StoryLayer]
    ],
    text: {
      hi: { title: ["चिंटू और", "खोया खरगोश"], moral: ["दया से अजनबी भी", "दोस्त बन जाते हैं।"], s: [
        "एक शाम, चिंटू ने झाड़ी के पीछे किसी के रोने की आवाज़ सुनी। वहाँ मीमी नाम की एक छोटी खरगोश अकेली बैठी थी।",
        "मैं रास्ता भूल गई हूँ, घर नहीं मिल रहा, मीमी रोई। चिंटू को देखकर वो काँप गई। तुम मुझे डराओगे?",
        "नहीं! चिंटू ने प्यार से कहा। मैं तुम्हारी मदद करूँगा। उसने ज़मीन सूँघी, और खरगोश के छोटे छोटे पैरों के निशान ढूँढ लिए।",
        "निशानों के पीछे चलते चलते, वो एक बड़े खोखले पेड़ तक पहुँचे। मीमी का परिवार उससे लिपट गया, और सबने चिंटू को धन्यवाद कहा।"] },
      es: { title: ["Chintu y la", "conejita perdida"], moral: ["La bondad convierte a", "extraños en amigos."], s: [
        "Una tarde, Chintu oyó a alguien llorar detrás de un arbusto. Era Mimi, una conejita, muy solita.",
        "Me perdí y no encuentro mi casa, lloraba Mimi. Al ver a Chintu, tembló. ¿Me vas a asustar?",
        "¡No!, dijo Chintu con dulzura. Te voy a ayudar. Olfateó el suelo y encontró pequeñas huellas de conejo.",
        "Siguieron las huellas hasta un gran árbol hueco. La familia de Mimi la abrazó, y todos le dieron las gracias a Chintu."] },
      ar: { title: ["شينتو", "والأرنبة"], moral: ["اللطف يجعل الغرباء", "أصدقاء."], s: [
        "في إحدى الأمسيات، سمع شينتو صوت بكاء خلف شجيرة. كانت ميمي، أرنبة صغيرة، وحيدة تمامًا.",
        "قالت ميمي وهي تبكي: لقد ضعت ولا أجد بيتي. وعندما رأت شينتو ارتجفت: هل ستخيفني؟",
        "قال شينتو بلطف: لا! سأساعدك. وشمّ الأرض فوجد آثار أقدام أرنب صغيرة.",
        "تبعا الآثار حتى وصلا إلى شجرة كبيرة مجوفة. عانقت عائلة ميمي ابنتها، وشكر الجميع شينتو."] },
      de: { title: ["Chintu und das", "kleine Häschen"], moral: ["Freundlichkeit macht", "Fremde zu Freunden."], s: [
        "Eines Abends hörte Chintu jemanden hinter einem Busch weinen. Es war Mimi, ein kleines Häschen, ganz allein.",
        "Ich habe mich verlaufen und finde mein Zuhause nicht, schluchzte Mimi. Als sie Chintu sah, zitterte sie. Willst du mir Angst machen?",
        "Nein!, sagte Chintu sanft. Ich helfe dir. Er schnupperte am Boden und fand winzige Hasenspuren.",
        "Sie folgten den Spuren bis zu einem großen hohlen Baum. Mimis Familie umarmte sie, und alle bedankten sich bei Chintu."] },
      ja: { title: ["チントゥと", "まいごのうさぎ"], moral: ["やさしさは、", "ともだちをつくる。"], s: [
        "ある夕方、チントゥはしげみのうしろから、なき声を聞きました。小さなうさぎのミミが、ひとりぼっちでないていました。",
        "「まいごになって、おうちがわからないの。」ミミはチントゥを見て、ぶるぶるふるえました。「わたしをこわがらせるの？」",
        "「ちがうよ！」チントゥはやさしく言いました。「たすけてあげる。」地面のにおいをかぐと、小さなうさぎの足あとが見つかりました。",
        "足あとをたどると、大きな木のうろにつきました。ミミの家族はミミをだきしめ、みんなでチントゥにありがとうと言いました。"] },
      ko: { title: ["친투와", "길 잃은 토끼"], moral: ["친절은 낯선 이를", "친구로 만들어요."], s: [
        "어느 저녁, 친투는 덤불 뒤에서 우는 소리를 들었어요. 아기 토끼 미미가 혼자 울고 있었어요.",
        "길을 잃어서 집을 못 찾겠어. 미미는 친투를 보고 덜덜 떨었어요. 나를 겁주려는 거야?",
        "아니야! 친투가 다정하게 말했어요. 내가 도와줄게. 친투는 땅 냄새를 맡고 작은 토끼 발자국을 찾았어요.",
        "발자국을 따라가니 커다란 나무 구멍 집이 나왔어요. 미미의 가족은 미미를 꼭 안아 주고, 모두 친투에게 고맙다고 했어요."] },
      fil: { title: ["Si Chintu at", "ang Kuneho"], moral: ["Ang kabaitan ay", "nagdudulot ng kaibigan."], s: [
        "Isang gabi, may narinig si Chintu na umiiyak sa likod ng halaman. Si Mimi pala, isang maliit na kuneho, mag-isa.",
        "Naliligaw ako, hindi ko mahanap ang bahay ko, iyak ni Mimi. Nang makita niya si Chintu, nanginig siya. Tatakutin mo ba ako?",
        "Hindi! malumanay na sabi ni Chintu. Tutulungan kita. Inamoy niya ang lupa at nakita ang maliliit na bakas ng kuneho.",
        "Sinundan nila ang mga bakas hanggang sa isang malaking guwang na puno. Niyakap si Mimi ng kanyang pamilya, at nagpasalamat silang lahat kay Chintu."] },
      en: { title: ["Chintu and the", "Lost Bunny"], moral: ["Kindness turns strangers", "into friends."], s: [
        "One evening, Chintu heard someone crying behind a bush. It was Mimi, a little bunny, all alone.",
        "I'm lost, and I can't find my home, sobbed Mimi. When she saw Chintu, she shivered. Are you going to scare me?",
        "No! said Chintu gently. I'll help you. He sniffed the ground and found tiny bunny footprints.",
        "They followed the footprints to a big hollow tree. Mimi's family hugged her, and everyone thanked Chintu."] },
      pt: { title: ["Chintu e a", "coelhinha"], moral: ["A bondade transforma", "estranhos em amigos."], s: [
        "Uma tarde, Chintu ouviu alguém chorando atrás de um arbusto. Era Mimi, uma coelhinha, sozinha.",
        "Eu me perdi e não acho minha casa, chorava Mimi. Quando viu Chintu, ela tremeu. Você vai me assustar?",
        "Não!, disse Chintu com carinho. Eu vou te ajudar. Ele farejou o chão e encontrou pegadinhas de coelho.",
        "Eles seguiram as pegadas até uma grande árvore oca. A família de Mimi a abraçou, e todos agradeceram a Chintu."] },
      fr: { title: ["Chintu et la", "petite lapine"], moral: ["La gentillesse change", "les inconnus en amis."], s: [
        "Un soir, Chintu entendit quelqu'un pleurer derrière un buisson. C'était Mimi, une petite lapine, toute seule.",
        "Je suis perdue et je ne trouve pas ma maison, sanglotait Mimi. En voyant Chintu, elle trembla. Tu vas me faire peur ?",
        "Non !, dit Chintu doucement. Je vais t'aider. Il renifla le sol et trouva de toutes petites traces de lapin.",
        "Ils suivirent les traces jusqu'à un grand arbre creux. La famille de Mimi la serra fort, et tout le monde remercia Chintu."] },
      vi: { title: ["Chintu và", "thỏ con đi lạc"], moral: ["Lòng tốt biến người lạ", "thành bạn bè."], s: [
        "Một buổi chiều, Chintu nghe tiếng ai khóc sau bụi cây. Đó là Mimi, một cô thỏ nhỏ, chỉ có một mình.",
        "Mình bị lạc, không tìm thấy nhà, Mimi nức nở. Thấy Chintu, cô run lên. Bạn định làm mình sợ à?",
        "Không đâu! Chintu dịu dàng nói. Mình sẽ giúp bạn. Cậu ngửi mặt đất và tìm thấy những dấu chân thỏ nhỏ xíu.",
        "Họ đi theo dấu chân đến một cây lớn có hốc rỗng. Gia đình Mimi ôm chầm lấy cô, và mọi người cảm ơn Chintu."] }
    }
  },
  {
    id: "sharing",
    skies: [DAY, DAY, DAY, DAY, DAY], night: [false, false, false, false, false],
    scenes: [
      () => [...meadow(), P("mango", 540, 1080, { depth: 0.7, enter: "drop", idle: "sway" }) as StoryLayer, CHINTU(300, 1580), A("monkey", 790, 1600)],
      () => [...meadow(), P("mango", 540, 1300, { depth: 0.9, idle: "bob" }) as StoryLayer, CHINTU(300, 1580, "proud"), A("monkey", 790, 1600, { mood: "proud" })],
      () => [...meadow(), P("water", 540, 1560, { depth: 0.6 }) as StoryLayer, P("mango", 700, 1470, { depth: 0.8, idle: "drift" }) as StoryLayer, CHINTU(260, 1600, "sad"), A("monkey", 840, 1620, { mood: "sad" })],
      () => [...meadow(), P("mango", 540, 1280, { depth: 0.9, data: { half: true } }) as StoryLayer, CHINTU(300, 1580), A("monkey", 790, 1600)],
      () => [...meadow(), CHINTU(280, 1600), A("monkey", 800, 1610), P("moralCard", 540, 1020, { depth: 0.8, at: 0.3, enter: "pop" }) as StoryLayer]
    ],
    text: {
      hi: { title: ["एक आम,", "दो दोस्त"], moral: ["बाँटकर खाने का", "मज़ा ही अलग है।"], s: [
        "चिंटू और बंदर भोलू को, नीची डाल पर एक पका हुआ सुनहरा आम मिला।",
        "ये मेरा है! चिंटू बोला। नहीं, मेरा! भोलू बोला। दोनों खींचतान करने लगे, और झगड़ने लगे।",
        "धप! आम फिसला, नदी में गिरा, और बहकर दूर चला गया। अब किसी के पास आम नहीं था।",
        "अगले दिन उन्हें एक और आम मिला। इस बार भोलू ने उसके दो हिस्से किए, और दोनों ने हँसते हँसते साथ में खाया।"] },
      es: { title: ["Un mango,", "dos amigos"], moral: ["Compartir es más dulce", "que pelear."], s: [
        "Chintu y el mono Bholu encontraron un mango maduro y dorado en una rama baja.",
        "¡Es mío!, dijo Chintu. ¡No, es mío!, dijo Bholu. Jalaban y jalaban, y discutían.",
        "¡Plop! El mango se resbaló, cayó al río y se fue flotando lejos. Ahora nadie tenía mango.",
        "Al día siguiente encontraron otro mango. Esta vez Bholu lo partió a la mitad, y se lo comieron juntos, riendo."] },
      ar: { title: ["مانجو واحدة", "وصديقان"], moral: ["المشاركة أحلى", "من الشجار."], s: [
        "وجد شينتو والقرد بولو حبة مانجو ناضجة ذهبية على غصن منخفض.",
        "قال شينتو: إنها لي! وقال بولو: لا، إنها لي! وأخذا يشدّان ويتجادلان.",
        "بلوب! انزلقت المانجو، وسقطت في النهر، وطفت بعيدًا. والآن لم يعد لدى أحد مانجو.",
        "في اليوم التالي وجدا مانجو أخرى. هذه المرة قسمها بولو نصفين، وأكلاها معًا وهما يضحكان."] },
      de: { title: ["Eine Mango,", "zwei Freunde"], moral: ["Teilen ist süßer", "als Streiten."], s: [
        "Chintu und Bholu, der Affe, fanden eine reife, goldene Mango an einem niedrigen Ast.",
        "Die gehört mir!, sagte Chintu. Nein, mir!, sagte Bholu. Sie zogen und zerrten und stritten.",
        "Plumps! Die Mango rutschte weg, fiel in den Fluss und trieb davon. Jetzt hatte keiner eine Mango.",
        "Am nächsten Tag fanden sie wieder eine Mango. Diesmal teilte Bholu sie in zwei Hälften, und sie aßen sie lachend zusammen."] },
      ja: { title: ["ひとつの", "マンゴー"], moral: ["わけあうと、", "もっとおいしい。"], s: [
        "チントゥとおさるのボールーは、ひくいえだに、じゅくした金色のマンゴーをひとつ見つけました。",
        "「ぼくのだ！」とチントゥ。「ちがう、ぼくのだ！」とボールー。ふたりはひっぱりあって、けんかをはじめました。",
        "ぽちゃん！マンゴーはすべって川におち、とおくへながれていきました。これでだれもたべられません。",
        "つぎの日、またマンゴーを見つけました。こんどはボールーがはんぶんにわけて、ふたりでわらいながらたべました。"] },
      ko: { title: ["망고 하나,", "친구 둘"], moral: ["나누면", "더 달콤해요."], s: [
        "친투와 원숭이 볼루는 낮은 나뭇가지에서 잘 익은 황금빛 망고 하나를 발견했어요.",
        "내 거야! 친투가 말했어요. 아니, 내 거야! 볼루가 말했어요. 둘은 서로 잡아당기며 다투었어요.",
        "퐁당! 망고가 미끄러져 강물에 빠지더니 멀리 떠내려갔어요. 이제 아무도 망고를 먹을 수 없었어요.",
        "다음 날 둘은 또 망고를 찾았어요. 이번에는 볼루가 반으로 나누었고, 둘은 웃으며 함께 먹었어요."] },
      fil: { title: ["Isang Mangga", "Para sa Dalawa"], moral: ["Mas matamis ang", "pagbabahagi."], s: [
        "Nakakita sina Chintu at Bholu na unggoy ng isang hinog at gintong mangga sa mababang sanga.",
        "Akin 'yan! sabi ni Chintu. Hindi, akin! sabi ni Bholu. Hinila nila nang hinila at nag-away sila.",
        "Plop! Nadulas ang mangga, nahulog sa ilog, at inanod palayo. Ngayon, wala nang mangga ang kahit sino.",
        "Kinabukasan, may nakita silang isa pang mangga. Hinati ito ni Bholu sa dalawa, at sabay nila itong kinain habang tumatawa."] },
      en: { title: ["One Mango,", "Two Friends"], moral: ["Sharing is sweeter", "than fighting."], s: [
        "Chintu and Bholu the monkey found one ripe, golden mango on a low branch.",
        "It's mine! said Chintu. No, mine! said Bholu. They pulled and tugged and argued.",
        "Plop! The mango slipped, fell into the river, and floated far away. Now nobody had a mango.",
        "The next day they found another mango. This time Bholu cut it in half, and they ate it together, laughing."] },
      pt: { title: ["Uma manga,", "dois amigos"], moral: ["Dividir é mais doce", "que brigar."], s: [
        "Chintu e o macaco Bholu encontraram uma manga madura e dourada num galho baixo.",
        "É minha!, disse Chintu. Não, é minha!, disse Bholu. Eles puxavam e puxavam, e brigavam.",
        "Ploft! A manga escorregou, caiu no rio e foi boiando para longe. Agora ninguém tinha manga.",
        "No dia seguinte, encontraram outra manga. Desta vez, Bholu cortou ao meio, e eles comeram juntos, rindo."] },
      fr: { title: ["Une mangue,", "deux amis"], moral: ["Partager est plus doux", "que se disputer."], s: [
        "Chintu et Bholu le singe trouvèrent une mangue mûre et dorée sur une branche basse.",
        "C'est à moi !, dit Chintu. Non, à moi !, dit Bholu. Ils tiraient, tiraient, et se disputaient.",
        "Plouf ! La mangue glissa, tomba dans la rivière et partit au fil de l'eau. Plus personne n'avait de mangue.",
        "Le lendemain, ils trouvèrent une autre mangue. Cette fois, Bholu la coupa en deux, et ils la mangèrent ensemble en riant."] },
      vi: { title: ["Một quả xoài,", "hai người bạn"], moral: ["Chia sẻ ngọt ngào", "hơn tranh giành."], s: [
        "Chintu và khỉ Bholu tìm thấy một quả xoài chín vàng trên cành thấp.",
        "Của mình! Chintu nói. Không, của mình! Bholu nói. Hai bạn kéo qua kéo lại và cãi nhau.",
        "Tõm! Quả xoài tuột tay, rơi xuống sông và trôi đi xa. Giờ chẳng ai có xoài cả.",
        "Hôm sau, họ tìm được một quả xoài khác. Lần này Bholu bổ đôi, và hai bạn vừa ăn vừa cười vui vẻ."] }
    }
  },
  {
    id: "bravery",
    skies: [NIGHT, STORM, STORM, NIGHT, NIGHT], night: [true, true, true, true, true],
    scenes: [
      () => [...meadow(true), A("owl", 900, 1180, { mood: "scared" }, { idle: "none" })],
      () => [P("clouds", 540, 600, { depth: 0.2, idle: "drift", data: { dark: true } }) as StoryLayer, P("hills", 540, 1300, { depth: 0.3 }) as StoryLayer, P("tree", 900, 1450, { depth: 0.5, scale: 1.2, idle: "sway" }) as StoryLayer, CHINTU(400, 1600, "scared")],
      () => [P("clouds", 540, 600, { depth: 0.2, idle: "drift" }) as StoryLayer, P("hills", 540, 1300, { depth: 0.3 }) as StoryLayer, CHINTU(360, 1600, "scared"), A("owl", 720, 1560, { mood: "happy" }, { enter: "drop" })],
      () => [...meadow(true), CHINTU(420, 1600, "happy"), A("owl", 680, 1560, { mood: "happy" })],
      () => [...meadow(true), CHINTU(300, 1600), A("owl", 800, 1580), P("moralCard", 540, 1020, { depth: 0.8, at: 0.3, enter: "pop" }) as StoryLayer]
    ],
    text: {
      hi: { title: ["साथ में", "बहादुर"], moral: ["दोस्त साथ हों,", "तो डर भाग जाता है।"], s: [
        "नीनी नाम की एक छोटी उल्लू को अँधेरे से डर लगता था। पर उल्लू तो रात को ही जागते हैं! हर शाम वो अपने पेड़ में छिप जाती।",
        "एक रात बड़ा तूफ़ान आया। धड़ाम! बादल गरजे, और चिंटू, जो कभी नहीं डरता था, काँपने लगा।",
        "नीनी नीचे उड़ आई। मुझे अँधेरे से डर लगता है, तुम्हें बादलों से। चलो, साथ बैठते हैं, उसने धीरे से कहा।",
        "दोनों पास पास बैठकर बारिश की बूँदें गिनते रहे, जब तक तूफ़ान चला नहीं गया। चाँदनी में अँधेरा अब डरावना नहीं लगा।"] },
      es: { title: ["Valientes", "juntos"], moral: ["Los amigos nos", "hacen valientes."], s: [
        "Nini, una pequeña lechuza, le tenía miedo a la oscuridad. ¡Pero las lechuzas despiertan de noche! Cada tarde se escondía en su árbol.",
        "Una noche llegó una gran tormenta. ¡Bum! Retumbó el trueno, y Chintu, que nunca tenía miedo, empezó a temblar.",
        "Nini bajó volando. Yo le tengo miedo a la oscuridad, tú al trueno. Sentémonos juntos, susurró.",
        "Lado a lado, contaron las gotas de lluvia hasta que pasó la tormenta. Bajo la luna, la oscuridad ya no daba miedo."] },
      ar: { title: ["شجعان", "معًا"], moral: ["الأصدقاء", "يجعلوننا شجعانًا."], s: [
        "كانت نيني، بومة صغيرة، تخاف من الظلام. لكن البوم يستيقظ في الليل! وكل مساء كانت تختبئ في شجرتها.",
        "في إحدى الليالي جاءت عاصفة كبيرة. بوم! دوّى الرعد، فبدأ شينتو، الذي لا يخاف أبدًا، يرتجف.",
        "طارت نيني إليه وهمست: أنا أخاف من الظلام، وأنت تخاف من الرعد. لنجلس معًا.",
        "جلسا جنبًا إلى جنب يعدّان قطرات المطر حتى مرّت العاصفة. وفي ضوء القمر، لم يعد الظلام مخيفًا."] },
      de: { title: ["Zusammen", "mutig"], moral: ["Freunde machen", "uns mutig."], s: [
        "Nini, eine kleine Eule, hatte Angst im Dunkeln. Dabei werden Eulen doch nachts wach! Jeden Abend versteckte sie sich in ihrem Baum.",
        "Eines Nachts kam ein großes Gewitter. Bumm! Der Donner grollte, und Chintu, der nie Angst hatte, begann zu zittern.",
        "Nini flog herunter. Ich habe Angst im Dunkeln, du hast Angst vor Donner. Setzen wir uns zusammen, flüsterte sie.",
        "Seite an Seite zählten sie die Regentropfen, bis das Gewitter vorbei war. Im Mondlicht sah die Dunkelheit gar nicht mehr gruselig aus."] },
      ja: { title: ["いっしょなら", "こわくない"], moral: ["ともだちが", "ゆうきをくれる。"], s: [
        "小さなふくろうのニニは、くらやみがこわいのです。でも、ふくろうは夜におきるもの！ニニは毎晩、木の中にかくれていました。",
        "ある夜、大きなあらしがきました。ゴロゴロ、ドーン！かみなりがなると、なにもこわくないチントゥが、ふるえだしました。",
        "ニニがとんできて、そっと言いました。「わたしはくらやみがこわい。あなたはかみなりがこわい。いっしょにすわろう。」",
        "ふたりはならんで、あらしがすぎるまで雨つぶをかぞえました。月の光の中で、くらやみはもうこわくありませんでした。"] },
      ko: { title: ["함께라면", "용감해"], moral: ["친구가 있으면", "용감해져요."], s: [
        "아기 부엉이 니니는 어둠이 무서웠어요. 하지만 부엉이는 밤에 깨어나는걸요! 니니는 매일 저녁 나무 속에 숨었어요.",
        "어느 밤, 큰 폭풍이 왔어요. 우르르 쾅! 천둥이 치자, 한 번도 무서워한 적 없던 친투가 떨기 시작했어요.",
        "니니가 날아와 속삭였어요. 나는 어둠이 무섭고, 너는 천둥이 무섭구나. 우리 같이 앉아 있자.",
        "둘은 나란히 앉아 폭풍이 지나갈 때까지 빗방울을 세었어요. 달빛 아래, 어둠은 더 이상 무섭지 않았어요."] },
      fil: { title: ["Magkasamang", "Matapang"], moral: ["Ang kaibigan ay", "nagbibigay ng tapang."], s: [
        "Takot sa dilim si Nini, isang maliit na kuwago. Pero gising ang mga kuwago tuwing gabi! Tuwing gabi, nagtatago siya sa kanyang puno.",
        "Isang gabi, dumating ang malakas na bagyo. Bum! Kumulog nang malakas, at si Chintu, na hindi kailanman natatakot, ay nanginig.",
        "Lumipad pababa si Nini. Takot ako sa dilim, takot ka sa kulog. Magtabi tayo, bulong niya.",
        "Magkatabi nilang binilang ang mga patak ng ulan hanggang lumipas ang bagyo. Sa liwanag ng buwan, hindi na nakakatakot ang dilim."] },
      en: { title: ["Brave", "Together"], moral: ["Friends make", "us brave."], s: [
        "Nini, a little owl, was afraid of the dark. But owls wake up at night! Every evening, she hid in her tree.",
        "One night a big storm came. Boom! Thunder rolled, and Chintu, who was never scared, began to tremble.",
        "Nini flew down. I'm scared of the dark, you're scared of thunder. Let's sit together, she whispered.",
        "Side by side, they counted the raindrops until the storm passed. In the moonlight, the dark didn't look scary anymore."] },
      pt: { title: ["Corajosos", "juntos"], moral: ["Os amigos nos", "deixam corajosos."], s: [
        "Nini, uma corujinha, tinha medo do escuro. Mas as corujas acordam à noite! Toda tarde ela se escondia na sua árvore.",
        "Uma noite chegou uma grande tempestade. Bum! O trovão rugiu, e Chintu, que nunca tinha medo, começou a tremer.",
        "Nini desceu voando. Eu tenho medo do escuro, você tem medo do trovão. Vamos ficar juntos, ela sussurrou.",
        "Lado a lado, eles contaram as gotas de chuva até a tempestade passar. Sob a lua, o escuro não dava mais medo."] },
      fr: { title: ["Courageux", "ensemble"], moral: ["Les amis nous", "rendent courageux."], s: [
        "Nini, une petite chouette, avait peur du noir. Pourtant, les chouettes se réveillent la nuit ! Chaque soir, elle se cachait dans son arbre.",
        "Une nuit, un gros orage arriva. Boum ! Le tonnerre gronda, et Chintu, qui n'avait jamais peur, se mit à trembler.",
        "Nini descendit en volant. Moi, j'ai peur du noir, et toi, du tonnerre. Asseyons-nous ensemble, chuchota-t-elle.",
        "Côte à côte, ils comptèrent les gouttes de pluie jusqu'à la fin de l'orage. Sous la lune, le noir ne faisait plus peur du tout."] },
      vi: { title: ["Cùng nhau", "dũng cảm"], moral: ["Bạn bè giúp ta", "dũng cảm hơn."], s: [
        "Nini, một cô cú nhỏ, rất sợ bóng tối. Nhưng cú lại thức dậy vào ban đêm! Chiều nào cô cũng trốn trong cây.",
        "Một đêm, cơn bão lớn ập đến. Ầm! Sấm rền vang, và Chintu, người chưa bao giờ sợ, bắt đầu run rẩy.",
        "Nini bay xuống. Mình sợ bóng tối, bạn sợ sấm. Mình ngồi cạnh nhau nhé, cô thì thầm.",
        "Ngồi sát bên nhau, hai bạn đếm từng giọt mưa cho đến khi bão tan. Dưới ánh trăng, bóng tối chẳng còn đáng sợ nữa."] }
    }
  },
  {
    id: "truth",
    skies: [DAY, DAY, DAY, DAY, DAY], night: [false, false, false, false, false],
    scenes: [
      () => [...meadow(), P("kalash", 360, 1560, { depth: 0.8 }) as StoryLayer, A("elephant", 760, 1600, {})],
      () => [...meadow(), P("kalash", 420, 1580, { depth: 0.8, enter: "drop" }) as StoryLayer, P("water", 420, 1640, { depth: 0.7 }) as StoryLayer, CHINTU(760, 1600, "scared")],
      () => [...meadow(), A("elephant", 320, 1600, { mood: "sad" }), CHINTU(760, 1600, "sad")],
      () => [...meadow(), A("elephant", 320, 1600, { mood: "happy" }), CHINTU(700, 1600, "happy"), P("kalash", 520, 1600, { depth: 0.9, at: 3 }) as StoryLayer],
      () => [...meadow(), A("elephant", 260, 1600, {}), CHINTU(820, 1600), P("moralCard", 540, 1020, { depth: 0.8, at: 0.3, enter: "pop" }) as StoryLayer]
    ],
    text: {
      hi: { title: ["चिंटू ने", "सच बोला"], moral: ["सच बोलने से", "मन हल्का होता है।"], s: [
        "हाथी गजू ने एक बड़े मिट्टी के घड़े में नदी का ठंडा पानी भरा, और उसे पेड़ के नीचे रख दिया।",
        "चिंटू पकड़म पकड़ाई खेल रहा था, और धड़ाम! घड़ा गिर गया। सारा पानी बह गया।",
        "मेरा घड़ा किसने गिराया? गजू ने पूछा। चिंटू का दिल ज़ोर से धड़का। शायद, हवा ने? उसने पंजों को देखते हुए कहा।",
        "पर उसका मन भारी हो गया। गजू, वो मैं था, माफ़ करना। गजू मुस्कुराया। सच बोलने के लिए शुक्रिया, चलो साथ में नया भरते हैं।"] },
      es: { title: ["Chintu dice", "la verdad"], moral: ["La verdad aligera", "el corazón."], s: [
        "Gaju, el elefante, llenó una gran olla de barro con agua fresca del río y la dejó bajo un árbol.",
        "Chintu jugaba a las atrapadas y... ¡crash! Tiró la olla. Toda el agua se derramó.",
        "¿Quién tiró mi olla?, preguntó Gaju. El corazón de Chintu latía rápido. ¿Quizás el viento?, dijo, mirando sus patitas.",
        "Pero sentía la pancita pesada. Gaju, fui yo. Lo siento. Gaju sonrió. Gracias por decir la verdad. Llenemos otra juntos."] },
      ar: { title: ["شينتو", "يقول الصدق"], moral: ["الصدق يجعل القلب", "خفيفًا."], s: [
        "ملأ الفيل جاجو جرة فخارية كبيرة بماء النهر البارد، وتركها تحت شجرة.",
        "كان شينتو يلعب لعبة المطاردة، و... طاخ! أوقع الجرة. وانسكب كل الماء.",
        "سأل جاجو: من أوقع جرتي؟ خفق قلب شينتو بسرعة، وقال وهو ينظر إلى كفّيه: ربما الريح؟",
        "لكنه شعر بثقل في قلبه، فقال: جاجو، أنا من فعلها. أنا آسف. ابتسم جاجو: شكرًا لأنك قلت الصدق. هيا نملأ جرة جديدة معًا."] },
      de: { title: ["Chintu sagt", "die Wahrheit"], moral: ["Die Wahrheit macht", "das Herz leicht."], s: [
        "Gaju, der Elefant, füllte einen großen Tonkrug mit kühlem Flusswasser und stellte ihn unter einen Baum.",
        "Chintu spielte Fangen und, krach! Er stieß den Krug um. Das ganze Wasser lief aus.",
        "Wer hat meinen Krug umgeworfen?, fragte Gaju. Chintus Herz klopfte schnell. Vielleicht der Wind?, sagte er und schaute auf seine Pfoten.",
        "Aber sein Bauch fühlte sich schwer an. Gaju, das war ich. Es tut mir leid. Gaju lächelte. Danke, dass du ehrlich bist. Komm, wir füllen zusammen einen neuen."] },
      ja: { title: ["チントゥの", "ほんとうのこと"], moral: ["ほんとうのことを言うと、", "心がかるくなる。"], s: [
        "ぞうのガジュは、大きなつぼに、川のつめたい水をいっぱい入れて、木の下におきました。",
        "おにごっこをしていたチントゥが、ガシャン！つぼをたおしてしまいました。水はぜんぶこぼれてしまいました。",
        "「だれがつぼをたおしたの？」とガジュ。チントゥの胸はドキドキ。「かぜ、かな？」と、足もとを見ながら言いました。",
        "でも、心がずっとおもいのです。「ガジュ、ぼくがやったんだ。ごめんね。」ガジュはにっこり。「ほんとうのことを言ってくれて、ありがとう。いっしょに水をくもう。」"] },
      ko: { title: ["친투의", "솔직한 마음"], moral: ["솔직하면", "마음이 가벼워요."], s: [
        "코끼리 가주는 커다란 항아리에 시원한 강물을 가득 담아 나무 아래에 두었어요.",
        "술래잡기를 하던 친투가, 와장창! 항아리를 넘어뜨렸어요. 물이 모두 쏟아졌어요.",
        "누가 내 항아리를 넘어뜨렸지? 가주가 물었어요. 친투의 가슴이 두근두근. 바람인가? 친투는 발만 보며 말했어요.",
        "하지만 마음이 무거웠어요. 가주야, 사실 나였어. 미안해. 가주는 웃었어요. 솔직하게 말해 줘서 고마워. 같이 새로 물을 담자."] },
      fil: { title: ["Nagsabi ng", "Totoo si Chintu"], moral: ["Gumagaan ang loob", "kapag nagsasabi ng totoo."], s: [
        "Pinuno ni Gaju, ang elepante, ang isang malaking banga ng malamig na tubig mula sa ilog, at iniwan ito sa ilalim ng puno.",
        "Naglalaro ng habulan si Chintu at, bag! Natumba niya ang banga. Tumapon ang lahat ng tubig.",
        "Sino ang nagtumba ng banga ko? tanong ni Gaju. Bumilis ang tibok ng puso ni Chintu. Baka ang hangin? sabi niya habang nakatingin sa paa niya.",
        "Pero bumigat ang loob niya. Gaju, ako ang may gawa. Patawad. Ngumiti si Gaju. Salamat sa pagsasabi ng totoo. Halika, punuin natin ang bago."] },
      en: { title: ["Chintu Tells", "the Truth"], moral: ["The truth makes", "your heart light."], s: [
        "Gaju the elephant filled a big clay pot with cool river water and left it under a tree.",
        "Chintu was playing chase and, crash! He knocked the pot over. All the water spilled out.",
        "Who knocked over my pot? asked Gaju. Chintu's heart beat fast. Maybe the wind? he said, looking at his paws.",
        "But his tummy felt heavy. Gaju, it was me. I'm sorry. Gaju smiled. Thank you for telling the truth. Let's fill a new one together."] },
      pt: { title: ["Chintu fala", "a verdade"], moral: ["A verdade deixa", "o coração leve."], s: [
        "Gaju, o elefante, encheu um grande pote de barro com água fresquinha do rio e deixou embaixo de uma árvore.",
        "Chintu brincava de pega-pega e, crash! Derrubou o pote. Toda a água se derramou.",
        "Quem derrubou meu pote?, perguntou Gaju. O coração de Chintu batia rápido. Talvez o vento?, disse ele, olhando para as patinhas.",
        "Mas a barriguinha ficou pesada. Gaju, fui eu. Desculpa. Gaju sorriu. Obrigado por falar a verdade. Vamos encher outro juntos."] },
      fr: { title: ["Chintu dit", "la vérité"], moral: ["La vérité rend", "le cœur léger."], s: [
        "Gaju l'éléphant remplit une grande jarre d'eau fraîche de la rivière et la laissa sous un arbre.",
        "Chintu jouait à chat et, crac ! Il renversa la jarre. Toute l'eau se répandit.",
        "Qui a renversé ma jarre ?, demanda Gaju. Le cœur de Chintu battait vite. Peut-être le vent ?, dit-il en regardant ses pattes.",
        "Mais il avait le ventre tout lourd. Gaju, c'était moi. Pardon. Gaju sourit. Merci de dire la vérité. Allons en remplir une autre ensemble."] },
      vi: { title: ["Chintu nói", "sự thật"], moral: ["Nói thật giúp", "lòng nhẹ nhàng."], s: [
        "Voi Gaju đổ đầy nước sông mát lạnh vào một chiếc chum đất lớn rồi để dưới gốc cây.",
        "Chintu đang chơi đuổi bắt thì, choang! Cậu làm đổ chiếc chum. Nước chảy hết ra ngoài.",
        "Ai làm đổ chum của mình? Gaju hỏi. Tim Chintu đập thình thịch. Chắc là gió? cậu nói, mắt nhìn xuống chân.",
        "Nhưng lòng cậu nặng trĩu. Gaju ơi, là mình đấy. Mình xin lỗi. Gaju mỉm cười. Cảm ơn bạn đã nói thật. Mình cùng múc chum mới nhé."] }
    }
  },
  {
    id: "clever-crow",
    skies: [DAY, DAY, DAY, DAY, DAY], night: [false, false, false, false, false],
    scenes: [
      () => [...meadow(), P("kalash", 600, 1590, { depth: 0.8 }) as StoryLayer, A("crow", 760, 1440, {}, { enter: "drop" }), CHINTU(260, 1600)],
      () => [...meadow(), P("kalash", 600, 1590, { depth: 0.8 }) as StoryLayer, A("crow", 740, 1440, { mood: "sad" }), CHINTU(260, 1600, "sad")],
      () => [...meadow(), P("kalash", 600, 1590, { depth: 0.8 }) as StoryLayer, A("crow", 740, 1440, { mood: "proud" }), CHINTU(260, 1600)],
      () => [...meadow(), P("kalash", 600, 1590, { depth: 0.8 }) as StoryLayer, A("crow", 660, 1420, { mood: "happy" }), CHINTU(260, 1600, "happy")],
      () => [...meadow(), A("crow", 800, 1500, {}), CHINTU(280, 1600), P("moralCard", 540, 1020, { depth: 0.8, at: 0.3, enter: "pop" }) as StoryLayer]
    ],
    text: {
      hi: { title: ["चतुर कौआ", "कालू"], moral: ["सोचो, और कभी", "हार मत मानो।"], s: [
        "गर्मी के एक दिन, कालू कौए को बहुत प्यास लगी थी। चिंटू ने देखा, वो एक पुराने घड़े के पास जाकर बैठा।",
        "घड़े में नीचे थोड़ा सा पानी था, पर कालू की चोंच वहाँ तक नहीं पहुँची। चिंटू बोला, छोड़ दो कालू।",
        "पर कालू ने सोचा। फिर उसने एक कंकड़ उठाकर घड़े में डाला। टन! फिर एक और, फिर एक और।",
        "धीरे धीरे पानी ऊपर आता गया, और कालू ने भरपेट पानी पिया! वाह, चिंटू बोला। तुमने तो दिमाग़ लगाया!"] },
      es: { title: ["Kalu, el cuervo", "listo"], moral: ["Piensa bien y", "nunca te rindas."], s: [
        "Un día caluroso de verano, Kalu el cuervo tenía mucha sed. Chintu lo vio posarse junto a una olla vieja.",
        "Había un poquito de agua en el fondo, pero el pico de Kalu no alcanzaba. Chintu suspiró: Ríndete, Kalu.",
        "Pero Kalu pensó y pensó. Luego tomó una piedrita y la dejó caer. ¡Plin! Y otra, y otra más.",
        "Poco a poco el agua subió y subió, ¡hasta que Kalu pudo beber! ¡Guau!, dijo Chintu. ¡Usaste tu cabeza!"] },
      ar: { title: ["كالو", "الغراب الذكي"], moral: ["فكّر جيدًا،", "ولا تستسلم أبدًا."], s: [
        "في يوم صيفي حار، كان الغراب كالو عطشانًا جدًا. ورآه شينتو يحط بجانب جرة قديمة.",
        "كان في قاع الجرة قليل من الماء، لكن منقار كالو لم يصل إليه. تنهد شينتو وقال: استسلم يا كالو.",
        "لكن كالو فكّر طويلًا. ثم التقط حصاة وأسقطها في الجرة. بلينك! ثم أخرى، وأخرى.",
        "شيئًا فشيئًا ارتفع الماء، حتى استطاع كالو أن يشرب! قال شينتو: رائع! لقد استخدمت عقلك!"] },
      de: { title: ["Kalu, der", "kluge Rabe"], moral: ["Denk nach und", "gib niemals auf."], s: [
        "An einem heißen Sommertag hatte Kalu, der Rabe, großen Durst. Chintu sah, wie er neben einem alten Krug landete.",
        "Unten im Krug war ein bisschen Wasser, aber Kalus Schnabel kam nicht heran. Chintu seufzte: Gib auf, Kalu.",
        "Aber Kalu dachte nach. Dann hob er einen Kieselstein auf und ließ ihn hineinfallen. Plink! Dann noch einen und noch einen.",
        "Langsam stieg das Wasser höher und höher, bis Kalu trinken konnte! Wow, sagte Chintu. Du hast deinen Kopf benutzt!"] },
      ja: { title: ["かしこい", "カラスのカルー"], moral: ["よく考えて、", "あきらめない。"], s: [
        "あつい夏の日、カラスのカルーは、のどがからからでした。チントゥは、カルーが古いつぼのそばにおりるのを見ました。",
        "つぼのそこに水が少しありますが、くちばしがとどきません。チントゥはため息。「あきらめなよ、カルー。」",
        "でもカルーはよく考えました。そして小石をひとつ、つぼに入れました。ポチャン！またひとつ、またひとつ。",
        "水はだんだん上がってきて、とうとうカルーは水をのめました！「すごい！」とチントゥ。「あたまをつかったんだね！」"] },
      ko: { title: ["똑똑한", "까마귀 칼루"], moral: ["잘 생각하고,", "포기하지 마세요."], s: [
        "무더운 여름날, 까마귀 칼루는 몹시 목이 말랐어요. 친투는 칼루가 낡은 항아리 옆에 내려앉는 걸 보았어요.",
        "항아리 바닥에 물이 조금 있었지만, 칼루의 부리가 닿지 않았어요. 친투가 한숨을 쉬었어요. 포기해, 칼루.",
        "하지만 칼루는 곰곰이 생각했어요. 그리고 조약돌 하나를 물어 항아리에 떨어뜨렸어요. 퐁! 또 하나, 또 하나.",
        "물이 조금씩 차오르더니, 마침내 칼루가 물을 마실 수 있었어요! 우와! 친투가 말했어요. 머리를 썼구나!"] },
      fil: { title: ["Si Kalu, ang", "Matalinong Uwak"], moral: ["Mag-isip nang mabuti", "at huwag sumuko."], s: [
        "Isang mainit na araw ng tag-init, uhaw na uhaw si Kalu, ang uwak. Nakita ni Chintu na dumapo siya sa tabi ng isang lumang banga.",
        "May kaunting tubig sa ilalim, pero hindi ito maabot ng tuka ni Kalu. Napabuntong-hininga si Chintu. Sumuko ka na, Kalu.",
        "Pero nag-isip nang mabuti si Kalu. Pumulot siya ng maliit na bato at inihulog ito. Plink! Isa pa, at isa pa.",
        "Dahan-dahang tumaas ang tubig, hanggang nakainom si Kalu! Wow, sabi ni Chintu. Ginamit mo ang isip mo!"] },
      en: { title: ["Kalu the", "Clever Crow"], moral: ["Think hard and", "never give up."], s: [
        "On a hot summer day, Kalu the crow was very thirsty. Chintu watched him land beside an old pot.",
        "There was a little water at the bottom, but Kalu's beak couldn't reach it. Chintu sighed. Give up, Kalu.",
        "But Kalu thought hard. Then he picked up a pebble and dropped it in. Plink! Then another, and another.",
        "Slowly the water rose higher and higher, until Kalu could drink! Wow, said Chintu. You used your brain!"] },
      pt: { title: ["Kalu, o corvo", "esperto"], moral: ["Pense bem e", "nunca desista."], s: [
        "Num dia quente de verão, Kalu, o corvo, estava com muita sede. Chintu viu quando ele pousou ao lado de um pote velho.",
        "Tinha um pouquinho de água no fundo, mas o bico de Kalu não alcançava. Chintu suspirou. Desiste, Kalu.",
        "Mas Kalu pensou bastante. Então pegou uma pedrinha e jogou dentro. Plim! Depois outra, e mais outra.",
        "Pouco a pouco a água foi subindo, até Kalu conseguir beber! Uau!, disse Chintu. Você usou a cabeça!"] },
      fr: { title: ["Kalu, le", "corbeau malin"], moral: ["Réfléchis bien et", "n'abandonne jamais."], s: [
        "Par une chaude journée d'été, Kalu le corbeau avait très soif. Chintu le vit se poser près d'une vieille jarre.",
        "Il y avait un peu d'eau au fond, mais le bec de Kalu ne l'atteignait pas. Chintu soupira. Abandonne, Kalu.",
        "Mais Kalu réfléchit. Puis il prit un caillou et le laissa tomber dedans. Plic ! Puis un autre, et encore un autre.",
        "Peu à peu, l'eau monta, monta, jusqu'à ce que Kalu puisse boire ! Waouh, dit Chintu. Tu as utilisé ta tête !"] },
      vi: { title: ["Kalu, chú quạ", "thông minh"], moral: ["Hãy suy nghĩ và", "đừng bao giờ bỏ cuộc."], s: [
        "Vào một ngày hè nóng nực, quạ Kalu khát nước lắm. Chintu thấy cậu đáp xuống cạnh một chiếc chum cũ.",
        "Dưới đáy chum có một ít nước, nhưng mỏ của Kalu không với tới. Chintu thở dài. Bỏ cuộc đi, Kalu.",
        "Nhưng Kalu suy nghĩ thật kỹ. Rồi cậu nhặt một viên sỏi thả vào chum. Tõm! Thêm một viên, rồi một viên nữa.",
        "Nước dâng lên từ từ, cho đến khi Kalu uống được! Ồ, Chintu nói. Bạn đã dùng trí thông minh!"] }
    }
  },
  {
    id: "thank-you",
    skies: [DAY, DAY, DUSK, DUSK, DUSK], night: [false, false, false, false, false],
    scenes: [
      () => [...meadow(), P("water", 540, 1640, { depth: 0.6 }) as StoryLayer, A("deer", 300, 1560, {}), A("bear", 790, 1600, {}), CHINTU(540, 1500, "happy", { at: 1 })],
      () => [...meadow(), CHINTU(540, 1600, "happy", { idle: "walk" })],
      () => [...meadow(), RANI(320, 1580), CHINTU(740, 1600, "scared")],
      () => [...meadow(), A("deer", 260, 1560, { mood: "happy" }), CHINTU(540, 1600, "proud"), A("bear", 830, 1600, { mood: "happy" })],
      () => [...meadow(), RANI(260, 1580), CHINTU(820, 1600), P("moralCard", 540, 1020, { depth: 0.8, at: 0.3, enter: "pop" }) as StoryLayer]
    ],
    text: {
      hi: { title: ["जादुई", "शब्द"], moral: ["हमेशा", "धन्यवाद कहो।"], s: [
        "एक दिन चिंटू लंबी सैर पर गया। हिरण ने उसे ठंडा झरना दिखाया, और भालू ने उसे मीठा शहद दिया।",
        "चिंटू ने ख़ुशी ख़ुशी पानी पिया, शहद खाया, और घर भाग आया। पर वो एक छोटा सा शब्द कहना भूल गया।",
        "रानी ने पूछा, तुमने दोस्तों को धन्यवाद कहा? चिंटू रुक गया। अरे नहीं, मैं भूल गया!",
        "वो वापस दौड़ा। धन्यवाद हिरण! धन्यवाद भालू! दोस्त ख़ूब मुस्कुराए, और चिंटू का मन ख़ुशी से भर गया।"] },
      es: { title: ["Las palabras", "mágicas"], moral: ["Siempre di", "gracias."], s: [
        "Un día Chintu salió a dar un largo paseo. Un venado le mostró un arroyo fresco, y un oso le regaló miel dulce.",
        "Chintu bebió y comió feliz, y corrió a casa. Pero olvidó decir una palabrita.",
        "Rani le preguntó: ¿Les diste las gracias a tus amigos? Chintu se detuvo. ¡Ay, no, se me olvidó!",
        "Corrió de regreso. ¡Gracias, Venado! ¡Gracias, Oso! Sus amigos sonrieron mucho, y Chintu sintió un calorcito por dentro."] },
      ar: { title: ["الكلمة", "السحرية"], moral: ["قل شكرًا", "دائمًا."], s: [
        "في أحد الأيام، خرج شينتو في نزهة طويلة. أراه الغزال جدولًا باردًا، وأعطاه الدب عسلًا حلوًا.",
        "شرب شينتو وأكل بسعادة، ثم ركض إلى البيت. لكنه نسي أن يقول كلمة صغيرة.",
        "سألته راني: هل شكرت أصدقاءك؟ توقف شينتو وقال: أوه لا، لقد نسيت!",
        "ركض عائدًا وقال: شكرًا أيها الغزال! شكرًا أيها الدب! ابتسم أصدقاؤه ابتسامة كبيرة، وشعر شينتو بالدفء في قلبه."] },
      de: { title: ["Das", "Zauberwort"], moral: ["Sag immer", "Danke."], s: [
        "Eines Tages machte Chintu einen langen Spaziergang. Ein Reh zeigte ihm einen kühlen Bach, und ein Bär schenkte ihm süßen Honig.",
        "Chintu trank und aß fröhlich und rannte nach Hause. Aber er vergaß, ein kleines Wort zu sagen.",
        "Rani fragte: Hast du dich bei deinen Freunden bedankt? Chintu blieb stehen. Oh nein, das habe ich vergessen!",
        "Er rannte den ganzen Weg zurück. Danke, Reh! Danke, Bär! Seine Freunde strahlten, und Chintu wurde es ganz warm ums Herz."] },
      ja: { title: ["まほうの", "ことば"], moral: ["いつでも", "ありがとう。"], s: [
        "ある日、チントゥは長いさんぽに出かけました。シカはつめたい小川をおしえてくれて、クマはあまいはちみつをくれました。",
        "チントゥはうれしくてのんだりたべたりして、おうちへかけもどりました。でも、ひとことを言いわすれていました。",
        "ラニがききました。「おともだちに、ありがとうって言った？」チントゥはとまりました。「あっ、わすれてた！」",
        "チントゥは走ってもどりました。「シカさん、ありがとう！クマさん、ありがとう！」みんなはにっこり。チントゥの心もぽかぽかになりました。"] },
      ko: { title: ["마법의", "말"], moral: ["언제나", "고맙다고 말해요."], s: [
        "어느 날 친투는 긴 산책을 나갔어요. 사슴은 시원한 시냇물을 알려 주고, 곰은 달콤한 꿀을 주었어요.",
        "친투는 신나게 마시고 먹은 뒤 집으로 달려갔어요. 하지만 짧은 한마디를 잊어버렸어요.",
        "라니가 물었어요. 친구들에게 고맙다고 말했니? 친투가 멈춰 섰어요. 앗, 깜빡했어요!",
        "친투는 다시 달려갔어요. 고마워, 사슴아! 고마워, 곰아! 친구들은 활짝 웃었고, 친투의 마음도 따뜻해졌어요."] },
      fil: { title: ["Ang Mahiwagang", "Salita"], moral: ["Laging", "magpasalamat."], s: [
        "Isang araw, namasyal nang malayo si Chintu. Itinuro sa kanya ng usa ang malamig na batis, at binigyan siya ng oso ng matamis na pulot.",
        "Masayang uminom at kumain si Chintu, at tumakbo pauwi. Pero nakalimutan niyang magsabi ng isang maliit na salita.",
        "Tanong ni Rani, Nagpasalamat ka ba sa mga kaibigan mo? Natigilan si Chintu. Naku, nakalimutan ko!",
        "Tumakbo siya pabalik. Salamat, Usa! Salamat, Oso! Ngiting-ngiti ang mga kaibigan niya, at uminit ang puso ni Chintu."] },
      en: { title: ["The Magic", "Word"], moral: ["Always say", "thank you."], s: [
        "One day Chintu went on a long walk. A deer showed him a cool stream, and a bear gave him sweet honey.",
        "Chintu drank and ate happily, and ran home. But he forgot to say one small word.",
        "Rani asked, Did you thank your friends? Chintu stopped. Oh no, I forgot!",
        "He ran all the way back. Thank you, Deer! Thank you, Bear! His friends smiled so wide, and Chintu felt warm inside."] },
      pt: { title: ["A palavra", "mágica"], moral: ["Sempre diga", "obrigado."], s: [
        "Um dia, Chintu saiu para um longo passeio. Um veado mostrou um riacho fresquinho, e um urso deu mel docinho para ele.",
        "Chintu bebeu e comeu feliz, e correu para casa. Mas esqueceu de dizer uma palavrinha.",
        "Rani perguntou: Você agradeceu aos seus amigos? Chintu parou. Ai, não, eu esqueci!",
        "Ele correu de volta. Obrigado, Veado! Obrigado, Urso! Os amigos sorriram muito, e Chintu sentiu um quentinho no coração."] },
      fr: { title: ["Le mot", "magique"], moral: ["Dis toujours", "merci."], s: [
        "Un jour, Chintu partit faire une longue promenade. Un cerf lui montra un ruisseau frais, et un ours lui offrit du miel tout doux.",
        "Chintu but et mangea joyeusement, puis rentra en courant. Mais il oublia de dire un petit mot.",
        "Rani demanda : As-tu dit merci à tes amis ? Chintu s'arrêta. Oh non, j'ai oublié !",
        "Il repartit en courant. Merci, Cerf ! Merci, Ours ! Ses amis eurent un grand sourire, et Chintu sentit son cœur tout chaud."] },
      vi: { title: ["Lời nói", "kỳ diệu"], moral: ["Hãy luôn nói", "cảm ơn."], s: [
        "Một ngày, Chintu đi dạo thật xa. Chú nai chỉ cho cậu một dòng suối mát, và bác gấu cho cậu mật ong ngọt lịm.",
        "Chintu vui vẻ uống nước, ăn mật, rồi chạy về nhà. Nhưng cậu quên nói một lời nhỏ.",
        "Mẹ Rani hỏi: Con đã cảm ơn các bạn chưa? Chintu khựng lại. Ôi không, con quên mất!",
        "Cậu chạy ngược trở lại. Cảm ơn chú Nai! Cảm ơn bác Gấu! Các bạn cười thật tươi, và lòng Chintu ấm áp vô cùng."] }
    }
  }
  ,{
    id: "chintu-and-the-quiet-path",
    skies: [DAY, DAY, DUSK, DAY, DAY], night: [false, false, false, false, false],
    scenes: [
      () => [...meadow(), CHINTU(320, 1580)],
      () => [...meadow(), CHINTU(300, 1580, "proud")],
      () => [...meadow(), A("turtle", 760, 1600, { mood: "sad" }), CHINTU(300, 1580, "sad")],
      () => [...meadow(), CHINTU(300, 1580, "happy"), RANI(760, 1560)],
      () => [...meadow(), CHINTU(280, 1600), RANI(620, 1560), A("turtle", 920, 1600, { mood: "happy" }), P("moralCard", 540, 1020, { depth: 0.8, at: 0.3, enter: "pop" }) as StoryLayer]
    ],
    text: {
          "hi": {
                "title": [
                      "चिंटू और",
                      "धीमी आवाज़"
                ],
                "moral": [
                      "शोर थमता है,",
                      "तो राह दिखती है।"
                ],
                "s": [
                      "सूरज ढलते ही चिंटू घने भूलभुलैया वाले जंगल में रास्ता भटक गया!",
                      "वह घबराकर पागलों की तरह तेज़ दौड़ने लगा, पर हर मोड़ पर जंगल और घना होता गया।",
                      "तभी पत्तों से नन्हा कछुआ टीकू फुसफुसाया, 'चिंटू रुको, आँखें मूँदो और ध्यान से सुनो!'",
                      "चिंटू ने साँस थामी; उसे दूर बहते झरने की मीठी आवाज़ सुनाई दी और वह माँ रानी की गोद में पहुँच गया।"
                ]
          },
          "en": {
                "title": [
                      "Chintu &",
                      "The Quiet Path"
                ],
                "moral": [
                      "Calm your mind,",
                      "find your way."
                ],
                "s": [
                      "Dusk was falling, and Chintu was completely lost inside the twisting maze woods!",
                      "Panicking, he sprinted at full speed, but the rushing made every path look darker.",
                      "Suddenly, tiny turtle Tiku whispered from the moss, 'Stop running, Chintu! Close your eyes and listen.'",
                      "Chintu stood still as stone; in the silence, he heard the river's gentle song lead him home to mother Rani."
                ]
          },
          "es": {
                "title": [
                      "Chintu y el",
                      "Camino Silente"
                ],
                "moral": [
                      "Guarda silencio,",
                      "halla la senda."
                ],
                "s": [
                      "¡Caía el atardecer y Chintu estaba totalmente perdido en el laberinto del bosque!",
                      "Desesperado, corrió a toda prisa, pero la prisa solo confundía más cada sendero.",
                      "De pronto, la tortuguita Tiku susurró: '¡Alto, Chintu! Cierra tus ojos y escucha.'",
                      "Chintu se detuvo quieto; en la suave calma, oyó el arroyo que lo guió a los brazos de Rani."
                ]
          },
          "ar": {
                "title": [
                      "شينتو",
                      "والصوت الهادئ"
                ],
                "moral": [
                      "في الهدوء،",
                      "تجد طريقك."
                ],
                "s": [
                      "حلّ الغسق ووجد شينتو نفسه تائهاً في غابة المتاهة الملتوية!",
                      "انطلق يركض بهلع وبأقصى سرعته، لكن الاندفاع زاده ضياعاً في الظلال.",
                      "فجأة، همست السلحفاة الصغيرة تيكو: 'توقف يا شينتو! أغمض عينيك وأنصت جلياً.'",
                      "سكن شينتو تماماً، ووسط الهدوء سمع خرير النهر الذي قاده بأمان إلى حضن أمه راني."
                ]
          },
          "de": {
                "title": [
                      "Chintu und",
                      "der leise Pfad"
                ],
                "moral": [
                      "In der Stille",
                      "liegt der Weg."
                ],
                "s": [
                      "Die Dämmerung brach ein, und Chintu hatte sich im dichten Labyrinth-Wald verirrt!",
                      "Voller Panik rannte er blindlings los, doch die Hast machte alles nur noch dunkler.",
                      "Plötzlich flüsterte die kleine Schildkröte Tiku: 'Halt an, Chintu! Schließe die Augen und lausche.'",
                      "Chintu stand mucksmäuschenstill; im leisen Wind hörte er den heimatlichen Bach zu Mama Rani."
                ]
          },
          "ja": {
                "title": [
                      "チントゥと",
                      "しずかなみち"
                ],
                "moral": [
                      "心を澄ませば、",
                      "道は見つかる。"
                ],
                "s": [
                      "夕暮れの迷いの森で、チントゥは帰り道を見失ってしまいました！",
                      "あわてて全力で走れば走るほど、森の奥深くへと迷い込みます。",
                      "その時、小さなカメのティクが「止まって、耳をすましてごらん」と囁きました。",
                      "チントゥが静かに息をひそめると、母ラニの待つせせらぎの音が届きました。"
                ]
          },
          "ko": {
                "title": [
                      "친투와",
                      "비밀의 소리"
                ],
                "moral": [
                      "마음을 멈추면",
                      "길이 보여요."
                ],
                "s": [
                      "해 질 녘, 친투는 끝없이 엉킨 미로 숲 한가운데서 길을 잃었어요!",
                      "겁이 난 친투는 허둥지둥 내달렸지만, 뛸수록 숲은 어두워지기만 했습니다.",
                      "그때 작은 거북이 티쿠가 속삭였어요. '친투야 멈춰봐, 눈을 감고 귀를 기울여.'",
                      "친투가 숨을 죽이자, 고요 속에서 엄마 라니가 있는 강물 소리가 길을 열어주었습니다."
                ]
          },
          "fil": {
                "title": [
                      "Si Chintu at",
                      "Tahimik na Daan"
                ],
                "moral": [
                      "Sa katahimikan,",
                      "makikita daan."
                ],
                "s": [
                      "Palubog na ang araw at naligaw si Chintu sa nakakalitong gubat!",
                      "Sa takot niya, kumaripas siya ng takbo, ngunit lalo lang siyang napalayo.",
                      "Biglang bumulong ang munting pagong na si Tiku, 'Tigil, Chintu! Ipikit ang mata at makinig.'",
                      "Tumahimik si Chintu; sa payapang hangin, narinig niya ang ilog patungo kay Inang Rani."
                ]
          },
          "vi": {
                "title": [
                      "Chintu và",
                      "Lối Đi Lặng Yên"
                ],
                "moral": [
                      "Tĩnh lặng tâm trí,",
                      "tìm thấy lối ra."
                ],
                "s": [
                      "Hoàng hôn buông xuống, Chintu hoàn toàn lạc lối giữa khu rừng mê cung quanh co!",
                      "Cậu hoảng loạn lao nhanh hết sức, nhưng càng chạy gấp càng mất hút phương hướng.",
                      "Bất chợt, chú rùa nhỏ Tiku khẽ thì thầm: 'Dừng lại Chintu, nhắm mắt lại và lắng nghe!'",
                      "Chintu đứng yên bất động; trong tĩnh lặng, tiếng suối quen thuộc đã dẫn cậu về bên mẹ Rani."
                ]
          },
          "pt": {
                "title": [
                      "Chintu e a",
                      "Trilha Calma"
                ],
                "moral": [
                      "Na calmaria,",
                      "acha-se a rota."
                ],
                "s": [
                      "O entardecer caía e Chintu se viu perdido no labirinto da floresta!",
                      "Em pânico, ele disparou a correr, mas a pressa só o afastava ainda mais.",
                      "De repente, a tartaruguinha Tiku sussurrou: 'Pare, Chintu! Feche os olhos e escute.'",
                      "Chintu respirou fundo e parou; no silêncio suave, ouviu o riacho que o levou de volta a Rani."
                ]
          },
          "fr": {
                "title": [
                      "Chintu et le",
                      "Sentier Secret"
                ],
                "moral": [
                      "Le calme venu,",
                      "la voie apparaît."
                ],
                "s": [
                      "Le crépuscule tombait et Chintu s'était perdu dans le labyrinthe des bois!",
                      "Pris de panique, il s'élança au galop, mais sa hâte ne faisait que l'égarer.",
                      "Soudain, la petite tortue Tiku chuchota : 'Arrête-toi, Chintu ! Ferme les yeux et écoute.'",
                      "Chintu resta immobile ; dans le grand silence, le doux clapotis de la rivière le ramena vers Rani."
                ]
          }
    }
  }
  ,{
    id: "chintu-and-the-spiky-friend",
    skies: [DAY, DAY, DUSK, DAY, DAY], night: [false, false, false, false, false],
    scenes: [
      () => [...meadow(), CHINTU(320, 1580)],
      () => [...meadow(), CHINTU(300, 1580, "proud")],
      () => [...meadow(), CHINTU(300, 1580, "sad")],
      () => [...meadow(), CHINTU(300, 1580, "happy")],
      () => [...meadow(), CHINTU(280, 1600), P("moralCard", 540, 1020, { depth: 0.8, at: 0.3, enter: "pop" }) as StoryLayer]
    ],
    text: {
          "hi": {
                "title": [
                      "चिंटू और",
                      "कांटेदार पीकू"
                ],
                "moral": [
                      "हर अनोखापन",
                      "एक ताक़त है।"
                ],
                "s": [
                      "जंगल के किनारे चिंटू को रोता हुआ नन्हा साही पीकू मिला, जिसके कांटे देखकर सब भाग जाते थे।",
                      "चिंटू ने कहा, 'तुम्हारे कांटे बहुत अजीब हैं!' और वह अकेले आगे घने जंगल में दौड़ गया।",
                      "लेकिन तभी चिंटू का पैर जहरीली कंटीली बेलों में ऐसा उलझा कि हिलना भी नामुमकिन हो गया!",
                      "पीकू ने अपने सख्त कांटों से सारी बेलें काट दीं; चिंटू मुस्कुराया और उसे प्यार से गले लगाया।"
                ]
          },
          "es": {
                "title": [
                      "Chintu y",
                      "las espinas"
                ],
                "moral": [
                      "Ser diferente es",
                      "nuestro poder."
                ],
                "s": [
                      "En el bosque, Chintu vio llorar a Piku el puercoespín; todos huían de sus filosas púas.",
                      "Chintu dijo: '¡Tus púas dan miedo!' y corrió solo hacia la espesura sin mirar atrás.",
                      "¡Pero de repente, Chintu quedó atrapado entre lianas venenosas y no podía soltarse!",
                      "Piku cortó las zarzas con sus fuertes púas; Chintu sonrió y le dio las gracias de corazón."
                ]
          },
          "ar": {
                "title": [
                      "شينتو",
                      "والصغير بيكو"
                ],
                "moral": [
                      "اختلافنا هو سر",
                      "قوتنا الحقيقية."
                ],
                "s": [
                      "في طرف الغابة، رأى شينتو القنفذ الصغير بيكو يبكي لأن الجميع يخافون من أشواكه.",
                      "قال شينتو: 'أشواكك غريبة ومخيفة!' وانطلق يجري بمفرده نحو الأشجار الكثيفة.",
                      "لكن فجأة، تعثر شينتو وعلق في شباك من العليق الشائك ولم يستطع الحراك تماماً!",
                      "أسرع بيكو واستخدم أشواكه القوية ليقطع الأغصان وينقذه، فاعتذر شينتو وصارا صديقين."
                ]
          },
          "de": {
                "title": [
                      "Chintu und",
                      "Stachel-Piku"
                ],
                "moral": [
                      "Anders sein ist",
                      "eine Stärke."
                ],
                "s": [
                      "Am Waldrand fand Chintu das Stachelschwein Piku weinend, weil alle vor ihm wegliefen.",
                      "Chintu rief: 'Deine Stacheln sind seltsam!' und rannte stolz allein in den tiefen Wald.",
                      "Doch plötzlich verfing sich Chintu in dornigen Ranken und kam nicht mehr vom Fleck!",
                      "Piku schnitt die Ranken mit seinen harten Stacheln durch; Chintu dankte ihm voller Freude."
                ]
          },
          "ja": {
                "title": [
                      "チントゥと",
                      "ハリネズミ"
                ],
                "moral": [
                      "ちがいは",
                      "すてきな力。"
                ],
                "s": [
                      "森のすみに、トゲを怖がられて泣いているヤマアラシのピクがいました。",
                      "チントゥは「チクチクしてへんだよ！」と言い、一人で走って行ってしまいます。",
                      "ところが突然、チントゥの足がトゲだらけのツルにからまり動けなくなりました！",
                      "ピクが強いトゲでツルをサッと断ち切り、チントゥは笑顔で「ありがとう」と伝えました。"
                ]
          },
          "ko": {
                "title": [
                      "친투와",
                      "가시 친구"
                ],
                "moral": [
                      "다름은 멋진",
                      "힘이란다."
                ],
                "s": [
                      "숲 가장자리에서 친투는 뾰족한 가시 때문에 친구가 없어 우는 피쿠를 보았어요.",
                      "친투는 '네 가시는 너무 무서워!'라며 혼자 깊은 숲속으로 쌩 달려갔지요.",
                      "하지만 바로 그때, 친투의 발이 질긴 가시덤불에 칭칭 감겨 꼼짝 못 하게 되었어요!",
                      "피쿠가 단단한 가시로 덤불을 싹둑 잘라 구해주었고, 둘은 다정한 친구가 되었답니다."
                ]
          },
          "fil": {
                "title": [
                      "Si Chintu at",
                      "si Piku"
                ],
                "moral": [
                      "Ang kaibahan ay",
                      "tunay na galing."
                ],
                "s": [
                      "Nakita ni Chintu si Piku na umiiyak dahil iniiwasan ito dahil sa kanyang mga tinik.",
                      "Sabi ni Chintu, 'Kakatakot ang tinik mo!' at patakbo siyang lumayo sa gitna ng gubat.",
                      "Ngunit biglang naipit ang paa ni Chintu sa mga makamandag na baging at hindi makagalaw!",
                      "Ginamit ni Piku ang matitigas na tinik para putulin ang baging; ngumiti si Chintu nang buong puso."
                ]
          },
          "vi": {
                "title": [
                      "Chintu và",
                      "bạn nhím Piku"
                ],
                "moral": [
                      "Sự khác biệt là",
                      "sức mạnh riêng."
                ],
                "s": [
                      "Bên bìa rừng, Chintu thấy nhím Piku khóc vì ai cũng sợ những chiếc gai nhọn của cậu.",
                      "Chintu nói: 'Gai của cậu kỳ quá!' rồi một mình chạy thẳng vào khu rừng rậm rạp.",
                      "Nhưng bất ngờ, chân Chintu bị dây leo có gai quấn chặt, không tài nào nhúc nhích được!",
                      "Piku dùng bộ gai sắc bén cắt đứt dây gai cứu bạn; Chintu mỉm cười và ôm chặt lấy Piku."
                ]
          },
          "en": {
                "title": [
                      "Chintu and",
                      "Piku's Spikes"
                ],
                "moral": [
                      "Our differences",
                      "are our gifts."
                ],
                "s": [
                      "By the forest edge, Chintu found little Piku crying because everyone feared his sharp quills.",
                      "Chintu teased, 'Your spikes look so strange!' and sprinted into the woods alone.",
                      "Suddenly, Chintu's paws got tangled tightly in thorny wild vines—he couldn't move!",
                      "Piku rushed over and sliced the thick vines with his sturdy quills, earning Chintu's warmest hug."
                ]
          },
          "pt": {
                "title": [
                      "Chintu e",
                      "os espinhos"
                ],
                "moral": [
                      "A diferença é",
                      "nossa força."
                ],
                "s": [
                      "Na borda da mata, Chintu viu o porco-espinho Piku chorando porque todos fugiam dele.",
                      "Chintu disse: 'Seus espinhos são esquisitos!' e correu sozinho para a mata densa.",
                      "Mas de repente, Chintu ficou preso em cipós cheios de espinhos venenosos sem conseguir sair!",
                      "Piku usou seus espinhos fortes para cortar os cipós; Chintu sorriu e agradeceu de coração."
                ]
          },
          "fr": {
                "title": [
                      "Chintu et",
                      "les piquants"
                ],
                "moral": [
                      "Nos différences",
                      "font notre force."
                ],
                "s": [
                      "À l'orée du bois, Chintu vit Piku le porc-épic pleurer car tout le monde fuyait ses piquants.",
                      "Chintu lança: 'Tes épines font peur!' et fila seul et fier au fond de la forêt.",
                      "Mais soudain, les pattes de Chintu se prirent dans des ronces denses, impossible de bouger!",
                      "Piku trancha les lianes d'un coup de piquants solides; Chintu lui sourit, plein de gratitude."
                ]
          }
    }
  }
  ,{
    id: "chintu-and-the-real-strength",
    skies: [DAY, DAY, DUSK, DAY, DAY], night: [false, false, false, false, false],
    scenes: [
      () => [...meadow(), CHINTU(320, 1580), RANI(760, 1560)],
      () => [...meadow(), CHINTU(300, 1580, "proud")],
      () => [...meadow(), CHINTU(300, 1580, "sad")],
      () => [...meadow(), CHINTU(300, 1580, "happy"), RANI(760, 1560)],
      () => [...meadow(), CHINTU(280, 1600), RANI(760, 1560), P("moralCard", 540, 1020, { depth: 0.8, at: 0.3, enter: "pop" }) as StoryLayer]
    ],
    text: {
          "hi": {
                "title": [
                      "चिंटू और",
                      "सच्ची ताकत"
                ],
                "moral": [
                      "तुलना छोड़ो,",
                      "खुद पर गर्व करो!"
                ],
                "s": [
                      "\"वाह रानी माँ! टीटू कितनी ऊँची छलांग लगाता है!\" चिंटू ने पेड़ की चोटी पर फुदकती नन्हीं गिलहरी टीटू को देखकर कहा।",
                      "चिंटू ने भी पेड़ पर चढ़ने की ज़िद की, पर भारी पंजों के कारण फिसलकर एक पतली डाल पर डर के मारे अटक गया।",
                      "लेकिन तभी तेज़ हवा चली और टीटू के फलों की टोकरी उफनती नदी में गिरने लगी, \"मेरी सर्दियों की खुराक!\" टीटू रोया।",
                      "चिंटू तुरंत पेड़ से नीचे कूदा, हवा से भी तेज़ दौड़कर डूबने से पहले टोकरी बचा ली। माँ रानी मुस्कुराई, \"सबकी अपनी अनोखी ताकत होती है, चिंटू!\""
                ]
          },
          "es": {
                "title": [
                      "Chintu y la",
                      "Fuerza Real"
                ],
                "moral": [
                      "¡No te compares,",
                      "sé tú mismo!"
                ],
                "s": [
                      "\"¡Mira mamá, Titu vuela por las ramas!\" exclamó Chintu, viendo a la rápida ardilla saltar en lo alto.",
                      "Chintu intentó trepar como él, pero resbaló y quedó atascado en una frágil rama, temblando de miedo.",
                      "Pero de repente, un fuerte viento tiró la canasta de bellotas de Titu al río. \"¡Mi comida!\" gritó Titu.",
                      "Chintu saltó al suelo, corrió más rápido que el viento y salvó la comida. Mamá Rani dijo: \"¡Cada uno tiene su propio talento!\""
                ]
          },
          "ar": {
                "title": [
                      "شينتو و",
                      "القوة الحقيقية"
                ],
                "moral": [
                      "لا تقارن نفسك،",
                      "كن فخوراً!"
                ],
                "s": [
                      "\"أنظري يا أمي، تيتو يقفز كالطائر!\" قال شينتو وهو يشاهد السنجاب الصغير يقفز بين الأشجار العالية.",
                      "حاول شينتو التسلق مثله، لكنه انزلق وعلق على غصن رفيع وهو يرتجف من الخوف.",
                      "ولكن فجأة، هبت الرياح وأسقطت سلة جوز تيتو نحو النهر السريع! \"طعامي!\" صرخ تيتو.",
                      "قفز شينتو فوراً وركض بأقصى سرعته لينقذ السلة قبل غرقها. ابتسمت الأم راني: \"لكل منا قوته الخاصة يا شينتو!\""
                ]
          },
          "de": {
                "title": [
                      "Chintus",
                      "wahre Stärke"
                ],
                "moral": [
                      "Vergleiche nie,",
                      "sei du selbst!"
                ],
                "s": [
                      "\"Schau Mama, Titu springt so hoch!\" rief Chintu und beobachtete das kleine Eichhörnchen in den Baumkronen.",
                      "Chintu wollte auch klettern, rutschte jedoch ab und hing voller Angst auf einem dünnen Ast fest.",
                      "Doch plötzlich wehte ein Sturm und blies Tituss Vorratskorb in den reißenden Fluss! \"Mein Essen!\" schrie Titu.",
                      "Chintu sprang herunter, rannte schneller als der Wind und rettete den Korb. Mama Rani lächelte: \"Jeder hat seine eigene Stärke!\""
                ]
          },
          "ja": {
                "title": [
                      "チントゥと",
                      "リスのひみつ"
                ],
                "moral": [
                      "じぶんらしさを",
                      "たいせつに"
                ],
                "s": [
                      "「お母さん見て！ティトゥは飛ぶように登るよ！」チントゥは高所にいるリスを見上げました。",
                      "チントゥも登ろうとしましたが、足を滑らせて細い枝の上で動けなくなってしまいました。",
                      "でもその時！強い風が吹き、ティトゥの木の実の籠が川へ落ちそうになりました！",
                      "チントゥは地上へ飛び降り、風より速く走って籠を救いました。母ラニは「誰にでも特別な力があるのよ」と微笑みました。"
                ]
          },
          "ko": {
                "title": [
                      "친투와",
                      "다람쥐 티투"
                ],
                "moral": [
                      "나만의",
                      "특별함"
                ],
                "s": [
                      "\"엄마 보세요! 티투는 날아다녀요!\" 친투는 나무 위를 날쌔게 뛰는 다람쥐를 바라보았습니다.",
                      "친투도 따라 올라갔지만, 발이 미끄러져 가느다란 가지 위에 갇혀 무서워했습니다.",
                      "하지만 그때! 강풍이 불어 티투의 도토리 바구니가 강물로 떨어지기 시작했습니다!",
                      "친투는 재빨리 내려와 바람보다 빠르게 달려 바구니를 구했습니다. 엄마 라니는 \"모두 자신만의 재능이 있단다\"라며 웃었습니다."
                ]
          },
          "fil": {
                "title": [
                      "Ang Tunay na",
                      "Lakas ni Chintu"
                ],
                "moral": [
                      "Huwag Ikumpara,",
                      "Maging Ikaw!"
                ],
                "s": [
                      "\"Tingnan mo Inay, kay taas tumalon ni Titu!\" sabi ni Chintu habang pinapanood ang maliit na kalawiting sumasayaw sa mga sanga.",
                      "Subalit nang subukang umakyat ni Chintu, nadulas siya at naipit sa manipis na sanga sa takot.",
                      "Ngunit biglang humangin nang malakas at nahulog ang basket ng pagkain ni Titu patungo sa ilog!",
                      "Mabilis na tumalon pababa si Chintu at tumakbo nang napakabilis upang iligtas ang pagkain. Ngumiti si Rani: \"Bawat isa ay may natatanging lakas!\""
                ]
          },
          "vi": {
                "title": [
                      "Sức Mạnh Thật",
                      "Của Chintu"
                ],
                "moral": [
                      "Tự Tin Vào",
                      "Chính Mình!"
                ],
                "s": [
                      "\"Mẹ ơi nhìn kìa, Titu nhảy giỏi quá!\" Chintu reo lên khi thấy chú sóc nhỏ chuyền cành thắt nhanh.",
                      "Chintu bắt chước leo lên nhưng bị trượt chân, mắc kẹt trên cành cây nhỏ trong sợ hãi.",
                      "Thế nhưng một cơn gió mạnh thổi đến, làm rớt giỏ hạt của Titu xuống dòng sông trôi siết!",
                      "Chintu lập tức nhảy xuống, lao nhanh như gió và cứu lấy giỏ hạt. Mẹ Rani mỉm cười: \"Mỗi người đều có sức mạnh riêng con ạ!\""
                ]
          },
          "en": {
                "title": [
                      "Chintu's",
                      "Real Strength"
                ],
                "moral": [
                      "Stop Comparing,",
                      "Be Yourself!"
                ],
                "s": [
                      "\"Look Mama, Titu leaps so high!\" cheered Chintu, watching the little squirrel dance along high treetops.",
                      "Chintu tried to climb just like Titu, but slipped and got stuck on a shaky branch, terrified.",
                      "Suddenly, a sharp gust of wind blew Titu's winter nut basket straight toward the rushing river below!",
                      "Chintu instantly leapt down, sprinted faster than the wind, and saved the basket. Rani smiled, \"Everyone has their own unique gift!\""
                ]
          },
          "pt": {
                "title": [
                      "Chintu e a",
                      "Força Real"
                ],
                "moral": [
                      "Não se compare,",
                      "seja você!"
                ],
                "s": [
                      "\"Olhe mamãe, Titu pula tão alto!\" exclamou Chintu, observando o esquilo saltar nos galhos altos.",
                      "Chintu tentou subir também, mas escorregou e ficou preso em um galho fino, morrendo de medo.",
                      "Mas de repente, um vento forte derrubou a cesta de nozes de Titu em direção ao rio!",
                      "Chintu saltou para o chão, correu mais rápido que o vento e salvou a comida. Mamãe Rani sorriu: \"Cada um tem seu talento único!\""
                ]
          },
          "fr": {
                "title": [
                      "Chintu et la",
                      "Vraie Force"
                ],
                "moral": [
                      "Ne compare pas,",
                      "sois toi-même!"
                ],
                "s": [
                      "\"Regarde Maman, Titu saute si haut!\" s'écria Chintu en voyant le petit écureuil bondir sur les branches.",
                      "Chintu tenta d'escalader lui aussi, mais glissa et se retrouva coincé sur une branche fragile, terrifié.",
                      "Mais soudain, un grand coup de vent fit tomber le panier de noisettes de Titu vers la rivière!",
                      "Chintu sauta à terre, courut plus vite que le vent et sauva le panier. Maman Rani sourit: \"Chacun a sa propre force!\""
                ]
          }
    }
  }
  ,{
    id: "chintu-and-the-little-quills",
    skies: [DAY, DAY, DUSK, DAY, DAY], night: [false, false, false, false, false],
    scenes: [
      () => [...meadow(), CHINTU(320, 1580), RANI(760, 1560)],
      () => [...meadow(), CHINTU(300, 1580, "proud"), RANI(760, 1560)],
      () => [...meadow(), CHINTU(300, 1580, "sad")],
      () => [...meadow(), CHINTU(300, 1580, "happy"), RANI(760, 1560)],
      () => [...meadow(), CHINTU(280, 1600), RANI(760, 1560), P("moralCard", 540, 1020, { depth: 0.8, at: 0.3, enter: "pop" }) as StoryLayer]
    ],
    text: {
          "hi": {
                "title": [
                      "चिंटू और",
                      "छोटे काँटे"
                ],
                "moral": [
                      "हर कोई",
                      "खास होता है"
                ],
                "s": [
                      "रात के अंधेरे में चिंटू और रानी रसीले नीले बेर ढूंढने जंगल में निकले।",
                      "तेज़ भागते हुए वह कांटों की घनी झाड़ी में बुरी तरह अटक गया।",
                      "लेकिन तभी छोटा कीकू अपनी पीठ के कांटों से रास्ता बनाते हुए वहां आया!",
                      "चिंटू मुस्कुराया और समझा कि हर किसी के पास अपना एक अनोखा हुनर होता है।"
                ]
          },
          "es": {
                "title": [
                      "Chintu y",
                      "las Espinas"
                ],
                "moral": [
                      "Todos tienen",
                      "un don único"
                ],
                "s": [
                      "En el bosque oscuro, Chintu y Rani corrían buscando dulces bayas azules.",
                      "¡Por ir tan rápido, quedó atrapado entre espinas muy afiladas!",
                      "¡De pronto, el pequeño erizo Kiku rodó entre las ronces y abrió un camino!",
                      "Chintu sonrió al aprender que cada criatura posee un talento especial."
                ]
          },
          "ar": {
                "title": [
                      "شينتو و",
                      "الأشواك"
                ],
                "moral": [
                      "لكل شخص",
                      "موهبة خاصة"
                ],
                "s": [
                      "ركض شينتو وراني في الغابة المظلمة يبحثان عن التوت الأزرق اللذيذ.",
                      "ولكنه علق بين الأشواك الحادة ولم يستطع الخروج!",
                      "فجأة، تدحرج القنفذ الصغير كيكو وفتح له طريقاً أماناً!",
                      "ابتسم شينتو وتعلم أن لكل كائن ميزة فريدة تجعله مميزاً."
                ]
          },
          "de": {
                "title": [
                      "Chintu und",
                      "kleine Stacheln"
                ],
                "moral": [
                      "Jeder ist",
                      "einzigartig"
                ],
                "s": [
                      "Im dunklen Wald liefen Chintu und Rani schnell, um süße blaue Beeren zu suchen.",
                      "Doch vor lauter Eile blieb er in dichten Dornenbüschen stecken!",
                      "Plötzlich rollte der kleine Igel Kiku durch die Dornen und befreite ihn!",
                      "Chintu lächelte und lernte, dass jedes Tier eine eigene Stärke hat."
                ]
          },
          "ja": {
                "title": [
                      "チントゥと",
                      "ちいさなハリ"
                ],
                "moral": [
                      "だれにも",
                      "とくべつがある"
                ],
                "s": [
                      "暗い森でチントゥとラニはあまい青い木の実を探して走っていました。",
                      "ところが、トゲのやぶの中にはさまって動けなくなってしまいました！",
                      "すると、ハリネズミのキクが体をまるめて道をひらいてくれました！",
                      "チントゥはだれにでも自分だけの特別な力があると知りました。"
                ]
          },
          "ko": {
                "title": [
                      "친투와",
                      "작은 가시"
                ],
                "moral": [
                      "모두는",
                      "특별해요"
                ],
                "s": [
                      "어두운 숲속에서 친투와 라니는 달콤한 파란 열매를 찾으러 달렸어요.",
                      "하지만 너무 빨리 달리다 뾰족한 가시넝쿨에 갇히고 말았어요!",
                      "그때 작은 고슴도치 키쿠가 몸을 굴려 가시를 헤치고 길을 열어주었어요!",
                      "친투는 모두에게 자신만의 특별한 장점이 있음을 깨달았답니다."
                ]
          },
          "fil": {
                "title": [
                      "Si Chintu at",
                      "mga Tinik"
                ],
                "moral": [
                      "Bawa't isa ay",
                      "may natatangi"
                ],
                "s": [
                      "Sa madilim na gubat, mabilis na tumakbo sina Chintu at Rani para maghanap ng prutas.",
                      "Ngunit naipit siya sa gitna ng matatalas at makapal na tinik!",
                      "Biglang gumulong ang maliit na si Kiku at nag-iwan ng ligtas na daan!",
                      "Ngumiti si Chintu at natutunang may kanya-kanyang galing ang bawat isa."
                ]
          },
          "vi": {
                "title": [
                      "Chintu và",
                      "Gai Nhỏ"
                ],
                "moral": [
                      "Mỗi người",
                      "đều đặc biệt"
                ],
                "s": [
                      "Trong khu rừng tối, Chintu và Rani chạy nhanh tìm những quả mộng xanh ngọt ngào.",
                      "Nhưng vì quá vội, chú đã bị kẹt trong bụi gai sắc nhọn!",
                      "Bất ngờ, chú nhím nhỏ Kiku lăn tròn qua rào gai để mở đường cứu Chintu!",
                      "Chintu mỉm cười và hiểu rằng ai cũng có tài năng riêng đáng quý."
                ]
          },
          "en": {
                "title": [
                      "Chintu &",
                      "Little Quills"
                ],
                "moral": [
                      "Everyone is",
                      "special inside"
                ],
                "s": [
                      "In the dark forest, Chintu and Rani ran fast looking for sweet blue berries.",
                      "But rushing ahead, he got trapped inside a dense, sharp thorny bush!",
                      "Suddenly, tiny Kiku the hedgehog rolled right through to clear a path!",
                      "Chintu hugged Kiku, learning that every creature has a unique gift."
                ]
          },
          "pt": {
                "title": [
                      "Chintu e",
                      "os Espinhos"
                ],
                "moral": [
                      "Cada um tem",
                      "seu valor"
                ],
                "s": [
                      "Na floresta escura, Chintu e Rani corriam rápido procurando frutinhas doces.",
                      "Mas por estar com pressa, ficou preso em um arbusto cheio de espinhos!",
                      "De repente, o pequeno porco-espinho Kiku rolou e abriu um caminho seguro!",
                      "Chintu sorriu ao aprender que todos têm um talento especial e único."
                ]
          },
          "fr": {
                "title": [
                      "Chintu et",
                      "les Piquants"
                ],
                "moral": [
                      "Chacun a",
                      "un don unique"
                ],
                "s": [
                      "Dans la forêt sombre, Chintu et Rani couraient vite pour chercher des baies bleues.",
                      "Mais trop pressé, il s'est retrouvé coincé dans un buisson de ronces!",
                      "Soudain, le petit hérisson Kiku a roulé à travers pour lui ouvrir la voie!",
                      "Chintu a souri, comprenant que chaque animal possède sa propre force."
                ]
          }
    }
  }
  ,{
    id: "chintu-and-the-lost-bell",
    skies: [DAY, DAY, DUSK, DAY, DAY], night: [false, false, false, false, false],
    scenes: [
      () => [...meadow(), CHINTU(320, 1580)],
      () => [...meadow(), CHINTU(300, 1580, "proud")],
      () => [...meadow(), CHINTU(300, 1580, "sad"), A("mouse", 760, 1600, { mood: "sad" })],
      () => [...meadow(), A("mouse", 620, 1600, { mood: "happy" }), CHINTU(300, 1580, "happy"), RANI(920, 1560)],
      () => [...meadow(), CHINTU(280, 1600), A("mouse", 620, 1600, { mood: "happy" }), RANI(920, 1560), P("moralCard", 540, 1020, { depth: 0.8, at: 0.3, enter: "pop" }) as StoryLayer]
    ],
    text: {
          "hi": {
                "title": [
                      "चिंटू और",
                      "खोया घुंघरू"
                ],
                "moral": [
                      "आकार नहीं,",
                      "हुनर मायने रखता।"
                ],
                "s": [
                      "छन-छन! चिंटू का पसंदीदा चमकीला घुंघरू लुढ़ककर एक गहरी चट्टान की दरार में जा गिरा!",
                      "चिंटू ने तेज़ दौड़ लगाई और अपने पंजे अंदर डाले, पर दरार बहुत पतली थी और उसके पंजे बहुत बड़े।",
                      "लेकिन तभी अंधेरी दरार से दो नन्हीं चमकती आँखें झाँकने लगीं!",
                      "अंदर से नन्हा चूहा चीकू घुंघरू लेकर निकला, और रानी और चिंटू समझ गए कि हर आकार का अपना जादू होता है।"
                ]
          },
          "es": {
                "title": [
                      "Chintu y el",
                      "cascabel"
                ],
                "moral": [
                      "Cada tamaño",
                      "tiene su magia."
                ],
                "s": [
                      "¡Clin-clan! ¡El cascabel brillante de Chintu rodó directo a una grieta oscura y profunda!",
                      "Chintu corrió e intentó alcanzarlo con sus garras, pero sus patas eran demasiado grandes.",
                      "¡Pero de pronto, dos ojitos brillantes se asomaron desde la oscuridad de la grieta!",
                      "El pequeño ratón Cheeku salió con el cascabel, demostrando a Rani y a Chintu que ser pequeño es un gran poder."
                ]
          },
          "ar": {
                "title": [
                      "تشينتو و",
                      "الجرس المفقود"
                ],
                "moral": [
                      "لكل حجم",
                      "قوته الخاصة."
                ],
                "s": [
                      "رن الجرس الذهبي لـ تشينتو وتدحرج فجأة إلى شق صخري مظلم وعميق جداً!",
                      "أسرع تشينتو وحاول إدخال مخالبه، لكن كفوفه كانت أضخم بكثير من الشق الصغير.",
                      "ولكن فجأة، لمعت عينان صغيرتان تراقبان من داخل الظلام الدامس!",
                      "خرج الفأر الصغير شيكو حاملاً الجرس، ليتعلم راني وتشينتو أن للصغار مواهب لا يملكها الكبار."
                ]
          },
          "de": {
                "title": [
                      "Chintu und",
                      "die Glocke"
                ],
                "moral": [
                      "Jede Größe",
                      "hat ihre Kraft."
                ],
                "s": [
                      "Klingeling! Chintus goldene Lieblingsglocke rollte tief in eine dunkle Felsspalte!",
                      "Chintu stürmte heran und kratzte mit den Pfoten, doch die Spalte war viel zu eng für ihn.",
                      "Aber plötzlich funkelten zwei winzige, neugierige Augen tief im Schatten der Spalte!",
                      "Mäuschen Cheeku schlüpfte mit der Glocke hervor und Rani und Chintu sahen, wie wertvoll Kleine sind."
                ]
          },
          "ja": {
                "title": [
                      "きえたすずと",
                      "ちいさなて"
                ],
                "moral": [
                      "ちいさくても",
                      "できること。"
                ],
                "s": [
                      "チリン！チントゥの大事な金のすずが、いわのふかいすきまにおちてしまいました！",
                      "チントゥはいっしょうけんめい手をのばしましたが、前あしがおおきすぎてとどきません。",
                      "するととつぜん、くらいすきまのおくから、ピカッとふたつの光るめがあらわれました！",
                      "ちいさなネズミのチークがすずをはこんでくれて、ラニとチントゥはだれにも得意があるとしりました。"
                ]
          },
          "ko": {
                "title": [
                      "잃어버린 방울",
                      "작은 영웅"
                ],
                "moral": [
                      "작아도",
                      "빛날 수 있어."
                ],
                "s": [
                      "딸랑딸랑! 친투의 소중한 황금 방울이 깊고 어두운 바위틈 속으로 굴러떨어졌어요!",
                      "친투가 잽싸게 앞발을 집어넣어 보았지만, 발이 너무 커서 닿지 않았어요.",
                      "그런데 그때, 깊은 어둠 속에서 반짝이는 두 눈이 불쑥 나타났어요!",
                      "작은 생쥐 치쿠가 방울을 들고 나왔고, 라니와 친투는 작아도 큰 힘이 될 수 있음을 배웠답니다."
                ]
          },
          "fil": {
                "title": [
                      "Si Chintu at",
                      "ang Kuliling"
                ],
                "moral": [
                      "Bawat laki ay",
                      "may galing."
                ],
                "s": [
                      "Kling! Gumulong ang paboritong gintong kuliling ni Chintu sa isang madilim na bitak ng bato!",
                      "Mabilis na dinukot ito ni Chintu, ngunit masyadong malaki ang kanyang mga paa.",
                      "Ngunit biglang may dalawang maningning na munting mata ang sumilip mula sa dilim!",
                      "Lumabas ang munting dagang si Cheeku bitbit ang kuliling, pinatunayan kina Rani at Chintu na may lakas ang maliliit."
                ]
          },
          "vi": {
                "title": [
                      "Chintu và",
                      "chiếc chuông"
                ],
                "moral": [
                      "Dù lớn hay nhỏ,",
                      "đều có tài riêng."
                ],
                "s": [
                      "Keng keng! Chiếc chuông vàng yêu thích của Chintu lăn thẳng vào khe đá sâu thẳm!",
                      "Chintu vội vàng dùng móng vuốt cào bới, nhưng bàn chân cậu quá to so với khe đá.",
                      "Nhưng bất thình lình, hai đốm mắt nhỏ xíu lấp lánh nhìn ra từ bóng tối khe sâu!",
                      "Chú chuột Cheeku bé nhỏ bước ra mang theo chiếc chuông, dạy Rani và Chintu bài học về sự nhỏ bé diệu kỳ."
                ]
          },
          "en": {
                "title": [
                      "Chintu and",
                      "the Lost Bell"
                ],
                "moral": [
                      "Every size",
                      "has its power."
                ],
                "s": [
                      "Clink-clank! Chintu's shiny golden bell rolled straight into a narrow, dark crevice!",
                      "Chintu sprinted over and dug with all his might, but his cheetah paws were far too big.",
                      "Just then, two tiny glowing eyes blinked from the shadows deep inside the crack!",
                      "Out trotted Cheeku the harvest mouse carrying the bell, showing Rani and Chintu that tiny is a superpower too."
                ]
          },
          "pt": {
                "title": [
                      "Chintu e o",
                      "guizo perdido"
                ],
                "moral": [
                      "Todo tamanho",
                      "tem seu valor."
                ],
                "s": [
                      "Plim! O guizo dourado favorito de Chintu rolou para dentro de uma fenda escura na rocha!",
                      "Chintu correu e tentou alcançá-lo com as patas, mas elas eram grandes demais para passar.",
                      "Mas de repente, dois olhinhos brilhantes piscaram bem no fundo da escuridão!",
                      "O pequeno ratinho Cheeku saiu trazendo o guizo, ensinando a Rani e a Chintu que ser pequeno também é incrível."
                ]
          },
          "fr": {
                "title": [
                      "Chintu et",
                      "le grelot"
                ],
                "moral": [
                      "Chaque taille",
                      "a sa magie."
                ],
                "s": [
                      "Dring ! Le grelot doré de Chintu a roulé tout au fond d'une fissure rocheuse très étroite !",
                      "Chintu s'est précipité pour gratter, mais ses pattes de guépard étaient bien trop larges.",
                      "Mais soudain, deux tout petits yeux brillants ont scintillé au fond de l'ombre !",
                      "La minuscule souris Cheeku en sortit avec le grelot, prouvant à Rani et Chintu que les petits ont de grands pouvoirs."
                ]
          }
    }
  }
  ,{
    id: "chintu-and-the-heavy-stone",
    skies: [DAY, DAY, DUSK, DAY, DAY], night: [false, false, false, false, false],
    scenes: [
      () => [...meadow(), CHINTU(320, 1580)],
      () => [...meadow(), CHINTU(300, 1580, "proud")],
      () => [...meadow(), CHINTU(300, 1580, "sad")],
      () => [...meadow(), RANI(760, 1560), CHINTU(300, 1580, "happy")],
      () => [...meadow(), CHINTU(280, 1600), RANI(760, 1560), P("moralCard", 540, 1020, { depth: 0.8, at: 0.3, enter: "pop" }) as StoryLayer]
    ],
    text: {
          "hi": {
                "title": [
                      "गुस्से का",
                      "भारी पत्थर"
                ],
                "moral": [
                      "गुस्सा छोड़ दो,",
                      "दिल हल्का होगा।"
                ],
                "s": [
                      "नदी किनारे ओलू ऊदबिलाव ने खेलते-खेलते चिंटू पर गीला कीचड़ उछाल दिया!",
                      "चिंटू गुस्से में लाल हो गया और बदला लेने के लिए एक नुकीला, भारी काला पत्थर कसकर उठा लिया।",
                      "लेकिन जैसे-जैसे शाम ढलने लगी, चिंटू के अपने पंजे पत्थर के वजन से दुखने लगे और वह दौड़ भी नहीं पा रहा था।",
                      "रानी माँ ने प्यार से समझाया: 'गुस्सा उस पत्थर जैसा है, चिंटू; फेंक दोगे तभी खुल कर खेल पाओगे!'"
                ]
          },
          "en": {
                "title": [
                      "The Heavy",
                      "Angry Stone"
                ],
                "moral": [
                      "Drop the anger,",
                      "lighten your heart."
                ],
                "s": [
                      "By the riverbank, playful little Olu the otter accidentally splashed thick mud all over Chintu!",
                      "Fuming with rage, Chintu clutched a heavy, jagged rock, refusing to let go until he paid Olu back.",
                      "Midway through the evening, Chintu's own paws ached terribly, and he couldn't even run or play.",
                      "Mother Rani smiled gently: 'Holding anger only hurts your own paws, little one—drop the stone and run free!'"
                ]
          },
          "es": {
                "title": [
                      "La piedra",
                      "más pesada"
                ],
                "moral": [
                      "Suelta el enojo,",
                      "sé más libre."
                ],
                "s": [
                      "¡Junto al río, la nutria Olu salpicó lodo sobre Chintu sin querer!",
                      "Furioso, Chintu levantó una piedra pesada y afilada, jurando no soltarla hasta vengarse.",
                      "Pero al caer la tarde, a Chintu le dolían tanto las patitas que ni siquiera podía correr a jugar.",
                      "Mamá Rani le susurró con ternura: 'Guardar rencor solo te pesa a ti; ¡suelta la piedra y sé libre!'"
                ]
          },
          "ar": {
                "title": [
                      "حجر الغضب",
                      "الثقيل"
                ],
                "moral": [
                      "اترك الغضب،",
                      "يرتاح قلبك."
                ],
                "s": [
                      "عند ضفة النهر، رشت ثعلبة الماء الصغيرة أولو الطين بالخطأ على شينتو!",
                      "استشاط شينتو غضبًا وأمسك بحجر أسود ثقيل وحاد، عازمًا على الانتقام منها.",
                      "لكن مع حلول المساء، بدأت أقدام شينتو تؤلمه بشدة حتى عجز عن الركض واللعب.",
                      "ابتسمت الأم راني بحنان وقالت: 'حمل الغضب لا يؤذي إلا صاحبه يا صغيري، ارمِ الحجر وتحرر!'"
                ]
          },
          "de": {
                "title": [
                      "Der schwere",
                      "Wutstein"
                ],
                "moral": [
                      "Lass die Wut los,",
                      "werde leicht."
                ],
                "s": [
                      "Am Flussufer spritzte der kleine Fischotter Olu aus Versehen Matsch auf Chintus schönes Fell!",
                      "Wütend packte Chintu einen schweren, kantigen Stein und wollte ihn nicht mehr loslassen.",
                      "Doch am Abend schmerzten Chintus Pfoten so sehr, dass er nicht einmal mehr rennen konnte.",
                      "Mama Rani lächelte sanft: 'Wut festzuhalten schmerzt nur dich selbst—lass den Stein los und spiel frei!'"
                ]
          },
          "ja": {
                "title": [
                      "おもたい",
                      "いかりのいし"
                ],
                "moral": [
                      "怒りをすてて、",
                      "心をかるく。"
                ],
                "s": [
                      "川辺でカワウソのオルが、うっかりチントゥに泥水を跳ね飛ばしました！",
                      "かんしゃくを起こしたチントゥは、やり返すために重いトゲトゲの石をぎゅっと握りしめました。",
                      "しかし夕方になると、重い石を持ったチントゥの手足がジンジン痛んで走れなくなってしまいました。",
                      "母のラニが優しく言いました。「怒りを抱えていても痛いのは自分よ。石を手放せば走れるわ！」"
                ]
          },
          "ko": {
                "title": [
                      "무거운",
                      "분노의 돌"
                ],
                "moral": [
                      "화를 내려놓고,",
                      "가벼워지렴."
                ],
                "s": [
                      "강가에서 아기 수달 올루가 장난치다 친투에게 흙탕물을 튀겼어요!",
                      "화가 머리끝까지 난 친투는 복수하겠다며 뾰족하고 무거운 검은 돌을 꽉 쥐었습니다.",
                      "하지만 저녁이 되자 돌이 너무 무거워 발이 아파왔고, 제대로 뛸 수도 없었습니다.",
                      "엄마 라니가 다정하게 말했어요. '마음속 화는 무거운 돌이란다. 내려놓아야 다시 달릴 수 있어!'"
                ]
          },
          "fil": {
                "title": [
                      "Ang Mabigat",
                      "na Bato"
                ],
                "moral": [
                      "Bitawan ang galit,",
                      "gagaan ang puso."
                ],
                "s": [
                      "Sa tabi ng ilog, natalsikan ng putik si Chintu ng makulit na otter na si Olu!",
                      "Nagalit nang husto si Chintu at bumuhat ng matalim at mabigat na bato para gumanti.",
                      "Ngunit pagsapit ng hapon, nangalay ang mga paa ni Chintu kaya hindi na siya makatakbo.",
                      "Nakangiting bulong ni Inang Rani: 'Ang galit ay pabigat lang sa sarili mo—ibaba ang bato at maging malaya!'"
                ]
          },
          "vi": {
                "title": [
                      "Hòn Đá",
                      "Nặng Nề"
                ],
                "moral": [
                      "Buông bỏ tức giận,",
                      "lòng sẽ nhẹ tênh."
                ],
                "s": [
                      "Bên bờ sông, rái cá nhỏ Olu vô tình hắt bùn lầy bắn tung tóe lên người Chintu!",
                      "Chintu nổi giận đùng đùng, ôm chặt một hòn đá to sắc nhọn để chờ cơ hội trả thù.",
                      "Thế nhưng đến chiều muộn, đôi chân Chintu mỏi nhừ vì ôm đá nặng, chẳng thể nào chạy nhảy được nữa.",
                      "Mẹ Rani ân cần dạy bảo: 'Giữ giận dữ chỉ làm đau chính mình thôi con—hãy thả đá xuống và vui chơi!'"
                ]
          },
          "pt": {
                "title": [
                      "A Pedra Mais",
                      "Pesada"
                ],
                "moral": [
                      "Solte a raiva,",
                      "viva em paz."
                ],
                "s": [
                      "Na beira do rio, a lontrinha Olu espirrou lama molhada em Chintu sem querer!",
                      "Furioso, Chintu agarrou uma pedra pesada e pontuda, jurando não soltar até revidar.",
                      "Mas ao entardecer, as patas de Chintu doíam tanto pelo peso que ele nem conseguia correr.",
                      "Mamãe Rani o abraçou suavemente: 'Guardar raiva só machuca você mesmo; solte a pedra e seja livre!'"
                ]
          },
          "fr": {
                "title": [
                      "La pierre",
                      "trop lourde"
                ],
                "moral": [
                      "Lâche ta colère,",
                      "allège ton cœur."
                ],
                "s": [
                      "Au bord de la rivière, la petite loutre Olu éclaboussa de la boue sur Chintu par accident !",
                      "Fou de rage, Chintu serra une pierre lourde et pointue dans ses pattes, voulant se venger.",
                      "Mais au crépuscule, ses pattes lui faisaient si mal qu'il ne pouvait même plus courir ni jouer.",
                      "Maman Rani lui murmura doucement : 'Garder sa colère ne blesse que soi-même ; jette la pierre et sois libre !'"
                ]
          }
    }
  }
  ,{
    id: "chintu-and-the-giant-shadow",
    skies: [DAY, DAY, DUSK, DAY, DAY], night: [false, false, false, false, false],
    scenes: [
      () => [...meadow(), CHINTU(320, 1580)],
      () => [...meadow(), CHINTU(300, 1580, "proud")],
      () => [...meadow(), CHINTU(300, 1580, "sad")],
      () => [...meadow(), CHINTU(300, 1580, "happy")],
      () => [...meadow(), CHINTU(280, 1600), P("moralCard", 540, 1020, { depth: 0.8, at: 0.3, enter: "pop" }) as StoryLayer]
    ],
    text: {
          "hi": {
                "title": [
                      "चिंटू और",
                      "बड़ा साया"
                ],
                "moral": [
                      "डरने से पहले",
                      "सच जानो"
                ],
                "s": [
                      "गुफा की दीवार पर एक विशालकाय, डरावना साया नाच रहा था!",
                      "चिंटू डर के मारे ज़ोर से गुर्राया और पीछे की ओर भागने लगा।",
                      "लेकिन तभी साया हंस पड़ा—सामने सिर्फ नन्हा जुगनू अपनी लालटेन लिए खड़ा था!",
                      "चिंटू खिलखिला उठा, और दोनों ने मिलकर गुफा के अंधेरे को रोशन कर दिया।"
                ]
          },
          "es": {
                "title": [
                      "Chintu y la",
                      "gran sombra"
                ],
                "moral": [
                      "Mira de cerca",
                      "antes de temer"
                ],
                "s": [
                      "¡Una sombra gigante y temible bailaba sobre la pared de la cueva!",
                      "Chintu rugió asustado y dio un gran salto hacia atrás.",
                      "Pero la sombra soltó una risita: ¡era solo la diminuta luciérnaga Jugnu!",
                      "Chintu rio aliviado y juntos iluminaron todo el oscuro camino."
                ]
          },
          "ar": {
                "title": [
                      "شينتو",
                      "والظل الكبير"
                ],
                "moral": [
                      "افحص الخوف",
                      "قبل أن تهرب"
                ],
                "s": [
                      "رقص ظل عملاق ومخيف فجأة على جدار الكهف المظلم!",
                      "زمجر شينتو من الخوف وتراجع مسرعاً إلى الخلف.",
                      "لكن الظل ضحك بلطف—إنه فقط اليراع الصغير جوغنو بمصباحه الدافئ!",
                      "ابتسم شينتو براحة، ومضيا معاً ينيران دروب الغابة المظلمة."
                ]
          },
          "de": {
                "title": [
                      "Chintu und",
                      "der Schatten"
                ],
                "moral": [
                      "Hingeschaut,",
                      "Angst vergeht"
                ],
                "s": [
                      "Ein riesiger, unheimlicher Schatten tanzte an der dunklen Höhlenwand!",
                      "Erschrocken knurrte Chintu und sprang mit großen Sätzen rückwärts.",
                      "Doch der Schatten kicherte: Es war nur das winzige Glühwürmchen Jugnu!",
                      "Chintu lachte erleichtert auf, und gemeinsam erhellten sie den finsteren Pfad."
                ]
          },
          "ja": {
                "title": [
                      "チントゥと",
                      "おおきなかげ"
                ],
                "moral": [
                      "ちかづけば",
                      "こわくない"
                ],
                "s": [
                      "ほらあなの壁に、巨大でぶきみな影がゆらゆらと現れました！",
                      "チントゥはびっくりしてうなり声をあげ、後ろへとび退きました。",
                      "ところが影がくすくす笑います。正体は小さなホタルのジュグヌでした！",
                      "チントゥはほっと笑い、ふたりで夜の道を明るくてらしました。"
                ]
          },
          "ko": {
                "title": [
                      "친투와",
                      "거대한 그림자"
                ],
                "moral": [
                      "가까이 보면",
                      "안 무서워요"
                ],
                "s": [
                      "어두운 동굴 벽에 거대하고 무시무시한 그림자가 춤추고 있었어요!",
                      "깜짝 놀란 친투는 으르렁거리며 펄쩍 뒤로 물러섰지요.",
                      "그런데 그림자가 킥킥 웃었어요. 알고 보니 작은 반딧불이 주그누였답니다!",
                      "친투는 안도의 미소를 지으며, 함께 밤길을 환하게 밝혔어요."
                ]
          },
          "fil": {
                "title": [
                      "Si Chintu at",
                      "ang Anino"
                ],
                "moral": [
                      "Huwag matakot,",
                      "alamin muna"
                ],
                "s": [
                      "Isang dambuhala at nakakatakot na anino ang sumayaw sa pader ng kuweba!",
                      "Umatungal si Chintu sa takot at mabilis na tumalon paatras.",
                      "Ngunit humagikgik ang anino—ang munting alitaptap lang pala na si Jugnu!",
                      "Natawa nang masaya si Chintu, at magkasama nilang niliwanagan ang dilim."
                ]
          },
          "vi": {
                "title": [
                      "Chintu và",
                      "bóng khổng lồ"
                ],
                "moral": [
                      "Đừng vội sợ,",
                      "hãy nhìn kĩ"
                ],
                "s": [
                      "Một bóng đen khổng lồ đáng sợ đang nhảy múa trên vách hang tối!",
                      "Chintu giật mình gầm lên rồi vội vã lùi lại phía sau.",
                      "Nhưng cái bóng bỗng khúc khích cười—thì ra chỉ là đom đóm Jugnu bé xíu!",
                      "Chintu thở phào bật cười, rồi cả hai cùng thắp sáng lối đi tăm tối."
                ]
          },
          "en": {
                "title": [
                      "Chintu and the",
                      "Giant Shadow"
                ],
                "moral": [
                      "Look closer,",
                      "fear disappears"
                ],
                "s": [
                      "A giant, monstrous shadow danced across the dark cave wall!",
                      "Chintu growled in fear and took a nervous leap backward.",
                      "Suddenly the shadow giggled—it was just tiny Jugnu the firefly!",
                      "Chintu beamed with relief, and together they lit up the whole dark trail."
                ]
          },
          "pt": {
                "title": [
                      "Chintu e a",
                      "Grande Sombra"
                ],
                "moral": [
                      "Olhe de perto,",
                      "o medo some"
                ],
                "s": [
                      "Uma sombra gigante e assustadora dançava na parede da caverna!",
                      "Chintu rosnou assustado e deu um salto ligeiro para trás.",
                      "Mas a sombra deu uma risadinha: era só o pequeno vaga-lume Jugnu!",
                      "Chintu riu aliviado, e juntos iluminaram todo o caminho escuro."
                ]
          },
          "fr": {
                "title": [
                      "Chintu et la",
                      "Grande Ombre"
                ],
                "moral": [
                      "Regarde bien,",
                      "la peur s'en va"
                ],
                "s": [
                      "Une ombre géante et terrifiante dansait sur le mur de la grotte !",
                      "Pris de panique, Chintu grogna et bondit en arrière.",
                      "Mais l'ombre ricana doucement : ce n'était que Jugnu, la minuscule luciole !",
                      "Chintu sourit, rassuré, et ensemble ils éclairèrent la nuit noire."
                ]
          }
    }
  }
  ,{
    id: "chintu-and-the-hidden-friend",
    skies: [DAY, DAY, DUSK, DAY, DAY], night: [false, false, false, false, false],
    scenes: [
      () => [...meadow(), CHINTU(320, 1580)],
      () => [...meadow(), CHINTU(300, 1580, "proud")],
      () => [...meadow(), CHINTU(300, 1580, "sad")],
      () => [...meadow(), CHINTU(300, 1580, "happy")],
      () => [...meadow(), CHINTU(280, 1600), P("moralCard", 540, 1020, { depth: 0.8, at: 0.3, enter: "pop" }) as StoryLayer]
    ],
    text: {
          "hi": {
                "title": [
                      "चिंटू और",
                      "छिपा दोस्त"
                ],
                "moral": [
                      "शांत नजर से",
                      "सब दिखता है।"
                ],
                "s": [
                      "चिंटू ने घमंड से कहा कि उसकी तेज़ आँखें जंगल में किसी को भी एक पल में ढूँढ सकती हैं!",
                      "वह झाड़ियों और पत्थरों के बीच तेज़ी से दौड़ा, लेकिन पास से ही एक नटखट हँसी गूँजती रही।",
                      "लेकिन तभी कुछ अजीब हुआ—पेड़ की सूखी भूरी डाली ने आँखें झपकाईं और वह अचानक चमकीली हरी हो गई!",
                      "रंगू मुस्कुराया और चिंटू समझ गया कि भागने से नहीं, शांत होकर देखने से ही असली जादू दिखता है।"
                ]
          },
          "es": {
                "title": [
                      "Chintu y",
                      "El Amigo Oculto"
                ],
                "moral": [
                      "Ojos en calma",
                      "ven maravillas."
                ],
                "s": [
                      "¡Chintu presumió que con su vista veloz podía encontrar a cualquiera en el bosque al instante!",
                      "Corrió entre arbustos y rocas a toda prisa, pero una risita juguetona sonaba muy cerca de él.",
                      "De repente, ocurrió algo asombroso: ¡una rama seca parpadeó y se volvió de un verde brillante ante sus ojos!",
                      "El camaleón Rangoo sonrió, enseñándole a Chintu que la prisa ciega, mientras que la calma revela la verdadera magia."
                ]
          },
          "ar": {
                "title": [
                      "شينتو و",
                      "الصديق الخفي"
                ],
                "moral": [
                      "الهدوء يكشف",
                      "أجمل الأسرار."
                ],
                "s": [
                      "تفاخر شينتو في الغابة بأن عينيه الثاقبتين قادرتان على العثور على أي شخص في غمضة عين!",
                      "ركض بين الشجيرات والصخور بسرعة فائقة، ومع ذلك ظلت ضحكة خافتة تتردد بجانبه تماماً.",
                      "ولكن فجأة حدث شيء مدهش؛ رفّ غصن بني جاف بعينين ذهبيتين وتحول فجأة إلى لون أخضر زاهٍ!",
                      "ابتسم رانغو، ليتعلم شينتو أن التسرع يعمي البصر، بينما الهدوء هو ما يكشف عجائب الدنيا الخفية."
                ]
          },
          "de": {
                "title": [
                      "Chintu und der",
                      "Geheime Freund"
                ],
                "moral": [
                      "Ruhige Blicke",
                      "sehen Wunder."
                ],
                "s": [
                      "Chintu prahlte, dass seine scharfen Gepardenaugen jeden im Dschungel blitzschnell entdecken könnten!",
                      "Er raste im Sturmlauf durch Büsche und Felsen, doch direkt neben ihm kicherte eine geheimnisvolle Stimme.",
                      "Doch dann geschah ein Wunder: Ein trockener brauner Ast blinzelte plötzlich und färbte sich leuchtend grün!",
                      "Chamäleon Rangoo lächelte und lehrte Chintu, dass Hektik blind macht, während ruhiges Hinsehen die schönsten Geheimnisse zeigt."
                ]
          },
          "ja": {
                "title": [
                      "チントゥと",
                      "かくれんぼ"
                ],
                "moral": [
                      "しずかなめに",
                      "みえるもの。"
                ],
                "s": [
                      "チントゥは自慢の目で、森の誰でもすぐに見つけられると胸を張りました！",
                      "風のように茂みや岩場を駆け回りましたが、すぐそばから小さな笑い声が聞こえます。",
                      "すると不思議なことが起きました。茶色い小枝がパチパチとまばたきし、あざやかな緑に変わったのです！",
                      "カメレオンのランゴが微笑み、慌てて走るより静かに見つめることで本当の美しさが見えるとチントゥは知りました。"
                ]
          },
          "ko": {
                "title": [
                      "친투와",
                      "숨은 친구"
                ],
                "moral": [
                      "차분한 눈에",
                      "보이는 비밀."
                ],
                "s": [
                      "친투는 빠른 눈으로 숲속의 누구든 순식간에 찾아낼 수 있다고 큰소리쳤어요!",
                      "친투는 덤불과 바위 사이를 전속력으로 달렸지만, 바로 곁에서 장난스러운 웃음소리가 들려왔습니다.",
                      "그런데 그때 놀라운 일이 벌어졌어요. 마른 나뭇가지가 눈을 깜빡이더니 순식간에 선명한 초록색으로 변한 거예요!",
                      "카멜레온 랑구는 미소 지으며, 서두르기보다 마음을 가라앉혀야 숨겨진 진짜 마법을 볼 수 있다는 걸 친투에게 알려주었답니다."
                ]
          },
          "fil": {
                "title": [
                      "Si Chintu at",
                      "Lihim na Kasama"
                ],
                "moral": [
                      "Sa katahimikan,",
                      "makikita lahat."
                ],
                "s": [
                      "Ipinagmalaki ni Chintu na kayang makita ng matalas niyang mga mata ang sinuman sa gubat!",
                      "Buong bilis siyang tumakbo sa mga damuhan at bato, ngunit may munting tawa na maririnig sa mismong tabi niya.",
                      "Ngunit biglang may kakaibang nangyari—isang tuyong sanga ang kumurap at biglang naging matingkad na berde!",
                      "Ngumiti ang hunyango na si Rangoo, at natutunan ni Chintu na ang pagmamadali ay nakabubulag, ngunit sa pananahimik natutuklasan ang hiwaga."
                ]
          },
          "vi": {
                "title": [
                      "Chintu và",
                      "Bạn Ẩn Mình"
                ],
                "moral": [
                      "Tâm bình yên",
                      "thấy điều lạ."
                ],
                "s": [
                      "Chintu tự hào khoe rằng đôi mắt tinh anh của cậu có thể tìm thấy bất kỳ ai trong rừng chỉ trong chớp mắt!",
                      "Cậu lao vút qua các bụi rậm và vách đá, nhưng một tiếng cười khúc khích vẫn vang lên ngay sát bên cạnh.",
                      "Nhưng rồi điều kỳ lạ xảy ra—một cành cây khô bỗng chớp mắt và biến thành màu xanh biếc rực rỡ ngay trước mặt cậu!",
                      "Chú tắc kè Rangoo mỉm cười, giúp Chintu hiểu rằng vội vàng sẽ khiến mắt ta mờ đi, chỉ khi tĩnh lặng mới thấy được điều kỳ diệu."
                ]
          },
          "en": {
                "title": [
                      "Chintu and",
                      "The Hidden Pal"
                ],
                "moral": [
                      "Still eyes see",
                      "hidden wonders."
                ],
                "s": [
                      "Chintu boasted to the jungle that his sharp cheetah eyes could spot anyone in a heartbeat!",
                      "He dashed across bushes and rocks at lightning speed, yet a tiny giggle echoed right beside him.",
                      "But then, something strange happened—a dry brown branch blinked twice and turned dazzling green before his nose!",
                      "Rangoo the chameleon smiled, showing Chintu that rushing blinds us, while calm eyes reveal every hidden wonder."
                ]
          },
          "pt": {
                "title": [
                      "Chintu e o",
                      "Amigo Oculto"
                ],
                "moral": [
                      "Olhos calmos",
                      "veem maravilhas."
                ],
                "s": [
                      "Chintu se gabou de que seus olhos rápidos de guepardo podiam encontrar qualquer um na floresta em segundos!",
                      "Ele correu velozmente por arbustos e pedras, mas uma risadinha sapeca continuava ecoando bem ao seu lado.",
                      "De repente, algo incrível aconteceu: um galho seco piscou duas vezes e virou um verde brilhante diante de seu focinho!",
                      "O camaleão Rangoo sorriu, ensinando a Chintu que a pressa cega os olhos, enquanto a calma revela todas as maravilhas escondidas."
                ]
          },
          "fr": {
                "title": [
                      "Chintu et",
                      "L'Ami Caché"
                ],
                "moral": [
                      "L'œil apaisé",
                      "voit l'invisible."
                ],
                "s": [
                      "Chintu se vantait que ses yeux vifs de guépard pouvaient repérer n'importe qui dans la jungle en un éclair!",
                      "Il s'élança à toute allure à travers les buissons et les rochers, mais un petit rire malicieux résonnait tout près de lui.",
                      "Mais soudain, une chose étrange arriva: une branche sèche cligna des yeux et devint d'un vert éclatant sous son museau!",
                      "Rangoo le caméléon sourit, montrant à Chintu que la précipitation nous aveugle, alors que le calme révèle les merveilles cachées."
                ]
          }
    }
  }
  ,{
    id: "chintu-and-the-little-bat",
    skies: [DAY, DAY, DUSK, DAY, DAY], night: [false, false, false, false, false],
    scenes: [
      () => [...meadow(), CHINTU(320, 1580)],
      () => [...meadow(), CHINTU(300, 1580, "proud")],
      () => [...meadow(), CHINTU(300, 1580, "sad")],
      () => [...meadow(), CHINTU(300, 1580, "happy")],
      () => [...meadow(), CHINTU(280, 1600), P("moralCard", 540, 1020, { depth: 0.8, at: 0.3, enter: "pop" }) as StoryLayer]
    ],
    text: {
          "hi": {
                "title": [
                      "चिंटू और",
                      "नन्हा बातू"
                ],
                "moral": [
                      "जब आँखें न देखें",
                      "तब दिल से सुनो"
                ],
                "s": [
                      "शाम ढलते ही चिंटू खेलते-खेलते एक अंधेरी और गहरी पथरीली गुफा में भटक गया!",
                      "वह घबराकर तेज़ी से इधर-उधर दौड़ा, पर हर मोड़ पर नुकीली चट्टानों से टकराने लगा।",
                      "तभी हवा में पंखों की सरसराहट हुई, और नन्हा चमगादड़ बातू चिंटू की नाक के पास आकर रुका!",
                      "बातू ने कहा, 'आँखें बंद करो और हवा की सरगोशी सुनो', और चिंटू को सुरक्षित बाहर पहुँचा दिया।"
                ]
          },
          "es": {
                "title": [
                      "Chintu y el",
                      "Murciélago"
                ],
                "moral": [
                      "Si no puedes ver",
                      "Escucha bien"
                ],
                "s": [
                      "¡Al caer la tarde, Chintu se perdió dentro de un desfiladero rocoso y muy oscuro!",
                      "Asustado, corrió a toda velocidad a ciegas, pero solo chocaba contra piedras duras.",
                      "De repente, un suave aleteo brilló arriba y el pequeño murciélago Batu bajó volando.",
                      "Batu le susurró que cerrara los ojos y escuchara la brisa, guiándolo a salvo hasta casa."
                ]
          },
          "ar": {
                "title": [
                      "شينتو",
                      "والخفاش الصغير"
                ],
                "moral": [
                      "حين يغيب النور",
                      "استمع بقلبك"
                ],
                "s": [
                      "مع غروب الشمس، ضل شينتو طريقه داخل وادٍ صخري مظلم وموحش للغاية!",
                      "أسرع شينتو بالركض مذعوراً باحثاً عن المخرج، لكنه اصطدم بالصخور الباردة.",
                      "وفجأة، سُمع رفرفة أجنحة لطيفة في العتمة، وهبط الخفاش الصغير باتو أمامه مباشرة!",
                      "همس باتو له أن يغمض عينيه وينصت لنسيم الرياح، وقاده برقة وأمان إلى النور."
                ]
          },
          "de": {
                "title": [
                      "Chintu und die",
                      "Fledermaus"
                ],
                "moral": [
                      "Siehst du nichts",
                      "Hör genau hin"
                ],
                "s": [
                      "Als die Dämmerung hereinbrach, verirrte sich Chintu in einer stockdunklen Schlucht!",
                      "Voller Panik rannte er blindlings los, stieß sich aber nur an den harten Felsen.",
                      "Plötzlich raschelten kleine Flügel in der Luft, und die Fledermaus Batu landete sanft vor ihm.",
                      "Batu flüsterte ihm zu, die Augen zu schließen und dem Wind zu lauschen, und führte ihn sicher heim."
                ]
          },
          "ja": {
                "title": [
                      "チントゥと",
                      "ここうもり"
                ],
                "moral": [
                      "みえないとき",
                      "こころできこう"
                ],
                "s": [
                      "夕暮れどき、チントゥは暗くて深い谷底へ落ちてしまいました！",
                      "暗闇の中であわてて走り回ると、ごつごつした岩にぶつかってしまいます。",
                      "そのとき、パタパタと羽音がして、小さなコウモリのバトゥが現れました！",
                      "バトゥは目を閉じて風を信じるようささやき、チントゥをお家へ導きました。"
                ]
          },
          "ko": {
                "title": [
                      "친투와",
                      "아기 박쥐"
                ],
                "moral": [
                      "앞이 어두울 땐",
                      "귀를 기울여요"
                ],
                "s": [
                      "어스름이 내리자, 친투는 어둡고 깊은 바위 골짜기에서 길을 잃고 말았어요!",
                      "당황한 친투는 서둘러 뛰었지만, 뾰족하고 차가운 바위에 부딪히기만 했지요.",
                      "바로 그때, 귓가에 부드러운 날갯짓 소리가 들리며 아기 박쥐 바투가 내려앉았어요!",
                      "바투는 눈을 감고 바람 소리에 귀를 기울이라고 말하며 친투를 안전하게 이끌어 주었답니다."
                ]
          },
          "fil": {
                "title": [
                      "Si Chintu at",
                      "Ang Paniki"
                ],
                "moral": [
                      "Kung madilim",
                      "Makinig maigi"
                ],
                "s": [
                      "Paglubog ng araw, naligaw si Chintu sa loob ng isang madilim at mababatong bangin!",
                      "Natarantang tumakbo nang mabilis si Chintu ngunit nabangga lang sa matitigas na bato.",
                      "Biglang may narinig na malumanay na pagaspas, at lumapag sa harap niya ang munting paniki na si Batu!",
                      "Ibinulong ni Batu na ipikit ang mga mata at pakinggan ang ihip ng hangin, at naiuwi siya nang ligtas."
                ]
          },
          "vi": {
                "title": [
                      "Chintu Và",
                      "Chú Dơi Nhỏ"
                ],
                "moral": [
                      "Khi mắt mờ đi",
                      "Hãy lắng nghe"
                ],
                "s": [
                      "Khi hoàng hôn buông xuống, Chintu vô tình lạc vào một hẻm núi đá tối tăm mịt mù!",
                      "Chintu hoảng sợ chạy vội vã tìm lối ra, nhưng chỉ va phải những vách đá lạnh buốt.",
                      "Bỗng nhiên có tiếng đập cánh khẽ khàng, và chú dơi nhỏ Batu nhẹ nhàng đáp xuống trước mũi cậu!",
                      "Batu thì thầm bảo cậu hãy nhắm mắt và lắng nghe tiếng gió, rồi ân cần dẫn Chintu về nhà bình an."
                ]
          },
          "en": {
                "title": [
                      "Chintu And",
                      "The Little Bat"
                ],
                "moral": [
                      "When eyes cannot",
                      "Listen closely"
                ],
                "s": [
                      "As dusk fell, Chintu took a wrong leap and tumbled into a dark, shadowy ravine!",
                      "Panicking in the gloom, he dashed left and right, only to bump painfully into jagged stones.",
                      "Suddenly, gentle wings fluttered overhead, and tiny Batu the fruit bat hovered right before his nose!",
                      "Batu whispered to close his eyes and trust the whispering breeze, guiding Chintu safely home."
                ]
          },
          "pt": {
                "title": [
                      "Chintu e o",
                      "Morceguinho"
                ],
                "moral": [
                      "Se não puder ver",
                      "Escute com calma"
                ],
                "s": [
                      "Ao cair da tarde, Chintu se perdeu dentro de uma garganta rochosa e muito escura!",
                      "Assustado, ele correu às cegas procurando a saída, mas só bateu nas pedras pontiagudas.",
                      "De repente, um suave bater de asas soou no ar, e o pequeno morcego Batu pousou ao seu lado!",
                      "Batu sussurrou para fechar os olhos e escutar o som do vento, guiando Chintu com segurança de volta."
                ]
          },
          "fr": {
                "title": [
                      "Chintu et la",
                      "Chauve-souris"
                ],
                "moral": [
                      "Quand tout est",
                      "Écoute ton cœur"
                ],
                "s": [
                      "Au crépuscule, Chintu fit un faux pas et s'égara dans un ravin rocheux plongé dans le noir!",
                      "Paniqué, il courut dans tous les sens pour fuir, mais ne fit que heurter de froides pierres.",
                      "Soudain, un doux battement d'ailes résonna, et la petite chauve-souris Batu vint se poser devant lui!",
                      "Batu lui murmura de fermer les yeux et d'écouter la brise, le guidant en toute quiétude vers la sortie."
                ]
          }
    }
  }
  ,{
    id: "chintu-and-the-broken-nest",
    skies: [DAY, DAY, DUSK, DAY, DAY], night: [false, false, false, false, false],
    scenes: [
      () => [...meadow()],
      () => [...meadow(), CHINTU(300, 1580, "proud")],
      () => [...meadow(), CHINTU(300, 1580, "sad")],
      () => [...meadow(), CHINTU(300, 1580, "happy")],
      () => [...meadow(), CHINTU(280, 1600), P("moralCard", 540, 1020, { depth: 0.8, at: 0.3, enter: "pop" }) as StoryLayer]
    ],
    text: {
          "hi": {
                "title": [
                      "चिंटू और",
                      "टूटा घोंसला"
                ],
                "moral": [
                      "गलती मानना ही",
                      "असली हिम्मत है।"
                ],
                "s": [
                      "पेड़ की डाली पर बाया चिड़िया तिनका-तिनका जोड़कर अपना सुंदर झूला-घोंसला बुन रही थी।",
                      "चिंटू तितली पकड़ने के चक्कर में इतनी ज़ोर से उछला कि डाली टूट गई और घोंसला नीचे गिर पड़ा!",
                      "चिंटू डर के मारे भागने ही वाला था, लेकिन तभी बाया की भीगी आँखें देखकर उसके कदम रुक गए।",
                      "चिंटू ने भागने के बजाय सॉरी कहा, सबसे मुलायम घास लाकर दी और दोनों ने मिलकर घोंसला फिर से सजा दिया।"
                ]
          },
          "es": {
                "title": [
                      "Chintu y el",
                      "Nido Roto"
                ],
                "moral": [
                      "Reconocer el error",
                      "es valentía."
                ],
                "s": [
                      "En una rama alta, la pequeña Baya tejía con cuidado una hermosa cuna de hierba dorada.",
                      "¡Chintu saltó jugando tras una hoja brillante y chocó con la rama, rompiendo el delicado nido!",
                      "Chintu sintió miedo y quiso huir, pero al ver los ojos tristes de Baya, sus patitas se frenaron.",
                      "En vez de escapar, Chintu pidió perdón, trajo ramitas suaves y juntos repararon el nido con amor."
                ]
          },
          "ar": {
                "title": [
                      "شينتو",
                      "والعش المكسور"
                ],
                "moral": [
                      "الاعتراف بالخطأ",
                      "هو الشجاعة."
                ],
                "s": [
                      "على غصنٍ عالي، كانت بايا عصفورة الحباك تنسج مهداً رائعاً من خيوط العشب الذهبية.",
                      "قفز شينتو بحماس ليطارد ورقة متطايرة، فاصطدم بالغصن وسقط العش الصغير مكسوراً!",
                      "كاد شينتو يهرب خائفاً، لكنه حين رأى دموع بايا الحزينة توقفت خطواته فجأة.",
                      "بدل أن يهرب، اعتذر شينتو وجمع أنعم الأعشاب، وساعد بايا في إعادة بناء عشهما الجميل."
                ]
          },
          "de": {
                "title": [
                      "Chintu und das",
                      "kaputte Nest"
                ],
                "moral": [
                      "Fehler einzusehen",
                      "zeigt wahren Mut."
                ],
                "s": [
                      "Hoch auf einem Zweig webte Webervogel Baya geduldig eine zarte Wiege aus goldenem Gras.",
                      "Chintu sprang übermütig nach einem Blatt, stieß gegen den Ast und riss das kleine Nest entzwei!",
                      "Chintu wollte voller Schreck weglaufen, doch Bayas traurige Augen ließen ihn plötzlich innehalten.",
                      "Statt zu fliehen bat Chintu um Entschuldigung, sammelte weiche Halme und half Baya, das Nest zu flicken."
                ]
          },
          "ja": {
                "title": [
                      "チントゥと",
                      "こわれた巣"
                ],
                "moral": [
                      "まちがいを認める",
                      "それが本当の勇気。"
                ],
                "s": [
                      "木の枝の上で、ハタオリドリのバヤが草をあんで大切なお部屋を作っていました。",
                      "チントゥが葉っぱを追って大ジャンプすると、枝にぶつかり巣が破れて落ちてしまいました！",
                      "こわくなって逃げようとしたチントゥでしたが、バヤの悲しそうな瞳を見て足が止まりました。",
                      "チントゥは逃げずに謝り、やわらかい草を集めて、ふたりでもとの巣より強く直しました。"
                ]
          },
          "ko": {
                "title": [
                      "친투와",
                      "부서진 둥지"
                ],
                "moral": [
                      "실수를 인정하는 것,",
                      "진짜 용기예요."
                ],
                "s": [
                      "높은 나뭇가지 위에서 베짜기새 바야가 황금빛 풀로 아늑한 둥지를 엮고 있었어요.",
                      "친투가 잎사귀를 쫓아 신나게 뛰어오르다 나뭇가지에 부딪혀 둥지를 부수고 말았어요!",
                      "겁이 난 친투는 도망치려 했지만, 슬퍼하는 바야의 눈망울을 보고 그 자리에 멈춰 섰어요.",
                      "친투는 도망치는 대신 사과하고, 부드러운 풀잎을 모아와 바야와 함께 둥지를 더 튼튼하게 고쳤답니다."
                ]
          },
          "fil": {
                "title": [
                      "Si Chintu at",
                      "ang Pugad"
                ],
                "moral": [
                      "Ang pag-amin sa mali",
                      "ay tunay na tapang."
                ],
                "s": [
                      "Sa mataas na sanga, masusing hinahabi ng ibong si Baya ang kanyang duyang gawa sa damo.",
                      "Tumalon si Chintu sa tuwa para hulihin ang dahon, ngunit nabangga niya ang sanga at nasira ang pugad!",
                      "Nais tumakbo ni Chintu sa takot, ngunit nang makita ang luha ni Baya ay napahinto ang kanyang mga paa.",
                      "Sa halip na tumakbo, humingi ng tawad si Chintu, nag-ipon ng malalambot na damo, at sama-sama nilang inayos ang pugad."
                ]
          },
          "vi": {
                "title": [
                      "Chintu và",
                      "Tổ Chim Nhỏ"
                ],
                "moral": [
                      "Dũng cảm nhận lỗi",
                      "mới là trưởng thành."
                ],
                "s": [
                      "Trên cành cây cao, chú chim thợ dệt Baya đang cần mẫn đan một chiếc tổ êm ái bằng cỏ vàng.",
                      "Chintu mải nhảy bắt chiếc lá bay, vô tình va mạnh vào cành cây làm chiếc tổ rách toạc!",
                      "Chintu định co chân bỏ chạy vì sợ hãi, nhưng nhìn ánh mắt buồn bã của Baya, cậu liền dừng lại.",
                      "Thay vì trốn chạy, Chintu xin lỗi, đi gom những cọng cỏ mềm nhất để cùng Baya đan lại chiếc tổ bền chắc."
                ]
          },
          "en": {
                "title": [
                      "Chintu and the",
                      "Broken Nest"
                ],
                "moral": [
                      "Admitting a mistake",
                      "is true courage."
                ],
                "s": [
                      "High on a breezy branch, little Baya the weaver bird was knitting a delicate cradle of grass.",
                      "Chintu leaped excitedly chasing a glowing leaf, crashing straight into the branch and tearing the nest!",
                      "Chintu wanted to run and hide, but seeing Baya’s tearful eyes stopped him right in his tracks.",
                      "Instead of running, Chintu said sorry, gathered soft golden stems, and helped Baya weave it stronger than before."
                ]
          },
          "pt": {
                "title": [
                      "Chintu e o",
                      "Ninho Quebrado"
                ],
                "moral": [
                      "Reconhecer o erro",
                      "é verdadeira coragem."
                ],
                "s": [
                      "Em um galho alto, a tecelã Baya trançava com carinho um berço dourado feito de folhas.",
                      "Chintu pulou correndo atrás de uma folha e bateu forte no galho, derrubando o ninho delicado!",
                      "Com medo, Chintu quase fugiu para se esconder, mas o olhar triste de Baya o fez parar no mesmo instante.",
                      "Em vez de fugir, Chintu pediu desculpas, buscou ramos macios e ajudou Baya a tecer tudo de novo."
                ]
          },
          "fr": {
                "title": [
                      "Chintu et",
                      "le Nid Cassé"
                ],
                "moral": [
                      "Avouer son erreur",
                      "est un vrai courage."
                ],
                "s": [
                      "Sur une haute branche, le tisserin Baya tressait avec soin un joli berceau d'herbes dorées.",
                      "Chintu sauta pour attraper une feuille volante, heurta la branche et déchira le fragile petit nid !",
                      "Pris de peur, Chintu voulut s'enfuir, mais le regard mouillé de Baya l'arrêta net dans son élan.",
                      "Au lieu de fuir, Chintu demanda pardon, rapporta des brins très doux et aida Baya à tout réparer."
                ]
          }
    }
  }
  ,{
    id: "chintu-and-the-changing-colors",
    skies: [DAY, DAY, DUSK, DAY, DAY], night: [false, false, false, false, false],
    scenes: [
      () => [...meadow(), CHINTU(320, 1580)],
      () => [...meadow(), CHINTU(300, 1580, "proud")],
      () => [...meadow(), CHINTU(300, 1580, "sad")],
      () => [...meadow(), CHINTU(300, 1580, "happy")],
      () => [...meadow(), CHINTU(280, 1600), P("moralCard", 540, 1020, { depth: 0.8, at: 0.3, enter: "pop" }) as StoryLayer]
    ],
    text: {
          "hi": {
                "title": [
                      "चिंटू और",
                      "रंगू गिरगिट"
                ],
                "moral": [
                      "खुद पर गर्व",
                      "करना सीखो"
                ],
                "s": [
                      "चिंटू ने हरी काई में लोट-पोट होकर सोचा कि काश वह भी रंगू गिरगिट की तरह गायब हो सकता!",
                      "उसने अपने सारे सुनहरे धब्बों को पत्तों से ढक लिया ताकि छुपन-छुपाई में कोई उसे ढूंढ न सके।",
                      "लेकिन तभी कुछ अजीब हुआ—एक तेज़ हवा के झोंके ने रंगू की डाली हिला दी और वह काँटों की तरफ गिरने लगा!",
                      "चिंटू ने अपनी तेज़ रफ़्तार से छलांग लगाकर रंगू को बचा लिया, और समझ गया कि उसकी अपनी पहचान ही उसकी असली ताकत है।"
                ]
          },
          "es": {
                "title": [
                      "Chintu y",
                      "el camaleón"
                ],
                "moral": [
                      "Sé feliz",
                      "como eres"
                ],
                "s": [
                      "¡Chintu se revolcó en el musgo verde, deseando cambiar de color y desaparecer como el camaleón Rangoo!",
                      "Se cubrió todas sus manchas doradas con hojas, decidido a volverse invisible para ganar a las escondidas.",
                      "Pero de pronto, algo extraño ocurrió: ¡un fuerte viento sacudió la rama de Rangoo y lo hizo caer hacia unas espinas!",
                      "Chintu corrió como el rayo y atrapó a su amigo en el aire, comprendiendo que sus manchas y su rapidez eran únicas."
                ]
          },
          "ar": {
                "title": [
                      "شينتو",
                      "والحرباء"
                ],
                "moral": [
                      "كن فخوراً",
                      "بنفسك دائماً"
                ],
                "s": [
                      "تدحرج شينتو في الطحالب الخضراء، متمنياً أن يغير لونه ويختفي تماماً مثل الحرباء رانغو!",
                      "غطى كل بقع فرائه الذهبية بأوراق الشجر، مصمماً على الفوز في لعبة الاختباء دون أن يراه أحد.",
                      "لكن فجأة حدث أمر غريب، حيث هبت ريح قوية هزت غصن رانغو وجعلته يسقط نحو الأشواك الحادة!",
                      "قفز شينتو بسرعة البرق والتقط صديقه بأمان، مدركاً أن سرعته وبقعه الذهبية هما سر تميزه الحقيقي."
                ]
          },
          "de": {
                "title": [
                      "Chintu und das",
                      "Chamäleon"
                ],
                "moral": [
                      "Sei stolz auf",
                      "dich selbst"
                ],
                "s": [
                      "Chintu wälzte sich im grünen Moos und wünschte sich, wie das Chamäleon Rangoo unsichtbar zu werden!",
                      "Er beklebte alle seine goldenen Punkte mit Blättern, um sich beim Versteckspiel vollkommen aufzulösen.",
                      "Doch plötzlich geschah etwas Seltsames: Ein heftiger Windstoß riss Rangoos Ast los, und er stürzte Richtung Dornenbusch!",
                      "Chintu sprintete blitzschnell los und fing seinen Freund sicher auf—jetzt wusste er, wie wertvoll seine eigenen Gaben waren."
                ]
          },
          "ja": {
                "title": [
                      "チントゥと",
                      "カメレオン"
                ],
                "moral": [
                      "じぶんらしさ",
                      "がいちばん"
                ],
                "s": [
                      "チントゥはみどりのコケをからだにぬり、カメレオンのランゴーのようにきえてみたいとおもいました！",
                      "かくれんぼでだれにもみつからないよう、じまんのヒョウがらをはっぱでぜんぶかくしてしまいます。",
                      "しかしそのとき、とつぜんつむじかぜがふきあれ、ランゴーがとげのしげみへとすべりおちそうになりました！",
                      "チントゥはいなづまのようなはやさでかけぬけてともだちをうけとめ、じぶんのすばやさとからだがたいせつだと気づきました。"
                ]
          },
          "ko": {
                "title": [
                      "친투와",
                      "카멜레온"
                ],
                "moral": [
                      "나다운게",
                      "최고예요"
                ],
                "s": [
                      "친투는 초록 이끼 위에 뒹굴며 카멜레온 랑구처럼 색을 바꾸어 숨고 싶어 했어요!",
                      "숨바꼭질에서 완벽하게 숨으려고 황금빛 반점을 전부 커다란 나뭇잎으로 가려버렸지요.",
                      "하지만 그때 이상한 일이 일어났어요. 거센 바람이 불어 랑구가 가시덤불 위로 뚝 떨어지기 시작한 거예요!",
                      "친투는 번개처럼 쏜살같이 달려가 랑구를 안전하게 받아냈고, 자신만의 빠르고 멋진 모습이 소중하다는 걸 깨달았어요."
                ]
          },
          "fil": {
                "title": [
                      "Si Chintu at",
                      "ang Hunyango"
                ],
                "moral": [
                      "Ipagmalaki ang",
                      "iyong sarili"
                ],
                "s": [
                      "Gumulong si Chintu sa berdeng lumot, nagnanais na magbago ng kulay tulad ng hunyangong si Rangoo!",
                      "Tinakpan niya ng mga dahon ang lahat ng kanyang gintong batik upang tuluyang magtago sa kanilang laro.",
                      "Ngunit biglang may kakaibang nangyari—isang malakas na hangin ang yumanig sa sanga ni Rangoo at nahulog siya patungo sa matitinik na damo!",
                      "Mabilis na sumugod si Chintu at nasalo ang kaibigan, napagtantong ang kanyang sariling bilis at gintong balahibo ay sadyang katangi-tangi."
                ]
          },
          "vi": {
                "title": [
                      "Chintu và",
                      "tắc kè hoa"
                ],
                "moral": [
                      "Hãy tự hào",
                      "về chính mình"
                ],
                "s": [
                      "Chintu lăn mình trên đám rêu xanh, ước gì có thể đổi màu và biến mất như chú tắc kè hoa Rangoo!",
                      "Chú dán lá cây che kín những đốm vàng trên người, quyết tâm trốn thật kỹ trong trò chơi trốn tìm.",
                      "Nhưng rồi điều bất ngờ xảy ra—một cơn gió lốc dữ dội làm gãy cành cây khiến Rangoo rơi thẳng xuống bụi gai nhọn!",
                      "Chintu liền phóng nhanh như chớp và đỡ được bạn an toàn, nhận ra rằng bộ lông đốm và đôi chân nhanh nhẹn của mình mới là điều tuyệt vời nhất."
                ]
          },
          "en": {
                "title": [
                      "Chintu and",
                      "the Chameleon"
                ],
                "moral": [
                      "Be proud of",
                      "who you are"
                ],
                "s": [
                      "Chintu rolled in thick green moss, wishing he could change colors and vanish just like Rangoo the chameleon!",
                      "He plastered leafy vines over all his golden spots, determined to disappear completely in their game of hide-and-seek.",
                      "But right then, something strange happened—a fierce gust shook Rangoo's branch, sending him tumbling toward sharp thorns!",
                      "Chintu dashed with lightning speed and caught his friend safely, realizing that his swift paws and bright spots were truly special."
                ]
          },
          "pt": {
                "title": [
                      "Chintu e o",
                      "Camaleão"
                ],
                "moral": [
                      "Tenha orgulho",
                      "de quem é"
                ],
                "s": [
                      "Chintu rolou no musgo verde, desejando mudar de cor e desaparecer assim como o camaleão Rangoo!",
                      "Ele cobriu cada uma de suas manchas douradas com folhas para ficar totalmente invisível na brincadeira.",
                      "Mas de repente, algo estranho aconteceu: um vento forte sacudiu o galho de Rangoo, fazendo-o despencar em direção aos espinhos!",
                      "Chintu correu como um raio e segurou o amigo com cuidado, entendendo que suas manchas e sua agilidade eram dons especiais."
                ]
          },
          "fr": {
                "title": [
                      "Chintu et le",
                      "caméléon"
                ],
                "moral": [
                      "Sois fier de",
                      "qui tu es"
                ],
                "s": [
                      "Chintu se roula dans la mousse verte, rêvant de changer de couleur pour disparaître comme le caméléon Rangoo !",
                      "Il recouvrit toutes ses taches dorées de feuilles pour devenir totalement invisible à leur partie de cache-cache.",
                      "Mais soudain, un événement inattendu survint : une bourrasque secoua la branche de Rangoo, le faisant basculer vers des ronces !",
                      "Chintu bondit à la vitesse de l'éclair et rattrapa son ami, comprenant que sa propre allure et ses taches dorées étaient un vrai trésor."
                ]
          }
    }
  }
];

const PAL = { paper: "#FFF8EA", ink: "#2A2018", accent: "#E8553A", accent2: "#F6B93B", accent3: "#4BB37A" };

export const mindNestCount = () => FABLES.length;

function fable(n: number): Fable {
  const f = FABLES[Math.floor(n) - 1];
  if (!f) throw new Error(`MindNest fable #${n} is not written yet in content/mindnest/fables.ts`);
  return f;
}

/** Non-Latin lines must not be split into word spans (the headline animates words left-to-right). */
const keep = (lang: MindNestLang, s: string) => (LANGS[lang].latin ? s : s.replace(/ /g, " "));
const strip = (s: string) => s.trim();

type Scene = Omit<StoryDioramaInput["scenes"][number], "fig">;

/** Plain text of fable n in `lang` (StoryVisualEngine V2 episodes): title, the four story pages, moral, closing line. */
/** Characters each fable's script stars (content/mindnest/cast.json). V2 art must draw exactly these. */
export function mindNestCast(n: number): string[] {
  const id = fable(n).id;
  const cast = (CAST.fables as Record<string, string[]>)[id];
  if (!cast) throw new Error(`MindNest: fable "${id}" has no cast in content/mindnest/cast.json`);
  return cast;
}

export interface MindNestCharacter {
  name: string; species: string; legacyKind: string | null; ref: string; look: string;
  /** Name as written in scripts that don't use Latin letters (lang -> name); other languages use `name`. */
  names?: Partial<Record<MindNestLang, string>>;
  /** Unnamed characters: the word each language's script uses for them. */
  words?: Partial<Record<MindNestLang, string>>;
  /** Spelling the narrator should say instead of `name` (lang -> spoken form), when the TTS mispronounces it. */
  say?: Partial<Record<MindNestLang, string>>;
}

export const MINDNEST_CHARACTERS: Record<string, MindNestCharacter> = CAST.characters;

/** How the character appears in that language's script text, or null if it is never named in words (e.g. the butterfly). */
export function mindNestCharacterLabel(id: string, lang: MindNestLang): string | null {
  const c = MINDNEST_CHARACTERS[id];
  if (!c) throw new Error(`MindNest: no character "${id}" in content/mindnest/cast.json`);
  if (c.words) return c.words[lang] ?? null;
  if (id === "butterfly") return null;
  return c.names?.[lang] ?? c.name;
}

export function mindNestText(lang: MindNestLang, n: number) {
  const f = fable(n);
  const t = f.text[lang];
  const L = LANGS[lang];
  const moral = `${t.moral[0]} ${t.moral[1]}`;
  return {
    id: f.id,
    title: [strip(t.title[0]), strip(t.title[1])] as [string, string],
    story: t.s.map(strip),
    moral: [strip(t.moral[0]), strip(t.moral[1])] as [string, string],
    moralLabel: L.moral,
    /** Spoken on the moral page: the outro's lead-in ("आज की सीख:") + the moral, without the subscribe ask. */
    moralSpoken: `${L.outro.split("{m}")[0]!.trim()} ${moral}`,
    goodbye: L.goodbye
  };
}

/** Post n on the `lang` channel: the same fable n in every language. */
export function mindNestForDay(lang: MindNestLang, n: number): StoryDiorama {
  const f = fable(n);
  const t = f.text[lang];
  const L = LANGS[lang];
  const moralLine = `${t.moral[0]} ${t.moral[1]}`;
  const texts = [...t.s, L.outro.replace("{m}", moralLine)];
  const scenes: Scene[] = f.scenes.map((layers, i) => {
    const night = f.night[i]!;
    const lay = layers().map((l) => (l.kind === "prop" && l.prop === "moralCard" ? { ...l, data: { title: L.moral, text: `${t.moral[0]}\n${t.moral[1]}` } } : l));
    return {
      id: `page-${i + 1}`, seconds: 7, location: `${L.series} · ${i + 1}/5`, sky: f.skies[i]!, tone: night ? "light" : "dark",
      ground: { color: night ? "#24402F" : "#8ACB6E", y: 1520 },
      particles: f.id === "bravery" && (i === 1 || i === 2) ? "rain" : night ? "fireflies" : "none",
      camera: i % 2 ? "panLeft" : "push",
      narration: strip(texts[i]!), caption: strip(texts[i]!),
      headlines: [{ at: 0, lines: i === 4 ? [{ text: keep(lang, L.moral), tone: "accent" }] : [{ text: keep(lang, t.title[0]) }, { text: keep(lang, t.title[1]), tone: "accent" }] }],
      layers: lay
    };
  });
  return StoryDioramaSchema.parse({
    music: "sfx/music_story.mp3",
    brand: "MINDNEST TALES", handle: L.handle,
    tag: `${L.code.toUpperCase()} · #`, tagAccent: String(n).padStart(2, "0"),
    palette: PAL, transitionFrames: 10, finish: "storybook",
    scenes: scenes.map((s, i) => ({ ...s, fig: `${i + 1}/5` }))
  });
}

export function mindNestMeta(lang: MindNestLang, n: number) {
  const t = fable(n).text[lang];
  const L = LANGS[lang];
  const title = `${t.title[0]} ${t.title[1]}`.replace(/\s+/g, " ");
  const moral = `${t.moral[0]} ${t.moral[1]}`;
  return {
    title: `${title} | MindNest Tales #${n} #shorts`.slice(0, 100),
    description: [title, `${L.moral}: ${moral}`, "", `MindNest Tales · ${L.series}`, `Subscribe ${L.handle}`, L.hashtags].join("\n"),
    tags: ["mindnest tales", "chintu", "kids story", "moral story", "animated story", "fable", L.series.toLowerCase(), "shorts"],
    caption: `${title} 🐆\n${L.moral}: ${moral}\n${L.hashtags.replace(" #shorts", "")} #reels`,
    language: L.code,
    categoryId: "1",
    madeForKids: false
  };
}
