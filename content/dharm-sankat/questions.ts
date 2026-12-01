import { askOutro } from "../../engines/ask-outro";
import { P, StoryDioramaSchema, type StoryDiorama, type StoryDioramaInput } from "../../engines/story-diorama/src/model";

/**
 * DHARM SANKAT — mythology + logic debate Shorts on EpicBharatSaga (second daily slot).
 * Each post: hook question -> context -> side A (with its source) -> side B (with its source) -> AskOutro "A ya B?".
 * There is no "right answer": both sides come from the texts, the viewer decides in the comments.
 * Rules: respectful, never mock a deity or tradition; where versions differ say so; sources in the comment above each post
 * and in the description. Post n = QUESTIONS[n - 1]; unwritten posts fail closed.
 */

type Fig = Record<string, unknown>;
export interface Side { label: string; hi: string; en: string; card: string[] }
export interface Q {
  /** Hook headline (2 lines, <=16 chars each) + spoken hook. */
  h1: string; h2: string; hookHi: string; hookEn: string;
  ctxHi: string; ctxEn: string; c1: string; c2: string;
  a: Side; b: Side;
  /** AskOutro question (caps, short) + spoken question. */
  ask: string; askHi: string;
  left: Fig; right: Fig; leftName: string; rightName: string;
  /** Short title for YouTube + sources line for the description. */
  title: string; sources: string;
}

const KING = { robe: "#F28C28", head: "crown", item: "abhaya" };
const KARNA = { robe: "#C9861A", head: "crown", item: "bow", sash: "#F6B93B" };
const ARJUN = { robe: "#4A78B8", head: "crown", item: "bow", sash: "#F6B93B" };
const DRAUPADI = { robe: "#D6336C", head: "bun", item: "namaste", sash: "#F6B93B" };
const YUDHISHTHIR = { robe: "#F6B93B", head: "crown", item: "namaste" };
const BHISHMA = { robe: "#F2F2F2", head: "sage", item: "abhaya", sash: "#C9861A" };
const RAM = { robe: "#F6B93B", skin: "#4A78B8", head: "crown", item: "bow", sash: "#F0533F" };
const VANAR = { robe: "#8A5A2E", skin: "#B5864A", head: "crown", item: "abhaya" };
const DRONA = { robe: "#E06A1B", head: "sage", item: "bow" };
const EKALAVYA = { robe: "#5E3015", skin: "#8A5A3A", head: "feather", item: "bow" };
const KUNTI = { robe: "#F2F2F2", head: "bun", item: "namaste", sash: "#C9861A" };
const DURYODHAN = { robe: "#5A2A6A", head: "crown", item: "sword", sash: "#F6B93B" };
const RAKSHAS = { robe: "#3A2A4A", skin: "#7A5A8A", head: "crown", horns: true };
const KRISHNA = { robe: "#F6B93B", skin: "#4A78B8", head: "feather", item: "flute" };
const ABHIMANYU = { robe: "#4A78B8", head: "child", item: "sword" };
const SITA = { robe: "#F2B705", head: "bun", item: "namaste", sash: "#D6336C" };
const LAKSHMAN = { robe: "#E8C547", head: "crown", item: "bow", sash: "#4A78B8" };
const BHEEM = { robe: "#8A3A1A", head: "crown", item: "lift", sash: "#F6B93B" };
const GANDHARI = { robe: "#5A3A6A", head: "bun", item: "namaste", sash: "#C9861A" };
const DHRITARASHTRA = { robe: "#6A4A2A", head: "crown", item: "abhaya", sash: "#C9861A" };
const PARSHURAM = { robe: "#E06A1B", head: "jata", item: "axe" };
const SAGE = { robe: "#F2F2F2", head: "sage", item: "kamandalu" };

/** Global post order. Sources are cited per question (book / chapter). */
const QUESTIONS: Q[] = [
  // 1. Sources: Mahabharata Adi Parva 126 (Karna at the tournament), Vana Parva 254 (Karna's digvijaya),
  //    Virata Parva 54-60 (Arjuna routs the Kaurava host incl. Karna), Vana Parva 40 (Pashupata from Shiva), Karna Parva 90-91.
  {
    h1: "KARNA YA", h2: "ARJUN?", hookHi: "महाभारत का सबसे बड़ा सवाल। सबसे बड़ा धनुर्धर कौन, कर्ण या अर्जुन?", hookEn: "Mahabharat ka sabse bada sawaal: sabse bada dhanurdhar kaun, Karna ya Arjun?",
    ctxHi: "दोनों ने एक ही युग में धनुष उठाया। दोनों को दिव्य अस्त्र मिले। पर फ़ैसला आज तक बहस में है।", ctxEn: "Dono ne ek hi yug mein dhanush uthaya. Dono ko divya astra mile. Par faisla aaj tak behas mein hai.", c1: "EK YUG,", c2: "DO DHANURDHAR",
    a: { label: "KARNA", hi: "कर्ण के पक्ष में: रंगभूमि में उसने अर्जुन के हर करतब को दोहराया, और दिग्विजय में अकेले कई राजाओं को जीता। अंत में भी वो शापों से बँधा था।", en: "Karna ke paksh mein: rangbhoomi mein Arjun ka har kartab dohraya, digvijay mein kai raja jeete, aur ant mein shaapon se bandha tha.", card: ["ARJUN JAISA HUNAR", "AKELE DIGVIJAY", "SHAAP SE BANDHA"] },
    b: { label: "ARJUN", hi: "अर्जुन के पक्ष में: विराट युद्ध में उसने अकेले पूरी कौरव सेना को हराया, जिसमें कर्ण भी था। शिव से पाशुपत अस्त्र पाया, और युद्ध में कर्ण पर जीत भी उसी की हुई।", en: "Arjun ke paksh mein: Virat yuddh mein akele poori Kaurav sena haraayi, Karna bhi. Shiv se Pashupat paaya, aur ant mein jeet bhi.", card: ["VIRAT MEIN JEET", "PASHUPAT ASTRA", "ANTIM YUDDH JEETA"] },
    ask: "BADA DHANURDHAR KAUN?", askHi: "आपके हिसाब से बड़ा धनुर्धर कौन? A, कर्ण, या B, अर्जुन?",
    left: KARNA, right: ARJUN, leftName: "KARNA", rightName: "ARJUN",
    title: "Karna ya Arjun — sabse bada dhanurdhar kaun?", sources: "Mahabharat: Adi Parva 126, Vana Parva 40 & 254, Virata Parva 54–60, Karna Parva 90–91"
  },
  // 2. Sources: Sabha Parva 60-61 (Draupadi's question; Vikarna's argument; Bhishma: "dharma is subtle").
  {
    h1: "DRAUPADI KA", h2: "SAWAAL", hookHi: "भरी सभा में द्रौपदी का एक सवाल, जिसका जवाब भीष्म भी नहीं दे पाए।", hookEn: "Bhari sabha mein Draupadi ka ek sawaal, jiska jawab Bhishma bhi nahi de paaye.",
    ctxHi: "जुए में युधिष्ठिर पहले ख़ुद को हारे, फिर द्रौपदी को दाँव पर लगाया। द्रौपदी ने पूछा, जो ख़ुद को हार चुका, क्या वो मुझे दाँव पर लगा सकता था?", ctxEn: "Yudhishthir pehle khud ko haare, phir Draupadi ko daav pe lagaya. Draupadi ne poocha: jo khud ko haar chuka, kya wo mujhe daav pe laga sakta tha?", c1: "PEHLE KHUD HAARE", c2: "PHIR DRAUPADI?",
    a: { label: "HAQ NAHI THA", hi: "पहला पक्ष, जो सभा में विकर्ण ने रखा: जो ख़ुद दास बन चुका, उसका किसी पर हक़ नहीं बचता। इसलिए द्रौपदी हारी ही नहीं।", en: "Pehla paksh (Vikarna): jo khud daas ban chuka, uska kisi par haq nahi bachta. Draupadi haari hi nahi.", card: ["DAAS = HAQ KHATAM", "VIKARNA KA TARK"] },
    b: { label: "HAQ THA", hi: "दूसरा पक्ष: पत्नी पर पति का अधिकार ख़त्म नहीं होता, ये भी कहा गया। भीष्म बोले, धर्म बहुत सूक्ष्म है, मैं फ़ैसला नहीं कर सकता।", en: "Doosra paksh: pati ka adhikaar khatam nahi hota. Bhishma bole: dharm bahut sookshm hai, main faisla nahi kar sakta.", card: ["PATI KA ADHIKAAR", "DHARM SOOKSHM HAI"] },
    ask: "KYA YUDHISHTHIR KO HAQ THA?", askHi: "आप बताइए, क्या युधिष्ठिर को हक़ था? A, हक़ नहीं था, या B, हक़ था?",
    left: DRAUPADI, right: YUDHISHTHIR, leftName: "DRAUPADI", rightName: "YUDHISHTHIR",
    title: "Draupadi ka sawaal jiska jawab Bhishma bhi nahi de paaye", sources: "Mahabharat: Sabha Parva 60–61"
  },
  // 3. Sources: Sabha Parva 61-62 (Bhishma's answer), Udyoga/Shanti Parva (Bhishma bound to Hastinapur's throne by his vow).
  {
    h1: "BHISHMA CHUP", h2: "KYUN RAHE?", hookHi: "चीरहरण के समय, सबसे शक्तिशाली भीष्म चुप क्यों रहे?", hookEn: "Cheerharan ke samay sabse shaktishaali Bhishma chup kyun rahe?",
    ctxHi: "भीष्म ने पिता के लिए प्रतिज्ञा ली थी, हस्तिनापुर के सिंहासन की रक्षा की। उस दिन सभा में वो कुछ नहीं बोले।", ctxEn: "Bhishma ne pita ke liye pratigya li thi, Hastinapur ke sinhasan ki raksha ki. Us din sabha mein wo kuch nahi bole.", c1: "BHARI SABHA,", c2: "BHISHMA MAUN",
    a: { label: "MAJBOOR THE", hi: "पहला पक्ष: भीष्म प्रतिज्ञा से सिंहासन से बँधे थे। और उन्होंने कहा, धर्म सूक्ष्म है, युधिष्ठिर ही बताएँ।", en: "Pehla paksh: Bhishma pratigya se sinhasan se bandhe the, aur kaha dharm sookshm hai.", card: ["PRATIGYA BANDHAN", "DHARM SOOKSHM"] },
    b: { label: "GALAT THE", hi: "दूसरा पक्ष: अन्याय के सामने चुप रहना भी अन्याय है। उनकी एक आवाज़ सब रोक सकती थी।", en: "Doosra paksh: anyaay ke saamne chup rehna bhi anyaay hai. Unki ek awaaz sab rok sakti thi.", card: ["MAUN = SAATH DENA", "EK AWAAZ KAAFI THI"] },
    ask: "BHISHMA KA MAUN?", askHi: "भीष्म का मौन, A, मजबूरी था, या B, ग़लती?",
    left: BHISHMA, right: DRAUPADI, leftName: "BHISHMA", rightName: "DRAUPADI",
    title: "Bhishma cheerharan pe chup kyun rahe? Majboori ya galti", sources: "Mahabharat: Sabha Parva 61–62, Adi Parva 94 (Bhishma pratigya)"
  },
  // 4. Sources: Valmiki Ramayana Kishkindha Kanda 17 (Vali's charge) and 18 (Rama's reply: Ruma, Bharata's rule; Vali accepts).
  {
    h1: "BALI VADH:", h2: "DHARM YA ADHARM?", hookHi: "राम ने बाली को छुपकर बाण मारा। ये धर्म था या अधर्म?", hookEn: "Ram ne Bali ko chhupkar baan maara. Ye dharm tha ya adharm?",
    ctxHi: "सुग्रीव और बाली का द्वंद्व चल रहा था। तभी पेड़ों की आड़ से राम का बाण चला, और बाली गिर पड़ा।", ctxEn: "Sugreev aur Bali ka dwandwa chal raha tha. Tabhi pedon ki aad se Ram ka baan chala aur Bali gir pada.", c1: "PEDON KI AAD", c2: "SE BAAN",
    a: { label: "DHARM", hi: "राम का जवाब, वाल्मीकि रामायण में: बाली ने भाई सुग्रीव की पत्नी रुमा को छीना था। राजा भरत के राज्य में इसका दंड मृत्यु है। बाली ने भी अंत में बात मानी।", en: "Ram ka jawab (Valmiki): Bali ne bhai ki patni Ruma ko chheena, iska dand mrityu hai. Bali ne bhi ant mein maana.", card: ["RUMA KO CHHEENA", "RAJ-DAND", "BALI NE MAANA"] },
    b: { label: "ADHARM", hi: "बाली का सवाल: मैं आपसे लड़ ही नहीं रहा था। आड़ से वार करना वीरों का धर्म नहीं।", en: "Bali ka sawaal: main aapse lad hi nahi raha tha. Aad se vaar karna veeron ka dharm nahi.", card: ["SAAMNE NAHI LADE", "BALI KA AAROP"] },
    ask: "BALI VADH?", askHi: "बाली वध, A, धर्म था, या B, अधर्म?",
    left: RAM, right: VANAR, leftName: "RAM", rightName: "BALI",
    title: "Ram ne Bali ko chhupkar kyun maara? Dharm ya adharm", sources: "Valmiki Ramayan: Kishkindha Kand 17–18"
  },
  // 5. Sources: Mahabharata Adi Parva 123 (Ekalavya; Drona asks for the right thumb as guru-dakshina; promise to Arjuna).
  {
    h1: "EKALAVYA KA", h2: "ANGUTHA", hookHi: "गुरु ने शिष्य से दक्षिणा में अंगूठा माँग लिया। द्रोण सही थे?", hookEn: "Guru ne shishya se dakshina mein angutha maang liya. Drona sahi the?",
    ctxHi: "एकलव्य ने द्रोण की मूर्ति बनाकर, अकेले धनुर्विद्या सीखी। वो अर्जुन से भी आगे निकल गया।", ctxEn: "Ekalavya ne Drona ki murti banakar akele dhanurvidya seekhi, aur Arjun se bhi aage nikal gaya.", c1: "MURTI SE", c2: "SEEKHA",
    a: { label: "SAHI", hi: "द्रोण के पक्ष में: उन्होंने अर्जुन को वचन दिया था, कि उससे बड़ा धनुर्धर कोई नहीं होगा। गुरु का वचन टूट रहा था।", en: "Drona ke paksh mein: Arjun ko vachan diya tha ki usse bada dhanurdhar koi nahi hoga.", card: ["ARJUN KO VACHAN", "GURU KA DHARM"] },
    b: { label: "GALAT", hi: "एकलव्य के पक्ष में: उसने ख़ुद मेहनत से सीखा, द्रोण ने उसे सिखाया तक नहीं। फिर भी उसने बिना सवाल अंगूठा दे दिया।", en: "Ekalavya ke paksh mein: khud mehnat se seekha, Drona ne sikhaya tak nahi. Phir bhi bina sawaal angutha de diya.", card: ["KHUD KI MEHNAT", "BINA SAWAAL DIYA"] },
    ask: "DRONA KA FAISLA?", askHi: "द्रोण का फ़ैसला, A, सही था, या B, ग़लत?",
    left: DRONA, right: EKALAVYA, leftName: "DRONA", rightName: "EKALAVYA",
    title: "Ekalavya ka angutha — kya Drona sahi the?", sources: "Mahabharat: Adi Parva 123"
  },
  // 6. Sources: Adi Parva 104 (Kunti and Karna's birth), Udyoga Parva 144-146 (Kunti meets Karna before the war).
  {
    h1: "KUNTI KA", h2: "RAAZ", hookHi: "कुंती ने कर्ण का सच क्यों छुपाया? क्या इससे युद्ध रुक सकता था?", hookEn: "Kunti ne Karna ka sach kyun chhupaya? Kya isse yuddh ruk sakta tha?",
    ctxHi: "विवाह से पहले कुंती को सूर्य से पुत्र हुआ, कर्ण। उन्होंने उसे नदी में बहा दिया, और सच युद्ध से ठीक पहले बताया।", ctxEn: "Vivah se pehle Kunti ko Surya se putra hua, Karna. Use nadi mein baha diya, aur sach yuddh se theek pehle bataya.", c1: "NADI MEIN", c2: "BAHAYA BETA",
    a: { label: "MAJBOORI", hi: "पहला पक्ष: वो अविवाहित थीं, बहुत छोटी थीं। उस समाज में ये सच उनका जीवन बर्बाद कर देता।", en: "Pehla paksh: wo avivahit thin, bahut chhoti thin. Us samaj mein ye sach unka jeevan barbaad kar deta.", card: ["AVIVAHIT, KAM UMAR", "SAMAJ KA DAR"] },
    b: { label: "GALTI", hi: "दूसरा पक्ष: अगर सच पहले बताया होता, तो कर्ण पांडवों का बड़ा भाई होता। शायद युद्ध ही न होता।", en: "Doosra paksh: sach pehle bataya hota to Karna Pandavon ka bada bhai hota. Shayad yuddh hi na hota.", card: ["KARNA = BADA BHAI", "YUDDH TAL JAATA"] },
    ask: "KUNTI KA CHUP RAHNA?", askHi: "कुंती का चुप रहना, A, मजबूरी था, या B, ग़लती?",
    left: KUNTI, right: KARNA, leftName: "KUNTI", rightName: "KARNA",
    title: "Kunti ne Karna ka sach kyun chhupaya?", sources: "Mahabharat: Adi Parva 104, Udyoga Parva 144–146"
  },
  // 7. Sources: Drona Parva 164 (critical ed. 7.164): "Ashvatthama hatah", "kunjara" said softly; Yudhishthira's chariot touches the ground.
  {
    h1: "ASHWATTHAMA", h2: "HATO…", hookHi: "युधिष्ठिर ने कहा, अश्वत्थामा मारा गया। पर कौन सा अश्वत्थामा?", hookEn: "Yudhishthir ne kaha: Ashwatthama maara gaya. Par kaunsa Ashwatthama?",
    ctxHi: "द्रोण को रोकना ज़रूरी था। भीम ने अश्वत्थामा नाम का हाथी मारा, और द्रोण ने सच युधिष्ठिर से पूछा।", ctxEn: "Drona ko rokna zaroori tha. Bheem ne Ashwatthama naam ka haathi maara, aur Drona ne sach Yudhishthir se poocha.", c1: "HAATHI KA", c2: "NAAM",
    a: { label: "SACH THA", hi: "पहला पक्ष: युधिष्ठिर ने झूठ नहीं बोला। हाथी सच में मरा था, और उन्होंने धीरे से कहा, कुंजर, यानी हाथी।", en: "Pehla paksh: jhooth nahi bola. Haathi sach mein mara tha, aur dheere se kaha: kunjar, yaani haathi.", card: ["HAATHI SACH MARA", "\"KUNJAR\" BOLA"] },
    b: { label: "JHOOTH THA", hi: "दूसरा पक्ष: इरादा धोखा देने का था। महाभारत कहता है, उसी पल उनका रथ ज़मीन छू गया।", en: "Doosra paksh: irada dhokha dene ka tha. Mahabharat kehta hai, usi pal unka rath zameen chhoo gaya.", card: ["IRADA DHOKHA", "RATH ZAMEEN PE"] },
    ask: "AADHA SACH?", askHi: "युधिष्ठिर का आधा सच, A, सच था, या B, झूठ?",
    left: YUDHISHTHIR, right: DRONA, leftName: "YUDHISHTHIR", rightName: "DRONA",
    title: "Ashwatthama hato — Yudhishthir ka aadha sach jhooth tha?", sources: "Mahabharat: Drona Parva 164"
  },
  // 8. Sources: Adi Parva 126-127 (Duryodhana makes Karna king of Anga), Udyoga Parva 141 (Karna refuses Krishna's offer, loyalty).
  {
    h1: "KARNA KI", h2: "DOSTI", hookHi: "कर्ण ने आख़िर तक दुर्योधन का साथ दिया। ये दोस्ती थी, या अधर्म का साथ?", hookEn: "Karna ne aakhir tak Duryodhan ka saath diya. Dosti thi ya adharm ka saath?",
    ctxHi: "रंगभूमि में सबने कर्ण को सूत-पुत्र कहकर ठुकराया। तब दुर्योधन ने उसे अंग देश का राजा बना दिया।", ctxEn: "Rangbhoomi mein sabne Karna ko soot-putra kehkar thukraya. Tab Duryodhan ne use Ang desh ka raja bana diya.", c1: "ANG DESH", c2: "KA RAJA",
    a: { label: "DOSTI", hi: "पहला पक्ष: जिसने अपमान के समय सम्मान दिया, उसे छोड़ना कृतघ्नता होती। कृष्ण के प्रस्ताव पर भी कर्ण ने वचन नहीं तोड़ा।", en: "Pehla paksh: jisne apmaan ke samay samman diya, use chhodna kritaghnata hoti. Krishna ke prastav pe bhi vachan nahi toda.", card: ["SAMMAN KA BADLA", "VACHAN NAHI TODA"] },
    b: { label: "ADHARM", hi: "दूसरा पक्ष: दोस्त ग़लत हो तो रोकना ही सच्ची दोस्ती है। कर्ण ने सभा में द्रौपदी के अपमान में भी साथ दिया।", en: "Doosra paksh: dost galat ho to rokna hi sachchi dosti hai. Karna ne sabha mein bhi saath diya.", card: ["ROKNA HI DOSTI", "SABHA MEIN SAATH"] },
    ask: "KARNA KA SAATH?", askHi: "कर्ण का साथ, A, सच्ची दोस्ती, या B, अधर्म?",
    left: KARNA, right: DURYODHAN, leftName: "KARNA", rightName: "DURYODHAN",
    title: "Karna aur Duryodhan — dosti ya adharm ka saath?", sources: "Mahabharat: Adi Parva 126–127, Sabha Parva 61, Udyoga Parva 141"
  },
  // 9. Sources: Bhishma Parva 107-109 (Bhishma tells Yudhishthira he will not fight Shikhandi; Arjuna shoots from behind Shikhandi).
  {
    h1: "SHIKHANDI KE", h2: "PEECHHE SE?", hookHi: "शिखंडी को आगे रखकर भीष्म पर बाण चले। ये धर्म-युद्ध था?", hookEn: "Shikhandi ko aage rakhkar Bhishma par baan chale. Ye dharm-yuddh tha?",
    ctxHi: "भीष्म को कोई हरा नहीं पा रहा था। तब युधिष्ठिर ख़ुद भीष्म से पूछने गए, आपको कैसे हराएँ?", ctxEn: "Bhishma ko koi hara nahi pa raha tha. Tab Yudhishthir khud Bhishma se poochne gaye: aapko kaise harayein?", c1: "BHISHMA SE HI", c2: "POOCHHA",
    a: { label: "DHARM", hi: "पहला पक्ष: रास्ता भीष्म ने ख़ुद बताया, कि वो शिखंडी पर शस्त्र नहीं उठाएँगे। ये उनकी अपनी इच्छा थी।", en: "Pehla paksh: rasta Bhishma ne khud bataya ki wo Shikhandi pe shastra nahi uthayenge. Unki apni ichchha thi.", card: ["KHUD BATAYA", "UNKI ICHCHHA"] },
    b: { label: "ADHARM", hi: "दूसरा पक्ष: जो योद्धा वार नहीं कर रहा, उस पर पीछे से बाण चलाना, वीरता नहीं।", en: "Doosra paksh: jo yoddha vaar nahi kar raha, us par peechhe se baan chalana veerta nahi.", card: ["NIHATTHE PE VAAR", "PEECHHE SE"] },
    ask: "BHISHMA KA PATAN?", askHi: "भीष्म का पतन, A, धर्म-युद्ध था, या B, अधर्म?",
    left: BHISHMA, right: ARJUN, leftName: "BHISHMA", rightName: "ARJUN",
    title: "Shikhandi ke peechhe se Bhishma par baan — dharm-yuddh tha?", sources: "Mahabharat: Bhishma Parva 107–109"
  },
  // 10. Sources: Drona Parva 33-35 (Abhimanyu knows how to enter the chakravyuha but not how to exit; Yudhishthira asks him to break in).
  {
    h1: "ABHIMANYU KO", h2: "KYUN BHEJA?", hookHi: "सोलह साल का अभिमन्यु, चक्रव्यूह में अकेला। उसे भेजना सही था?", hookEn: "Solah saal ka Abhimanyu, chakravyuh mein akela. Use bhejna sahi tha?",
    ctxHi: "अभिमन्यु चक्रव्यूह में घुसना जानता था, पर बाहर निकलना नहीं। अर्जुन उस दिन दूर लड़ रहे थे।", ctxEn: "Abhimanyu chakravyuh mein ghusna jaanta tha, par bahar nikalna nahi. Arjun us din door lad rahe the.", c1: "ANDAR JAANA,", c2: "BAHAR NAHI",
    a: { label: "SAHI THA", hi: "पहला पक्ष: व्यूह तोड़ना ज़रूरी था, और सिर्फ़ वही जानता था। योजना थी कि बाकी योद्धा उसके पीछे घुसेंगे।", en: "Pehla paksh: vyuh todna zaroori tha, sirf wahi jaanta tha. Yojana thi ki baaki peechhe ghusenge.", card: ["SIRF WAHI JAANTA", "SENA PEECHHE THI"] },
    b: { label: "GALAT THA", hi: "दूसरा पक्ष: बाहर निकलना नहीं आता था, फिर भी भेजा। जयद्रथ ने बाकी सबको रोक लिया, और वो अकेला रह गया।", en: "Doosra paksh: bahar nikalna nahi aata tha, phir bhi bheja. Jaydrath ne baaki sabko rok liya.", card: ["BAHAR NAHI AATA", "AKELA REH GAYA"] },
    ask: "ABHIMANYU KO BHEJNA?", askHi: "अभिमन्यु को भेजना, A, सही फ़ैसला था, या B, ग़लती?",
    left: ABHIMANYU, right: YUDHISHTHIR, leftName: "ABHIMANYU", rightName: "YUDHISHTHIR",
    title: "Abhimanyu ko chakravyuh mein akela kyun bheja?", sources: "Mahabharat: Drona Parva 33–35, 43"
  },
  // 11. Sources: Valmiki Ramayana Yuddha Kanda 9-17 (Vibhishana advises Ravana to return Sita, is insulted, joins Rama).
  {
    h1: "VIBHISHAN:", h2: "BHAKT YA GADDAR?", hookHi: "विभीषण ने भाई रावण को छोड़कर राम का साथ दिया। भक्त या गद्दार?", hookEn: "Vibhishan ne bhai Ravan ko chhodkar Ram ka saath diya. Bhakt ya gaddar?",
    ctxHi: "विभीषण ने रावण को समझाया, सीता को लौटा दो। रावण ने भरी सभा में उनका अपमान किया।", ctxEn: "Vibhishan ne Ravan ko samjhaya: Sita ko lauta do. Ravan ne bhari sabha mein unka apmaan kiya.", c1: "SITA LAUTA", c2: "DO!",
    a: { label: "BHAKT", hi: "पहला पक्ष: उन्होंने पहले भाई को सही राह दिखाई। जब रावण नहीं माना, तो उन्होंने धर्म चुना, भाई नहीं।", en: "Pehla paksh: pehle bhai ko sahi raah dikhayi. Jab Ravan nahi maana, to dharm chuna.", card: ["PEHLE SAMJHAYA", "DHARM CHUNA"] },
    b: { label: "GADDAR", hi: "दूसरा पक्ष: युद्ध के बीच अपना देश और भाई छोड़ना, और दुश्मन को लंका के राज़ बताना। इसलिए कहावत बनी, घर का भेदी।", en: "Doosra paksh: yuddh ke beech desh aur bhai chhodna, dushman ko raaz batana. Isliye kahavat bani: ghar ka bhedi.", card: ["DESH CHHODA", "\"GHAR KA BHEDI\""] },
    ask: "VIBHISHAN?", askHi: "विभीषण, A, सच्चे भक्त, या B, गद्दार?",
    left: RAKSHAS, right: RAM, leftName: "VIBHISHAN", rightName: "RAM",
    title: "Vibhishan — bhakt ya gaddar?", sources: "Valmiki Ramayan: Yuddha Kand 9–17"
  },
  // 12. Sources: Valmiki Ramayana Yuddha Kanda 63-65 (Kumbhakarna tells Ravana he erred, then fights for him out of affection).
  {
    h1: "KUMBHAKARNA", h2: "KA FAISLA", hookHi: "कुंभकर्ण जानता था कि रावण ग़लत है। फिर भी वो उसके लिए लड़ा। सही या ग़लत?", hookEn: "Kumbhakarna jaanta tha Ravan galat hai. Phir bhi uske liye lada. Sahi ya galat?",
    ctxHi: "नींद से जागते ही कुंभकर्ण ने रावण से साफ़ कहा, तुमने ग़लती की है। फिर भी भाई के लिए युद्ध में उतर गया।", ctxEn: "Neend se jaagte hi Kumbhakarna ne Ravan se saaf kaha: tumne galti ki hai. Phir bhi bhai ke liye yuddh mein utar gaya.", c1: "\"TUMNE GALTI", c2: "KI HAI\"",
    a: { label: "SAHI", hi: "पहला पक्ष: उसने सच बोलकर अपना धर्म निभाया, और फिर भाई और देश के लिए जान दी। ये वफ़ादारी है।", en: "Pehla paksh: sach bolkar dharm nibhaya, phir bhai aur desh ke liye jaan di. Ye wafadaari hai.", card: ["SACH BOLA", "DESH KE LIYE LADA"] },
    b: { label: "GALAT", hi: "दूसरा पक्ष: जानते हुए भी अधर्म के लिए लड़ना, अधर्म का ही साथ है। विभीषण ने दूसरा रास्ता चुना था।", en: "Doosra paksh: jaante hue bhi adharm ke liye ladna, adharm ka hi saath hai. Vibhishan ne doosra rasta chuna.", card: ["JAANTE HUE BHI", "ADHARM KA SAATH"] },
    ask: "KUMBHAKARNA?", askHi: "कुंभकर्ण का फ़ैसला, A, सही था, या B, ग़लत?",
    left: RAKSHAS, right: { ...RAKSHAS, heads: 10 }, leftName: "KUMBHAKARNA", rightName: "RAVAN",
    title: "Kumbhakarna jaanta tha Ravan galat hai, phir bhi kyun lada?", sources: "Valmiki Ramayan: Yuddha Kand 63–65"
  },
  // 13. Sources: Sabha Parva 52 & 76 (Yudhishthira: "summoned, I do not refuse; this is my vow").
  {
    h1: "YUDHISHTHIR NE", h2: "JUA KYUN KHELA?", hookHi: "धर्मराज युधिष्ठिर ने जुआ क्यों खेला, जब वो जानते थे कि ये बर्बादी है?", hookEn: "Dharmraj Yudhishthir ne jua kyun khela, jab wo jaante the ki ye barbaadi hai?",
    ctxHi: "शकुनि ने बुलावा भेजा। युधिष्ठिर बोले, मैं खेलना नहीं चाहता, पर बुलाया जाऊँ तो मना नहीं करता।", ctxEn: "Shakuni ne bulawa bheja. Yudhishthir bole: main khelna nahi chahta, par bulaya jaun to mana nahi karta.", c1: "BULAWA AAYA,", c2: "MANA NAHI KIYA",
    a: { label: "MAJBOORI", hi: "पहला पक्ष: क्षत्रिय का नियम था, चुनौती ठुकराई नहीं जाती। और बुलावा राजा धृतराष्ट्र का था।", en: "Pehla paksh: kshatriya ka niyam tha, chunauti thukrayi nahi jaati. Aur bulawa Raja Dhritarashtra ka tha.", card: ["KSHATRIYA NIYAM", "RAJA KA BULAWA"] },
    b: { label: "GALTI", hi: "दूसरा पक्ष: खेलना एक बात, पर भाइयों और पत्नी को दाँव पर लगाना, ये कोई नियम नहीं कहता।", en: "Doosra paksh: khelna ek baat, par bhaiyon aur patni ko daav pe lagana, ye koi niyam nahi kehta.", card: ["BHAI DAAV PE", "PATNI DAAV PE"] },
    ask: "YUDHISHTHIR KA JUA?", askHi: "युधिष्ठिर का जुआ खेलना, A, मजबूरी, या B, ग़लती?",
    left: YUDHISHTHIR, right: KING, leftName: "YUDHISHTHIR", rightName: "SHAKUNI",
    title: "Dharmraj Yudhishthir ne jua kyun khela?", sources: "Mahabharat: Sabha Parva 52, 58–60, 76"
  },
  // 14. Sources: Skanda Purana, Maheshvara Khanda, Kaumarika Khanda 66 (Krishna beheads Barbarika). Not in the core Mahabharata;
  //     the "always joins the weaker side" reason is from later tradition, so the narration says "parampara kehti hai".
  {
    h1: "BARBARIK KA", h2: "SHEESH", hookHi: "जो तीन बाणों में युद्ध ख़त्म कर सकता था, कृष्ण ने उसी का शीश क्यों माँगा?", hookEn: "Jo teen baanon mein yuddh khatam kar sakta tha, Krishna ne usi ka sheesh kyun maanga?",
    ctxHi: "भीम का पोता बर्बरीक युद्ध देखने आया। ये कथा स्कंद पुराण और लोक परंपरा में है, मूल महाभारत में नहीं।", ctxEn: "Bheem ka pota Barbarik yuddh dekhne aaya. Ye katha Skand Puran aur lok parampara mein hai, mool Mahabharat mein nahi.", c1: "TEEN BAAN,", c2: "POORA YUDDH",
    a: { label: "SAHI", hi: "पहला पक्ष: परंपरा कहती है, उसका प्रण था कि वो हारने वाले पक्ष से लड़ेगा। तो वो बार बार पक्ष बदलता, और युद्ध कभी ख़त्म न होता।", en: "Pehla paksh: parampara kehti hai, uska pran tha haarne wale paksh se ladna. Yuddh kabhi khatam na hota.", card: ["KAMZOR KA SAATH", "YUDDH ANANT"] },
    b: { label: "GALAT", hi: "दूसरा पक्ष: उसने अभी कुछ ग़लत किया ही नहीं था। सिर्फ़ शक पर किसी का बलिदान माँगना कठोर है।", en: "Doosra paksh: usne abhi kuch galat kiya hi nahi tha. Sirf shak pe balidaan maangna kathor hai.", card: ["KOI GALTI NAHI", "SIRF SHAK PE"] },
    ask: "BARBARIK KA BALIDAAN?", askHi: "बर्बरीक का बलिदान माँगना, A, सही था, या B, ग़लत?",
    left: KRISHNA, right: { ...EKALAVYA, robe: "#3E5A8A", head: "crown" }, leftName: "KRISHNA", rightName: "BARBARIK",
    title: "Krishna ne Barbarik ka sheesh kyun maanga?", sources: "Skand Puran: Maheshwar Khand, Kaumarika Khand 66 (lok parampara; mool Mahabharat mein nahi)"
  },
  // 15. Sources: Valmiki Ramayana Yuddha Kanda 115-118 (Rama's harsh words, Sita enters the fire, Agni returns her).
  {
    h1: "SITA KI", h2: "AGNIPAREEKSHA", hookHi: "लंका जीतने के बाद राम ने सीता से अग्नि परीक्षा क्यों करवाई?", hookEn: "Lanka jeetne ke baad Ram ne Sita se agnipareeksha kyun karwayi?",
    ctxHi: "रावण वध के बाद राम ने सबके सामने सीता से कठोर बातें कहीं। सीता ने अग्नि में प्रवेश किया, और अग्नि देव ने उन्हें पवित्र बताया।", ctxEn: "Ravan vadh ke baad Ram ne sabke saamne kathor baatein kahin. Sita agni mein gayin, aur Agnidev ne unhe pavitra bataya.", c1: "SABKE SAAMNE", c2: "AGNI MEIN SITA",
    a: { label: "SAHI THA", hi: "पहला पक्ष: राम राजा बनने वाले थे। अग्नि देव की गवाही से संसार के सामने सीता की पवित्रता साबित हो गई, और कोई सवाल नहीं बचा।", en: "Pehla paksh: Ram raja banne wale the. Agnidev ki gawahi se duniya ke saamne Sita ki pavitrata saabit hui.", card: ["RAJA KI MARYADA", "AGNI KI GAWAHI"] },
    b: { label: "GALAT THA", hi: "दूसरा पक्ष: सीता ने कोई ग़लती नहीं की थी। जिसने इतना दुख सहा, उसी से सबूत माँगना अन्याय है। ख़ुद सीता ने भी इन शब्दों पर दुख जताया।", en: "Doosra paksh: Sita ne koi galti nahi ki thi. Jisne itna dukh saha, usi se saboot maangna anyay hai.", card: ["SITA NIRDOSH", "SABOOT KYUN?"] },
    ask: "AGNIPAREEKSHA?", askHi: "सीता की अग्नि परीक्षा, A, सही थी, या B, ग़लत?",
    left: SITA, right: RAM, leftName: "SITA", rightName: "RAM",
    title: "Ram ne Sita ki agnipareeksha kyun li?", sources: "Valmiki Ramayan: Yuddha Kand 115–118"
  },
  // 16. Sources: Mahabharata Vana Parva, Kundalaharana upaparva (Surya warns Karna in a dream; Indra comes as a brahmin; Karna gives the armour and gets a one-time Shakti).
  {
    h1: "KAVACH-KUNDAL", h2: "KA DAAN", hookHi: "कर्ण ने अपना अमर कवच इंद्र को दान में दे दिया। ये महानता थी या भूल?", hookEn: "Karna ne apna amar kavach Indra ko daan mein de diya. Mahaanta thi ya bhool?",
    ctxHi: "सूर्य देव ने सपने में कर्ण को चेताया था, इंद्र ब्राह्मण बनकर कवच माँगने आएँगे। फिर भी कर्ण ने मना नहीं किया।", ctxEn: "Surya dev ne sapne mein Karna ko chetaya tha: Indra brahman bankar kavach maangne aayenge. Phir bhi Karna ne mana nahi kiya.", c1: "PATA THA,", c2: "PHIR BHI DIYA",
    a: { label: "MAHAANTA", hi: "पहला पक्ष: कर्ण का प्रण था, माँगने वाले को कभी ख़ाली नहीं लौटाना। जान से बड़ा उसका वचन था, इसलिए वो दानवीर कहलाया।", en: "Pehla paksh: Karna ka pran tha, maangne wale ko khaali nahi lautana. Jaan se bada vachan, isliye daanveer.", card: ["VACHAN PAKKA", "DAANVEER KARNA"] },
    b: { label: "BHOOL", hi: "दूसरा पक्ष: सब जानते हुए अपनी रक्षा दे देना, मित्र दुर्योधन और अपनी सेना के साथ भी अन्याय था। बदले में मिली शक्ति भी एक ही बार चली।", en: "Doosra paksh: sab jaante hue apni raksha de dena, Duryodhan aur sena ke saath anyay tha. Badle ki shakti bhi ek hi baar chali.", card: ["RAKSHA GAYI", "DOST KA NUKSAAN"] },
    ask: "KARNA KA DAAN?", askHi: "कर्ण का कवच दान, A, महानता, या B, भूल?",
    left: KARNA, right: SAGE, leftName: "KARNA", rightName: "INDRA",
    title: "Karna ne kavach-kundal kyun daan kiya?", sources: "Mahabharat: Vana Parva, Kundalaharan Upaparva"
  },
  // 17. Sources: Valmiki Ramayana Aranya Kanda 43-45 (Maricha cries in Rama's voice; Sita's harsh words force Lakshmana to go).
  {
    h1: "LAKSHMAN NE", h2: "SITA KO CHHODA?", hookHi: "राम ने कहा था, सीता को अकेला मत छोड़ना। फिर भी लक्ष्मण क्यों गए?", hookEn: "Ram ne kaha tha, Sita ko akela mat chhodna. Phir bhi Lakshman kyun gaye?",
    ctxHi: "मारीच ने राम की आवाज़ में पुकारा। सीता ने लक्ष्मण को जाने को कहा, और न जाने पर कड़वे आरोप लगाए।", ctxEn: "Maarich ne Ram ki awaaz mein pukaara. Sita ne Lakshman ko jaane ko kaha, aur kadve aarop lagaye.", c1: "NAKLI PUKAAR,", c2: "ASLI DARR",
    a: { label: "SAHI KIYA", hi: "पहला पक्ष: सीता माँ समान थीं। उनके कड़वे शब्दों और बार बार आदेश के बाद, लक्ष्मण के पास जाने के सिवा कोई रास्ता नहीं बचा।", en: "Pehla paksh: Sita maa samaan thin. Unke kadve shabd aur aadesh ke baad Lakshman ke paas koi rasta nahi bacha.", card: ["SITA KA AADESH", "KADVE AAROP"] },
    b: { label: "GALAT KIYA", hi: "दूसरा पक्ष: लक्ष्मण जानते थे कि राम को कोई हरा नहीं सकता, और आवाज़ छल है। बड़े भाई का आदेश तोड़ना ही सीता हरण का रास्ता बना।", en: "Doosra paksh: Lakshman jaante the awaaz chhal hai. Bhai ka aadesh todna hi Sita haran ka rasta bana.", card: ["CHHAL PATA THA", "RAM KA AADESH"] },
    ask: "LAKSHMAN KA JAANA?", askHi: "लक्ष्मण का सीता को छोड़कर जाना, A, सही था, या B, ग़लत?",
    left: LAKSHMAN, right: SITA, leftName: "LAKSHMAN", rightName: "SITA",
    title: "Lakshman ne Sita ko akela kyun chhoda?", sources: "Valmiki Ramayan: Aranya Kand 43–45"
  },
  // 18. Sources: Sabha Parva 63 (Bhima's vow to break Duryodhana's thigh), Shalya Parva 57-60 (Krishna advises Arjuna, Arjuna slaps his own thigh as the signal; the blow below the navel; Balarama's anger).
  {
    h1: "JANGH PE", h2: "GADA?", hookHi: "गदा युद्ध में कमर के नीचे वार मना था। फिर भीम ने दुर्योधन की जाँघ क्यों तोड़ी?", hookEn: "Gada yuddh mein kamar ke neeche vaar mana tha. Phir Bheem ne Duryodhan ki jaangh kyun todi?",
    ctxHi: "अंतिम गदा युद्ध में दुर्योधन भारी पड़ रहा था। कृष्ण की सलाह पर अर्जुन ने अपनी जाँघ थपथपाकर इशारा किया, और भीम ने वहीं वार किया। बलराम क्रोधित हो गए।", ctxEn: "Antim gada yuddh mein Duryodhan bhaari pad raha tha. Krishna ki salaah pe Arjun ne apni jaangh thapthapakar ishaara kiya, Bheem ne wahin vaar kiya. Balram krodhit ho gaye.", c1: "KAMAR KE NEECHE", c2: "VAAR?",
    a: { label: "PRATIGYA", hi: "पहला पक्ष: भीम ने भरी सभा में प्रण लिया था, जिस जाँघ पर दुर्योधन ने द्रौपदी को बुलाया, वही तोड़ूँगा। उन्होंने प्रतिज्ञा पूरी की।", en: "Pehla paksh: Bheem ka pran tha, jis jaangh pe Duryodhan ne Draupadi ko bulaya, wahi todunga. Pratigya poori ki.", card: ["SABHA KA PRAN", "DRAUPADI KA BADLA"] },
    b: { label: "NIYAM TOOTA", hi: "दूसरा पक्ष: युद्ध के नियम सबके लिए थे। बलराम ने भी कहा ये अधर्म है। जीत के लिए नियम तोड़ना, जीत को छोटा करता है।", en: "Doosra paksh: niyam sabke liye the. Balram ne bhi kaha ye adharm hai. Niyam todkar jeet chhoti ho jaati hai.", card: ["GADA KA NIYAM", "BALRAM NARAAZ"] },
    ask: "BHEEM KA VAAR?", askHi: "भीम का जाँघ पर वार, A, प्रतिज्ञा, या B, नियम टूटा?",
    left: BHEEM, right: DURYODHAN, leftName: "BHEEM", rightName: "DURYODHAN",
    title: "Bheem ne Duryodhan ki jaangh kyun todi?", sources: "Mahabharat: Sabha Parva 63, Shalya Parva 57–60"
  },
  // 19. Sources: Valmiki Ramayana Ayodhya Kanda 7-12 (Kaikeyi first rejoices at Rama's coronation; Manthara's counsel; the two boons).
  {
    h1: "KAIKEYI:", h2: "KHALNAYIKA?", hookHi: "कैकेयी ने राम के लिए चौदह साल का वनवास माँगा। क्या वो सिर्फ़ खलनायिका थीं?", hookEn: "Kaikeyi ne Ram ke liye chaudah saal ka vanvaas maanga. Kya wo sirf khalnayika thin?",
    ctxHi: "कैकेयी राम से प्रेम करती थीं। पर मंथरा की बातों के बाद, उन्होंने दशरथ से अपने दो पुराने वरदान माँग लिए।", ctxEn: "Kaikeyi Ram se prem karti thin. Par Manthara ki baaton ke baad, unhone Dashrath se do purane vardaan maang liye.", c1: "DO VARDAAN,", c2: "EK VANVAAS",
    a: { label: "DOSHI", hi: "पहला पक्ष: वरदान उनका हक़ था, पर राम को वन भेजना उसका दुरुपयोग था। दशरथ के प्राण गए, और पूरी अयोध्या रोई।", en: "Pehla paksh: vardaan haq tha, par Ram ko van bhejna uska durupyog tha. Dashrath ke praan gaye, Ayodhya royi.", card: ["HAQ KA DURUPYOG", "DASHRATH GAYE"] },
    b: { label: "BEHKAAYI GAYI", hi: "दूसरा पक्ष: वो पहले राम के राजतिलक से ख़ुश थीं। मंथरा ने डर भरा कि भरत का कुछ नहीं बचेगा। एक माँ का डर था, नफ़रत नहीं।", en: "Doosra paksh: pehle wo Ram ke raajtilak se khush thin. Manthara ne Bharat ke liye darr bhara. Maa ka darr tha, nafrat nahi.", card: ["PEHLE KHUSH THI", "MANTHARA KI BAAT"] },
    ask: "KAIKEYI?", askHi: "कैकेयी, A, दोषी, या B, बहकाई गईं?",
    left: { ...KUNTI, robe: "#B83A6A" }, right: KING, leftName: "KAIKEYI", rightName: "DASHRATH",
    title: "Kaikeyi — khalnayika ya behkaayi gayi maa?", sources: "Valmiki Ramayan: Ayodhya Kand 7–12"
  },
  // 20. Sources: Sauptika Parva 1-8 (the owl and the crows; the night raid; Draupadi's five sons killed), 16 (Krishna's curse).
  {
    h1: "ASHWATTHAMA KA", h2: "RAAT KA VAAR", hookHi: "अश्वत्थामा ने रात में सोते हुए योद्धाओं को मार डाला। क्या उसके पास कोई तर्क था?", hookEn: "Ashwatthama ne raat mein sote hue yoddhaon ko maar dala. Kya uske paas koi tark tha?",
    ctxHi: "युद्ध के बाद अश्वत्थामा ने एक उल्लू को सोते कौओं पर झपटते देखा। उसी रात वो पांडवों के शिविर में घुसा।", ctxEn: "Yuddh ke baad Ashwatthama ne ek ulloo ko sote kauon pe jhapatte dekha. Usi raat wo Pandav shivir mein ghusa.", c1: "SOTA SHIVIR,", c2: "RAAT KA HAMLA",
    a: { label: "BADLA", hi: "पहला पक्ष: उसके पिता द्रोण को झूठ से निहत्था करके मारा गया, और दुर्योधन को नियम तोड़कर गिराया गया। उसने छल का जवाब छल से दिया।", en: "Pehla paksh: pita Drona ko jhooth se nihattha karke maara gaya, Duryodhan ko niyam todkar giraya. Chhal ka jawab chhal.", card: ["PITA KA VADH", "CHHAL KA JAWAB"] },
    b: { label: "MAHAPAAP", hi: "दूसरा पक्ष: सोते हुए लोगों को मारना, जिनमें द्रौपदी के पाँचों बेटे भी थे, किसी भी धर्म में नहीं। इसीलिए उसे कृष्ण से शाप मिला।", en: "Doosra paksh: sote logon ko maarna, Draupadi ke paanchon bete bhi, kisi dharm mein nahi. Isliye Krishna ka shaap mila.", card: ["SOTE HUE LOG", "BACHCHE BHI"] },
    ask: "ASHWATTHAMA KA BADLA?", askHi: "अश्वत्थामा का हमला, A, बदला, या B, महापाप?",
    left: { ...DRONA, head: "crown", item: "sword" }, right: KRISHNA, leftName: "ASHWATTHAMA", rightName: "KRISHNA",
    title: "Ashwatthama ka raat ka hamla — badla ya mahapaap?", sources: "Mahabharat: Sauptika Parva 1–8, 16"
  },
  // 21. Sources: Valmiki Ramayana Aranya Kanda 17-18 (Shurpanakha lunges at Sita; on Rama's word Lakshmana cuts her nose and ears).
  {
    h1: "SHURPANAKHA KI", h2: "NAAK", hookHi: "लक्ष्मण ने शूर्पणखा की नाक काट दी। सज़ा सही थी, या बहुत ज़्यादा?", hookEn: "Lakshman ne Shurpanakha ki naak kaat di. Saza sahi thi, ya bahut zyada?",
    ctxHi: "शूर्पणखा ने राम से विवाह माँगा। मना करने पर वो सीता पर झपटी। तब राम के कहने पर लक्ष्मण ने उसके नाक कान काटे।", ctxEn: "Shurpanakha ne Ram se vivah maanga. Mana karne pe wo Sita pe jhapti. Tab Ram ke kehne pe Lakshman ne naak-kaan kaate.", c1: "SITA PE", c2: "HAMLA!",
    a: { label: "SAHI SAZA", hi: "पहला पक्ष: वो सीता की जान लेने झपटी थी। हमले का जवाब देना रक्षा थी, और उसे मारा नहीं गया, सिर्फ़ रोका गया।", en: "Pehla paksh: wo Sita ki jaan lene jhapti thi. Jawab dena raksha thi, aur use maara nahi gaya.", card: ["SITA KI RAKSHA", "JAAN BAKSHI"] },
    b: { label: "ZYADA THI", hi: "दूसरा पक्ष: उसे भगाया जा सकता था। अंग काटना कठोर था, और इसी अपमान से रावण भड़का। एक सज़ा से पूरा युद्ध शुरू हुआ।", en: "Doosra paksh: use bhagaya ja sakta tha. Ang kaatna kathor tha, aur isi apmaan se Ravan bhadka.", card: ["BHAGA SAKTE THE", "YUDDH KI JAD"] },
    ask: "SHURPANAKHA KI SAZA?", askHi: "शूर्पणखा की सज़ा, A, सही थी, या B, ज़्यादा?",
    left: LAKSHMAN, right: { ...RAKSHAS, robe: "#6A2A3A", head: "bun" }, leftName: "LAKSHMAN", rightName: "SHURPANAKHA",
    title: "Shurpanakha ki naak — sahi saza ya zyada?", sources: "Valmiki Ramayan: Aranya Kand 17–18"
  },
  // 22. Sources: Adi Parva 122 (Drupada spurns Drona), 128 (pupils capture Drupada; Drona keeps half the kingdom), 155 (Drupada's sacrifice; Dhrishtadyumna born to slay Drona).
  {
    h1: "DRONA KA", h2: "BADLA", hookHi: "द्रोण ने गुरु दक्षिणा में शिष्यों से राजा द्रुपद को बंदी बनवाया। सही या ग़लत?", hookEn: "Drona ne guru dakshina mein shishyon se Raja Drupad ko bandi banwaya. Sahi ya galat?",
    ctxHi: "बचपन में द्रुपद ने द्रोण को मित्र कहा था। राजा बनकर उसने द्रोण का अपमान किया, कहा राजा और ग़रीब मित्र नहीं होते।", ctxEn: "Bachpan mein Drupad ne Drona ko mitra kaha tha. Raja bankar usne Drona ka apmaan kiya: raja aur gareeb mitra nahi hote.", c1: "BACHPAN KA", c2: "MITRA",
    a: { label: "SAHI", hi: "पहला पक्ष: द्रुपद ने दोस्ती तोड़ी और भरी सभा में अपमान किया। द्रोण ने उसे मारा नहीं, बस आधा राज्य लेकर बराबरी दिखाई।", en: "Pehla paksh: Drupad ne dosti todi aur apmaan kiya. Drona ne maara nahi, aadha rajya lekar barabari dikhayi.", card: ["DOSTI TODI", "MAARA NAHI"] },
    b: { label: "GALAT", hi: "दूसरा पक्ष: शिष्यों की शिक्षा को निजी बदले का हथियार बनाया। इसी अपमान से द्रुपद ने यज्ञ किया, और द्रोण का काल, धृष्टद्युम्न जन्मा।", en: "Doosra paksh: shishyon ko niji badle ka hathiyaar banaya. Isi se Drupad ke yagya se Dhrishtadyumna janma.", card: ["NIJI BADLA", "DHRISHTADYUMNA"] },
    ask: "DRONA KI DAKSHINA?", askHi: "द्रोण का बदला, A, सही था, या B, ग़लत?",
    left: DRONA, right: { ...KING, robe: "#7A3A2A" }, leftName: "DRONA", rightName: "DRUPAD",
    title: "Drona ne Drupad se badla kyun liya?", sources: "Mahabharat: Adi Parva 122, 128, 155"
  },
  // 23. Sources: Valmiki Ramayana Sundara Kanda 53-55 (Hanuman's tail set alight; Lanka burnt; Hanuman fears for Sita afterwards).
  {
    h1: "LANKA DAHAN:", h2: "SAHI YA GALAT?", hookHi: "हनुमान ने पूरी लंका जला दी। रावण को सबक था, या आम लोगों पर अन्याय?", hookEn: "Hanuman ne poori Lanka jala di. Ravan ko sabak tha, ya aam logon pe anyay?",
    ctxHi: "रावण ने दूत बनकर आए हनुमान की पूँछ में आग लगवाई। हनुमान ने उसी आग से लंका जला दी।", ctxEn: "Ravan ne doot bankar aaye Hanuman ki poonch mein aag lagwayi. Hanuman ne usi aag se Lanka jala di.", c1: "POONCH MEIN", c2: "AAG",
    a: { label: "SAHI", hi: "पहला पक्ष: दूत को सज़ा देना ही नियम तोड़ना था। लंका जलाकर हनुमान ने रावण को राम की ताक़त दिखाई, और युद्ध से पहले डर बैठा दिया।", en: "Pehla paksh: doot ko saza dena hi niyam todna tha. Lanka jalakar Ravan ko Ram ki taaqat dikhayi.", card: ["DOOT KA APMAAN", "RAVAN KO SABAK"] },
    b: { label: "GALAT", hi: "दूसरा पक्ष: आग ने आम घर भी जलाए। ख़ुद हनुमान को बाद में डर लगा कि कहीं सीता को कुछ न हुआ हो। ग़ुस्से में उठाया क़दम था।", en: "Doosra paksh: aag ne aam ghar bhi jalaye. Khud Hanuman ko baad mein darr laga ki Sita ko kuch na hua ho.", card: ["AAM GHAR JALE", "KHUD GHABRAYE"] },
    ask: "LANKA DAHAN?", askHi: "लंका दहन, A, सही था, या B, ग़लत?",
    left: VANAR, right: { ...RAKSHAS, heads: 10 }, leftName: "HANUMAN", rightName: "RAVAN",
    title: "Hanuman ne Lanka kyun jalayi — sahi ya galat?", sources: "Valmiki Ramayan: Sundar Kand 53–55"
  },
  // 24. Sources: Adi Parva 103 (Gandhari blindfolds herself on marrying the blind Dhritarashtra).
  {
    h1: "GANDHARI KI", h2: "PATTI", hookHi: "गांधारी ने जीवन भर आँखों पर पट्टी बाँधी। ये त्याग था, या कर्तव्य से भागना?", hookEn: "Gandhari ne jeevan bhar aankhon pe patti baandhi. Ye tyaag tha, ya kartavya se bhaagna?",
    ctxHi: "गांधारी का विवाह जन्म से अंधे धृतराष्ट्र से हुआ। पति की तरह जीने के लिए उन्होंने अपनी आँखें ढक लीं।", ctxEn: "Gandhari ka vivah janam se andhe Dhritarashtra se hua. Pati ki tarah jeene ke liye aankhen dhak leen.", c1: "PATI ANDHE,", c2: "TO MAIN BHI",
    a: { label: "TYAAG", hi: "पहला पक्ष: पति को जो सुख नहीं, वो मैं क्यों लूँ। ये अद्भुत पतिव्रता त्याग था, जिसका सम्मान पूरी सभा करती थी।", en: "Pehla paksh: pati ko jo sukh nahi, wo main kyun loon. Ye adbhut tyaag tha.", card: ["PATIVRATA DHARM", "ADBHUT TYAAG"] },
    b: { label: "BHAAGNA", hi: "दूसरा पक्ष: अंधे राजा को आँखें चाहिए थीं, और सौ बेटों को देखने वाली माँ। पट्टी ने परिवार को रोकने वाली एक नज़र भी छीन ली।", en: "Doosra paksh: andhe raja ko aankhen chahiye thin, beton ko dekhne wali maa. Patti ne wo nazar chheen li.", card: ["RAJA KI AANKHEN", "BETE BEKABOO"] },
    ask: "GANDHARI KI PATTI?", askHi: "गांधारी की पट्टी, A, त्याग, या B, कर्तव्य से भागना?",
    left: GANDHARI, right: DHRITARASHTRA, leftName: "GANDHARI", rightName: "DHRITARASHTRA",
    title: "Gandhari ki patti — tyaag ya kartavya se bhaagna?", sources: "Mahabharat: Adi Parva 103"
  },
  // 25. Sources: Valmiki Ramayana Ayodhya Kanda 101-112 (Bharata at Chitrakuta; Jabali's argument 108; Rama's reply on truth 109; the padukas).
  {
    h1: "VACHAN YA", h2: "RAJ-DHARM?", hookHi: "भरत, गुरु और पूरी प्रजा ने राम से लौटने को कहा। राम ने पिता का वचन क्यों चुना?", hookEn: "Bharat, guru aur poori praja ne Ram se lautne ko kaha. Ram ne pita ka vachan kyun chuna?",
    ctxHi: "भरत चित्रकूट आए और राज्य लौटाना चाहा। जाबालि ऋषि ने भी तर्क दिया, कि पिता अब नहीं रहे, तो वचन का बंधन भी नहीं।", ctxEn: "Bharat Chitrakoot aaye aur rajya lautana chaha. Jabali rishi ne tark diya: pita ab nahi rahe, to vachan ka bandhan bhi nahi.", c1: "BHARAT AAYE,", c2: "LAUT CHALO!",
    a: { label: "VACHAN SAHI", hi: "पहला पक्ष: राम बोले, सत्य ही धर्म की जड़ है। अगर राजा का बेटा वचन तोड़े, तो प्रजा किस पर भरोसा करेगी? इसीलिए वो मर्यादा पुरुषोत्तम हैं।", en: "Pehla paksh: Ram bole, satya hi dharm ki jad hai. Raja ka beta vachan tode, to praja kis pe bharosa kare?", card: ["SATYA = DHARM", "MARYADA"] },
    b: { label: "PRAJA PEHLE", hi: "दूसरा पक्ष: पिता अब नहीं थे, और भरत ख़ुद राज्य लौटा रहे थे। राजकुमार का पहला धर्म प्रजा है, और प्रजा रो रही थी।", en: "Doosra paksh: pita ab nahi the, Bharat khud rajya lauta rahe the. Rajkumar ka pehla dharm praja hai.", card: ["BHARAT KI VINTI", "PRAJA RO RAHI"] },
    ask: "RAM KA FAISLA?", askHi: "राम का वन में रुकना, A, वचन सही, या B, प्रजा पहले?",
    left: RAM, right: { robe: "#F28C28", head: "crown", item: "namaste" }, leftName: "RAM", rightName: "BHARAT",
    title: "Ram Chitrakoot se laute kyun nahi?", sources: "Valmiki Ramayan: Ayodhya Kand 101–112"
  },
  // 26. Sources: Adi Parva 94 (Devavrata's vow to Satyavati's father; flowers rain down; named Bhishma).
  {
    h1: "BHISHMA", h2: "PRATIGYA", hookHi: "भीष्म ने पिता के लिए कभी राजा न बनने और विवाह न करने का प्रण लिया। सही था?", hookEn: "Bhishma ne pita ke liye kabhi raja na banne aur vivah na karne ka pran liya. Sahi tha?",
    ctxHi: "राजा शांतनु सत्यवती से विवाह चाहते थे। सत्यवती के पिता की शर्त थी, राज उसी के बेटे को मिले।", ctxEn: "Raja Shantanu Satyavati se vivah chahte the. Satyavati ke pita ki shart thi: raj usi ke bete ko mile.", c1: "PITA KA SUKH,", c2: "BETE KA TYAAG",
    a: { label: "MAHAAN TYAAG", hi: "पहला पक्ष: पिता की ख़ुशी के लिए सब छोड़ दिया। देवताओं ने भी फूल बरसाए, और नाम पड़ा भीष्म।", en: "Pehla paksh: pita ki khushi ke liye sab chhod diya. Devtaon ne phool barsaye, naam pada Bhishma.", card: ["PITA KI KHUSHI", "DEVON NE SARAHA"] },
    b: { label: "BADI BHOOL", hi: "दूसरा पक्ष: सबसे योग्य राजकुमार ने गद्दी छोड़ दी। आगे के राजा कमज़ोर निकले, और भीष्म अपने ही प्रण से बँधकर अधर्म देखते रहे।", en: "Doosra paksh: sabse yogya rajkumar ne gaddi chhodi. Aage raja kamzor nikle, aur Bhishma pran se bandhe rahe.", card: ["YOGYA RAJA GAYA", "PRAN KA BANDHAN"] },
    ask: "BHISHMA KI PRATIGYA?", askHi: "भीष्म प्रतिज्ञा, A, महान त्याग, या B, बड़ी भूल?",
    left: BHISHMA, right: KING, leftName: "BHISHMA", rightName: "SHANTANU",
    title: "Bhishma pratigya — mahaan tyaag ya badi bhool?", sources: "Mahabharat: Adi Parva 94"
  },
  // 27. Sources: Sabha Parva 33-42 (first honour to Krishna at the Rajasuya; Shishupala's abuse; the hundred offences; the discus).
  {
    h1: "SHISHUPAL KI", h2: "100 GALTIYAN", hookHi: "कृष्ण ने शिशुपाल की सौ गलतियाँ माफ़ कीं, फिर भरी सभा में उसका वध किया। सही?", hookEn: "Krishna ne Shishupal ki sau galtiyan maaf keen, phir bhari sabha mein uska vadh kiya. Sahi?",
    ctxHi: "युधिष्ठिर के राजसूय यज्ञ में पहली पूजा कृष्ण की हुई। शिशुपाल ने भरी सभा में कृष्ण और भीष्म का अपमान किया।", ctxEn: "Rajsuya yagya mein pehli pooja Krishna ki hui. Shishupal ne bhari sabha mein Krishna aur Bhishma ka apmaan kiya.", c1: "PEHLI POOJA", c2: "KRISHNA KI",
    a: { label: "SAHI", hi: "पहला पक्ष: कृष्ण ने शिशुपाल की माँ को सौ अपराध माफ़ करने का वचन दिया था। वचन पूरा हुआ, उसके बाद ही चक्र चला।", en: "Pehla paksh: Krishna ne Shishupal ki maa ko sau aparaadh maaf karne ka vachan diya tha. Vachan poora, phir chakra chala.", card: ["MAA KO VACHAN", "100 MAAF"] },
    b: { label: "GALAT", hi: "दूसरा पक्ष: एक मेहमान को यज्ञ की सभा में मारना। शब्दों का जवाब शब्द से, या सभा से निकालकर दिया जा सकता था।", en: "Doosra paksh: mehmaan ko yagya ki sabha mein maarna. Shabdon ka jawab shabdon se diya ja sakta tha.", card: ["YAGYA KI SABHA", "SHABD KA JAWAB?"] },
    ask: "SHISHUPAL VADH?", askHi: "शिशुपाल वध, A, सही था, या B, ग़लत?",
    left: KRISHNA, right: { ...KING, robe: "#3A4A2A", item: "sword" }, leftName: "KRISHNA", rightName: "SHISHUPAL",
    title: "Krishna ne Shishupal ko sabha mein kyun maara?", sources: "Mahabharat: Sabha Parva 33–42"
  },
  // 28. Sources: Valmiki Ramayana Yuddha Kanda 80-91 (the illusory Sita, Nikumbhila sacrifice disrupted on Vibhishana's advice, Indrajit's reproach, his death).
  {
    h1: "MEGHNAD KA", h2: "YAGYA", hookHi: "लक्ष्मण ने मेघनाद का यज्ञ पूरा होने से पहले ही तुड़वा दिया। ये धर्म-युद्ध था?", hookEn: "Lakshman ne Meghnad ka yagya poora hone se pehle hi tudwa diya. Ye dharm-yuddh tha?",
    ctxHi: "मेघनाद निकुंभिला में यज्ञ कर रहा था। विभीषण ने बताया, यज्ञ पूरा हुआ तो उसे कोई नहीं हरा पाएगा।", ctxEn: "Meghnad Nikumbhila mein yagya kar raha tha. Vibhishan ne bataya: yagya poora hua to use koi nahi hara payega.", c1: "YAGYA POORA", c2: "TO AJEY",
    a: { label: "SAHI", hi: "पहला पक्ष: मेघनाद ने माया की सीता का वध दिखाकर छल किया था। युद्ध में दुश्मन को अजेय बनने देना मूर्खता होती।", en: "Pehla paksh: Meghnad ne maaya-Sita ka vadh dikhakar chhal kiya tha. Dushman ko ajey banne dena moorkhta hoti.", card: ["MAAYA KA CHHAL", "AJEY NA BANE"] },
    b: { label: "GALAT", hi: "दूसरा पक्ष: पूजा में बैठे व्यक्ति का यज्ञ तोड़ना, और अपने ही घर का राज़ विभीषण से जानना। मेघनाद ने यही ताना मारा।", en: "Doosra paksh: pooja mein baithe ka yagya todna, aur ghar ka raaz Vibhishan se. Meghnad ne yahi taana maara.", card: ["POOJA PE HAMLA", "GHAR KA BHEDI"] },
    ask: "MEGHNAD KA YAGYA?", askHi: "मेघनाद का यज्ञ तोड़ना, A, सही था, या B, ग़लत?",
    left: LAKSHMAN, right: { ...RAKSHAS, item: "bow" }, leftName: "LAKSHMAN", rightName: "MEGHNAD",
    title: "Meghnad ka yagya todna — dharm-yuddh tha?", sources: "Valmiki Ramayan: Yuddha Kand 80–91"
  },
  // 29. Sources: Sabha Parva 43-51 (Duryodhana's grievance, threatens to give up his life; Dhritarashtra permits the dice), Udyoga Parva 33-40 (Vidura Niti).
  {
    h1: "ASLI DOSHI", h2: "DHRITARASHTRA?", hookHi: "महाभारत का असली दोषी कौन? दुर्योधन, या उसका पिता धृतराष्ट्र?", hookEn: "Mahabharat ka asli doshi kaun? Duryodhan, ya uska pita Dhritarashtra?",
    ctxHi: "विदुर ने बार बार धृतराष्ट्र को चेताया, दुर्योधन को रोको। धृतराष्ट्र हर बार सुनते, फिर बेटे की बात मान लेते।", ctxEn: "Vidur ne baar baar chetaya: Duryodhan ko roko. Dhritarashtra sunte, phir bete ki baat maan lete.", c1: "VIDUR KI", c2: "CHETAVANI",
    a: { label: "DHRITARASHTRA", hi: "पहला पक्ष: राजा वही थे। जुआ उन्हीं की अनुमति से हुआ, और चीरहरण के समय वो चुप रहे। पुत्र मोह ने उन्हें सच से भी अंधा कर दिया।", en: "Pehla paksh: raja wahi the. Jua unki anumati se hua, cheerharan pe chup rahe. Putra moh ne sach se andha kiya.", card: ["RAJA WAHI THE", "PUTRA MOH"] },
    b: { label: "DURYODHAN", hi: "दूसरा पक्ष: फ़ैसले दुर्योधन, शकुनि और कर्ण लेते थे। पिता रोकते, तो दुर्योधन जान देने की बात करने लगता था।", en: "Doosra paksh: faisle Duryodhan, Shakuni aur Karna lete the. Pita rokte, to Duryodhan jaan dene ki baat karta.", card: ["FAISLE BETE KE", "MAJBOOR PITA"] },
    ask: "ASLI DOSHI KAUN?", askHi: "महाभारत का असली दोषी, A, धृतराष्ट्र, या B, दुर्योधन?",
    left: DHRITARASHTRA, right: DURYODHAN, leftName: "DHRITARASHTRA", rightName: "DURYODHAN",
    title: "Mahabharat ka asli doshi — Dhritarashtra ya Duryodhan?", sources: "Mahabharat: Sabha Parva 43–51, Udyoga Parva 33–40 (Vidur Niti)"
  },
  // 30. Sources: Valmiki Ramayana Kishkindha Kanda 26-35 (the monsoon wait, Hanuman reminds Sugriva, Lakshmana's anger, the search parties).
  {
    h1: "SUGREEV:", h2: "DOST YA SWARTHI?", hookHi: "राज्य मिलते ही सुग्रीव राम से किया वादा भूल गए। दोस्त थे, या स्वार्थी?", hookEn: "Rajya milte hi Sugreev Ram se kiya vaada bhool gaye. Dost the, ya swarthi?",
    ctxHi: "बाली के बाद सुग्रीव राजा बने। बारिश के चार महीने बीत गए, पर सीता की खोज शुरू नहीं हुई। लक्ष्मण क्रोध में किष्किंधा पहुँचे।", ctxEn: "Bali ke baad Sugreev raja bane. Baarish ke chaar mahine beet gaye, Sita ki khoj shuru nahi hui. Lakshman krodh mein Kishkindha pahunche.", c1: "VAADA YAAD", c2: "HAI?",
    a: { label: "DOST", hi: "पहला पक्ष: बारिश में खोज असंभव थी, ये राम ने ख़ुद माना था। और फिर सुग्रीव ने पूरा वानर दल खोज में लगाया, हनुमान को भी।", en: "Pehla paksh: baarish mein khoj asambhav thi, Ram ne khud maana. Phir Sugreev ne poora vanar dal lagaya.", card: ["BAARISH KA SAMAY", "VANAR SENA DI"] },
    b: { label: "SWARTHI", hi: "दूसरा पक्ष: अपना काम होते ही वो सुख में डूब गए। हनुमान के याद दिलाने और लक्ष्मण के क्रोध के बाद ही जागे।", en: "Doosra paksh: apna kaam hote hi sukh mein doob gaye. Hanuman aur Lakshman ke baad hi jaage.", card: ["SUKH MEIN DOOBE", "LAKSHMAN KA KRODH"] },
    ask: "SUGREEV?", askHi: "सुग्रीव, A, सच्चे दोस्त, या B, स्वार्थी?",
    left: { ...VANAR, robe: "#A0522D" }, right: LAKSHMAN, leftName: "SUGREEV", rightName: "LAKSHMAN",
    title: "Sugreev — sachcha dost ya swarthi?", sources: "Valmiki Ramayan: Kishkindha Kand 26–35"
  },
  // 31. Sources: Bhishma Parva 55 and 102 (critical ed.; Krishna rushes at Bhishma, Bhishma welcomes him, Arjuna stops him). The 'Bhishma's vow to make Krishna take up arms' reading is folk tradition.
  {
    h1: "KRISHNA NE", h2: "VACHAN TODA?", hookHi: "कृष्ण ने कहा था, युद्ध में हथियार नहीं उठाऊँगा। फिर भीष्म की ओर चक्र लेकर क्यों दौड़े?", hookEn: "Krishna ne kaha tha, yuddh mein hathiyaar nahi uthaunga. Phir Bhishma ki or chakra lekar kyun daude?",
    ctxHi: "भीष्म पांडव सेना का संहार कर रहे थे, और अर्जुन पूरे मन से नहीं लड़ रहे थे। कृष्ण रथ से कूद पड़े।", ctxEn: "Bhishma Pandav sena ka sanhaar kar rahe the, Arjun poore mann se nahi lad rahe the. Krishna rath se kood pade.", c1: "RATH SE KOODE,", c2: "CHAKRA HAATH",
    a: { label: "SAHI", hi: "पहला पक्ष: अर्जुन को जगाना था। भीष्म ख़ुद बोले, आइए प्रभु। अर्जुन ने कृष्ण को रोका, और पूरे बल से लड़ने का वचन दिया।", en: "Pehla paksh: Arjun ko jagana tha. Bhishma khud bole: aaiye Prabhu. Arjun ne roka aur poore bal se ladne ka vachan diya.", card: ["ARJUN JAAGA", "BHISHMA KA SWAGAT"] },
    b: { label: "VACHAN BHANG", hi: "दूसरा पक्ष: वचन तो वचन है। परंपरा कहती है, कृष्ण ने भक्त भीष्म का प्रण रखने के लिए अपना वचन तोड़ा, पर नियम सबके लिए एक होना चाहिए।", en: "Doosra paksh: vachan to vachan hai. Parampara kehti hai bhakt ka pran rakhne ke liye toda, par niyam sabke liye ek.", card: ["VACHAN TOOTA", "NIYAM EK HO"] },
    ask: "KRISHNA KA CHAKRA?", askHi: "कृष्ण का चक्र उठाना, A, सही था, या B, वचन भंग?",
    left: KRISHNA, right: BHISHMA, leftName: "KRISHNA", rightName: "BHISHMA",
    title: "Krishna ne vachan todkar chakra kyun uthaya?", sources: "Mahabharat: Bhishma Parva 55, 102 (Bhishma ke pran wali baat lok parampara)"
  },
  // 32. Sources: Adi Parva 96 (Bhishma carries off the Kashi princesses), Udyoga Parva Ambopakhyana 170-175 (Amba, Shalva's refusal, Bhishma's vow).
  {
    h1: "AMBA KE SAATH", h2: "ANYAY?", hookHi: "भीष्म ने काशी की तीन राजकुमारियों का हरण किया। अंबा का जीवन किसने बर्बाद किया?", hookEn: "Bhishma ne Kashi ki teen rajkumariyon ka haran kiya. Amba ka jeevan kisne barbaad kiya?",
    ctxHi: "अंबा राजा शाल्व से प्रेम करती थीं। भीष्म ने उन्हें जाने दिया, पर शाल्व ने अपनाने से मना कर दिया।", ctxEn: "Amba Raja Shalva se prem karti thin. Bhishma ne unhe jaane diya, par Shalva ne apnane se mana kar diya.", c1: "NA SHALVA,", c2: "NA BHISHMA",
    a: { label: "BHISHMA", hi: "पहला पक्ष: हरण भीष्म ने किया था। अंबा ने न्याय माँगा, तो उन्होंने अपने प्रण का हवाला देकर विवाह से मना कर दिया।", en: "Pehla paksh: haran Bhishma ne kiya tha. Amba ne nyay maanga, to pran ka hawala dekar mana kar diya.", card: ["HARAN KIYA", "PRAN KA HAWALA"] },
    b: { label: "SHALVA", hi: "दूसरा पक्ष: भीष्म ने सच जानते ही अंबा को सम्मान से भेज दिया था। ठुकराया तो शाल्व ने, जिससे वो प्रेम करती थीं।", en: "Doosra paksh: Bhishma ne sach jaante hi Amba ko samman se bhej diya. Thukraya Shalva ne.", card: ["SAMMAN SE BHEJA", "SHALVA NE THUKRAYA"] },
    ask: "AMBA KA DOSHI?", askHi: "अंबा के दुख का दोषी, A, भीष्म, या B, शाल्व?",
    left: { robe: "#8A2A4A", head: "bun", item: "abhaya", sash: "#F6B93B" }, right: BHISHMA, leftName: "AMBA", rightName: "BHISHMA",
    title: "Amba ke saath anyay — Bhishma ya Shalva?", sources: "Mahabharat: Adi Parva 96, Udyoga Parva 170–175 (Ambopakhyan)"
  },
  // 33. Sources: Bhagavad Gita 1-2 (Mahabharata Bhishma Parva 23-24): Arjuna lays down the bow; Krishna's reply.
  {
    h1: "ARJUN NE", h2: "DHANUSH RAKHA", hookHi: "कुरुक्षेत्र में अर्जुन ने धनुष रख दिया। अपनों से न लड़ने का उसका सवाल ग़लत था?", hookEn: "Kurukshetra mein Arjun ne dhanush rakh diya. Apnon se na ladne ka uska sawaal galat tha?",
    ctxHi: "दोनों सेनाओं के बीच अर्जुन ने गुरु, दादा और भाई देखे। बोले, ऐसे राज्य से भीख माँगना अच्छा।", ctxEn: "Dono senaon ke beech Arjun ne guru, dada aur bhai dekhe. Bole: aise rajya se bheekh maangna achha.", c1: "APNE HI", c2: "SAAMNE HAIN",
    a: { label: "DAYA THI", hi: "पहला पक्ष: अपनों के ख़ून से मिला राज्य किस काम का? कुल नाश से धर्म और परिवार दोनों टूटते हैं। ये दया थी, कमज़ोरी नहीं।", en: "Pehla paksh: apnon ke khoon se mila rajya kis kaam ka? Kul naash se dharm aur parivaar tootte hain. Ye daya thi.", card: ["KUL KA NAASH", "DAYA, DARR NAHI"] },
    b: { label: "MOH THA", hi: "दूसरा पक्ष: कृष्ण ने कहा, अधर्म के सामने कर्तव्य से हटना मोह है। फल की चिंता छोड़ो, धर्म के लिए लड़ो। यहीं से गीता शुरू हुई।", en: "Doosra paksh: Krishna ne kaha, adharm ke saamne kartavya chhodna moh hai. Dharm ke liye lado. Yahin se Gita shuru hui.", card: ["KARTAVYA PEHLE", "GITA KA UPDESH"] },
    ask: "ARJUN KA SAWAAL?", askHi: "अर्जुन का धनुष रखना, A, दया थी, या B, मोह था?",
    left: ARJUN, right: KRISHNA, leftName: "ARJUN", rightName: "KRISHNA",
    title: "Arjun ne Kurukshetra mein dhanush kyun rakha?", sources: "Bhagavad Gita 1–2 (Mahabharat: Bhishma Parva 23–24)"
  },
  // 34. Sources: Valmiki Ramayana Uttara Kanda 43-48 (Rama hears the gossip, sends Sita to the forest), 91 (golden image of Sita at the Ashvamedha). Many scholars treat the Uttara Kanda as a later addition.
  {
    h1: "SITA KA", h2: "TYAAG", hookHi: "प्रजा की बातों पर राम ने गर्भवती सीता को वन भेज दिया। राजा सही थे, या पति ग़लत?", hookEn: "Praja ki baaton pe Ram ne garbhvati Sita ko van bhej diya. Raja sahi the, ya pati galat?",
    ctxHi: "उत्तरकांड के अनुसार, प्रजा में सीता पर बातें होने लगीं। राम ने लक्ष्मण से उन्हें वन छोड़ आने को कहा।", ctxEn: "Uttarkand ke anusaar, praja mein Sita pe baatein hone lagin. Ram ne Lakshman se unhe van chhod aane ko kaha.", c1: "PRAJA KI", c2: "BAATEIN",
    a: { label: "RAJ-DHARM", hi: "पहला पक्ष: राजा का पहला धर्म प्रजा का भरोसा है। राम ने अपना सुख छोड़ा, दूसरा विवाह नहीं किया, और यज्ञ में सोने की सीता रखी।", en: "Pehla paksh: raja ka pehla dharm praja ka bharosa. Ram ne apna sukh chhoda, doosra vivah nahi kiya.", card: ["PRAJA KA BHAROSA", "DOOSRA VIVAH NAHI"] },
    b: { label: "ANYAY", hi: "दूसरा पक्ष: सीता अग्नि परीक्षा दे चुकी थीं, और गर्भवती थीं। अफ़वाह पर एक निर्दोष पत्नी को बिना बताए वन भेजना अन्याय है।", en: "Doosra paksh: Sita agnipareeksha de chuki thin, garbhvati thin. Afwaah pe bina bataye van bhejna anyay hai.", card: ["GARBHVATI SITA", "BINA BATAYE"] },
    ask: "SITA KA TYAAG?", askHi: "सीता का त्याग, A, राजधर्म, या B, अन्याय?",
    left: RAM, right: SITA, leftName: "RAM", rightName: "SITA",
    title: "Ram ne Sita ko van kyun bheja?", sources: "Valmiki Ramayan: Uttar Kand 43–48, 91 (kai vidwan Uttar Kand ko baad ka jod maante hain)"
  },
  // 35. Sources: Sabha Parva 13-22 (Jarasandha holds 86 kings for sacrifice; Krishna, Bhima and Arjuna come as snataka brahmins; the duel with Bhima).
  {
    h1: "JARASANDH:", h2: "CHHAL SE VADH?", hookHi: "कृष्ण, भीम और अर्जुन ब्राह्मण के वेश में जरासंध के महल गए। ये छल था?", hookEn: "Krishna, Bheem aur Arjun brahman ke vesh mein Jarasandh ke mahal gaye. Ye chhal tha?",
    ctxHi: "जरासंध ने छियासी राजाओं को बलि के लिए बंदी बनाया था। कृष्ण ने उसे सेना से नहीं, द्वंद्व से हराने की योजना बनाई।", ctxEn: "Jarasandh ne 86 rajaon ko bali ke liye bandi banaya tha. Krishna ne sena nahi, dwandv ki yojana banayi.", c1: "86 RAJA", c2: "BANDI",
    a: { label: "SAHI", hi: "पहला पक्ष: बेगुनाह राजाओं की जान बचानी थी। सेना से युद्ध में हज़ारों मरते। और द्वंद्व के लिए भीम को जरासंध ने ख़ुद चुना।", en: "Pehla paksh: begunah rajaon ki jaan bachani thi. Sena se hazaaron marte. Bheem ko Jarasandh ne khud chuna.", card: ["RAJA CHHUDAYE", "KAM KHOON"] },
    b: { label: "CHHAL", hi: "दूसरा पक्ष: ब्राह्मण का वेश धरकर किसी के घर में घुसना छल है। जरासंध ने उनका आदर से स्वागत किया था।", en: "Doosra paksh: brahman ka vesh dharkar ghar mein ghusna chhal hai. Jarasandh ne aadar se swagat kiya tha.", card: ["NAKLI VESH", "MEHMAAN BANKAR"] },
    ask: "JARASANDH VADH?", askHi: "जरासंध वध का तरीक़ा, A, सही, या B, छल?",
    left: BHEEM, right: { ...KING, robe: "#2A2A3A", item: "sword" }, leftName: "BHEEM", rightName: "JARASANDH",
    title: "Jarasandh vadh — sahi tareeka ya chhal?", sources: "Mahabharat: Sabha Parva 13–22"
  },
  // 36. Sources: Udyoga Parva 128-129 (Duryodhana plots to seize Krishna the envoy), Stri Parva 25 (Gandhari curses Krishna; he accepts).
  {
    h1: "GANDHARI KA", h2: "SHAAP", hookHi: "गांधारी ने कृष्ण को शाप दिया, तुम्हारा वंश भी ऐसे ही नष्ट होगा। सही था?", hookEn: "Gandhari ne Krishna ko shaap diya: tumhara vansh bhi aise hi nasht hoga. Sahi tha?",
    ctxHi: "युद्ध के बाद सौ बेटों के शव देखकर गांधारी ने कहा, कृष्ण, तुम चाहते तो युद्ध रोक सकते थे।", ctxEn: "Yuddh ke baad sau beton ke shav dekhkar Gandhari ne kaha: Krishna, tum chahte to yuddh rok sakte the.", c1: "SAU BETE", c2: "GAYE",
    a: { label: "SAHI", hi: "पहला पक्ष: एक माँ का दुख था। कृष्ण समर्थ थे, और उन्होंने युद्ध होने दिया। गांधारी का सवाल उनकी जगह से सच्चा था।", en: "Pehla paksh: ek maa ka dukh tha. Krishna samarth the, yuddh hone diya. Gandhari ka sawaal sachcha tha.", card: ["MAA KA DUKH", "ROK SAKTE THE"] },
    b: { label: "GALAT", hi: "दूसरा पक्ष: कृष्ण शांति दूत बनकर आख़िरी कोशिश कर चुके थे, पर दुर्योधन ने उन्हें ही बंदी बनाना चाहा। दोष बेटे का था। कृष्ण ने शाप शांति से स्वीकार किया।", en: "Doosra paksh: Krishna shanti doot bane the, Duryodhan ne unhe hi bandi banana chaha. Dosh bete ka tha.", card: ["SHANTI DOOT", "DOSH BETE KA"] },
    ask: "GANDHARI KA SHAAP?", askHi: "गांधारी का शाप, A, सही था, या B, ग़लत?",
    left: GANDHARI, right: KRISHNA, leftName: "GANDHARI", rightName: "KRISHNA",
    title: "Gandhari ne Krishna ko shaap kyun diya?", sources: "Mahabharat: Udyoga Parva 128–129, Stri Parva 25"
  },
  // 37. Sources: Drona Parva, Ghatotkacha-vadha upaparva (night battle; Karna spends Indra's Shakti on Ghatotkacha; Krishna rejoices; Bhima grieves).
  {
    h1: "GHATOTKACH KA", h2: "BALIDAAN", hookHi: "घटोत्कच की मौत पर कृष्ण ख़ुश हुए। एक योद्धा का बलिदान, या रणनीति?", hookEn: "Ghatotkach ki maut pe Krishna khush hue. Ek yoddha ka balidaan, ya ranneeti?",
    ctxHi: "रात के युद्ध में घटोत्कच कौरव सेना को कुचल रहा था। कर्ण को इंद्र की शक्ति चलानी पड़ी, जो अर्जुन के लिए बचाई थी।", ctxEn: "Raat ke yuddh mein Ghatotkach Kaurav sena ko kuchal raha tha. Karna ko Indra ki shakti chalani padi, jo Arjun ke liye bachayi thi.", c1: "ARJUN KI", c2: "SHAKTI GAYI",
    a: { label: "RANNEETI", hi: "पहला पक्ष: वो शक्ति अर्जुन की मौत थी। घटोत्कच ने अपने बलिदान से अर्जुन और पांडवों की जीत बचाई। कृष्ण की ख़ुशी उसी की थी।", en: "Pehla paksh: wo shakti Arjun ki maut thi. Ghatotkach ne balidaan se Arjun ko bachaya. Krishna ki khushi usi ki thi.", card: ["ARJUN BACHA", "BADA BALIDAAN"] },
    b: { label: "KATHOR", hi: "दूसरा पक्ष: भीम का बेटा, अपना ही परिवार। उसकी मौत पर ख़ुश होना कठोर था, जब पिता भीम रो रहे थे।", en: "Doosra paksh: Bheem ka beta, apna parivaar. Uski maut pe khush hona kathor tha, jab Bheem ro rahe the.", card: ["BHEEM KA BETA", "KHUSHI KYUN?"] },
    ask: "GHATOTKACH KI MAUT?", askHi: "घटोत्कच पर कृष्ण की ख़ुशी, A, रणनीति, या B, कठोर?",
    left: { ...RAKSHAS, robe: "#4A2A1A", item: "sword" }, right: KRISHNA, leftName: "GHATOTKACH", rightName: "KRISHNA",
    title: "Ghatotkach ki maut pe Krishna khush kyun hue?", sources: "Mahabharat: Drona Parva, Ghatotkach-vadh Upaparva"
  },
  // 38. Sources: Vana Parva 115-117 (Kartavirya's sons kill Jamadagni; Parashurama clears the earth of kshatriyas 21 times), Shanti Parva 49.
  {
    h1: "PARSHURAM KA", h2: "KRODH", hookHi: "परशुराम ने इक्कीस बार धरती को क्षत्रियों से ख़ाली किया। ये न्याय था, या बदला?", hookEn: "Parshuram ne ikkees baar dharti ko kshatriyon se khaali kiya. Ye nyay tha, ya badla?",
    ctxHi: "राजा कार्तवीर्य ने ऋषि जमदग्नि के आश्रम से बछड़ा छीना। फिर उसके बेटों ने जमदग्नि को मार डाला।", ctxEn: "Raja Kartavirya ne rishi Jamadagni ke ashram se bachhda chheena. Phir uske beton ne Jamadagni ko maar dala.", c1: "PITA KA", c2: "VADH",
    a: { label: "NYAY", hi: "पहला पक्ष: राजा रक्षा की जगह लूट रहे थे। परशुराम ने अत्याचारी शासकों को ख़त्म किया, और जीती धरती दान कर दी।", en: "Pehla paksh: raja raksha ki jagah loot rahe the. Parshuram ne atyachaari khatam kiye, aur dharti daan kar di.", card: ["ATYACHAARI RAJA", "DHARTI DAAN"] },
    b: { label: "BADLA", hi: "दूसरा पक्ष: दोषी कुछ थे, पर सज़ा पूरी पीढ़ियों को मिली। पिता के ख़ून का बदला, न्याय की हद से आगे निकल गया।", en: "Doosra paksh: doshi kuch the, saza poori peedhiyon ko mili. Badla nyay ki hadd se aage nikal gaya.", card: ["21 BAAR", "POORI PEEDHI"] },
    ask: "PARSHURAM?", askHi: "परशुराम का क्रोध, A, न्याय, या B, बदला?",
    left: PARSHURAM, right: KING, leftName: "PARSHURAM", rightName: "KARTAVIRYA",
    title: "Parshuram ka krodh — nyay ya badla?", sources: "Mahabharat: Vana Parva 115–117, Shanti Parva 49"
  },
  // 39. Sources: Adi Parva swayamvara (Draupadi refuses the 'suta' in some recensions, not in the critical edition), Sabha Parva 61 (Karna's words), Udyoga Parva 139 (Karna's regret to Krishna).
  {
    h1: "KARNA AUR", h2: "DRAUPADI", hookHi: "चीरहरण के समय कर्ण ने द्रौपदी का अपमान किया। क्या उसका ग़ुस्सा समझ में आता है?", hookEn: "Cheerharan ke samay Karna ne Draupadi ka apmaan kiya. Kya uska gussa samajh mein aata hai?",
    ctxHi: "कुछ संस्करणों में स्वयंवर में द्रौपदी ने कर्ण को सूत पुत्र कहकर रोका। जुए की सभा में कर्ण ने भी कठोर शब्द कहे।", ctxEn: "Kuch sanskaranon mein swayamvar mein Draupadi ne Karna ko soot-putra kehkar roka. Jue ki sabha mein Karna ne bhi kathor shabd kahe.", c1: "SWAYAMVAR KA", c2: "APMAAN?",
    a: { label: "SAMAJH AATA", hi: "पहला पक्ष: जन्म के नाम पर उसने बार बार अपमान झेला। स्वयंवर की चोट ने उसके मन में ग़ुस्सा भर दिया था।", en: "Pehla paksh: janam ke naam pe baar baar apmaan jhela. Swayamvar ki chot ne gussa bhar diya tha.", card: ["JANAM KA TAANA", "PURANI CHOT"] },
    b: { label: "MAAFI NAHI", hi: "दूसरा पक्ष: किसी भी ग़ुस्से से एक स्त्री का भरी सभा में अपमान सही नहीं होता। बाद में ख़ुद कर्ण ने कृष्ण से इस पर पछतावा जताया।", en: "Doosra paksh: kisi gusse se ek stri ka bhari sabha mein apmaan sahi nahi. Baad mein Karna ne khud pachhtava jataya.", card: ["STRI KA APMAAN", "KARNA PACHHTAYA"] },
    ask: "KARNA KA GUSSA?", askHi: "कर्ण का ग़ुस्सा, A, समझ में आता है, या B, माफ़ी नहीं?",
    left: KARNA, right: DRAUPADI, leftName: "KARNA", rightName: "DRAUPADI",
    title: "Karna ne Draupadi ka apmaan kyun kiya?", sources: "Mahabharat: Adi Parva (swayamvar, kuch sanskaran), Sabha Parva 61, Udyoga Parva 139"
  },
  // 40. Sources: Vana Parva 297 (the Yaksha's questions; Yudhishthira chooses Nakula so that a son of Madri also lives).
  {
    h1: "YAKSHA PRASHN:", h2: "NAKUL KYUN?", hookHi: "यक्ष ने एक भाई को जीवित करने को कहा। युधिष्ठिर ने भीम या अर्जुन की जगह नकुल को क्यों चुना?", hookEn: "Yaksha ne ek bhai ko zinda karne ko kaha. Yudhishthir ne Bheem ya Arjun ki jagah Nakul ko kyun chuna?",
    ctxHi: "सरोवर का पानी पीकर चारों भाई मरे पड़े थे। युधिष्ठिर ने यक्ष के सब सवालों के जवाब दिए, और फिर ये कठिन चुनाव आया।", ctxEn: "Sarovar ka paani peekar chaaron bhai mare pade the. Yudhishthir ne sab jawab diye, phir ye kathin chunaav aaya.", c1: "EK BHAI", c2: "ZINDA HOGA",
    a: { label: "SAHI CHUNAAV", hi: "पहला पक्ष: युधिष्ठिर बोले, कुंती का एक बेटा मैं जीवित हूँ, तो माद्री का भी एक बेटा जिए। यक्ष ने ख़ुश होकर सबको जीवित किया।", en: "Pehla paksh: Kunti ka ek beta main zinda hoon, to Madri ka bhi ek jiye. Yaksha ne khush hokar sabko zinda kiya.", card: ["DONO MAA BARABAR", "SAB ZINDA HUE"] },
    b: { label: "JOKHIM THA", hi: "दूसरा पक्ष: वन में दुश्मनों के बीच, आगे युद्ध था। भीम और अर्जुन के बिना राज्य वापस पाना मुश्किल था। राजा को व्यावहारिक होना चाहिए।", en: "Doosra paksh: van mein dushmanon ke beech, aage yuddh tha. Bheem-Arjun ke bina rajya paana mushkil tha.", card: ["YUDDH SAAMNE", "TAAQAT ZAROORI"] },
    ask: "NAKUL KA CHUNAAV?", askHi: "नकुल को चुनना, A, सही चुनाव, या B, जोखिम?",
    left: YUDHISHTHIR, right: { robe: "#3A8A6A", head: "crown", item: "sword" }, leftName: "YUDHISHTHIR", rightName: "NAKUL",
    title: "Yaksha prashn — Yudhishthir ne Nakul ko kyun chuna?", sources: "Mahabharat: Vana Parva 297"
  },
  // 41. Sources: Drona Parva 161-169 (Drona kills Drupada; lays down arms; Dhrishtadyumna beheads him; Arjuna condemns it; Satyaki's quarrel).
  {
    h1: "DRONA KA", h2: "VADH", hookHi: "द्रोण ने हथियार रखकर ध्यान लगाया, तभी धृष्टद्युम्न ने उनका सिर काट दिया। ये धर्म था?", hookEn: "Drona ne hathiyaar rakhkar dhyaan lagaya, tabhi Dhrishtadyumna ne unka sir kaat diya. Ye dharm tha?",
    ctxHi: "अश्वत्थामा की मौत की ख़बर सुनकर द्रोण ने धनुष रख दिया। अर्जुन चिल्लाए, उन्हें जीवित लाओ, पर देर हो चुकी थी।", ctxEn: "Ashwatthama ki maut ki khabar sunkar Drona ne dhanush rakh diya. Arjun chillaye, zinda lao, par der ho chuki thi.", c1: "NIHATTHE", c2: "GURU",
    a: { label: "SAHI BADLA", hi: "पहला पक्ष: धृष्टद्युम्न का जन्म ही द्रोण वध के लिए हुआ था। उसी दिन द्रोण ने उसके पिता द्रुपद को मारा था।", en: "Pehla paksh: Dhrishtadyumna ka janam hi Drona vadh ke liye hua tha. Usi din Drona ne uske pita Drupad ko maara tha.", card: ["JANAM KA MAKSAD", "PITA DRUPAD GAYE"] },
    b: { label: "ADHARM", hi: "दूसरा पक्ष: ध्यान में बैठे, निहत्थे गुरु को मारना। अर्जुन ने भी इसे पाप कहा, और सात्यकि उससे लड़ने को खड़े हो गए।", en: "Doosra paksh: dhyaan mein baithe nihatthe guru ko maarna. Arjun ne bhi paap kaha, Satyaki ladne khade ho gaye.", card: ["DHYAAN MEIN GURU", "ARJUN NE KAHA PAAP"] },
    ask: "DRONA VADH?", askHi: "द्रोण का वध, A, सही बदला, या B, अधर्म?",
    left: { robe: "#B83A2A", head: "crown", item: "sword", sash: "#F6B93B" }, right: DRONA, leftName: "DHRISHTADYUMNA", rightName: "DRONA",
    title: "Nihatthe Drona ka vadh — dharm ya adharm?", sources: "Mahabharat: Drona Parva 161–169"
  },
  // 42. Sources: Virata Parva 47 (Duryodhana claims Arjuna was recognised early; Bhishma's count says 13 years were complete), Udyoga Parva 31 (five villages), 125-127 (Duryodhana's refusal).
  {
    h1: "SUI KI NOK", h2: "BHI NAHI!", hookHi: "दुर्योधन ने कहा, सुई की नोक जितनी ज़मीन भी नहीं दूँगा। क्या उसका भी कोई पक्ष था?", hookEn: "Duryodhan ne kaha: sui ki nok jitni zameen bhi nahi doonga. Kya uska bhi koi paksh tha?",
    ctxHi: "तेरह साल का वनवास पूरा हुआ। युधिष्ठिर ने सिर्फ़ पाँच गाँव माँगे। दुर्योधन ने वो भी ठुकरा दिए।", ctxEn: "Terah saal ka vanvaas poora hua. Yudhishthir ne sirf paanch gaon maange. Duryodhan ne wo bhi thukra diye.", c1: "SIRF PAANCH", c2: "GAON",
    a: { label: "DURYODHAN", hi: "पहला पक्ष: दुर्योधन का तर्क था, राजा धृतराष्ट्र हैं, तो राज उनके बेटे का। और अज्ञातवास में अर्जुन पहचाने गए, तो शर्त टूटी।", en: "Pehla paksh: Duryodhan ka tark: raja Dhritarashtra hain, raj unke bete ka. Aur agyaatvaas mein Arjun pehchaane gaye.", card: ["PITA KA RAJ", "SHART TOOTI?"] },
    b: { label: "PANDAV", hi: "दूसरा पक्ष: भीष्म ने गिनकर बताया, तेरह साल पूरे हो चुके थे। शर्त पूरी होने के बाद पाँच गाँव भी न देना, युद्ध को बुलाना था।", en: "Doosra paksh: Bhishma ne ginkar bataya, terah saal poore ho chuke the. Paanch gaon bhi na dena yuddh ko bulana tha.", card: ["13 SAAL POORE", "5 GAON BHI NAHI"] },
    ask: "RAJYA KISKA?", askHi: "हस्तिनापुर पर हक़, A, दुर्योधन का, या B, पांडवों का?",
    left: DURYODHAN, right: YUDHISHTHIR, leftName: "DURYODHAN", rightName: "YUDHISHTHIR",
    title: "Sui ki nok bhi nahi — kya Duryodhan ka bhi paksh tha?", sources: "Mahabharat: Virata Parva 47, Udyoga Parva 31, 125–127"
  },
  // 43. Sources: Karna Parva 90-91 (Karna's wheel sinks; he appeals to dharma; Krishna recalls Draupadi and Abhimanyu; Arjuna shoots).
  {
    h1: "KARNA VADH:", h2: "DHARM YA CHHAL?", hookHi: "कर्ण के रथ का पहिया ज़मीन में धँसा था, और तभी अर्जुन ने बाण चलाया। ये धर्म था?", hookEn: "Karna ke rath ka pahiya zameen mein dhansa tha, aur tabhi Arjun ne baan chalaya. Ye dharm tha?",
    ctxHi: "कर्ण ने कहा, धर्म-युद्ध में रथहीन पर वार नहीं होता। कृष्ण ने पूछा, तब धर्म कहाँ था, जब अभिमन्यु को घेरकर मारा?", ctxEn: "Karna ne kaha, rath-heen pe vaar nahi hota. Krishna ne poocha: tab dharm kahan tha, jab Abhimanyu ko gherkar maara?", c1: "PAHIYA", c2: "DHANSA",
    a: { label: "DHARM", hi: "पहला पक्ष: कर्ण ख़ुद चीरहरण की सभा और अभिमन्यु के घेराव में शामिल था। जो ख़ुद नियम तोड़े, वो नियम की दुहाई नहीं दे सकता।", en: "Pehla paksh: Karna khud cheerharan aur Abhimanyu ke gheraav mein shaamil tha. Jo niyam tode, wo duhaai nahi de sakta.", card: ["ABHIMANYU YAAD", "CHEERHARAN YAAD"] },
    b: { label: "CHHAL", hi: "दूसरा पक्ष: दूसरे की ग़लती से हमारा अधर्म सही नहीं बनता। मुसीबत में फँसे योद्धा को मारना, अर्जुन की जीत पर दाग़ है।", en: "Doosra paksh: doosre ki galti se hamara adharm sahi nahi banta. Fanse yoddha ko maarna jeet pe daag hai.", card: ["FANSA YODDHA", "JEET PE DAAG"] },
    ask: "KARNA KA VADH?", askHi: "कर्ण का वध, A, धर्म, या B, छल?",
    left: ARJUN, right: KARNA, leftName: "ARJUN", rightName: "KARNA",
    title: "Karna vadh — dharm tha ya chhal?", sources: "Mahabharat: Karna Parva 90–91"
  },
  // 44. Sources: Drona Parva, Jayadratha-vadha upaparva (Arjuna's vow; the Kauravas shield Jayadratha; the illusory sunset appears in some recensions).
  {
    h1: "JAYDRATH AUR", h2: "SURYAST", hookHi: "अर्जुन का प्रण था, सूर्यास्त से पहले जयद्रथ को मारूँगा, वरना अग्नि में जलूँगा। फिर क्या हुआ?", hookEn: "Arjun ka pran tha: suryast se pehle Jaydrath ko maarunga, warna agni mein jalunga. Phir kya hua?",
    ctxHi: "जयद्रथ ने अभिमन्यु को बचाने आए पांडवों को रोका था। अगले दिन कौरव पूरी सेना से उसे छुपाए रहे।", ctxEn: "Jaydrath ne Abhimanyu ko bachane aaye Pandavon ko roka tha. Agle din Kaurav poori sena se use chhupaye rahe.", c1: "SOORAJ DOOBNE", c2: "SE PEHLE",
    a: { label: "SAHI", hi: "पहला पक्ष: कई संस्करणों में कृष्ण ने माया से सूरज ढका, और जयद्रथ बाहर आया। अभिमन्यु के घेराव में उसकी भूमिका थी, तो छल का जवाब छल।", en: "Pehla paksh: kai sanskaranon mein Krishna ne maaya se sooraj dhaka, Jaydrath bahar aaya. Abhimanyu ka jawab.", card: ["ABHIMANYU KA BADLA", "PRAN BACHA"] },
    b: { label: "CHHAL", hi: "दूसरा पक्ष: पूरा दिन ईमानदारी से लड़ना ही प्रण की असली परीक्षा थी। नकली सूर्यास्त से युद्ध का नियम टूटा।", en: "Doosra paksh: poora din imaandari se ladna hi pran ki pariksha thi. Nakli suryast se yuddh ka niyam toota.", card: ["NAKLI SURYAST", "NIYAM TOOTA"] },
    ask: "JAYDRATH VADH?", askHi: "जयद्रथ वध का तरीक़ा, A, सही, या B, छल?",
    left: ARJUN, right: { ...KING, robe: "#5A4A2A", item: "sword" }, leftName: "ARJUN", rightName: "JAYDRATH",
    title: "Jaydrath vadh — maaya ka suryast sahi tha?", sources: "Mahabharat: Drona Parva, Jaydrath-vadh Upaparva (maaya-suryast kuch sanskaranon mein)"
  },
  // 45. Sources: Mahaprasthanika Parva 2 (Draupadi falls first; Bhima asks why; Yudhishthira walks on without looking back).
  {
    h1: "DRAUPADI GIRI,", h2: "MUDE NAHI", hookHi: "स्वर्ग की यात्रा में द्रौपदी गिर पड़ीं, और युधिष्ठिर ने मुड़कर भी नहीं देखा। क्यों?", hookEn: "Swarg ki yatra mein Draupadi gir padin, aur Yudhishthir ne mudkar bhi nahi dekha. Kyun?",
    ctxHi: "पांडव हिमालय की ओर चले। सबसे पहले द्रौपदी गिरीं। भीम ने पूछा, इनका क्या दोष था?", ctxEn: "Pandav Himalaya ki or chale. Sabse pehle Draupadi girin. Bheem ne poocha: inka kya dosh tha?", c1: "PEHLE GIRI", c2: "DRAUPADI",
    a: { label: "VAIRAGYA", hi: "पहला पक्ष: ये संन्यास की यात्रा थी, मोह छोड़ने की। युधिष्ठिर बोले, उन्होंने अर्जुन से ज़्यादा प्रेम किया। वैराग्य में पीछे नहीं देखते।", en: "Pehla paksh: ye sanyaas ki yatra thi, moh chhodne ki. Yudhishthir bole, unhone Arjun se zyada prem kiya.", card: ["SANYAAS YATRA", "MOH CHHODA"] },
    b: { label: "KATHORTA", hi: "दूसरा पक्ष: जिस पत्नी ने वनवास, अपमान और युद्ध सब सहा, उसे गिरता छोड़ देना। ये वैराग्य नहीं, कठोरता लगती है।", en: "Doosra paksh: jis patni ne vanvaas, apmaan aur yuddh saha, use girta chhod dena. Ye kathorta lagti hai.", card: ["SAB SAHA THA", "AKELI CHHODI"] },
    ask: "YUDHISHTHIR MUDE NAHI?", askHi: "युधिष्ठिर का न मुड़ना, A, वैराग्य, या B, कठोरता?",
    left: YUDHISHTHIR, right: DRAUPADI, leftName: "YUDHISHTHIR", rightName: "DRAUPADI",
    title: "Draupadi giri, Yudhishthir mude kyun nahi?", sources: "Mahabharat: Mahaprasthanik Parva 2"
  }
];

const PAL = { paper: "#F5EEDF", ink: "#1C1A17", accent: "#F0533F", accent2: "#F6B93B", accent3: "#5BD17A" };
const SKIES: [string, string][] = [["#1E1A3A", "#4A2A4A"], ["#2A1440", "#6B3A2A"], ["#14121E", "#3A3046"], ["#1B2233", "#3A4A5E"]];

export const DHARM_SANKAT_HANDLE = "@EpicBharatSaga";
export const DHARM_SANKAT_CTA_VOICE = "अपनी राय कमेंट में लिखो, A या B! और रोज़ नए सवाल के लिए फॉलो करो।";
export const dharmSankatCount = () => QUESTIONS.length;

export function dharmSankatQuestion(n: number): Q {
  const q = QUESTIONS[Math.floor(n) - 1];
  if (!q) throw new Error(`Dharm Sankat #${n} is not written yet in content/dharm-sankat/questions.ts`);
  return q;
}

type Scene = Omit<StoryDioramaInput["scenes"][number], "fig">;

/** Post n -> a Short on the story-diorama engine with the shared AskOutro ending. */
export function dharmSankatForDay(n: number): StoryDiorama {
  const q = dharmSankatQuestion(n);
  const sky = SKIES[(n - 1) % SKIES.length]!;
  const duo = (at = 0.4) => [
    P("figure", 290, 1560, { depth: 1, at, enter: "slideRight", scale: 0.85, data: q.left }),
    P("figure", 790, 1560, { depth: 1, at: at + 0.2, enter: "slideLeft", scale: 0.85, flip: true, data: q.right })
  ];
  const names = [{ text: q.leftName, x: 290, y: 980, toX: 290, toY: 1120, at: 1 }, { text: q.rightName, x: 790, y: 980, toX: 790, toY: 1120, at: 1.3 }];
  const side = (s: Side, k: "A" | "B", fig: Record<string, unknown>, x: number): Scene => ({
    id: `side-${k.toLowerCase()}`, seconds: 8.5, location: `PAKSH ${k} · ${s.label}`, sky, particles: "embers", camera: "still",
    narration: s.hi, caption: s.en,
    headlines: [{ at: 0, lines: [{ text: `PAKSH ${k}:` }, { text: s.label, tone: k === "A" ? "accent2" : "accent3" }] }],
    layers: [
      P("figure", x, 1600, { depth: 1, at: 0.2, enter: "rise", scale: 0.8, data: { ...fig, halo: true } }),
      P("noteCard", x === 290 ? 720 : 340, 1060, { depth: 0.7, at: 0.8, enter: "drop", scale: 0.8, data: { title: `${k}: ${s.label}`, items: s.card } })
    ]
  });
  const scenes: Scene[] = [
    {
      id: "hook", seconds: 5, location: `DHARM SANKAT #${String(n).padStart(2, "0")}`, sky, particles: "stars",
      narration: q.hookHi, caption: q.hookEn,
      headlines: [{ at: 0, lines: [{ text: q.h1 }, { text: q.h2, tone: "accent2" }] }],
      layers: duo(0.3), labels: names
    },
    {
      id: "context", seconds: 7, location: "KAHANI", sky, particles: "stars",
      narration: q.ctxHi, caption: q.ctxEn,
      headlines: [{ at: 0, lines: [{ text: q.c1 }, { text: q.c2, tone: "accent" }] }],
      layers: [P("moon", 540, 860, { depth: 0.1, idle: "pulse" }), ...duo(0.2)]
    },
    side(q.a, "A", q.left, 290),
    side(q.b, "B", q.right, 790),
    {
      id: "ask", seconds: 9.5, location: "AAPKI RAAY", sky, particles: "stars", camera: "still",
      narration: `${q.askHi} ${DHARM_SANKAT_CTA_VOICE}`, caption: "",
      headlines: [{ at: 0, lines: [{ text: "A YA B?" }] }],
      layers: duo(0)
    }
  ];
  return StoryDioramaSchema.parse({
    brand: "EPIC BHARAT SAGA", handle: DHARM_SANKAT_HANDLE,
    tag: "DHARM SANKAT · #", tagAccent: String(n).padStart(2, "0"),
    palette: PAL, transitionFrames: 10,
    scenes: scenes.map((s, i) => ({ ...s, fig: `SCENE ${i + 1}` })),
    ask: askOutro({
      question: q.ask, options: [`A: ${q.a.label}`, `B: ${q.b.label}`], voiceQuestion: q.askHi,
      cta: "APNI RAAY COMMENT MEIN! 👇", ctaSub: "Roz naya sawaal — FOLLOW karo!", voiceCta: DHARM_SANKAT_CTA_VOICE,
      handle: DHARM_SANKAT_HANDLE, questionSeconds: 4, ctaSeconds: 5.5
    })
  });
}

export function dharmSankatMeta(n: number) {
  const q = dharmSankatQuestion(n);
  return {
    title: `${q.title} 🤔 | Dharm Sankat #${n} #shorts`,
    description: [
      `${q.title}`,
      `A: ${q.a.label} · B: ${q.b.label} — apni raay comment mein likho 👇`,
      "Dono paksh granthon se liye gaye hain; faisla aapka.",
      `Source: ${q.sources}`,
      "", "Roz ek naya Dharm Sankat + roz ek Epic Bharat Saga episode — subscribe @EpicBharatSaga",
      "#mahabharat #ramayan #dharmsankat #sanatandharma #hindumythology #shorts"
    ].join("\n"),
    tags: ["dharm sankat", "mahabharat", "ramayan", "mahabharat facts", "hindu mythology", "sanatan dharma", q.leftName.toLowerCase(), q.rightName.toLowerCase(), "epic bharat saga", "shorts"],
    caption: `${q.title} 🤔\nA: ${q.a.label} ya B: ${q.b.label}? Comment karo 👇\n#mahabharat #ramayan #dharmsankat #reels`,
    language: "hi",
    categoryId: "27"
  };
}
