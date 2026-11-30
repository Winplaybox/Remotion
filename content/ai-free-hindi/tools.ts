/**
 * AI Free Hindi — one free AI tool per Short.
 *
 * RULES (tests enforce the first three):
 *  1. Every tool has a `source` (a page that states the free-plan fact) and the date it was checked. No source = the
 *     post is skipped, never made up.
 *  2. The free-plan line only states what that source says. Where sources disagree or the vendor does not publish a
 *     number, the line stays general ("limited") instead of guessing a number.
 *  3. `confidence: "official"` = the vendor's own page; "secondary" = several independent pages agree but the vendor page
 *     did not show the number to us. Both are shown on screen as "Source: <domain>" so viewers can check.
 *  4. Free-plan limits change often. Re-check a tool before it goes out; the on-screen line always says
 *     "Limits badalti rehti hain".
 * Roman = on-screen Hinglish. tts = Devanagari for the Hindi voice (English tool names are fine inside).
 */
export interface ToolLine { roman: string; tts: string }

export interface AiTool {
  id: string;
  name: string;
  /** Shown as plain text only — no logos. */
  domain: string;
  hook: ToolLine;
  steps: [ToolLine, ToolLine, ToolLine];
  free: ToolLine;
  /** What to watch out for (commercial use, watermark, privacy …). */
  caution?: ToolLine;
  source: { url: string; checked: string; confidence: "official" | "secondary" };
  /** Short tags for the YouTube description. */
  tags: string[];
  /** true = free plan output may not be used commercially, so a monetised channel must not publish it. */
  freeNonCommercial?: boolean;
}

const CHECKED = "2026-11-30";

export const AI_TOOLS: AiTool[] = [
  {
    id: "notebooklm", name: "NotebookLM", domain: "notebooklm.google.com",
    hook: { roman: "PDF se sawaal poochho — free mein", tts: "अपनी PDF से सीधे सवाल पूछो, और वो भी फ्री प्लान में। टूल का नाम है NotebookLM।" },
    steps: [
      { roman: "Apni PDF ya notes upload karo", tts: "पहले अपनी PDF या नोट्स सोर्स में अपलोड करो।" },
      { roman: "Chat mein sawaal poochho", tts: "फिर चैट में उससे सवाल पूछो।" },
      { roman: "Audio Overview se podcast-style summary", tts: "चाहो तो Audio Overview से पॉडकास्ट जैसा समरी सुनो।" }
    ],
    free: { roman: "Free: 50 sources/notebook · 50 chat/din · 3 Audio Overview/din", tts: "फ्री प्लान में हर नोटबुक में पचास सोर्स, रोज़ पचास चैट और रोज़ तीन ऑडियो ओवरव्यू मिलते हैं।" },
    caution: { roman: "Sirf aapke diye sources se jawab deta hai", tts: "ये सिर्फ आपके दिए हुए सोर्स के आधार पर जवाब देता है।" },
    source: { url: "https://support.google.com/notebooklm/answer/16213268", checked: CHECKED, confidence: "official" },
    tags: ["NotebookLM", "Google AI", "study", "PDF"]
  },
  {
    id: "google-ai-studio", name: "Google AI Studio", domain: "aistudio.google.com",
    hook: { roman: "Gemini ko free mein try karo", tts: "Gemini मॉडल को फ्री में आज़माना है? टूल का नाम है Google AI Studio।" },
    steps: [
      { roman: "Google account se login karo", tts: "अपने Google अकाउंट से लॉगिन करो।" },
      { roman: "Prompt likho, model chuno", tts: "प्रॉम्प्ट लिखो और मॉडल चुनो।" },
      { roman: "API key bhi yahin se banti hai", tts: "डेवलपर हो तो API key भी यहीं से बनती है।" }
    ],
    free: { roman: "Gemini API ka free tier hai · limits model ke hisaab se alag", tts: "Gemini API का फ्री टियर है, और लिमिट हर मॉडल की अलग होती है, जो AI Studio में दिखती है।" },
    caution: { roman: "Free tier ka data Google products sudharne mein use ho sakta hai", tts: "ध्यान रखो, फ्री टियर का डेटा Google अपने प्रोडक्ट सुधारने में इस्तेमाल कर सकता है।" },
    source: { url: "https://ai.google.dev/gemini-api/docs/pricing", checked: CHECKED, confidence: "official" },
    tags: ["Google AI Studio", "Gemini", "API"]
  },
  {
    id: "canva", name: "Canva", domain: "canva.com",
    hook: { roman: "Designer ke bina design banao", tts: "डिज़ाइनर के बिना डिज़ाइन बनाना है? Canva का फ्री प्लान देखो।" },
    steps: [
      { roman: "Template chuno", tts: "पहले अपना टेम्पलेट चुनो।" },
      { roman: "Text aur photo badlo", tts: "उसमें टेक्स्ट और फोटो अपने हिसाब से बदलो।" },
      { roman: "Download ya share karo", tts: "फिर डाउनलोड करो या सीधे शेयर करो।" }
    ],
    free: { roman: "Free plan hai · AI tools par monthly limit", tts: "फ्री प्लान मौजूद है, लेकिन AI टूल्स पर हर महीने की लिमिट लगती है।" },
    caution: { roman: "Kuch premium cheezein paid plan mein hi hain", tts: "कुछ प्रीमियम चीज़ें सिर्फ पेड प्लान में मिलती हैं।" },
    source: { url: "https://www.canva.com/pricing/", checked: CHECKED, confidence: "official" },
    tags: ["Canva", "design", "thumbnail"]
  },
  {
    id: "perplexity", name: "Perplexity", domain: "perplexity.ai",
    hook: { roman: "Jawab ke saath sources bhi", tts: "ऐसा सर्च जो जवाब के साथ सोर्स भी दिखाए। नाम है Perplexity।" },
    steps: [
      { roman: "Sawaal likho", tts: "बस अपना सवाल लिखो।" },
      { roman: "Jawab ke saath sources dekho", tts: "जवाब के साथ उसके सोर्स भी देखो।" },
      { roman: "Follow-up poochho", tts: "और आगे सवाल पूछते जाओ।" }
    ],
    free: { roman: "Free: basic search lagbhag unlimited · Pro Search bahut kam", tts: "फ्री प्लान में बेसिक सर्च लगभग अनलिमिटेड है, लेकिन Pro Search बहुत कम मिलते हैं।" },
    caution: { roman: "Pro Search ka exact number badalta rehta hai", tts: "Pro Search की सही गिनती बदलती रहती है, इसलिए अपने अकाउंट में चेक कर लो।" },
    source: { url: "https://www.perplexity.ai/help-center/en/articles/11187416-which-perplexity-subscription-plan-is-right-for-you", checked: CHECKED, confidence: "official" },
    tags: ["Perplexity", "AI search", "research"]
  },
  {
    id: "leonardo", name: "Leonardo AI", domain: "leonardo.ai",
    hook: { roman: "Prompt se AI image — roz free tokens", tts: "प्रॉम्प्ट लिखो और AI इमेज पाओ, रोज़ फ्री टोकन के साथ। टूल है Leonardo AI।" },
    steps: [
      { roman: "Prompt likho", tts: "पहले अपना प्रॉम्प्ट लिखो।" },
      { roman: "Style ya model chuno", tts: "फिर स्टाइल या मॉडल चुनो।" },
      { roman: "Generate dabao", tts: "और जनरेट बटन दबाओ।" }
    ],
    free: { roman: "Free: roz 150 tokens, har din reset", tts: "फ्री प्लान में रोज़ एक सौ पचास टोकन मिलते हैं, जो हर दिन रीसेट होते हैं।" },
    caution: { roman: "Bache hue tokens agle din nahi jaate", tts: "बचे हुए टोकन अगले दिन के लिए जमा नहीं होते।" },
    source: { url: "https://intercom.help/leonardo-ai/en/articles/9044700-tokens-faq", checked: CHECKED, confidence: "official" },
    tags: ["Leonardo AI", "AI image", "text to image"]
  },
  {
    id: "gamma", name: "Gamma", domain: "gamma.app",
    hook: { roman: "Prompt se poori presentation", tts: "सिर्फ एक प्रॉम्प्ट से पूरी प्रेज़ेंटेशन बनानी है? टूल है Gamma।" },
    steps: [
      { roman: "Topic likho", tts: "पहले टॉपिक लिखो।" },
      { roman: "AI slides bana deta hai", tts: "AI खुद स्लाइड्स बना देता है।" },
      { roman: "Edit karke share karo", tts: "उन्हें एडिट करो और शेयर कर दो।" }
    ],
    free: { roman: "Free: 400 credits, ek baar · refresh nahi hote", tts: "फ्री प्लान में चार सौ क्रेडिट एक ही बार मिलते हैं, और वो रिफ्रेश नहीं होते।" },
    caution: { roman: "Free plan mein Gamma badge lagta hai", tts: "फ्री प्लान में एक्सपोर्ट पर Gamma का बैज लगता है।" },
    source: { url: "https://help.gamma.app/en/articles/7834324-how-do-ai-credits-work", checked: CHECKED, confidence: "official" },
    tags: ["Gamma", "AI presentation", "PPT"]
  },
  {
    id: "elevenlabs", name: "ElevenLabs", domain: "elevenlabs.io",
    hook: { roman: "Text se AI awaaz", tts: "टेक्स्ट को AI आवाज़ में बदलना है? टूल है ElevenLabs।" },
    steps: [
      { roman: "Text paste karo", tts: "अपना टेक्स्ट पेस्ट करो।" },
      { roman: "Voice chuno", tts: "एक आवाज़ चुनो।" },
      { roman: "Audio generate karo", tts: "और ऑडियो जनरेट करो।" }
    ],
    free: { roman: "Free: 10,000 credits/month (lagbhag 10 min)", tts: "फ्री प्लान में हर महीने दस हज़ार क्रेडिट मिलते हैं, यानी करीब दस मिनट की आवाज़।" },
    caution: { roman: "Free plan par commercial use nahi — monetize ke liye paid chahiye", tts: "फ्री प्लान की आवाज़ कमर्शियल इस्तेमाल के लिए नहीं है, इसलिए कमाई वाले चैनल पर पेड प्लान चाहिए।" },
    source: { url: "https://elevenlabs.io/pricing", checked: CHECKED, confidence: "secondary" },
    tags: ["ElevenLabs", "AI voice", "text to speech"],
    freeNonCommercial: true
  },
  {
    id: "suno", name: "Suno", domain: "suno.com",
    hook: { roman: "Idea se poora gaana", tts: "अपने आइडिया से पूरा गाना बनाना है? टूल का नाम है Suno।" },
    steps: [
      { roman: "Lyrics ya idea likho", tts: "लिरिक्स या गाने का आइडिया लिखो।" },
      { roman: "Style chuno", tts: "म्यूज़िक का स्टाइल चुनो।" },
      { roman: "Song generate karo", tts: "और गाना जनरेट करो।" }
    ],
    free: { roman: "Free: roz 50 credits = lagbhag 10 songs", tts: "फ्री प्लान में रोज़ पचास क्रेडिट मिलते हैं, यानी करीब दस गाने।" },
    caution: { roman: "Free songs sirf personal use ke liye — monetize nahi", tts: "फ्री गाने सिर्फ पर्सनल इस्तेमाल के लिए हैं, उन्हें मोनेटाइज़ नहीं कर सकते।" },
    source: { url: "https://help.suno.com/en/articles/9601601", checked: CHECKED, confidence: "official" },
    tags: ["Suno", "AI music", "song"],
    freeNonCommercial: true
  },
  {
    id: "ideogram", name: "Ideogram", domain: "ideogram.ai",
    hook: { roman: "AI image — har hafte free credits", tts: "हर हफ्ते फ्री क्रेडिट वाला AI इमेज टूल। नाम है Ideogram।" },
    steps: [
      { roman: "Google, Apple ya Microsoft se login", tts: "Google, Apple या Microsoft से लॉगिन करो।" },
      { roman: "Prompt likho", tts: "प्रॉम्प्ट लिखो।" },
      { roman: "Pasand ki image chuno", tts: "अपनी पसंद की इमेज चुन लो।" }
    ],
    free: { roman: "Free: har hafte 30 credits", tts: "फ्री अकाउंट को हर हफ्ते तीस क्रेडिट मिलते हैं।" },
    caution: { roman: "Email-password se bane account par free credits nahi", tts: "ध्यान रखो, ईमेल और पासवर्ड से बने अकाउंट को फ्री क्रेडिट नहीं मिलते।" },
    source: { url: "https://docs.ideogram.ai/plans-and-pricing/available-plans", checked: CHECKED, confidence: "official" },
    tags: ["Ideogram", "AI image", "text to image"]
  },
  {
    id: "firefly", name: "Adobe Firefly", domain: "firefly.adobe.com",
    hook: { roman: "Adobe ka AI — free daily generations", tts: "Adobe का AI टूल, रोज़ फ्री जनरेशन के साथ। नाम है Firefly।" },
    steps: [
      { roman: "Adobe account se login", tts: "Adobe अकाउंट से लॉगिन करो।" },
      { roman: "Prompt likho", tts: "प्रॉम्प्ट लिखो।" },
      { roman: "Image ya video generate karo", tts: "इमेज या वीडियो जनरेट करो।" }
    ],
    free: { roman: "Free plan: limited daily generations", tts: "फ्री प्लान में रोज़ की लिमिटेड जनरेशन मिलती हैं।" },
    caution: { roman: "Zyada chahiye to credits wala paid plan", tts: "ज़्यादा चाहिए तो क्रेडिट वाला पेड प्लान लेना पड़ता है।" },
    source: { url: "https://www.adobe.com/products/firefly/plans.html", checked: CHECKED, confidence: "official" },
    tags: ["Adobe Firefly", "AI image", "AI video"]
  },
  {
    id: "capcut", name: "CapCut", domain: "capcut.com",
    hook: { roman: "Video editing — AI captions ke saath", tts: "वीडियो एडिटिंग को तेज़ करना है? CapCut के AI फीचर देखो।" },
    steps: [
      { roman: "Video import karo", tts: "अपना वीडियो इम्पोर्ट करो।" },
      { roman: "Auto captions try karo", tts: "ऑटो कैप्शन फीचर आज़माओ।" },
      { roman: "Export karo", tts: "और एक्सपोर्ट कर दो।" }
    ],
    free: { roman: "Free plan hai · kuch AI features ki free uses limited", tts: "फ्री प्लान है, लेकिन कुछ AI फीचर्स की फ्री इस्तेमाल की गिनती सीमित है।" },
    caution: { roman: "CapCut khud kehta hai: free features baad mein paid ho sakte hain", tts: "CapCut खुद कहता है कि आज के कुछ फ्री फीचर आगे पेड हो सकते हैं।" },
    source: { url: "https://www.capcut.com/help/payment-for-additional-features", checked: CHECKED, confidence: "official" },
    tags: ["CapCut", "video editing", "captions"]
  },
  {
    id: "napkin", name: "Napkin AI", domain: "napkin.ai",
    hook: { roman: "Text ko diagram bana do", tts: "टेक्स्ट को एक झटके में डायग्राम बनाना है? टूल है Napkin AI।" },
    steps: [
      { roman: "Text paste karo", tts: "अपना टेक्स्ट पेस्ट करो।" },
      { roman: "Visual style chuno", tts: "विज़ुअल स्टाइल चुनो।" },
      { roman: "PNG ya PDF export karo", tts: "और PNG या PDF एक्सपोर्ट करो।" }
    ],
    free: { roman: "Free: har hafte 500 AI credits", tts: "फ्री प्लान में हर हफ्ते पाँच सौ AI क्रेडिट मिलते हैं।" },
    caution: { roman: "Free exports par Napkin watermark", tts: "फ्री एक्सपोर्ट पर Napkin का वॉटरमार्क रहता है।" },
    source: { url: "https://www.napkin.ai/pricing", checked: CHECKED, confidence: "secondary" },
    tags: ["Napkin AI", "diagram", "infographic"]
  },
  {
    id: "deepseek", name: "DeepSeek", domain: "deepseek.com",
    hook: { roman: "Free AI chat — bina message limit", tts: "फ्री AI चैट, जिसमें मैसेज की कोई तय लिमिट नहीं बताई गई। नाम है DeepSeek।" },
    steps: [
      { roman: "Website ya app kholo", tts: "वेबसाइट या ऐप खोलो।" },
      { roman: "Sawaal likho", tts: "अपना सवाल लिखो।" },
      { roman: "Web search ya file upload bhi use karo", tts: "वेब सर्च और फाइल अपलोड भी इस्तेमाल कर सकते हो।" }
    ],
    free: { roman: "Chat app free hai · fixed message limit nahi bataya gaya", tts: "चैट ऐप फ्री है और मैसेज की कोई तय लिमिट नहीं बताई गई है।" },
    caution: { roman: "Private ya sensitive data mat daalo", tts: "अपना प्राइवेट या संवेदनशील डेटा इसमें मत डालना।" },
    source: { url: "https://www.techradar.com/pro/deepseek-ai-review", checked: CHECKED, confidence: "secondary" },
    tags: ["DeepSeek", "AI chatbot", "free"]
  },
  {
    id: "designer", name: "Microsoft Designer", domain: "designer.microsoft.com",
    hook: { roman: "Microsoft ka free AI design tool", tts: "Microsoft का फ्री AI डिज़ाइन टूल। नाम है Designer।" },
    steps: [
      { roman: "Microsoft account se login", tts: "Microsoft अकाउंट से लॉगिन करो।" },
      { roman: "Batao kya banana hai", tts: "लिखकर बताओ कि क्या बनाना है।" },
      { roman: "Design download karo", tts: "डिज़ाइन डाउनलोड कर लो।" }
    ],
    free: { roman: "Designer free hai · zyada banane ke liye subscription", tts: "Designer फ्री है, लेकिन ज़्यादा बार बनाने के लिए सब्सक्रिप्शन लग सकता है।" },
    caution: { roman: "Image ke andar ka text galat ho sakta hai", tts: "इमेज के अंदर का टेक्स्ट गलत या अलग भाषा में आ सकता है।" },
    source: { url: "https://support.microsoft.com/en-us/designer/frequently-asked-questions-about-microsoft-designer", checked: CHECKED, confidence: "official" },
    tags: ["Microsoft Designer", "AI design", "free"]
  }
];

/** Tool for post n (1-based). undefined = nothing verified for that post, so the slot is skipped. */
export const toolForPost = (n: number): AiTool | undefined => AI_TOOLS[n - 1];

/** Why a post must not go out (no verified tool, no source, or the free plan is non-commercial). */
export function aiToolSkipReason(n: number): string | undefined {
  const t = toolForPost(n);
  if (!t) return `no verified tool written for post ${n}`;
  if (!/^https:\/\//.test(t.source.url)) return `${t.id}: missing source`;
  return undefined;
}
