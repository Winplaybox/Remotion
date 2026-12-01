import { askOutro } from "../../engines/ask-outro";
import { P, StoryDioramaSchema, type StoryDiorama, type StoryDioramaInput } from "../../engines/story-diorama/src/model";

/**
 * #22 KAUN HOON MAIN? — guess the Mahabharata / Ramayana character from 3 clues (each clue from the text, cited).
 * Story-diorama engine + shared AskOutro (A/B/C/D). Has ONE right answer: revealed at the start of the next video
 * and posted as a comment once that video is public (channels.ts answer / answerInNextFrom / quiz).
 * Post n = CHARACTERS[n - 1]; unwritten posts fail closed.
 */

export interface Character {
  name: string; nameHi: string;
  /** Spoken clue (Devanagari, first person) + short card line (<=18 chars). */
  clues: { hi: string; card: string }[];
  /** 3 wrong options from the same epic (shown with the answer in A-D order, answer slot rotates by post). */
  others: [string, string, string];
  fig: Record<string, unknown>;
  sources: string;
}

const C: Character[] = [
  // Adi Parva 104 (born with armour and earrings, raised by Adhiratha & Radha); Vana Parva 300-310 (gives armour to Indra).
  { name: "KARNA", nameHi: "कर्ण", others: ["ARJUN", "BHISHMA", "ASHWATTHAMA"], fig: { robe: "#C9861A", head: "crown", item: "bow" }, sources: "Mahabharat: Adi Parva 104, Vana Parva 300–310",
    clues: [{ hi: "मेरा जन्म कवच और कुंडल के साथ हुआ था।", card: "KAVACH-KUNDAL" }, { hi: "मुझे एक सारथी अधिरथ और राधा ने पाला।", card: "SAARATHI NE PAALA" }, { hi: "मैंने अपना कवच भी इंद्र को दान कर दिया।", card: "KAVACH BHI DAAN" }] },
  // Adi Parva 94 (vow of celibacy, boon of choosing his death); Bhishma Parva 114-120 (bed of arrows).
  { name: "BHISHMA", nameHi: "भीष्म", others: ["DRONA", "VIDUR", "KRIPACHARYA"], fig: { robe: "#F2F2F2", head: "sage", item: "abhaya" }, sources: "Mahabharat: Adi Parva 94, Bhishma Parva 114–120",
    clues: [{ hi: "पिता की खुशी के लिए, मैंने कभी विवाह न करने की प्रतिज्ञा ली।", card: "VIVAH NAHI KARUNGA" }, { hi: "मुझे इच्छा मृत्यु का वरदान मिला।", card: "ICHCHHA MRITYU" }, { hi: "युद्ध के बाद मैं बाणों की शैया पर लेटा रहा।", card: "BAANON KI SHAIYYA" }] },
  // Valmiki Ramayana Kishkindha Kanda 66 (leaps at the sun as a child), Sundara Kanda 1 & 36 (crosses the ocean, gives Rama's ring).
  { name: "HANUMAN", nameHi: "हनुमान", others: ["ANGAD", "SUGREEV", "JAMBAVAN"], fig: { robe: "#E06A1B", skin: "#C98A4A", head: "crown", item: "lift" }, sources: "Valmiki Ramayan: Kishkindha Kand 66, Sundar Kand 1 & 36",
    clues: [{ hi: "बचपन में मैं सूरज को फल समझकर पकड़ने उड़ा।", card: "SURAJ = PHAL?" }, { hi: "मैंने एक छलांग में समुद्र पार किया।", card: "SAMUDRA PAAR" }, { hi: "मैंने सीता माँ को राम की अंगूठी दी।", card: "RAM KI ANGUTHI" }] },
  // Adi Parva 130 (neighed like Uchchaihshravas at birth, hence the name); Sauptika Parva 15-16 (gem on the forehead); son of Drona.
  { name: "ASHWATTHAMA", nameHi: "अश्वत्थामा", others: ["DURYODHAN", "KARNA", "SHAKUNI"], fig: { robe: "#5E3015", head: "sage", item: "bow" }, sources: "Mahabharat: Adi Parva 130, Sauptika Parva 15–16",
    clues: [{ hi: "जन्म लेते ही मैं घोड़े की तरह हिनहिनाया, इसी से मेरा नाम पड़ा।", card: "GHODE JAISI AWAAZ" }, { hi: "मेरे पिता, गुरु द्रोण थे।", card: "PITA: GURU DRONA" }, { hi: "मेरे माथे पर एक मणि थी।", card: "MAATHE PE MANI" }] },
  // Adi Parva 155-157 (born from Drupada's sacrificial fire, named Krishnaa); Adi Parva 190-197 (five husbands).
  { name: "DRAUPADI", nameHi: "द्रौपदी", others: ["KUNTI", "GANDHARI", "SUBHADRA"], fig: { robe: "#D6336C", head: "bun", item: "namaste" }, sources: "Mahabharat: Adi Parva 155–157, 190–197",
    clues: [{ hi: "मेरा जन्म यज्ञ की अग्नि से हुआ।", card: "YAGYA KI AGNI" }, { hi: "मेरा एक नाम कृष्णा भी है।", card: "NAAM: KRISHNAA" }, { hi: "पाँच भाई मेरे पति थे।", card: "PAANCH PATI" }] },
  // Valmiki Ramayana Yuddha Kanda 9-16 (advises returning Sita, joins Rama), 112 (crowned king of Lanka).
  { name: "VIBHISHAN", nameHi: "विभीषण", others: ["KUMBHAKARNA", "MEGHNAD", "MAREECH"], fig: { robe: "#3A2A4A", skin: "#7A5A8A", head: "crown", item: "namaste" }, sources: "Valmiki Ramayan: Yuddha Kand 9–16, 112",
    clues: [{ hi: "मैं रावण का छोटा भाई हूँ।", card: "RAVAN KA BHAI" }, { hi: "मैंने रावण से कहा, सीता को लौटा दो।", card: "SITA LAUTA DO!" }, { hi: "युद्ध के बाद राम ने मुझे लंका का राजा बनाया।", card: "LANKA KA RAJA" }] },
  // Adi Parva 123 (son of the Nishada chief Hiranyadhanus; learns before Drona's image; gives his thumb).
  { name: "EKALAVYA", nameHi: "एकलव्य", others: ["KARNA", "ABHIMANYU", "BARBARIK"], fig: { robe: "#5E3015", skin: "#8A5A3A", head: "feather", item: "bow" }, sources: "Mahabharat: Adi Parva 123",
    clues: [{ hi: "मैं निषाद राजा हिरण्यधनु का पुत्र हूँ।", card: "NISHAD RAJKUMAR" }, { hi: "मैंने गुरु की मूर्ति बनाकर धनुष चलाना सीखा।", card: "GURU KI MURTI" }, { hi: "गुरु दक्षिणा में मैंने अपना अंगूठा दे दिया।", card: "ANGUTHA DAAN" }] },
  // Adi Parva 110 (blindfolds herself), Adi Parva 114-115 (hundred sons), Stri Parva 25 (curses Krishna).
  { name: "GANDHARI", nameHi: "गांधारी", others: ["KUNTI", "DRAUPADI", "SATYAVATI"], fig: { robe: "#5A2A6A", head: "bun", item: "namaste" }, sources: "Mahabharat: Adi Parva 110 & 114–115, Stri Parva 25",
    clues: [{ hi: "पति देख नहीं सकते थे, तो मैंने भी आँखों पर पट्टी बाँध ली।", card: "AANKHON PE PATTI" }, { hi: "मेरे सौ पुत्र थे।", card: "100 PUTRA" }, { hi: "युद्ध के बाद, मैंने कृष्ण को श्राप दिया।", card: "KRISHNA KO SHRAAP" }] },
  // Valmiki Ramayana Aranya Kanda 14 (friend of Dasharatha), 50-51 (fights Ravana for Sita), 67-68 (tells Rama, dies).
  { name: "JATAYU", nameHi: "जटायु", others: ["SAMPATI", "GARUD", "JAMBAVAN"], fig: { robe: "#8A5A2E", skin: "#C9B48A", head: "feather", item: "abhaya" }, sources: "Valmiki Ramayan: Aranya Kand 14, 50–51, 67–68",
    clues: [{ hi: "मैं राजा दशरथ का मित्र, एक गिद्धराज हूँ।", card: "DASHARATH KA MITRA" }, { hi: "सीता को बचाने, मैं अकेला रावण से लड़ा।", card: "RAVAN SE LADA" }, { hi: "मरने से पहले, मैंने राम को रावण का पता बताया।", card: "RAM KO BATAYA" }] },
  // Adi Parva 213-221 (son of Arjuna and Subhadra, Krishna's nephew), Virata Parva 72 (marries Uttara), Drona Parva 33-49 (chakravyuha).
  { name: "ABHIMANYU", nameHi: "अभिमन्यु", others: ["GHATOTKACH", "BARBARIK", "IRAVAN"], fig: { robe: "#4A78B8", head: "child", item: "sword" }, sources: "Mahabharat: Adi Parva 213–221, Virata Parva 72, Drona Parva 33–49",
    clues: [{ hi: "मेरे पिता अर्जुन, और मामा स्वयं कृष्ण।", card: "MAMA: KRISHNA" }, { hi: "मेरा विवाह, राजा विराट की बेटी उत्तरा से हुआ।", card: "PATNI: UTTARA" }, { hi: "सोलह साल की उम्र में मैं चक्रव्यूह में अकेला घुसा।", card: "CHAKRAVYUH" }] },
  // Valmiki Ramayana Aranya Kanda 74 (disciple of Matanga's ashram, waited for Rama, shows the way to Pampa and Sugriva).
  { name: "SHABARI", nameHi: "शबरी", others: ["AHALYA", "ANASUYA", "MANDODARI"], fig: { robe: "#8A6A3A", head: "bun", item: "namaste" }, sources: "Valmiki Ramayan: Aranya Kand 74",
    clues: [{ hi: "मैं मतंग ऋषि के आश्रम में रहती थी।", card: "MATANG ASHRAM" }, { hi: "मैंने बरसों राम की राह देखी।", card: "BARSON INTEZAAR" }, { hi: "मैंने राम को सुग्रीव तक जाने का रास्ता बताया।", card: "SUGREEV KA RASTA" }] },
  // Adi Parva 151-155 (son of Bhima and Hidimbi), Drona Parva 154-179 (Karna uses Indra's shakti on him).
  { name: "GHATOTKACH", nameHi: "घटोत्कच", others: ["BARBARIK", "ABHIMANYU", "IRAVAN"], fig: { robe: "#3A2A2A", skin: "#5A4A6A", head: "jata", item: "lift" }, sources: "Mahabharat: Adi Parva 151–155, Drona Parva 154–179",
    clues: [{ hi: "मेरी माँ हिडिम्बा हैं।", card: "MAA: HIDIMBA" }, { hi: "मेरे पिता, गदाधारी भीम।", card: "PITA: BHEEM" }, { hi: "मुझे रोकने के लिए, कर्ण को इंद्र की शक्ति चलानी पड़ी।", card: "INDRA KI SHAKTI" }] },
  // Valmiki Ramayana Uttara Kanda 10 (boon of long sleep), Yuddha Kanda 60 (woken with drums and elephants), 63 (tells Ravana he erred).
  { name: "KUMBHAKARNA", nameHi: "कुंभकर्ण", others: ["VIBHISHAN", "MEGHNAD", "PRAHAST"], fig: { robe: "#3A2A4A", skin: "#7A5A8A", head: "crown", horns: true }, sources: "Valmiki Ramayan: Uttar Kand 10, Yuddha Kand 60 & 63",
    clues: [{ hi: "एक वरदान से, मैं बहुत लंबी नींद सोता था।", card: "LAMBI NEEND" }, { hi: "मुझे जगाने के लिए, नगाड़े बजे और हाथी चलाए गए।", card: "HAATHI SE JAAGA" }, { hi: "मैंने भाई से साफ़ कहा, तुमने ग़लती की है।", card: "\"TUMNE GALTI KI\"" }] },
  // Adi Parva 100 (born to a maid of Ambika's palace; incarnation of Dharma), Adi Parva 135-136 (warns Pandavas of the lac house).
  { name: "VIDUR", nameHi: "विदुर", others: ["SANJAY", "BHISHMA", "KRIPACHARYA"], fig: { robe: "#F6E2B3", head: "sage", item: "namaste" }, sources: "Mahabharat: Adi Parva 100, 106, 135–136",
    clues: [{ hi: "मैं एक दासी का पुत्र, पर हस्तिनापुर का महामंत्री बना।", card: "DAASI-PUTRA MANTRI" }, { hi: "मुझे धर्मराज यम का अंश माना जाता है।", card: "YAM KA ANSH" }, { hi: "लाक्षागृह का ख़तरा, मैंने पांडवों को पहले ही बता दिया।", card: "LAAKSHAGRIH" }] },
  // Adi Parva 123 (sees only the bird's eye in Drona's test), 179–180 (pierces the fish-eye target, wins Draupadi); Virata Parva 2, 10 (Brihannala).
  { name: "ARJUN", nameHi: "अर्जुन", others: ["KARNA", "BHEEM", "NAKUL"], fig: { robe: "#E8C547", head: "crown", item: "bow" }, sources: "Mahabharat: Adi Parva 123, 179–180; Virata Parva 2, 10",
    clues: [{ hi: "गुरु द्रोण की परीक्षा में, मुझे सिर्फ़ चिड़िया की आँख दिखी।", card: "CHIDIYA KI AANKH" }, { hi: "स्वयंवर में, मछली की आँख भेदकर मैंने द्रौपदी को जीता।", card: "MACHHLI KI AANKH" }, { hi: "अज्ञातवास में, मैं बृहन्नला बनकर रहा।", card: "BRIHANNALA" }] },
  // Adi Parva 119 (poisoned and thrown into the river, saved by the Nagas), 145–152 (kills Baka); Vana Parva 146–150 (meets Hanuman).
  { name: "BHEEM", nameHi: "भीम", others: ["ARJUN", "DURYODHAN", "GHATOTKACH"], fig: { robe: "#9A3B2E", head: "crown", item: "lift" }, sources: "Mahabharat: Adi Parva 119, 145–152; Vana Parva 146–150",
    clues: [{ hi: "दुर्योधन ने मुझे ज़हर देकर नदी में फेंका, नागों ने मुझे बचाया।", card: "ZEHAR, PHIR NAAG" }, { hi: "मैंने बकासुर राक्षस को मारा।", card: "BAKASUR KA ANT" }, { hi: "एक फूल लाते समय, रास्ते में मुझे हनुमान मिले।", card: "HANUMAN SE MILA" }] },
  // Sabha Parva 40–42 (forgives Shishupala's hundred offences), Udyoga Parva 7 (will not take up arms), Bhishma Parva 23–40 (the Gita).
  { name: "KRISHNA", nameHi: "कृष्ण", others: ["BALRAM", "ARJUN", "VIDUR"], fig: { robe: "#E8C547", skin: "#3B5BA5", head: "feather", item: "flute" }, sources: "Mahabharat: Sabha Parva 40–42, Udyoga Parva 7, Bhishma Parva 23–40",
    clues: [{ hi: "मैंने शिशुपाल के सौ अपराध माफ़ किए।", card: "100 APRADH MAAF" }, { hi: "युद्ध में मैंने हथियार न उठाने का वचन दिया, बस सारथी बना।", card: "SIRF SAARATHI" }, { hi: "युद्ध से पहले, मैंने अर्जुन को गीता का ज्ञान दिया।", card: "GEETA KA GYAAN" }] },
  // Adi Parva 103 & 110 (Gandhari's brother from Gandhara), Sabha Parva 43–58 (plays dice for Duryodhana), Shalya Parva 27 (killed by Sahadeva).
  { name: "SHAKUNI", nameHi: "शकुनि", others: ["DURYODHAN", "DUSHASAN", "KARNA"], fig: { robe: "#4A3A2A", head: "crown", item: "abhaya" }, sources: "Mahabharat: Adi Parva 103, Sabha Parva 43–58, Shalya Parva 27",
    clues: [{ hi: "मैं गांधारी का भाई हूँ।", card: "GANDHARI KA BHAI" }, { hi: "मैंने दुर्योधन की ओर से पांडवों के साथ पासे खेले।", card: "PAASE KA KHEL" }, { hi: "युद्ध में, सहदेव के हाथों मेरा अंत हुआ।", card: "SAHADEV SE ANT" }] },
  // Valmiki Ramayana Aranya Kanda 46–49 (comes as an ascetic and carries Sita off), Uttara Kanda 16 (shakes Kailasa), ten heads throughout.
  { name: "RAVAN", nameHi: "रावण", others: ["KUMBHAKARNA", "MEGHNAD", "MAREECH"], fig: { robe: "#3A2A4A", skin: "#7A5A8A", head: "crown", heads: 10 }, sources: "Valmiki Ramayan: Aranya Kand 46–49, Uttar Kand 16",
    clues: [{ hi: "मेरे दस सिर थे।", card: "DAS SIR" }, { hi: "साधु का वेश बनाकर, मैं सीता को ले गया।", card: "SAADHU KA VESH" }, { hi: "मैंने कैलाश पर्वत को उठाने की कोशिश की।", card: "KAILASH UTHAYA" }] },
  // Valmiki Ramayana Bala Kanda 66–67 (found in a ploughed field by Janaka; Shiva's bow is broken), Uttara Kanda 97 (returns into the earth).
  { name: "SITA", nameHi: "सीता", others: ["URMILA", "MANDODARI", "KAUSHALYA"], fig: { robe: "#E0A21B", head: "bun", item: "namaste" }, sources: "Valmiki Ramayan: Bal Kand 66–67, Uttar Kand 97",
    clues: [{ hi: "राजा जनक को, मैं हल चलाते समय धरती में मिली।", card: "DHARTI SE JANMI" }, { hi: "मेरे विवाह की शर्त था शिव का धनुष, और वो टूट गया।", card: "SHIV DHANUSH TUTA" }, { hi: "अंत में, मैं धरती माँ की गोद में समा गई।", card: "DHARTI MEIN LAUTI" }] },
  // Valmiki Ramayana Ayodhya Kanda 31 (goes to the forest with Rama), Aranya Kanda 18 (cuts Shurpanakha's nose), Yuddha Kanda 101–102 (Hanuman brings the herb mountain).
  { name: "LAKSHMAN", nameHi: "लक्ष्मण", others: ["BHARAT", "SHATRUGHNA", "ANGAD"], fig: { robe: "#C9861A", head: "crown", item: "bow" }, sources: "Valmiki Ramayan: Ayodhya Kand 31, Aranya Kand 18, Yuddha Kand 101–102",
    clues: [{ hi: "भाई के साथ, मैं भी चौदह साल वन में रहा।", card: "BHAI KE SAATH VAN" }, { hi: "मैंने शूर्पणखा की नाक काटी।", card: "NAAK KAATI" }, { hi: "मेरी जान बचाने, हनुमान पूरा पर्वत उठा लाए।", card: "PARVAT AAYA" }] },
  // Valmiki Ramayana Ayodhya Kanda 112–115 (son of Kaikeyi; rules with Rama's sandals on the throne, from Nandigrama).
  { name: "BHARAT", nameHi: "भरत", others: ["LAKSHMAN", "SHATRUGHNA", "VIBHISHAN"], fig: { robe: "#F2E6C9", head: "jata", item: "namaste" }, sources: "Valmiki Ramayan: Ayodhya Kand 112–115",
    clues: [{ hi: "मेरी माँ कैकेयी हैं।", card: "MAA: KAIKEYI" }, { hi: "मैंने राम की खड़ाऊँ सिंहासन पर रखकर राज चलाया।", card: "RAM KI KHADAUN" }, { hi: "चौदह साल, मैं नंदीग्राम में रहकर इंतज़ार करता रहा।", card: "NANDIGRAM" }] },
  // Adi Parva 104 (named Pritha; Durvasa's mantra to call the gods), 113–114 (sons by Dharma, Vayu and Indra).
  { name: "KUNTI", nameHi: "कुंती", others: ["GANDHARI", "MADRI", "DRAUPADI"], fig: { robe: "#F2F2F2", head: "bun", item: "namaste" }, sources: "Mahabharat: Adi Parva 104, 113–114",
    clues: [{ hi: "मेरा बचपन का नाम पृथा था।", card: "NAAM: PRITHA" }, { hi: "ऋषि दुर्वासा ने मुझे देवताओं को बुलाने का मंत्र दिया।", card: "DURVASA MANTRA" }, { hi: "युधिष्ठिर, भीम और अर्जुन, देवताओं के वरदान से मेरे पुत्र हुए।", card: "3 DEV-PUTRA" }] },
  // Sabha Parva 58–65 (loses the kingdom at dice), Vana Parva 297–298 (answers the Yaksha), Mahaprasthanika Parva 3 (the dog).
  { name: "YUDHISHTHIR", nameHi: "युधिष्ठिर", others: ["ARJUN", "NAKUL", "SAHADEV"], fig: { robe: "#F6E2B3", head: "crown", item: "abhaya" }, sources: "Mahabharat: Sabha Parva 58–65, Vana Parva 297–298, Mahaprasthanika Parva 3",
    clues: [{ hi: "मैंने यक्ष के सारे सवालों का जवाब दिया।", card: "YAKSH KE SAWAAL" }, { hi: "जुए में, मैं अपना राज्य हार गया।", card: "JUE MEIN HAARA" }, { hi: "स्वर्ग जाते समय, एक कुत्ता मेरे साथ चला।", card: "KUTTA SAATH CHALA" }] },
  // Adi Parva 121 (born in a vessel, hence the name), 122–131 (teacher of Kauravas and Pandavas), Drona Parva 164–165 (lays down arms).
  { name: "DRONA", nameHi: "द्रोण", others: ["KRIPACHARYA", "BHISHMA", "PARSHURAM"], fig: { robe: "#F6E2B3", head: "sage", item: "bow" }, sources: "Mahabharat: Adi Parva 121–131, Drona Parva 164–165",
    clues: [{ hi: "मेरा जन्म एक कलश में हुआ, उसी से मेरा नाम पड़ा।", card: "KALASH SE JANMA" }, { hi: "मैंने कौरवों और पांडवों को धनुष चलाना सिखाया।", card: "SABKE GURU" }, { hi: "बेटे की मौत की ख़बर सुनकर, मैंने हथियार डाल दिए।", card: "HATHIYAAR DAALE" }] },
  // Adi Parva 107–108 (eldest of the hundred), Sabha Parva 43 (mistakes floor for water in the Maya Sabha), Shalya Parva 57 (thigh broken).
  { name: "DURYODHAN", nameHi: "दुर्योधन", others: ["DUSHASAN", "KARNA", "SHAKUNI"], fig: { robe: "#5E3015", head: "crown", item: "lift" }, sources: "Mahabharat: Adi Parva 107–108, Sabha Parva 43, Shalya Parva 57",
    clues: [{ hi: "मैं सौ भाइयों में सबसे बड़ा हूँ।", card: "100 MEIN BADA" }, { hi: "मय सभा में, मैं ज़मीन को पानी समझ बैठा।", card: "MAYA SABHA" }, { hi: "भीम की गदा ने मेरी जाँघ तोड़ दी।", card: "JAANGH TUTI" }] },
  // Valmiki Ramayana Uttara Kanda 12 & 30 (Ravana's son; defeats Indra, named Indrajit), Yuddha Kanda 91 (killed by Lakshmana).
  { name: "MEGHNAD", nameHi: "मेघनाद", others: ["KUMBHAKARNA", "PRAHAST", "VIBHISHAN"], fig: { robe: "#2E2448", skin: "#7A5A8A", head: "crown", item: "bow" }, sources: "Valmiki Ramayan: Uttar Kand 12 & 30, Yuddha Kand 91",
    clues: [{ hi: "मैंने देवराज इंद्र को हराया, इसलिए मेरा एक नाम इंद्रजीत है।", card: "INDRA KO HARAYA" }, { hi: "मैं रावण का बेटा हूँ।", card: "RAVAN KA BETA" }, { hi: "लक्ष्मण के हाथों मेरा अंत हुआ।", card: "LAKSHMAN SE ANT" }] },
  // Valmiki Ramayana Kishkindha Kanda 5 (friendship with Rama, fire as witness), 9–10 (driven out by his brother), 40–43 (sends search parties).
  { name: "SUGREEV", nameHi: "सुग्रीव", others: ["VALI", "ANGAD", "HANUMAN"], fig: { robe: "#C98A4A", skin: "#C98A4A", head: "crown", item: "abhaya" }, sources: "Valmiki Ramayan: Kishkindha Kand 5, 9–10, 40–43",
    clues: [{ hi: "मेरे भाई ने मुझे राज्य से निकाल दिया।", card: "BHAI NE NIKALA" }, { hi: "मैंने अग्नि को साक्षी मानकर, राम से दोस्ती की।", card: "AGNI SAAKSHI" }, { hi: "सीता को ढूँढने, मैंने चारों दिशाओं में वानर भेजे।", card: "CHAARON DISHA" }] },
  // Valmiki Ramayana Kishkindha Kanda 11 (kills Dundubhi), 16–18 (shot by Rama from cover), Uttara Kanda 34 (carries Ravana under his arm).
  { name: "VALI", nameHi: "वाली", others: ["SUGREEV", "ANGAD", "JAMBAVAN"], fig: { robe: "#E0A21B", skin: "#C98A4A", head: "crown", item: "lift" }, sources: "Valmiki Ramayan: Kishkindha Kand 11, 16–18; Uttar Kand 34",
    clues: [{ hi: "मैंने राक्षस दुंदुभि को मारकर दूर फेंक दिया।", card: "DUNDUBHI KA ANT" }, { hi: "मैंने रावण को बगल में दबाकर, चारों समुद्रों की सैर की।", card: "RAVAN BAGAL MEIN" }, { hi: "राम ने मुझे छिपकर बाण मारा।", card: "CHHIPKAR BAAN" }] },
  // Valmiki Ramayana Uttara Kanda 12 (daughter of Maya, wife of Ravana, mother of Meghanada), Yuddha Kanda 111 (laments Ravana).
  { name: "MANDODARI", nameHi: "मंदोदरी", others: ["SHURPANAKHA", "TRIJATA", "KAIKEYI"], fig: { robe: "#6A2A4A", head: "bun", item: "namaste" }, sources: "Valmiki Ramayan: Uttar Kand 12, Yuddha Kand 111",
    clues: [{ hi: "मेरे पिता, असुरों के शिल्पी मय हैं।", card: "PITA: MAYA DANAV" }, { hi: "मैं लंका की पटरानी हूँ।", card: "LANKA KI RANI" }, { hi: "मेघनाद मेरा बेटा है।", card: "BETA: MEGHNAD" }] },
  // Valmiki Ramayana Ayodhya Kanda 9–11 (saved Dasharatha in battle; on Manthara's advice asks two boons: Bharata crowned, Rama exiled).
  { name: "KAIKEYI", nameHi: "कैकेयी", others: ["KAUSHALYA", "SUMITRA", "MANTHARA"], fig: { robe: "#8A2A5A", head: "bun", item: "abhaya" }, sources: "Valmiki Ramayan: Ayodhya Kand 9–11",
    clues: [{ hi: "युद्ध में, मैंने राजा दशरथ की जान बचाई।", card: "RAJA KO BACHAYA" }, { hi: "मंथरा की बातों में आकर, मैंने दो वरदान माँगे।", card: "DO VARDAAN" }, { hi: "मैंने राम के लिए चौदह साल का वनवास माँगा।", card: "14 SAAL VANVAAS" }] },
  // Vana Parva 117 & Shanti Parva 49 (rids the earth of Kshatriyas twenty-one times, axe-bearer), Shanti Parva 3 (curses his pupil Karna).
  { name: "PARSHURAM", nameHi: "परशुराम", others: ["DRONA", "VISHWAMITRA", "BHISHMA"], fig: { robe: "#E06A1B", head: "jata", item: "axe" }, sources: "Mahabharat: Vana Parva 117, Shanti Parva 3 & 49",
    clues: [{ hi: "मेरा हथियार फरसा है।", card: "HATHIYAAR: FARSA" }, { hi: "मैंने इक्कीस बार धरती को क्षत्रियों से खाली किया।", card: "21 BAAR" }, { hi: "मैंने अपने ही शिष्य कर्ण को श्राप दिया।", card: "SHISHYA KO SHRAAP" }] },
  // Udyoga Parva 170–193 (Amba reborn as Drupada's child), Bhishma Parva 103–114 (Bhishma will not fight him; Arjuna shoots from behind him).
  { name: "SHIKHANDI", nameHi: "शिखंडी", others: ["DHRISHTADYUMNA", "SATYAKI", "UTTAR"], fig: { robe: "#4A78B8", head: "crown", item: "bow" }, sources: "Mahabharat: Udyoga Parva 170–193, Bhishma Parva 103–114",
    clues: [{ hi: "पिछले जन्म में, मैं काशी की राजकुमारी अंबा थी।", card: "PEHLE: AMBA" }, { hi: "मैं राजा द्रुपद की संतान हूँ।", card: "PITA: DRUPAD" }, { hi: "मुझे सामने देखकर, भीष्म ने हथियार नहीं चलाए।", card: "BHISHMA RUKE" }] },
  // Bhishma Parva 2 & 14 (Vyasa grants divine sight; narrates the war to Dhritarashtra).
  { name: "SANJAY", nameHi: "संजय", others: ["VIDUR", "VYAS", "YUYUTSU"], fig: { robe: "#F6E2B3", head: "plain", item: "namaste" }, sources: "Mahabharat: Bhishma Parva 2, 14",
    clues: [{ hi: "महर्षि व्यास ने मुझे दिव्य दृष्टि दी।", card: "DIVYA DRISHTI" }, { hi: "मैंने महल में बैठे-बैठे पूरा युद्ध देखा।", card: "MAHAL SE YUDDH" }, { hi: "मैं राजा को युद्ध का हाल सुनाता रहा।", card: "RAJA KO SUNAYA" }] },
  // Adi Parva 100 (born blind), Bhishma Parva 2 (Sanjaya narrates to him), Stri Parva 12 (crushes the iron image of Bhima).
  { name: "DHRITARASHTRA", nameHi: "धृतराष्ट्र", others: ["PANDU", "VIDUR", "BHISHMA"], fig: { robe: "#5E3015", head: "crown", item: "abhaya" }, sources: "Mahabharat: Adi Parva 100, Bhishma Parva 2, Stri Parva 12",
    clues: [{ hi: "मैं जन्म से देख नहीं सकता।", card: "JANAM SE ANDHA" }, { hi: "संजय मुझे युद्ध का हाल सुनाते थे।", card: "SANJAY SUNATE" }, { hi: "गुस्से में, मैंने भीम की लोहे की मूर्ति तोड़ दी।", card: "LOHE KI MURTI" }] },
  // Adi Parva 100 (born pale, hence the name), 105 & 109–110 (wives Kunti and Madri; cursed by the sage Kindama in deer form).
  { name: "PANDU", nameHi: "पांडु", others: ["DHRITARASHTRA", "VIDUR", "SHANTANU"], fig: { robe: "#F2F2F2", skin: "#E9D8B8", head: "crown", item: "bow" }, sources: "Mahabharat: Adi Parva 100, 105, 109–110",
    clues: [{ hi: "जन्म से मेरा रंग पीला था, इसी से मेरा नाम पड़ा।", card: "PEELA RANG" }, { hi: "मेरी दो रानियाँ थीं, कुंती और माद्री।", card: "KUNTI AUR MADRI" }, { hi: "हिरण बने एक ऋषि पर बाण चलाने से, मुझे श्राप मिला।", card: "HIRAN KA SHRAAP" }] },
  // Adi Parva 92–94 (marries Ganga on her condition; father of Bhishma; grants him death at will).
  { name: "SHANTANU", nameHi: "शांतनु", others: ["PANDU", "VICHITRAVIRYA", "DUSHYANT"], fig: { robe: "#4A78B8", head: "crown", item: "abhaya" }, sources: "Mahabharat: Adi Parva 92–94",
    clues: [{ hi: "मेरी पहली पत्नी स्वयं गंगा थीं।", card: "PATNI: GANGA" }, { hi: "मैंने वचन दिया, पत्नी से कभी कोई सवाल नहीं करूँगा।", card: "KOI SAWAAL NAHI" }, { hi: "मैंने अपने बेटे भीष्म को इच्छा मृत्यु का वर दिया।", card: "BETE KO VARDAAN" }] },
  // Adi Parva 57 (raised by the fisher chief; mother of Vyasa), 94 (her father's condition leads to Bhishma's vow).
  { name: "SATYAVATI", nameHi: "सत्यवती", others: ["GANGA", "KUNTI", "AMBIKA"], fig: { robe: "#2E7A8A", head: "bun", item: "namaste" }, sources: "Mahabharat: Adi Parva 57, 94",
    clues: [{ hi: "मुझे एक मछुआरों के सरदार ने पाला।", card: "MACHHUARIN" }, { hi: "महर्षि व्यास मेरे पुत्र हैं।", card: "BETA: VYAS" }, { hi: "मेरे पिता की शर्त पर, भीष्म ने प्रतिज्ञा ली।", card: "PITA KI SHART" }] },
  // Adi Parva 1 & 57 (born on an island in the Yamuna; divides the Veda; composes the Bharata).
  { name: "VYAS", nameHi: "व्यास", others: ["VALMIKI", "NARAD", "VASHISHTH"], fig: { robe: "#F6E2B3", head: "sage", item: "kamandalu" }, sources: "Mahabharat: Adi Parva 1, 57",
    clues: [{ hi: "मेरा जन्म यमुना के एक द्वीप पर हुआ।", card: "DWEEP PE JANMA" }, { hi: "मैंने वेद को चार भागों में बाँटा।", card: "VED KE 4 BHAAG" }, { hi: "मैंने महाभारत की कथा रची।", card: "MAHABHARAT RACHI" }] },
  // Valmiki Ramayana Bala Kanda 2 (the krauncha birds and the first shloka), Uttara Kanda 66 (Lava and Kusha born in his ashram).
  { name: "VALMIKI", nameHi: "वाल्मीकि", others: ["VYAS", "NARAD", "VISHWAMITRA"], fig: { robe: "#F6E2B3", head: "sage", item: "kamandalu" }, sources: "Valmiki Ramayan: Bal Kand 2, Uttar Kand 66",
    clues: [{ hi: "एक क्रौंच पक्षी को मरते देख, मेरे मुँह से पहला श्लोक निकला।", card: "KRAUNCH PAKSHI" }, { hi: "लव और कुश का जन्म, मेरे आश्रम में हुआ।", card: "MERA ASHRAM" }, { hi: "मैंने रामायण लिखी।", card: "RAMAYAN LIKHI" }] },
  // Valmiki Ramayana Bala Kanda 19–30 (takes Rama and Lakshmana to guard his yajna), 51–65 (king Kaushika becomes a brahmarshi; Trishanku's heaven).
  { name: "VISHWAMITRA", nameHi: "विश्वामित्र", others: ["VASHISHTH", "VALMIKI", "PARSHURAM"], fig: { robe: "#E06A1B", head: "sage", item: "kamandalu" }, sources: "Valmiki Ramayan: Bal Kand 19–30, 51–65",
    clues: [{ hi: "पहले मैं एक राजा था, फिर ब्रह्मर्षि बना।", card: "RAJA SE RISHI" }, { hi: "मैंने त्रिशंकु के लिए एक नया स्वर्ग बनाया।", card: "NAYA SWARG" }, { hi: "यज्ञ की रक्षा के लिए, मैं राम-लक्ष्मण को वन ले गया।", card: "YAGYA KI RAKSHA" }] },
  // Valmiki Ramayana Kishkindha Kanda 41 (leads the southern search party), Yuddha Kanda 41 (envoy to Ravana); son of Vali.
  { name: "ANGAD", nameHi: "अंगद", others: ["SUGREEV", "HANUMAN", "NAL"], fig: { robe: "#C9861A", skin: "#C98A4A", head: "crown", item: "abhaya" }, sources: "Valmiki Ramayan: Kishkindha Kand 22 & 41, Yuddha Kand 41",
    clues: [{ hi: "मेरे पिता, वानरराज वाली थे।", card: "PITA: VALI" }, { hi: "सीता की खोज में, मैं दक्षिण दिशा के दल का नेता था।", card: "DAKSHIN KA NETA" }, { hi: "मैं राम का दूत बनकर, रावण की सभा में गया।", card: "RAM KA DOOT" }] },
  // Valmiki Ramayana Kishkindha Kanda 65–66 (king of the bears; circled Trivikrama twenty-one times; reminds Hanuman of his power).
  { name: "JAMBAVAN", nameHi: "जाम्बवान", others: ["SUGREEV", "NAL", "ANGAD"], fig: { robe: "#5E3015", skin: "#5A4030", head: "sage", item: "abhaya" }, sources: "Valmiki Ramayan: Kishkindha Kand 65–66",
    clues: [{ hi: "मैं भालुओं का राजा हूँ।", card: "BHAALU RAJA" }, { hi: "जवानी में, मैंने भगवान वामन की इक्कीस बार परिक्रमा की।", card: "21 PARIKRAMA" }, { hi: "मैंने हनुमान को उनकी शक्ति याद दिलाई।", card: "SHAKTI YAAD DILAI" }] },
  // Valmiki Ramayana Aranya Kanda 17–18 (Ravana's sister; at Panchavati, Lakshmana cuts her nose), 34 (goes to Ravana).
  { name: "SHURPANAKHA", nameHi: "शूर्पणखा", others: ["MANDODARI", "TATAKA", "TRIJATA"], fig: { robe: "#3A2A4A", skin: "#7A5A8A", head: "bun", item: "abhaya" }, sources: "Valmiki Ramayan: Aranya Kand 17–18, 34",
    clues: [{ hi: "मैं रावण की बहन हूँ।", card: "RAVAN KI BEHEN" }, { hi: "पंचवटी में, मैंने राम से विवाह करना चाहा।", card: "PANCHVATI" }, { hi: "लक्ष्मण ने मेरी नाक काट दी।", card: "NAAK KATI" }] },
  // Valmiki Ramayana Bala Kanda 25–30 (Tataka's son; Rama's arrow throws him into the sea), Aranya Kanda 42–44 (the golden deer; calls out in Rama's voice).
  { name: "MAREECH", nameHi: "मारीच", others: ["KUMBHAKARNA", "MEGHNAD", "SUBAHU"], fig: { robe: "#E0A21B", skin: "#7A5A8A", head: "plain", item: "abhaya" }, sources: "Valmiki Ramayan: Bal Kand 25–30, Aranya Kand 42–44",
    clues: [{ hi: "मैं ताड़का का बेटा हूँ।", card: "MAA: TATAKA" }, { hi: "मैं सोने का हिरण बनकर पंचवटी गया।", card: "SONE KA HIRAN" }, { hi: "मरते समय, मैंने राम की आवाज़ में पुकारा, हा लक्ष्मण!", card: "\"HA LAKSHMAN!\"" }] }
];

export const KHM_HANDLE = "@DigitalImmortals";
export const KHM_LETTERS = ["A", "B", "C", "D"] as const;
const CTA_VOICE = "अपना जवाब कमेंट में लिखो, ए, बी, सी या डी! और सही जवाब देखने के लिए फॉलो करो।";
const PAL = { paper: "#F5EEDF", ink: "#1C1A17", accent: "#F0533F", accent2: "#F6B93B", accent3: "#5BD17A" };
const SKY: [string, string] = ["#12172A", "#2E2448"];
const SILHOUETTE = { robe: "#0B0B12", skin: "#0B0B12", head: "crown", sash: "#0B0B12" };

export const kaunHoonMainCount = () => C.length;
export function kaunHoonMainCharacter(n: number): Character {
  const c = C[Math.floor(n) - 1];
  if (!c) throw new Error(`Kaun Hoon Main #${n} is not written yet in content/kaun-hoon-main/characters.ts`);
  return c;
}

/** Options in A-D order; the answer slot rotates with n so it is never always "A". */
export function kaunHoonMainOptions(n: number): { options: string[]; answer: number } {
  const c = kaunHoonMainCharacter(n);
  const answer = (n * 3 + 1) % 4;
  const others = [...c.others];
  const options = [0, 1, 2, 3].map((i) => (i === answer ? c.name : others.shift()!));
  return { options, answer };
}

type Scene = Omit<StoryDioramaInput["scenes"][number], "fig">;

export function kaunHoonMainForDay(n: number): StoryDiorama {
  const c = kaunHoonMainCharacter(n);
  const { options } = kaunHoonMainOptions(n);
  const scenes: Scene[] = [];
  if (n >= 2) {
    const prev = kaunHoonMainCharacter(n - 1);
    const pa = kaunHoonMainOptions(n - 1);
    scenes.push({
      id: "prev", seconds: 3.5, location: "PICHHLE SAWAAL KA JAWAB", sky: SKY, particles: "stars", camera: "still",
      narration: `पिछला जवाब था, ${KHM_LETTERS[pa.answer]}, ${prev.nameHi}।`, caption: `Pichhla jawab: ${KHM_LETTERS[pa.answer]} — ${prev.name}`,
      headlines: [{ at: 0, lines: [{ text: "PICHHLA JAWAB:" }, { text: prev.name, tone: "accent3" }] }],
      layers: [P("figure", 540, 1560, { depth: 1, enter: "pop", data: { ...prev.fig, halo: true } })]
    });
  }
  scenes.push({
    id: "hook", seconds: 4, location: `KAUN HOON MAIN? #${String(n).padStart(2, "0")}`, sky: SKY, particles: "stars",
    narration: "मैं कौन हूँ? तीन सुराग, एक जवाब।", caption: "Main kaun hoon? 3 suraag, 1 jawab.",
    headlines: [{ at: 0, lines: [{ text: "KAUN HOON" }, { text: "MAIN?", tone: "accent2" }] }],
    layers: [P("moon", 540, 860, { depth: 0.1, idle: "pulse" }), P("figure", 540, 1560, { depth: 1, at: 0.2, enter: "rise", data: SILHOUETTE })]
  });
  c.clues.forEach((cl, i) => scenes.push({
    id: `clue-${i + 1}`, seconds: 5.5, location: `SURAAG ${i + 1} / 3`, sky: SKY, particles: "stars", camera: "still",
    narration: cl.hi, caption: "",
    headlines: [{ at: 0, lines: [{ text: `SURAAG ${i + 1}:` }, { text: cl.card.length <= 16 ? cl.card : "DHYAN SE SUNO", tone: "accent2" }] }],
    layers: [
      P("figure", 300, 1600, { depth: 1, scale: 0.85, data: SILHOUETTE }),
      P("noteCard", 720, 1100, { depth: 0.7, at: 0.2, enter: i === 0 ? "drop" : "none", scale: 0.85, data: { title: "SURAAG:", items: c.clues.slice(0, i + 1).map((x) => x.card) } })
    ]
  }));
  const q = "MAIN KAUN HOON?";
  scenes.push({
    id: "ask", seconds: 9.5, location: "AAPKA JAWAB", sky: SKY, particles: "stars", camera: "still",
    narration: `तो बताइए, मैं कौन हूँ? ${CTA_VOICE}`, caption: "",
    headlines: [{ at: 0, lines: [{ text: "KAUN?" }] }],
    layers: [
      P("figure", 300, 1600, { depth: 1, scale: 0.85, data: SILHOUETTE }),
      P("noteCard", 720, 1100, { depth: 0.7, scale: 0.85, data: { title: "SURAAG:", items: c.clues.map((x) => x.card) } })
    ]
  });
  return StoryDioramaSchema.parse({
    brand: "DIGITAL IMMORTALS", handle: KHM_HANDLE, tag: "KAUN HOON MAIN · #", tagAccent: String(n).padStart(2, "0"),
    palette: PAL, transitionFrames: 10,
    scenes: scenes.map((s, i) => ({ ...s, fig: `SCENE ${i + 1}` })),
    ask: askOutro({
      question: q, options: options.map((o, i) => `${KHM_LETTERS[i]}: ${o}`), voiceQuestion: "तो बताइए, मैं कौन हूँ?",
      voiceCta: CTA_VOICE, handle: KHM_HANDLE, questionSeconds: 4, ctaSeconds: 5.5
    })
  });
}

/**
 * Viewer guess for comment auto-replies -> [1..4]. Conservative on purpose (a wrong auto-reply is worse than none):
 * only a comment that is JUST the letter ("B", "b)", "option c", "Ans: D", "jawab - a 🙏") counts.
 */
export function parseKhmLetter(text: string): number[] | null {
  const t = text.toLowerCase().replace(/[^\p{L}\p{N}\s:\-)]/gu, " ").trim();
  const m = /^(?:option|opt|ans|answer|jawab|uttar)?\s*[:\-]?\s*([abcd])\s*\)?$/.exec(t);
  return m ? ["abcd".indexOf(m[1]!) + 1] : null;
}

/** Viewer guess -> [1..4]: the letter, or the option's name ("karna" — whole word only). Needs the post number. */
export function parseKhmGuess(text: string, n: number): number[] | null {
  const t = ` ${text.toLowerCase()} `;
  const { options } = kaunHoonMainOptions(n);
  const byName = options.findIndex((o) => new RegExp(`(^|[^a-z])${o.toLowerCase()}([^a-z]|$)`).test(t));
  if (byName >= 0) return [byName + 1];
  const m = /(?:^|[^a-z])([abcd])(?=[^a-z]|$)/.exec(t);
  return m ? ["abcd".indexOf(m[1]!) + 1] : null;
}

export function kaunHoonMainMeta(n: number) {
  const c = kaunHoonMainCharacter(n);
  const { options } = kaunHoonMainOptions(n);
  return {
    title: `Main Kaun Hoon? 3 suraag, 1 jawab 🤔 | Kaun Hoon Main #${n} #shorts`,
    description: [
      "3 suraag suno aur batao main kaun hoon 👇",
      options.map((o, i) => `${KHM_LETTERS[i]}: ${o}`).join(" · "),
      "Sahi jawab agli video mein — FOLLOW karo!",
      `Suraag ka source: ${c.sources}`,
      "", "#mahabharat #ramayan #mythologyquiz #sanatandharma #shorts"
    ].join("\n"),
    tags: ["kaun hoon main", "mythology quiz", "mahabharat quiz", "ramayan quiz", "guess the character", "hindu mythology", "sanatan dharma", "digital immortals", "shorts"],
    caption: "Main kaun hoon? 3 suraag 🤔 Jawab comment mein (A/B/C/D) 👇 Sahi jawab agli video mein!\n#mahabharat #ramayan #mythologyquiz #reels",
    language: "hi",
    categoryId: "27"
  };
}
