"use strict";

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const PDF_MESSAGE =
    "Sorry for the inconvenience! PDF files are currently not supported. Please convert your PDF pages into JPG images and upload the ingredient label again.";

const IS_FILE_PREVIEW = window.location.protocol === "file:";
const API_BASE = IS_FILE_PREVIEW ? "http://localhost:3002" : "";
const serverAlert = document.getElementById("serverAlert");

async function checkServer() {
    if (!serverAlert) return;
    try {
        const response = await fetch(`${API_BASE || ""}/api/health`, { cache: "no-store" });
        if (!response.ok) throw new Error("Server health check failed.");
        serverAlert.hidden = true;
    } catch (error) {
        serverAlert.hidden = false;
    }
}

document.getElementById("retryServer")?.addEventListener("click", checkServer);
checkServer();

function requireServerPreview() {
    return true;
}

function friendlyFetchError(error) {
    if (IS_FILE_PREVIEW && (error instanceof TypeError || /fetch|network/i.test(error.message || ""))) {
        return "The preview cannot connect to the app server. Start npm start in the project terminal, keep it running, then reload this page.";
    }
    return error.message || "Unable to connect to the app server.";
}

const LANGUAGE_NAMES = {
    en: "English",
    hi: "Hindi",
    bn: "Bengali",
    te: "Telugu",
    ta: "Tamil",
    mr: "Marathi",
    gu: "Gujarati",
    kn: "Kannada",
    ml: "Malayalam",
    pa: "Punjabi",
    ur: "Urdu",
    or: "Odia"
};

const translations = {
    en: {
        language:"Language", dashboard:"Dashboard", scanner:"Ingredient Scanner", history:"Scan History", saved:"Saved Reports",
        library:"Ingredient Library", compare:"Product Comparisons", settings:"Settings", kicker:"AI PRODUCT INTELLIGENCE",
        welcome:"Understand What's Inside Your Products.", subtitle:"Your intelligent ingredient analysis assistant. Discover ingredient functions, potential concerns, allergens and better alternatives.",
        newAnalysis:"New ingredient analysis", ready:"Ready", uploadTitle:"Upload ingredient photo", uploadCopy:"Drag and drop a clear photo here, or choose a file",
        choosePhoto:"Choose Photo", fileTypes:"JPG, PNG or WEBP · Maximum 10 MB", category:"Product category", analyze:"Analyze Ingredients",
        consent:"I understand this tool provides educational ingredient information, not medical advice.", chatPlaceholder:"Ask a follow-up question..."
    },
    hi: {
        language:"भाषा", dashboard:"डैशबोर्ड", scanner:"सामग्री स्कैनर", history:"स्कैन इतिहास", saved:"सहेजी रिपोर्ट",
        library:"सामग्री लाइब्रेरी", compare:"उत्पाद तुलना", settings:"सेटिंग्स", kicker:"AI उत्पाद बुद्धिमत्ता",
        welcome:"अपने उत्पादों में क्या है समझें।", subtitle:"आपका बुद्धिमान सामग्री विश्लेषण सहायक। सामग्री के कार्य, संभावित चिंताएं, एलर्जेन और बेहतर विकल्प जानें।",
        newAnalysis:"नई सामग्री जाँच", ready:"तैयार", uploadTitle:"सामग्री का फोटो अपलोड करें", uploadCopy:"यहाँ साफ फोटो खींचकर छोड़ें या फ़ाइल चुनें",
        choosePhoto:"फोटो चुनें", fileTypes:"JPG, PNG या WEBP · अधिकतम 10 MB", category:"उत्पाद श्रेणी", analyze:"सामग्री का विश्लेषण करें",
        consent:"मैं समझता/समझती हूँ कि यह टूल शैक्षिक जानकारी देता है, चिकित्सा सलाह नहीं।", chatPlaceholder:"अतिरिक्त प्रश्न पूछें..."
    }
};

translations.bn = { ...translations.hi, language:"ভাষা", welcome:"আপনার পণ্যে কী রয়েছে তা বুঝুন।", uploadTitle:"উপাদানের ছবি আপলোড করুন", choosePhoto:"ছবি বেছে নিন", analyze:"উপাদান বিশ্লেষণ করুন", chatPlaceholder:"আরও একটি প্রশ্ন করুন..." };
translations.te = { ...translations.hi, language:"భాష", welcome:"మీ ఉత్పత్తులలో ఏముందో తెలుసుకోండి.", uploadTitle:"పదార్థం ఫోటోను అప్లోడ్ చేయండి", choosePhoto:"ఫోటో ఎంచుకోండి", analyze:"పదార్థాలను విశ్లేషించండి", chatPlaceholder:"మరొక ప్రశ్న అడగండి..." };
translations.ta = { ...translations.hi, language:"மொழி", welcome:"உங்கள் பொருட்களில் என்ன உள்ளது என்பதை அறிந்து கொள்ளுங்கள்.", uploadTitle:"முக்கிய பொருள் புகைப்படத்தை பதிவேற்றுங்கள்", choosePhoto:"புகைப்படத்தை தேர்வு செய்", analyze:"பொருட்களை ஆராயுங்கள்", chatPlaceholder:"மேலும் ஒரு கேள்வி கேளுங்கள்..." };
translations.mr = { ...translations.hi, language:"भाषा", welcome:"तुमच्या उत्पादनांत काय आहे ते समजून घ्या.", uploadTitle:"घटकाचा फोटो अपलोड करा", choosePhoto:"फोटो निवडा", analyze:"घटकांचे विश्लेषण करा", chatPlaceholder:"आणखी प्रश्न विचारा..." };
translations.gu = { ...translations.hi, language:"ભાષા", welcome:"તમારા ઉત્પાદનોમાં શું છે તે સમજો.", uploadTitle:"ઘટકનો ફોટો અપલોડ કરો", choosePhoto:"ફોટો પસંદ કરો", analyze:"ઘટકોનું વિશ્લેષણ કરો", chatPlaceholder:"વધુ પ્રશ્ન પૂછો..." };
translations.kn = { ...translations.hi, language:"ಭಾಷೆ", welcome:"ನಿಮ್ಮ ಉತ್ಪನ್ನಗಳಲ್ಲಿ ಏನಿದೆ ಎಂದು ತಿಳಿಯಿರಿ.", uploadTitle:"ಘಟಕದ ಫೋಟೋ ಅಪ್ಲೋಡ್ ಮಾಡಿ", choosePhoto:"ಫೋಟೋ ಆಯ್ಕೆಮಾಡಿ", analyze:"ಘಟಕಗಳನ್ನು ವಿಶ್ಲೇಷಿಸಿ", chatPlaceholder:"ಇನ್ನೊಂದು ಪ್ರಶ್ನೆ ಕೇಳಿ..." };
translations.ml = { ...translations.hi, language:"ഭാഷ", welcome:"നിങ്ങളുടെ ഉൽപ്പന്നങ്ങളിൽ എന്താണെന്ന് മനസ്സിലാക്കുക.", uploadTitle:"ഘടകത്തിന്റെ ഫോട്ടോ അപ്‌ലോഡ് ചെയ്യുക", choosePhoto:"ഫോട്ടോ തിരഞ്ഞെടുക്കുക", analyze:"ഘടകങ്ങൾ വിശകലനം ചെയ്യുക", chatPlaceholder:"കൂടുതൽ ചോദ്യം ചോദിക്കുക..." };
translations.pa = { ...translations.hi, language:"ਭਾਸ਼ਾ", welcome:"ਆਪਣੇ ਉਤਪਾਦਾਂ ਵਿੱਚ ਕੀ ਹੈ ਸਮਝੋ.", uploadTitle:"ਸਮੱਗਰੀ ਦੀ ਫੋਟੋ ਅੱਪਲੋਡ ਕਰੋ", choosePhoto:"ਫੋਟੋ ਚੁਣੋ", analyze:"ਸਮੱਗਰੀ ਦਾ ਵਿਸ਼ਲੇਸ਼ਣ ਕਰੋ", chatPlaceholder:"ਹੋਰ ਸਵਾਲ ਪੁੱਛੋ..." };
translations.ur = { ...translations.hi, language:"زبان", welcome:"اپنی مصنوعات میں کیا ہے سمجھیں۔", uploadTitle:"اجزاء کی تصویر اپ لوڈ کریں", choosePhoto:"تصویر منتخب کریں", analyze:"اجزاء کا تجزیہ کریں", chatPlaceholder:"مزید سوال پوچھیں..." };
translations.or = { ...translations.hi, language:"ଭାଷା", welcome:"ଆପଣଙ୍କ ଉତ୍ପାଦରେ କଣ ଅଛି ବୁଝନ୍ତୁ।", uploadTitle:"ଉପାଦାନର ଫଟୋ ଅପଲୋଡ୍ କରନ୍ତୁ", choosePhoto:"ଫଟୋ ଚୟନ କରନ୍ତୁ", analyze:"ଉପାଦାନ ବିଶ୍ଳେଷଣ କରନ୍ତୁ", chatPlaceholder:"ଆଉ ଏକ ପ୍ରଶ୍ନ ପଚାରନ୍ତୁ..." };

const CATEGORY_LABELS = {
    en:{automatic:"Automatically identify",food:"Food & Beverages",cosmetic:"Cosmetics & Skincare",medicine:"Medicines",supplement:"Health Supplements"},
    hi:{automatic:"स्वचालित पहचान",food:"भोजन और पेय",cosmetic:"कॉस्मेटिक्स और स्किनकेयर",medicine:"दवाएं",supplement:"स्वास्थ्य पूरक"},
    bn:{automatic:"স্বয়ংক্রিয় শনাক্তকরণ",food:"খাদ্য ও পানীয়",cosmetic:"প্রসাধনী ও স্কিনকেয়ার",medicine:"ওষুধ",supplement:"স্বাস্থ্য পরিপূরক"},
    te:{automatic:"స్వయంచాలకంగా గుర్తించు",food:"ఆహారం & పానీయాలు",cosmetic:"సౌందర్య సాధనాలు",medicine:"ఔషధాలు",supplement:"ఆరోగ్య पूरకాలు"},
    ta:{automatic:"தானாக அடையாளம் காண்",food:"உணவு & பானங்கள்",cosmetic:"அழகுசாதனங்கள்",medicine:"மருந்துகள்",supplement:"சுகாதார補पूरகங்கள்"},
    mr:{automatic:"स्वयंचलित ओळख",food:"अन्न आणि पेये",cosmetic:"कॉस्मेटिक्स",medicine:"औषधे",supplement:"आरोग्य पूरक"},
    gu:{automatic:"આપમેળે ઓળખો",food:"ખોરાક અને પીણાં",cosmetic:"સૌંદર્ય પ્રસાધન",medicine:"દવાઓ",supplement:"આરોગ્ય पूरકો"},
    kn:{automatic:"ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಗುರುತಿಸು",food:"ಆಹಾರ & ಪಾನೀಯ",cosmetic:"ಸೌಂದర్యವರ್ಧಕ",medicine:"ಔಷಧಿಗಳು",supplement:"ಆರೋಗ್ಯ पूರಕಗಳು"},
    ml:{automatic:"സ്വയമേവ തിരിച്ചറിയുക",food:"ഭക്ഷണവും പാനീയവും",cosmetic:"കോസ്മെറ്റിക്സ്",medicine:"മരുന്നുകൾ",supplement:"ആരോഗ്യ पूरകങ്ങൾ"},
    pa:{automatic:"ਆਪਣੇ ਆਪ ਪਛਾਣੋ",food:"ਖਾਣਾ ਅਤੇ ਪੀਣੇ",cosmetic:"ਕਾਸਮੈਟਿਕਸ",medicine:"ਦਵਾਈਆਂ",supplement:"ਸਿਹਤ पूरਕ"},
    ur:{automatic:"خودکار شناخت",food:"خوراک اور مشروبات",cosmetic:"کاسمیٹکس",medicine:"ادویات",supplement:"صحت کے supplements"},
    or:{automatic:"ସ୍ୱୟଂଚାଳିତ ଚିହ୍ନଟ",food:"ଆହାର ଓ ପାନୀୟ",cosmetic:"ସୌନ୍ଦର୍ଯ୍ୟ ପ୍ରସାଧନ",medicine:"ଔଷଧ",supplement:"ସ୍ୱାସ୍ଥ୍ୟ ପୂରକ"}
};

let currentLanguage = localStorage.getItem("ingredientLanguage") || "en";

const REPORT_LABELS = {
    en: {
        analysis:"INGREDIENT ANALYSIS", overall:"Overall assessment", breakdown:"Complete ingredient breakdown",
        breakdownCopy:"Purpose, context, concerns and evidence for the identified ingredients.",
        allergens:"Allergen information", concerns:"Priority concerns", alternatives:"Healthier alternatives",
        alternativesCopy:"Practical options ranked by fit, with important trade-offs.",
        disclaimer:"Educational disclaimer", positive:"Positive points", consider:"Points to consider",
        whatToKnow:"What to know", caution:"Who should use caution", best:"Best alternative"
    },
    hi: {
        analysis:"सामग्री विश्लेषण", overall:"समग्र मूल्यांकन", breakdown:"पूर्ण सामग्री विवरण",
        breakdownCopy:"पहचानी गई सामग्रियों का उद्देश्य, संदर्भ, चिंताएं और साक्ष्य।",
        allergens:"एलर्जेन जानकारी", concerns:"प्राथमिक चिंताएं", alternatives:"बेहतर विकल्प",
        alternativesCopy:"व्यावहारिक विकल्प और महत्वपूर्ण तुलनाएं।",
        disclaimer:"शैक्षिक अस्वीकरण", positive:"सकारात्मक बातें", consider:"विचारणीय बातें",
        whatToKnow:"क्या जानना चाहिए", caution:"किन लोगों को सावधानी रखनी चाहिए", best:"श्रेष्ठ विकल्प"
    },
    es: {
        analysis:"ANÁLISIS DE INGREDIENTES", overall:"Evaluación general", breakdown:"Desglose completo",
        breakdownCopy:"Función, contexto, riesgos y evidencia de los ingredientes identificados.",
        allergens:"Información de alérgenos", concerns:"Preocupaciones prioritarias", alternatives:"Alternativas saludables",
        alternativesCopy:"Opciones prácticas ordenadas por adecuación y con sus ventajas.",
        disclaimer:"Aviso educativo", positive:"Aspectos positivos", consider:"Aspectos a considerar",
        whatToKnow:"Qué saber", caution:"Quién debe tener precaución", best:"Mejor alternativa"
    },
    fr: {
        analysis:"ANALYSE DES INGRÉDIENTS", overall:"Évaluation globale", breakdown:"Répartition complète",
        breakdownCopy:"Fonction, contexte, préoccupations et preuves des ingrédients identifiés.",
        allergens:"Informations sur les allergènes", concerns:"Préoccupations prioritaires", alternatives:"Alternatives plus saines",
        alternativesCopy:"Options pratiques classées selon leur pertinence et leurs compromis.",
        disclaimer:"Avertissement éducatif", positive:"Points positifs", consider:"Points à considérer",
        whatToKnow:"À savoir", caution:"Qui doit être prudent", best:"Meilleure alternative"
    },
    de: {
        analysis:"INHALTSSTOFFANALYSE", overall:"Gesamtbewertung", breakdown:"Vollständige Inhaltsstoffübersicht",
        breakdownCopy:"Funktion, Kontext, Bedenken und Evidenz der identifizierten Inhaltsstoffe.",
        allergens:"Allergeninformationen", concerns:"Prioritäre Bedenken", alternatives:"Gesündere Alternativen",
        alternativesCopy:"Praktische Optionen nach Eignung, mit wichtigen Abwägungen.",
        disclaimer:"Bildungshinweis", positive:"Positive Punkte", consider:"Zu beachten",
        whatToKnow:"Wissenswertes", caution:"Wer sollte vorsichtig sein", best:"Beste Alternative"
    },
    ar: {
        analysis:"تحليل المكونات", overall:"التقييم العام", breakdown:"تفصيل كامل للمكونات",
        breakdownCopy:"الوظيفة والسياق والمخاوف ومستوى الأدلة للمكونات المحددة.",
        allergens:"معلومات الحساسية", concerns:"المخاوف ذات الأولوية", alternatives:"بدائل أكثر صحة",
        alternativesCopy:"خيارات عملية مرتبة حسب الملاءمة مع توضيح المقايضات.",
        disclaimer:"تنبيه تعليمي", positive:"نقاط إيجابية", consider:"نقاط يجب مراعاتها",
        whatToKnow:"ما الذي ينبغي معرفته", caution:"من يجب عليه توخي الحذر", best:"أفضل بديل"
    }
};

function applyLanguage(language) {
    currentLanguage = language;
    localStorage.setItem("ingredientLanguage", language);
    document.documentElement.lang = language;
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
    const dictionary = translations[language] || translations.en;
    document.querySelectorAll("[data-i18n]").forEach(element => {
        const key = element.dataset.i18n;
        if (dictionary[key]) element.textContent = dictionary[key];
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach(element => {
        const key = element.dataset.i18nPlaceholder;
        if (dictionary[key]) element.placeholder = dictionary[key];
    });
    document.querySelectorAll("[data-category]").forEach(option => {
        option.textContent = (CATEGORY_LABELS[language] || CATEGORY_LABELS.en)[option.dataset.category];
    });
}

const scanForm = document.getElementById("scanForm");
const labelFile = document.getElementById("labelFile");
const uploadZone = document.getElementById("uploadZone");
const browseButton = document.getElementById("browseButton");
const filePreview = document.getElementById("filePreview");
const imagePreview = document.getElementById("imagePreview");
const fileName = document.getElementById("fileName");
const fileSize = document.getElementById("fileSize");
const removeFile = document.getElementById("removeFile");
const scanButton = document.getElementById("scanButton");
const scanStatus = document.getElementById("scanStatus");
const composerStatus = document.getElementById("composerStatus");
const progressBar = document.getElementById("progressBar");
const ocrReview = document.getElementById("ocrReview");
const ocrText = document.getElementById("ocrText");
const ocrConfidence = document.getElementById("ocrConfidence");
const resultsSection = document.getElementById("resultsSection");
const resultsContent = document.getElementById("resultsContent");
const languageSelect = document.getElementById("languageSelect");

let selectedFile = null;
let currentReport = null;
let currentOCRConfidence = null;

languageSelect.value = currentLanguage;
applyLanguage(currentLanguage);
languageSelect.addEventListener("change", () => applyLanguage(languageSelect.value));

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

function formatSize(bytes) {
    return bytes < 1024 * 1024
        ? `${(bytes / 1024).toFixed(1)} KB`
        : `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function showStatus(message, type = "info") {
    scanStatus.textContent = "";
    scanStatus.className = `scan-status ${type}`;
    if (type === "pdf") {
        const text = document.createElement("span");
        text.textContent = PDF_MESSAGE + " ";
        const link = document.createElement("a");
        link.href = "https://www.ilovepdf.com/pdf_to_jpg";
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = "Convert PDF to JPG";
        scanStatus.append(text, link);
        return;
    }
    scanStatus.textContent = message;
}

function clearFile() {
    selectedFile = null;
    labelFile.value = "";
    filePreview.hidden = true;
    uploadZone.hidden = false;
    ocrReview.hidden = true;
    progressBar.style.width = "8%";
    if (imagePreview.src) URL.revokeObjectURL(imagePreview.src);
    imagePreview.removeAttribute("src");
}

function setSelectedFile(file) {
    if (!file) return;
    const isPDF = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
    if (isPDF) {
        clearFile();
        showStatus(PDF_MESSAGE, "pdf");
        composerStatus.textContent = "PDF not supported";
        return;
    }
    if (!ALLOWED_TYPES.includes(file.type)) {
        clearFile();
        showStatus("Unsupported file. Please upload a JPG, PNG or WEBP photo.", "error");
        return;
    }
    if (file.size > MAX_FILE_SIZE) {
        clearFile();
        showStatus("Image must be smaller than 10 MB.", "error");
        return;
    }

    selectedFile = file;
    fileName.textContent = file.name;
    fileSize.textContent = formatSize(file.size);
    imagePreview.src = URL.createObjectURL(file);
    filePreview.hidden = false;
    uploadZone.hidden = true;
    progressBar.style.width = "18%";
    composerStatus.textContent = "Image selected";
    showStatus("Photo selected. Ready for text extraction.", "success");
}

browseButton.addEventListener("click", () => labelFile.click());
uploadZone.addEventListener("click", event => {
    if (!event.target.closest("button")) labelFile.click();
});
labelFile.addEventListener("change", event => setSelectedFile(event.target.files[0]));
removeFile.addEventListener("click", clearFile);

uploadZone.addEventListener("dragover", event => {
    event.preventDefault();
    uploadZone.classList.add("drag-over");
});
uploadZone.addEventListener("dragleave", () => uploadZone.classList.remove("drag-over"));
uploadZone.addEventListener("drop", event => {
    event.preventDefault();
    uploadZone.classList.remove("drag-over");
    setSelectedFile(event.dataTransfer.files[0]);
});

scanForm.addEventListener("submit", async event => {
    event.preventDefault();
    if (!requireServerPreview()) return;
    if (!selectedFile) {
        showStatus("Please choose an ingredient label photo first.", "error");
        return;
    }
    if (!document.getElementById("consent").checked) {
        showStatus("Please accept the educational information disclaimer.", "error");
        return;
    }

    const formData = new FormData();
    formData.append("label", selectedFile);

    scanButton.disabled = true;
    scanButton.textContent = "Extracting text...";
    composerStatus.textContent = "OCR in progress";
    progressBar.style.width = "46%";
    showStatus("Reading the printed label. Please wait.", "info");

    try {
        const response = await fetch(`${API_BASE}/api/extract-label`, { method: "POST", body: formData });
        const result = await response.json();
        if (!response.ok || !result.success) throw new Error(result.error || "Text extraction failed.");

        ocrText.value = result.extractedText || "";
        currentOCRConfidence = result.ocrConfidence;
        ocrConfidence.textContent =
            typeof result.ocrConfidence === "number"
                ? `OCR confidence ${result.ocrConfidence}%`
                : "OCR confidence unavailable";
        ocrReview.hidden = false;
        progressBar.style.width = "72%";
        composerStatus.textContent = "Review extracted text";
        showStatus("Text extracted. Review and correct it before analysis.", "success");
        ocrReview.scrollIntoView({ behavior: "smooth", block: "center" });
    } catch (error) {
        showStatus(friendlyFetchError(error), "error");
        composerStatus.textContent = "Extraction failed";
    } finally {
        scanButton.disabled = false;
        scanButton.innerHTML = "Analyze Ingredients <b>✦</b>";
    }
});

document.getElementById("cancelReview").addEventListener("click", () => {
    ocrReview.hidden = true;
    composerStatus.textContent = "Image selected";
});

document.getElementById("startAnalysis").addEventListener("click", analyzeReviewedText);

async function analyzeReviewedText() {
    if (!requireServerPreview()) return;
    const text = ocrText.value.trim();
    if (!selectedFile) {
        showStatus("Please choose an ingredient label photo first.", "error");
        return;
    }
    if (text.length < 5) {
        showStatus("Please enter readable ingredient text before analysis.", "error");
        ocrText.focus();
        return;
    }

    const formData = new FormData();
    formData.append("label", selectedFile);
    formData.append("category", document.getElementById("category").value);
    formData.append("extractedText", text);
    formData.append("language", LANGUAGE_NAMES[currentLanguage] || "English");
    if (currentOCRConfidence !== null) formData.append("ocrConfidence", currentOCRConfidence);

    const startButton = document.getElementById("startAnalysis");
    startButton.disabled = true;
    startButton.textContent = "Analyzing...";
    progressBar.style.width = "92%";
    composerStatus.textContent = "AI analysis in progress";

    try {
        const response = await fetch(`${API_BASE}/api/analyze-label`, { method: "POST", body: formData });
        const result = await response.json();
        if (!response.ok || !result.success) throw new Error(result.error || "Analysis failed.");

        renderReport(result.report);
        ocrReview.hidden = true;
        progressBar.style.width = "100%";
        composerStatus.textContent = "Analysis complete";
        showStatus("Analysis completed successfully.", "success");
        saveHistory(result.report);
        updateDashboard();
    } catch (error) {
        showStatus(friendlyFetchError(error), "error");
        composerStatus.textContent = "Analysis failed";
    } finally {
        startButton.disabled = false;
        startButton.innerHTML = "Use text &amp; analyze <b>✦</b>";
    }
}

function renderReport(report) {
    currentReport = report;
    const labels = REPORT_LABELS[currentLanguage] || REPORT_LABELS.en;
    const ingredients = Array.isArray(report.ingredients) ? report.ingredients : [];
    const alternatives = Array.isArray(report.healthierAlternatives) ? report.healthierAlternatives : [];
    const overall = report.overallAssessment || {};
    const positive = Array.isArray(overall.positivePoints) ? overall.positivePoints : [];
    const consider = Array.isArray(overall.pointsToConsider) ? overall.pointsToConsider : [];

    const assessmentLabels = currentLanguage === "hi"
        ? { generally_low_concern:"सामान्यतः कम चिंता", context_dependent:"संदर्भ पर निर्भर", potential_concern:"संभावित चिंता", insufficient_information:"अपर्याप्त जानकारी" }
        : currentLanguage === "es"
        ? { generally_low_concern:"Preocupación generalmente baja", context_dependent:"Depende del contexto", potential_concern:"Preocupación potencial", insufficient_information:"Información insuficiente" }
        : currentLanguage === "fr"
        ? { generally_low_concern:"Préoccupation généralement faible", context_dependent:"Selon le contexte", potential_concern:"Préoccupation potentielle", insufficient_information:"Informations insuffisantes" }
        : currentLanguage === "de"
        ? { generally_low_concern:"Allgemein geringe Bedenken", context_dependent:"Kontextabhängig", potential_concern:"Mögliche Bedenken", insufficient_information:"Unzureichende Informationen" }
        : currentLanguage === "ar"
        ? { generally_low_concern:"مخاطر منخفضة بشكل عام", context_dependent:"يعتمد على السياق", potential_concern:"مخاوف محتملة", insufficient_information:"معلومات غير كافية" }
        : { generally_low_concern:"Generally low concern", context_dependent:"Context dependent", potential_concern:"Potential concern", insufficient_information:"Insufficient information" };

    const evidenceLabels = currentLanguage === "hi"
        ? { established:"स्थापित साक्ष्य", moderate:"मध्यम साक्ष्य", limited:"सीमित साक्ष्य", unknown:"अज्ञात साक्ष्य" }
        : currentLanguage === "es"
        ? { established:"Evidencia establecida", moderate:"Evidencia moderada", limited:"Evidencia limitada", unknown:"Evidencia desconocida" }
        : currentLanguage === "fr"
        ? { established:"Preuves établies", moderate:"Preuves modérées", limited:"Preuves limitées", unknown:"Preuves inconnues" }
        : currentLanguage === "de"
        ? { established:"Gesicherte Evidenz", moderate:"Moderate Evidenz", limited:"Begrenzte Evidenz", unknown:"Evidenz unbekannt" }
        : currentLanguage === "ar"
        ? { established:"أدلة مثبتة", moderate:"أدلة متوسطة", limited:"أدلة محدودة", unknown:"الأدلة غير معروفة" }
        : { established:"Established evidence", moderate:"Moderate evidence", limited:"Limited evidence", unknown:"Evidence unknown" };

    const ingredientCards = ingredients.map((item, index) => `
        <article class="report-ingredient">
            <div class="report-ingredient-number">${String(index + 1).padStart(2, "0")}</div>
            <div class="report-ingredient-body">
                <div class="report-ingredient-heading">
                    <h3>${escapeHTML(item.name || "Unnamed ingredient")}</h3>
                    <span class="assessment-pill">${escapeHTML(assessmentLabels[item.assessment] || "Insufficient information")}</span>
                </div>
                ${item.purpose ? `<p>${escapeHTML(item.purpose)}</p>` : ""}
                ${item.healthInformation ? `<div class="report-detail"><strong>${escapeHTML(labels.whatToKnow)}</strong><p>${escapeHTML(item.healthInformation)}</p></div>` : ""}
                ${Array.isArray(item.cautions) && item.cautions.length ? `<div class="report-detail"><strong>${escapeHTML(labels.caution)}</strong><p>${item.cautions.map(escapeHTML).join("; ")}</p></div>` : ""}
                <span class="evidence-label">${escapeHTML(evidenceLabels[item.evidenceLevel] || "Evidence unknown")}</span>
            </div>
        </article>
    `).join("");

    const alternativeCards = alternatives.map((item, index) => `
        <article class="alternative-row ${index === 0 ? "recommended" : ""}">
            <div class="alternative-index">${index + 1}</div>
            <div>
                ${index === 0 ? `<span class="recommended-label">${escapeHTML(labels.best)}</span>` : ""}
                <h3>${escapeHTML(typeof item === "string" ? item : item.alternative)}</h3>
                ${typeof item === "object" && item.reason ? `<p>${escapeHTML(item.reason)}</p>` : ""}
                ${typeof item === "object" && item.category ? `<small>${escapeHTML(item.category)}</small>` : ""}
            </div>
        </article>
    `).join("");

    resultsContent.innerHTML = `
        <article class="gemini-report">
            <header class="report-hero">
                <span class="eyebrow">${escapeHTML(labels.analysis)}</span>
                <h2>${escapeHTML(report.product?.name || "Product Analysis")}</h2>
                <div class="report-meta">
                    <span>${escapeHTML(report.product?.category || "Category unknown")}</span>
                    ${overall.confidence ? `<span>${escapeHTML(overall.confidence)} confidence</span>` : ""}
                </div>
            </header>
            <section class="answer-section">
                <h2>${escapeHTML(labels.overall)}</h2>
                <p class="answer-lead">${escapeHTML(typeof overall === "object" ? (overall.summary || "No overall assessment was available.") : String(overall || ""))}</p>
                ${(positive.length || consider.length) ? `<div class="report-point-grid">
                    ${positive.length ? `<div class="report-point positive"><strong>${escapeHTML(labels.positive)}</strong>${positive.map(point => `<p>${escapeHTML(point)}</p>`).join("")}</div>` : ""}
                    ${consider.length ? `<div class="report-point consider"><strong>${escapeHTML(labels.consider)}</strong>${consider.map(point => `<p>${escapeHTML(point)}</p>`).join("")}</div>` : ""}
                </div>` : ""}
            </section>
            <section class="answer-section">
                <h2>${escapeHTML(labels.breakdown)}</h2>
                <p class="section-intro">${escapeHTML(labels.breakdownCopy)}</p>
                ${ingredientCards || "<p>No ingredients were identified.</p>"}
            </section>
            ${report.allergens?.length || report.priorityConcerns?.length ? `<section class="answer-section report-alert-grid">
                ${report.allergens?.length ? `<div><h2>${escapeHTML(labels.allergens)}</h2>${report.allergens.map(item => `<p class="compact-bullet">${escapeHTML(item)}</p>`).join("")}</div>` : ""}
                ${report.priorityConcerns?.length ? `<div><h2>${escapeHTML(labels.concerns)}</h2>${report.priorityConcerns.map(item => `<p class="compact-bullet">${escapeHTML(item)}</p>`).join("")}</div>` : ""}
            </section>` : ""}
            <section class="answer-section">
                <h2>${escapeHTML(labels.alternatives)}</h2>
                <p class="section-intro">${escapeHTML(labels.alternativesCopy)}</p>
                ${alternativeCards || "<p>No alternatives were identified.</p>"}
            </section>
            <section class="report-disclaimer">
                <strong>${escapeHTML(labels.disclaimer)}</strong>
                <p>${escapeHTML(report.disclaimer || "This report is educational information only, not medical advice.")}</p>
            </section>
        </article>
    `;

    resultsSection.hidden = false;
    resultsSection.scrollIntoView({ behavior: "smooth", block: "start" });
    startPostReportFlow(report);
}

function startPostReportFlow(report) {
    chatMessages.innerHTML = "";
    const prompts = {
        en:["Would you like a little more detail on this report?","Yes, give me more detail","No, keep it concise"],
        hi:["क्या आप इस रिपोर्ट पर थोड़ा अधिक विवरण चाहेंगे?","हाँ, अधिक विवरण दें","नहीं, संक्षिप्त रखें"],
        es:["¿Quieres un poco más de detalle sobre este informe?","Sí, dame más detalle","No, mantenlo breve"],
        fr:["Souhaitez-vous plus de détails sur ce rapport ?","Oui, plus de détails","Non, restez concis"],
        de:["Möchten Sie mehr Details zu diesem Bericht?","Ja, mehr Details","Nein, knapp halten"],
        ar:["هل تريد المزيد من التفاصيل حول هذا التقرير؟","نعم، قدم المزيد من التفاصيل","لا، اجعله مختصراً"]
    };
    const prompt = prompts[currentLanguage] || prompts.en;
    appendChatWithActions(
        "assistant",
        prompt[0],
        [
            { label: prompt[1], value: "__more_detail__" },
            { label: prompt[2], value: "__concise__" }
        ]
    );
}

function askAlternativePreference(report) {
    const alternatives = Array.isArray(report.healthierAlternatives)
        ? report.healthierAlternatives.slice(0, 4)
        : [];
    const actions = alternatives.map((item, index) => ({
        label: typeof item === "string" ? item : (item.alternative || `Option ${index + 1}`),
        value: `I prefer alternative: ${typeof item === "string" ? item : (item.alternative || `Option ${index + 1}`)}`
    }));
    const unsure = {
        en:"I'm not sure", hi:"मुझे सुनिश्चित नहीं", es:"No estoy seguro/a",
        fr:"Je ne sais pas", de:"Ich bin mir nicht sicher", ar:"لست متأكداً"
    };
    actions.push({ label: unsure[currentLanguage] || unsure.en, value: "I'm not sure which alternative I prefer" });
    const questions = {
        en:"Which alternative would you prefer to explore?",
        hi:"आप कौन सा विकल्प जानना चाहेंगे?",
        es:"¿Qué alternativa prefieres explorar?",
        fr:"Quelle alternative souhaitez-vous explorer ?",
        de:"Welche Alternative möchten Sie näher betrachten?",
        ar:"ما البديل الذي تفضل استكشافه؟"
    };
    appendChatWithActions(
        "assistant",
        questions[currentLanguage] || questions.en,
        actions
    );
}

function askAboutRecipe(report, preference) {
    const questions = {
        en:`Would you like an alternative recipe or preparation idea based on ${preference}?`,
        hi:`क्या आप ${preference} पर आधारित कोई वैकल्पिक रेसिपी या तैयारी का विचार चाहेंगे?`,
        es:`¿Quieres una receta alternativa o una idea de preparación basada en ${preference}?`,
        fr:`Souhaitez-vous une recette alternative ou une idée de préparation basée sur ${preference} ?`,
        de:`Möchten Sie ein alternatives Rezept oder eine Zubereitungsidee auf Basis von ${preference}?`,
        ar:`هل تريد وصفة بديلة أو فكرة تحضير بناءً على ${preference}؟`
    };
    const labels = {
        en:["Yes, show me an alternative","No, thanks"],
        hi:["हाँ, विकल्प दिखाएँ","नहीं, धन्यवाद"],
        es:["Sí, muéstrame una alternativa","No, gracias"],
        fr:["Oui, montrer une alternative","Non merci"],
        de:["Ja, Alternative anzeigen","Nein danke"],
        ar:["نعم، اعرض بديلًا","لا، شكرًا"]
    };
    const label = labels[currentLanguage] || labels.en;
    appendChatWithActions(
        "assistant",
        questions[currentLanguage] || questions.en,
        [
            { label: label[0], value: `Yes, please give me an alternative recipe or preparation idea for ${preference}` },
            { label: label[1], value: "No, I do not need an alternative recipe" }
        ]
    );
}

function getHistory() {
    try { return JSON.parse(localStorage.getItem("ingredientScannerHistory") || "[]"); }
    catch (error) { return []; }
}

function saveHistory(report) {
    const history = getHistory();
    history.unshift({
        name: report.product?.name || "Product Analysis",
        category: report.product?.category || "Unknown",
        date: new Date().toLocaleString()
    });
    localStorage.setItem("ingredientScannerHistory", JSON.stringify(history.slice(0, 30)));
    renderHistory();
}

function renderHistory() {
    const history = getHistory();
    const container = document.getElementById("historyContent");
    if (!history.length) {
        container.innerHTML = '<div class="empty-state">No scans yet. Completed analyses will appear here.</div>';
    } else {
        container.innerHTML = history.map(item => `
            <article class="history-item">
                <strong>${escapeHTML(item.name)}</strong>
                <span>${escapeHTML(item.category)}</span>
                <small>${escapeHTML(item.date)}</small>
            </article>
        `).join("");
    }
    updateDashboard();
}

function getSavedReports() {
    try { return JSON.parse(localStorage.getItem("ingredientSavedReports") || "[]"); }
    catch (error) { return []; }
}

function renderSavedReports() {
    const reports = getSavedReports();
    const container = document.getElementById("savedContent");
    if (!reports.length) {
        container.innerHTML = '<div class="empty-state">No saved reports yet.</div>';
    } else {
        container.innerHTML = reports.map((item, index) => `
            <article class="history-item">
                <strong>${escapeHTML(item.name)}</strong>
                <span>${escapeHTML(item.category)}</span>
                <small>${escapeHTML(item.date)}</small>
                <button class="secondary-button remove-saved" data-index="${index}">Remove</button>
            </article>
        `).join("");
    }
    updateDashboard();
}

function updateDashboard() {
    document.getElementById("dashboardScans").textContent = getHistory().length;
    document.getElementById("dashboardSaved").textContent = getSavedReports().length;
}

document.getElementById("saveReport").addEventListener("click", () => {
    if (!currentReport) return;
    const reports = getSavedReports();
    reports.unshift({
        name: currentReport.product?.name || "Product Analysis",
        category: currentReport.product?.category || "Unknown",
        date: new Date().toLocaleString(),
        report: currentReport
    });
    localStorage.setItem("ingredientSavedReports", JSON.stringify(reports.slice(0, 30)));
    renderSavedReports();
    document.getElementById("saveReport").textContent = "✓ Saved";
});

document.getElementById("savedContent").addEventListener("click", event => {
    const button = event.target.closest(".remove-saved");
    if (!button) return;
    const reports = getSavedReports();
    reports.splice(Number(button.dataset.index), 1);
    localStorage.setItem("ingredientSavedReports", JSON.stringify(reports));
    renderSavedReports();
});

document.querySelectorAll(".nav-link").forEach(button => {
    button.addEventListener("click", () => {
        const page = button.dataset.page;
        document.querySelectorAll(".page").forEach(section => section.classList.remove("active-page"));
        document.querySelectorAll(".nav-link").forEach(link => link.classList.remove("active"));
        button.classList.add("active");

        const targetId = page === "scanner" || page === "dashboard"
            ? (page === "dashboard" ? "dashboardPage" : "scannerPage")
            : `${page}Page`;
        document.getElementById(targetId)?.classList.add("active-page");
        closeMobileSidebar();
        if (page === "history") renderHistory();
        if (page === "saved") renderSavedReports();
        if (page === "dashboard") updateDashboard();
        window.scrollTo({ top: 0, behavior: "smooth" });
    });
});

function resetWorkspace() {
    clearFile();
    resultsSection.hidden = true;
    ocrReview.hidden = true;
    showStatus("Ready for a new scan.", "info");
    composerStatus.textContent = "Ready";
}

document.getElementById("newScan").addEventListener("click", () => {
    document.querySelector('.nav-link[data-page="scanner"]').click();
    resetWorkspace();
});
document.getElementById("newAnalysis").addEventListener("click", () => {
    resetWorkspace();
    document.querySelector(".workspace").scrollIntoView({ behavior: "smooth" });
});
document.getElementById("clearHistory").addEventListener("click", () => {
    localStorage.removeItem("ingredientScannerHistory");
    renderHistory();
});

const sidebar = document.getElementById("sidebar");
const sidebarToggle = document.getElementById("sidebarToggle");
const sidebarOverlay = document.getElementById("sidebarOverlay");

sidebarToggle.addEventListener("click", () => sidebar.classList.toggle("collapsed"));
document.getElementById("menuButton").addEventListener("click", () => {
    sidebar.classList.add("open");
    sidebarOverlay.classList.add("open");
});
function closeMobileSidebar() {
    sidebar.classList.remove("open");
    sidebarOverlay.classList.remove("open");
}
sidebarOverlay.addEventListener("click", closeMobileSidebar);

const chatForm = document.getElementById("chatForm");
const chatInput = document.getElementById("chatInput");
const chatMessages = document.getElementById("chatMessages");
const chatSend = document.getElementById("chatSend");

chatInput.addEventListener("input", () => {
    chatInput.style.height = "auto";
    chatInput.style.height = `${Math.min(chatInput.scrollHeight, 110)}px`;
});
chatInput.addEventListener("keydown", event => {
    if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        chatForm.requestSubmit();
    }
});

function appendChat(role, text) {
    const article = document.createElement("article");
    article.className = `chat-message ${role}`;
    article.innerHTML = `
        <div class="chat-avatar">${role === "user" ? "Y" : "✦"}</div>
        <div class="chat-bubble">${role === "assistant" ? escapeHTML(text).replace(/\n/g, "<br>") : escapeHTML(text)}</div>
    `;
    chatMessages.appendChild(article);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function appendChatWithActions(role, text, actions) {
    const article = document.createElement("article");
    article.className = `chat-message ${role} with-actions`;
    const actionMarkup = actions.map((action, index) =>
        `<button type="button" class="chat-option" data-action-index="${index}">${escapeHTML(action.label)}</button>`
    ).join("");
    article.innerHTML = `
        <div class="chat-avatar">${role === "user" ? "Y" : "✦"}</div>
        <div class="chat-bubble">
            ${escapeHTML(text).replace(/\n/g, "<br>")}
            <div class="chat-options">${actionMarkup}</div>
        </div>
    `;
    chatMessages.appendChild(article);
    chatMessages.scrollTop = chatMessages.scrollHeight;

    article.querySelectorAll(".chat-option").forEach((button, index) => {
        button.addEventListener("click", () => handleChatAction(actions[index]));
    });
}

async function sendChatQuestion(question) {
    appendChat("user", question);
    chatSend.disabled = true;
    const loading = document.createElement("article");
    loading.className = "chat-message assistant";
    loading.innerHTML = '<div class="chat-avatar">✦</div><div class="chat-bubble">Thinking…</div>';
    chatMessages.appendChild(loading);
    chatMessages.scrollTop = chatMessages.scrollHeight;

    try {
        const response = await fetch(`${API_BASE}/api/chat`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                question,
                report: currentReport,
                language: LANGUAGE_NAMES[currentLanguage] || "English"
            })
        });
        const result = await response.json();
        if (!response.ok || !result.success) throw new Error(result.error || "Unable to answer.");
        loading.remove();
        appendChat("assistant", result.answer);
    } catch (error) {
        loading.remove();
        appendChat("assistant", friendlyFetchError(error));
    } finally {
        chatSend.disabled = false;
    }
}

async function handleChatAction(action) {
    const optionContainer = document.activeElement?.closest?.(".chat-options");
    if (optionContainer) {
        optionContainer.querySelectorAll("button").forEach(button => {
            button.disabled = true;
        });
    }

    if (action.value === "__more_detail__") {
        await sendChatQuestion("Please provide a more detailed, structured explanation of this ingredient report, including evidence strength and important caveats.");
        askAlternativePreference(currentReport);
        return;
    }
    if (action.value === "__concise__") {
        askAlternativePreference(currentReport);
        return;
    }

    if (action.value.startsWith("I prefer alternative:")) {
        const preference = action.value.replace("I prefer alternative: ", "");
        await sendChatQuestion(action.value);
        askAboutRecipe(currentReport, preference);
        return;
    }

    if (action.value.startsWith("I'm not sure")) {
        await sendChatQuestion(action.value);
        askAboutRecipe(currentReport, "the most suitable option");
        return;
    }

    if (action.value.startsWith("Yes, please give me")) {
        await sendChatQuestion(action.value);
        appendChat("assistant", "If this alternative is for a medicine or supplement, check with a pharmacist or clinician before changing it.");
        return;
    }

    if (action.value.startsWith("No, I do not need")) {
        appendChat("assistant", "Understood. You can ask another question in the box below whenever needed.");
        return;
    }

    await sendChatQuestion(action.value);
}

chatForm.addEventListener("submit", async event => {
    event.preventDefault();
    const question = chatInput.value.trim();
    if (!question) return;
    chatInput.value = "";
    await sendChatQuestion(question);
});

renderHistory();
renderSavedReports();
updateDashboard();
