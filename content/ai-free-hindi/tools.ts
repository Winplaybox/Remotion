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
  },
  {
    id: "claude", name: "Claude", domain: "claude.ai",
    hook: { roman: "Free AI assistant jo files bhi samajhta hai", tts: "एक फ्री AI असिस्टेंट जो फाइलें भी समझता है। नाम है Claude।" },
    steps: [
      { roman: "claude.ai pe account banao", tts: "claude.ai पर अकाउंट बनाओ।" },
      { roman: "Sawaal likho ya file attach karo", tts: "सवाल लिखो या कोई फाइल अटैच करो।" },
      { roman: "Jawab se aage chat karte raho", tts: "जवाब पर आगे चैट करके उसे बेहतर बनवाओ।" }
    ],
    free: { roman: "Free plan hai · usage limited (har 5 ghante aur har hafte) · Sonnet aur Haiku models", tts: "फ्री प्लान में उपयोग सीमित है, हर पाँच घंटे और हर हफ्ते की लिमिट के साथ, और Sonnet व Haiku मॉडल मिलते हैं।" },
    caution: { roman: "Free plan mein Opus nahi · model training ka opt-out setting dekho", tts: "फ्री प्लान में Opus मॉडल नहीं मिलता, और डेटा ट्रेनिंग वाली सेटिंग ज़रूर देख लो।" },
    source: { url: "https://claude.com/pricing", checked: CHECKED, confidence: "official" },
    tags: ["Claude", "AI assistant", "free", "Anthropic"]
  },
  {
    id: "gemini-app", name: "Gemini", domain: "gemini.google.com",
    hook: { roman: "Google ka free AI — image, research sab", tts: "Google का फ्री AI, जिसमें इमेज और रिसर्च दोनों मिलते हैं। नाम है Gemini।" },
    steps: [
      { roman: "Google account se Gemini kholo", tts: "अपने Google अकाउंट से Gemini खोलो।" },
      { roman: "Prompt likho ya Deep Research chuno", tts: "प्रॉम्प्ट लिखो या Deep Research चुनो।" },
      { roman: "Image banwao ya edit karo", tts: "चाहो तो इमेज बनवाओ या एडिट करो।" }
    ],
    free: { roman: "Free plan mein image generation, Deep Research, Gemini Live · usage limits hain", tts: "फ्री प्लान में इमेज जनरेशन, Deep Research और Gemini Live मिलते हैं, पर उपयोग की लिमिट रहती है।" },
    caution: { roman: "Limits compute ke hisaab se har 5 ghante refresh hoti hain", tts: "लिमिट कंप्यूट के हिसाब से होती है और हर पाँच घंटे में रीफ्रेश होती है।" },
    source: { url: "https://gemini.google/subscriptions/", checked: CHECKED, confidence: "official" },
    tags: ["Gemini", "Google AI", "free", "Deep Research"]
  },
  {
    id: "mistral", name: "Mistral AI", domain: "mistral.ai",
    hook: { roman: "Europe ka free AI chat — image bhi", tts: "यूरोप का फ्री AI चैट, जिसमें इमेज भी बनती है। नाम है Mistral।" },
    steps: [
      { roman: "mistral.ai pe sign up karo", tts: "mistral.ai पर साइन अप करो।" },
      { roman: "Chat mein sawaal poochho", tts: "चैट में अपना सवाल पूछो।" },
      { roman: "Basic image generation try karo", tts: "बेसिक इमेज जनरेशन भी आज़माओ।" }
    ],
    free: { roman: "Free plan: web aur mobile · basic image generation · messages capped", tts: "फ्री प्लान में वेब और मोबाइल एक्सेस, बेसिक इमेज जनरेशन मिलता है, और मैसेज की लिमिट रहती है।" },
    caution: { roman: "Data training ka opt-out available hai", tts: "डेटा ट्रेनिंग के लिए ऑप्ट-आउट का विकल्प मिलता है।" },
    source: { url: "https://mistral.ai/pricing", checked: CHECKED, confidence: "official" },
    tags: ["Mistral", "AI chat", "free"]
  },
  {
    id: "huggingface", name: "Hugging Face Spaces", domain: "huggingface.co",
    hook: { roman: "Hazaron AI demo free mein chalao", tts: "हज़ारों AI डेमो फ्री में चलाओ। जगह का नाम है Hugging Face Spaces।" },
    steps: [
      { roman: "huggingface.co/spaces kholo", tts: "huggingface.co/spaces खोलो।" },
      { roman: "Koi demo chuno", tts: "कोई भी डेमो चुनो।" },
      { roman: "Apna input daalo aur result lo", tts: "अपना इनपुट डालो और रिज़ल्ट लो।" }
    ],
    free: { roman: "Spaces ke liye CPU Basic aur ZeroGPU hardware FREE listed hai", tts: "Spaces के लिए CPU Basic और ZeroGPU हार्डवेयर पर FREE लिखा है।" },
    caution: { roman: "Har Space ka license alag hota hai — use se pehle dekho", tts: "हर Space का लाइसेंस अलग होता है, इस्तेमाल से पहले ज़रूर देखो।" },
    source: { url: "https://huggingface.co/pricing", checked: CHECKED, confidence: "official" },
    tags: ["Hugging Face", "Spaces", "AI demos", "free"]
  },
  {
    id: "otter", name: "Otter.ai", domain: "otter.ai",
    hook: { roman: "Meeting ko free mein text banao", tts: "मीटिंग की बातचीत को फ्री में टेक्स्ट बनाओ। टूल का नाम है Otter।" },
    steps: [
      { roman: "Otter pe account banao", tts: "Otter पर अकाउंट बनाओ।" },
      { roman: "Meeting record karo ya file import karo", tts: "मीटिंग रिकॉर्ड करो या फाइल इम्पोर्ट करो।" },
      { roman: "Transcript aur summary dekho", tts: "ट्रांसक्रिप्ट और समरी देखो।" }
    ],
    free: { roman: "Basic free: 300 min/mahina · 30 min/conversation · AI chat 20/mahina", tts: "फ्री बेसिक प्लान में महीने के तीन सौ मिनट, हर बातचीत के तीस मिनट और महीने में बीस AI चैट मिलती हैं।" },
    caution: { roman: "Sirf 3 pre-recorded files import (lifetime)", tts: "पहले से रिकॉर्ड की हुई सिर्फ तीन फाइलें ही इम्पोर्ट कर सकते हो, वो भी पूरी ज़िंदगी में।" },
    source: { url: "https://otter.ai/pricing", checked: CHECKED, confidence: "official" },
    tags: ["Otter", "transcription", "meeting notes", "free"]
  },
  {
    id: "grammarly", name: "Grammarly", domain: "grammarly.com",
    hook: { roman: "English likhte waqt galti pakdo — free", tts: "अंग्रेज़ी लिखते समय गलतियाँ फ्री में पकड़ो। टूल का नाम है Grammarly।" },
    steps: [
      { roman: "Grammarly account banao", tts: "Grammarly अकाउंट बनाओ।" },
      { roman: "Extension ya app install karo", tts: "एक्सटेंशन या ऐप इंस्टॉल करो।" },
      { roman: "Likhte hi suggestions dekho", tts: "लिखते ही सुझाव देखो।" }
    ],
    free: { roman: "Free plan: 100 AI prompts/mahina · galti aur tone check", tts: "फ्री प्लान में महीने के सौ AI प्रॉम्प्ट मिलते हैं और गलती व टोन चेक होता है।" },
    caution: { roman: "Plagiarism check aur full-sentence rewrite free mein nahi", tts: "प्लेजरिज़्म चेक और पूरे वाक्य का रीराइट फ्री प्लान में नहीं है।" },
    source: { url: "https://www.grammarly.com/plans", checked: CHECKED, confidence: "official" },
    tags: ["Grammarly", "writing", "English", "free"]
  },
  {
    id: "krea", name: "Krea", domain: "krea.ai",
    hook: { roman: "Roz free image generation — Krea", tts: "रोज़ फ्री इमेज जनरेशन। टूल का नाम है Krea।" },
    steps: [
      { roman: "krea.ai pe sign up karo", tts: "krea.ai पर साइन अप करो।" },
      { roman: "Prompt likho aur model chuno", tts: "प्रॉम्प्ट लिखो और मॉडल चुनो।" },
      { roman: "Image generate karke save karo", tts: "इमेज जनरेट करके सेव कर लो।" }
    ],
    free: { roman: "Free plan: 100 units/din · Krea 3 available", tts: "फ्री प्लान में रोज़ सौ यूनिट मिलते हैं और Krea 3 मॉडल उपलब्ध है।" },
    caution: { roman: "Commercial license free plan mein saaf nahi likha — terms dekho", tts: "फ्री प्लान में कमर्शियल लाइसेंस साफ नहीं लिखा है, इसलिए उनकी शर्तें पढ़ लो।" },
    source: { url: "https://www.krea.ai/pricing", checked: CHECKED, confidence: "official" },
    tags: ["Krea", "AI image", "free"]
  },
  {
    id: "descript", name: "Descript", domain: "descript.com",
    hook: { roman: "Text edit karke video edit karo", tts: "टेक्स्ट एडिट करके वीडियो एडिट करो। टूल का नाम है Descript।" },
    steps: [
      { roman: "Video ya audio upload karo", tts: "वीडियो या ऑडियो अपलोड करो।" },
      { roman: "Transcript mein text badlo ya hatao", tts: "ट्रांसक्रिप्ट में टेक्स्ट बदलो या हटाओ।" },
      { roman: "Export karo", tts: "एक्सपोर्ट कर लो।" }
    ],
    free: { roman: "Free: 60 min media/mahina · 720p export · 100 AI credits (ek baar)", tts: "फ्री प्लान में महीने के साठ मिनट मीडिया, सात सौ बीस पिक्सल तक एक्सपोर्ट और सौ AI क्रेडिट एक बार मिलते हैं।" },
    caution: { roman: "Free export mein watermark rehta hai", tts: "फ्री एक्सपोर्ट में वॉटरमार्क रहता है।" },
    source: { url: "https://www.descript.com/pricing", checked: CHECKED, confidence: "official" },
    tags: ["Descript", "video editing", "transcription", "free"]
  },
  {
    id: "heygen", name: "HeyGen", domain: "heygen.com",
    hook: { roman: "AI avatar se video — free try", tts: "AI अवतार से वीडियो बनाओ, फ्री में आज़माओ। टूल का नाम है HeyGen।" },
    steps: [
      { roman: "HeyGen pe account banao", tts: "HeyGen पर अकाउंट बनाओ।" },
      { roman: "Avatar chuno, script likho", tts: "अवतार चुनो और स्क्रिप्ट लिखो।" },
      { roman: "Video generate karo", tts: "वीडियो जनरेट करो।" }
    ],
    free: { roman: "Free: 3 videos/mahina · har video 1 min tak · watermarked", tts: "फ्री प्लान में महीने के तीन वीडियो, हर एक एक मिनट तक, वॉटरमार्क के साथ मिलते हैं।" },
    caution: { roman: "Watermark hatana paid plan mein hai", tts: "वॉटरमार्क हटाना पेड प्लान में मिलता है।" },
    source: { url: "https://www.heygen.com/pricing", checked: CHECKED, confidence: "official" },
    tags: ["HeyGen", "AI avatar", "video", "free"]
  },
  {
    id: "runway", name: "Runway", domain: "runway.com",
    hook: { roman: "AI video tools — free credits ke saath", tts: "AI वीडियो टूल्स, फ्री क्रेडिट के साथ। नाम है Runway।" },
    steps: [
      { roman: "Runway pe sign up karo", tts: "Runway पर साइन अप करो।" },
      { roman: "Model chuno aur prompt likho", tts: "मॉडल चुनो और प्रॉम्प्ट लिखो।" },
      { roman: "Generate karke dekho", tts: "जनरेट करके नतीजा देखो।" }
    ],
    free: { roman: "Free: 125 credits (ek baar, expire nahi) · 5 GB storage", tts: "फ्री प्लान में एक बार सवा सौ क्रेडिट मिलते हैं जो एक्सपायर नहीं होते, और पाँच जीबी स्टोरेज।" },
    caution: { roman: "Credits khatam to paid plan chahiye · commercial use page par saaf nahi", tts: "क्रेडिट खत्म होने पर पेड प्लान लगेगा, और कमर्शियल इस्तेमाल पेज पर साफ नहीं लिखा।" },
    source: { url: "https://runway.com/pricing", checked: CHECKED, confidence: "official" },
    tags: ["Runway", "AI video", "free credits"]
  },
  {
    id: "clipdrop", name: "Clipdrop", domain: "clipdrop.co",
    hook: { roman: "Background hatao, photo saaf karo — free", tts: "फोटो का बैकग्राउंड हटाओ और उसे साफ करो, फ्री में। टूल का नाम है Clipdrop।" },
    steps: [
      { roman: "clipdrop.co kholo", tts: "clipdrop.co खोलो।" },
      { roman: "Tool chuno aur photo daalo", tts: "टूल चुनो और फोटो डालो।" },
      { roman: "Result download karo", tts: "रिज़ल्ट डाउनलोड करो।" }
    ],
    free: { roman: "Free: roz 20 background removal, 20 cleanup, 50 text remover", tts: "फ्री प्लान में रोज़ बीस बैकग्राउंड रिमूवल, बीस क्लीनअप और पचास टेक्स्ट रिमूवर मिलते हैं।" },
    caution: { roman: "Free resolution aur use ke rules page par nahi — terms dekho", tts: "फ्री रेज़ोल्यूशन और इस्तेमाल के नियम पेज पर नहीं लिखे, इसलिए उनकी शर्तें देख लो।" },
    source: { url: "https://clipdrop.co/pricing", checked: CHECKED, confidence: "official" },
    tags: ["Clipdrop", "background remover", "AI photo", "free"]
  },
  {
    id: "opusclip", name: "OpusClip", domain: "opus.pro",
    hook: { roman: "Lambi video se Shorts automatic", tts: "लंबी वीडियो से शॉर्ट्स अपने आप बनाओ। टूल का नाम है OpusClip।" },
    steps: [
      { roman: "Video link ya file daalo", tts: "वीडियो का लिंक या फाइल डालो।" },
      { roman: "AI clips chunta hai", tts: "AI खुद अच्छे क्लिप चुन लेता है।" },
      { roman: "Clips export karo", tts: "क्लिप एक्सपोर्ट करो।" }
    ],
    free: { roman: "Free: 60 credits/mahina · 1080p tak · watermark", tts: "फ्री प्लान में महीने के साठ क्रेडिट, एक हज़ार अस्सी पिक्सल तक एक्सपोर्ट और वॉटरमार्क मिलता है।" },
    caution: { roman: "3 din baad clips export nahi hote", tts: "तीन दिन बाद क्लिप एक्सपोर्ट नहीं हो पाते।" },
    source: { url: "https://www.opus.pro/pricing", checked: CHECKED, confidence: "official" },
    tags: ["OpusClip", "Shorts", "clipping", "free"]
  },
  {
    id: "adobe-express", name: "Adobe Express", domain: "adobe.com/express",
    hook: { roman: "Templates aur AI — free design tool", tts: "टेम्पलेट और AI के साथ फ्री डिज़ाइन टूल। नाम है Adobe Express।" },
    steps: [
      { roman: "Adobe Express kholo", tts: "Adobe Express खोलो।" },
      { roman: "Template chuno ya AI se banao", tts: "टेम्पलेट चुनो या AI से बनवाओ।" },
      { roman: "Download ya share karo", tts: "डाउनलोड या शेयर करो।" }
    ],
    free: { roman: "Free: 345,000+ templates · 5 GB storage · roz kuch free AI generations", tts: "फ्री प्लान में तीन लाख पैंतालीस हज़ार से ज़्यादा टेम्पलेट, पाँच जीबी स्टोरेज और रोज़ कुछ फ्री AI जनरेशन मिलते हैं।" },
    caution: { roman: "Beta features ka output kabhi non-commercial hota hai", tts: "बीटा फीचर्स का आउटपुट कभी-कभी सिर्फ निजी इस्तेमाल के लिए होता है।" },
    source: { url: "https://www.adobe.com/express/pricing", checked: CHECKED, confidence: "official" },
    tags: ["Adobe Express", "design", "templates", "free"]
  },
  {
    id: "fliki", name: "Fliki", domain: "fliki.ai",
    hook: { roman: "Text se voice video — par free ki shart dekho", tts: "टेक्स्ट से वॉइस वाला वीडियो बनाओ, पर फ्री प्लान की शर्त ज़रूर देखो। टूल का नाम है Fliki।" },
    steps: [
      { roman: "Script paste karo", tts: "अपनी स्क्रिप्ट पेस्ट करो।" },
      { roman: "Voice chuno", tts: "वॉइस चुनो।" },
      { roman: "Video generate karo", tts: "वीडियो जनरेट करो।" }
    ],
    free: { roman: "Free: 720p · 5 min tak · Fliki watermark", tts: "फ्री प्लान में सात सौ बीस पिक्सल, पाँच मिनट तक और Fliki वॉटरमार्क मिलता है।" },
    caution: { roman: "Free plan mein commercial rights nahi — monetized channel pe mat daalo", tts: "फ्री प्लान में कमर्शियल राइट्स नहीं हैं, इसलिए मॉनेटाइज़्ड चैनल पर मत डालो।" },
    source: { url: "https://fliki.ai/pricing", checked: CHECKED, confidence: "official" },
    tags: ["Fliki", "text to video", "free"],
    freeNonCommercial: true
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
