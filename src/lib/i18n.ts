import type { DocType, Lang, Verdict } from './types';
import type { ErrorCode } from './errors';

export interface FaqItem {
  question: string;
  answer: string;
}

export interface LandingCopy {
  nav: {
    documents: string;
    howItWorks: string;
    feedback: string;
    privacy: string;
    feedbackNoticeTitle: string;
    feedbackNoticeBody: string;
    close: string;
  };
  hero: {
    labelLine1: string;
    labelLine2: string;
    scrollDown: string;
    headline: string;
    paragraphPrefix: string;
    paragraphHighlight: string;
  };
  upload: {
    dropLabel: string;
    dragOverLabel: string;
    title: string;
    chooseFile: string;
    useCamera: string;
    pasteText: string;
    hidePasteText: string;
    pastePlaceholder: string;
    note: string;
    remove: string;
    analyseButton: string;
    analyseDisabledTooltip: string;
    errors: {
      invalidType: string;
      tooManyImages: string;
      mixedPdfAndImages: string;
      multiplePdfs: string;
      tooLarge: string;
    };
  };
  docTypes: Record<'auto' | DocType, string>;
  howItWorks: {
    headingPrefix: string;
    headingAccent: string;
    steps: {
      title: string;
      body: string;
    }[];
  };
  faq: {
    heading: string;
    items: FaqItem[];
  };
  footer: {
    disclaimer: string;
  };
  privacy: {
    title: string;
    intro: string;
    sections: {
      heading: string;
      body: string;
    }[];
    backHome: string;
  };
  notFound: {
    title: string;
    body: string;
    backHome: string;
  };
}

export const COPY: Record<Lang, LandingCopy> = {
  en: {
    nav: {
      documents: 'DOCUMENTS',
      howItWorks: 'HOW IT WORKS',
      feedback: 'FEEDBACK',
      privacy: 'PRIVACY',
      feedbackNoticeTitle: 'Feedback',
      feedbackNoticeBody: 'Feedback is added in Phase 5.',
      close: 'CLOSE',
    },
    hero: {
      labelLine1: 'READ BEFORE',
      labelLine2: 'YOU SIGN',
      scrollDown: 'SCROLL DOWN',
      headline: "Know what you're signing.",
      paragraphPrefix:
        'Arth reads your rental agreement, job offer or loan, flags what is risky, and tells you what to say — ',
      paragraphHighlight: 'what it really costs you.',
    },
    upload: {
      dropLabel: 'DROP PDF OR PHOTO',
      dragOverLabel: 'RELEASE TO ADD',
      title: 'Upload your document',
      chooseFile: 'CHOOSE FILE',
      useCamera: 'USE CAMERA',
      pasteText: 'PASTE TEXT',
      hidePasteText: 'HIDE TEXT',
      pastePlaceholder: 'Paste your agreement or offer text here…',
      note: 'PDF, JPG, PNG, WEBP · up to 4 MB · not stored by Arth',
      remove: 'REMOVE',
      analyseButton: 'Analyse document',
      analyseDisabledTooltip: 'Reading is added in the next phase',
      errors: {
        invalidType:
          'Unsupported file type. Please upload a PDF, JPG, PNG, or WEBP file.',
        tooManyImages: 'You can upload up to 6 images at once.',
        mixedPdfAndImages:
          'Please upload either 1 PDF or up to 6 images, not both together.',
        multiplePdfs: 'Please upload only 1 PDF at a time.',
        tooLarge: 'Total file size exceeds 4 MB.',
      },
    },
    docTypes: {
      auto: 'Auto-detect',
      rental_agreement: 'Rental',
      job_offer: 'Job offer',
      loan_agreement: 'Loan',
      insurance_policy: 'Insurance',
      terms_conditions: 'Terms',
      other: 'Other',
    },
    howItWorks: {
      headingPrefix: 'How it ',
      headingAccent: 'works',
      steps: [
        {
          title: 'Upload',
          body: 'Drop a photo or PDF of your rental agreement, job offer, loan or policy. We read it in seconds.',
        },
        {
          title: 'Understand',
          body: 'Every risky clause is quoted from your own document. The maths is done by code, not guessed by AI.',
        },
        {
          title: 'Act',
          body: 'Get a verdict, the cost of leaving, questions to ask and a ready message to send, in English, Hindi or Kannada.',
        },
      ],
    },
    faq: {
      heading: 'Questions',
      items: [
        {
          question: 'Is this legal advice?',
          answer:
            'Information, not legal advice. Arth highlights common risks and calculates numbers from your document, but it is not a lawyer and does not give legal conclusions.',
        },
        {
          question: 'What happens to my document?',
          answer:
            "Your document is sent to Google's Gemini API so it can be read. Arth does not store your document, its text, or your results on its servers. Results stay in your browser tab until you close it.",
        },
        {
          question: 'Does Google use my document to train AI?',
          answer:
            "On Google's free API tier, Google may use submitted content to improve its products. When Arth runs on a paid tier, Google states content is not used that way.",
        },
        {
          question: 'Should I upload my Aadhaar, PAN, or passport?',
          answer:
            'Please do not upload ID pages (Aadhaar, PAN, passport). Arth does not need them.',
        },
        {
          question: 'Which languages and documents are supported?',
          answer:
            'Arth supports rental agreements, job offers, loan agreements, insurance policies, and app terms & conditions in English, Hindi, and Kannada.',
        },
      ],
    },
    footer: {
      disclaimer: 'Information, not legal advice.',
    },
    privacy: {
      title: 'Privacy',
      intro:
        'Arth is built to read your document and immediately forget it. Here is what happens when you upload a file.',
      sections: [
        {
          heading: '1. How your document is read',
          body: "Your document is sent to Google's Gemini API so it can be read. Arth does not store your document, its text, or your results on its servers. Results stay in your browser tab until you close it.",
        },
        {
          heading: '2. Gemini API tier',
          body: "On Google's free API tier, Google may use submitted content to improve its products. When Arth runs on a paid tier, Google states content is not used that way.",
        },
        {
          heading: '3. What not to upload',
          body: 'Please do not upload ID pages (Aadhaar, PAN, passport). Arth does not need them.',
        },
      ],
      backHome: 'Back to home',
    },
    notFound: {
      title: 'Page not found',
      body: 'The page you are looking for does not exist.',
      backHome: 'Back to home',
    },
  },
  hi: {
    nav: {
      documents: 'दस्तावेज़',
      howItWorks: 'यह कैसे काम करता है',
      feedback: 'फ़ीडबैक',
      privacy: 'गोपनीयता',
      feedbackNoticeTitle: 'फ़ीडबैक',
      feedbackNoticeBody: 'फ़ीडबैक फ़ीचर फ़ेज़ 5 में जोड़ा जाएगा।',
      close: 'बंद करें',
    },
    hero: {
      labelLine1: 'हस्ताक्षर करने से',
      labelLine2: 'पहले पढ़ें',
      scrollDown: 'नीचे स्क्रॉल करें',
      headline: 'जानें आप किस पर हस्ताक्षर कर रहे हैं।',
      paragraphPrefix:
        'अर्थ आपके किराये के एग्रीमेंट, जॉब ऑफ़र या लोन को पढ़ता है, जोखिम बताता है, और बताता है कि क्या कहना है — ',
      paragraphHighlight: 'इसकी असली कीमत क्या है।',
    },
    upload: {
      dropLabel: 'PDF या फ़ोटो यहाँ डालें',
      dragOverLabel: 'जोड़ने के लिए छोड़ें',
      title: 'अपना दस्तावेज़ अपलोड करें',
      chooseFile: 'फ़ाइल चुनें',
      useCamera: 'कैमरा उपयोग करें',
      pasteText: 'टेक्स्ट पेस्ट करें',
      hidePasteText: 'टेक्स्ट छिपाएँ',
      pastePlaceholder: 'अपना एग्रीमेंट या ऑफ़र टेक्स्ट यहाँ पेस्ट करें…',
      note: 'PDF, JPG, PNG, WEBP · अधिकतम 4 MB · अर्थ द्वारा संग्रहीत नहीं',
      remove: 'हटाएँ',
      analyseButton: 'दस्तावेज़ जांचें',
      analyseDisabledTooltip: 'दस्तावेज़ पढ़ना अगले फ़ेज़ में जोड़ा जाएगा',
      errors: {
        invalidType:
          'अमान्य फ़ाइल प्रकार। कृपया PDF, JPG, PNG या WEBP फ़ाइल अपलोड करें।',
        tooManyImages: 'आप एक बार में अधिकतम 6 फ़ोटो अपलोड कर सकते हैं।',
        mixedPdfAndImages:
          'कृपया या तो 1 PDF या अधिकतम 6 फ़ोटो अपलोड करें, दोनों एक साथ नहीं।',
        multiplePdfs: 'कृपया एक बार में केवल 1 PDF अपलोड करें।',
        tooLarge: 'कुल फ़ाइल आकार 4 MB से अधिक है।',
      },
    },
    docTypes: {
      auto: 'स्वतः पहचानें',
      rental_agreement: 'किराया',
      job_offer: 'नौकरी ऑफ़र',
      loan_agreement: 'लोन',
      insurance_policy: 'बीमा',
      terms_conditions: 'शर्तें',
      other: 'अन्य',
    },
    howItWorks: {
      headingPrefix: 'यह कैसे ',
      headingAccent: 'काम करता है',
      steps: [
        {
          title: 'अपलोड करें',
          body: 'अपने किराये के एग्रीमेंट, जॉब ऑफ़र, लोन या पॉलिसी की फ़ोटो या PDF डालें। हम इसे सेकंडों में पढ़ते हैं।',
        },
        {
          title: 'समझें',
          body: 'हर जोखिम भरा क्लॉज़ आपके अपने दस्तावेज़ से उद्धृत होता है। गणित कोड से होता है, AI के अंदाज़े से नहीं।',
        },
        {
          title: 'कदम उठाएँ',
          body: 'निर्णय, बाहर निकलने की लागत, पूछने के लिए सवाल और भेजने के लिए तैयार संदेश अंग्रेज़ी, हिंदी या कन्नड़ में पाएँ।',
        },
      ],
    },
    faq: {
      heading: 'सवाल-जवाब',
      items: [
        {
          question: 'क्या यह कानूनी सलाह है?',
          answer:
            'यह जानकारी है, कानूनी सलाह नहीं। अर्थ आपके दस्तावेज़ से सामान्य जोखिम और संख्याएँ दिखाता है, लेकिन यह वकील नहीं है।',
        },
        {
          question: 'मेरे दस्तावेज़ का क्या होता है?',
          answer:
            'आपका दस्तावेज़ पढ़ने के लिए Google के Gemini API पर भेजा जाता है। अर्थ आपके दस्तावेज़, उसके टेक्स्ट या परिणामों को अपने सर्वर पर सहेजता नहीं है। परिणाम आपके ब्राउज़र टैब में तब तक रहते हैं जब तक आप उसे बंद नहीं करते।',
        },
        {
          question: 'क्या Google मेरे दस्तावेज़ का उपयोग AI प्रशिक्षण के लिए करता है?',
          answer:
            'Google के मुफ़्त API स्तर पर, Google अपने उत्पादों को बेहतर बनाने के लिए सबमिट की गई सामग्री का उपयोग कर सकता है। जब अर्थ पेड स्तर पर चलता है, तो Google बताता है कि सामग्री का उपयोग उस तरह नहीं किया जाता है।',
        },
        {
          question: 'क्या मुझे अपना आधार, पैन या पासपोर्ट अपलोड करना चाहिए?',
          answer:
            'कृपया आईडी पेज (आधार, पैन, पासपोर्ट) अपलोड न करें। अर्थ को इनकी आवश्यकता नहीं है।',
        },
        {
          question: 'कौन-सी भाषाएँ और दस्तावेज़ समर्थित हैं?',
          answer:
            'अर्थ अंग्रेज़ी, हिंदी और कन्नड़ में किराये के एग्रीमेंट, जॉब ऑफ़र, लोन एग्रीमेंट, बीमा पॉलिसी और ऐप शर्तों का समर्थन करता है।',
        },
      ],
    },
    footer: {
      disclaimer: 'जानकारी, कानूनी सलाह नहीं।',
    },
    privacy: {
      title: 'गोपनीयता',
      intro:
        'अर्थ को इस तरह बनाया गया है कि वह आपका दस्तावेज़ पढ़े और तुरंत भूल जाए।',
      sections: [
        {
          heading: '1. आपका दस्तावेज़ कैसे पढ़ा जाता है',
          body: 'आपका दस्तावेज़ पढ़ने के लिए Google के Gemini API पर भेजा जाता है। अर्थ आपके दस्तावेज़, उसके टेक्स्ट या परिणामों को अपने सर्वर पर सहेजता नहीं है। परिणाम आपके ब्राउज़र टैब में तब तक रहते हैं जब तक आप उसे बंद नहीं करते।',
        },
        {
          heading: '2. Gemini API स्तर',
          body: 'Google के मुफ़्त API स्तर पर, Google अपने उत्पादों को बेहतर बनाने के लिए सबमिट की गई सामग्री का उपयोग कर सकता है। जब अर्थ पेड स्तर पर चलता है, तो Google बताता है कि सामग्री का उपयोग उस तरह नहीं किया जाता है।',
        },
        {
          heading: '3. क्या अपलोड न करें',
          body: 'कृपया आईडी पेज (आधार, पैन, पासपोर्ट) अपलोड न करें। अर्थ को इनकी आवश्यकता नहीं है।',
        },
      ],
      backHome: 'होम पर वापस जाएँ',
    },
    notFound: {
      title: 'पेज नहीं मिला',
      body: 'आप जिस पेज को खोज रहे हैं वह मौजूद नहीं है।',
      backHome: 'होम पर वापस जाएँ',
    },
  },
  kn: {
    nav: {
      documents: 'ದಾಖಲೆಗಳು',
      howItWorks: 'ಇದು ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ',
      feedback: 'ಪ್ರತಿಕ್ರಿಯೆ',
      privacy: 'ಗೌಪ್ಯತೆ',
      feedbackNoticeTitle: 'ಪ್ರತಿಕ್ರಿಯೆ',
      feedbackNoticeBody: 'ಪ್ರತಿಕ್ರಿಯೆ ಸೌಲಭ್ಯವನ್ನು ಹಂತ 5 ರಲ್ಲಿ ಸೇರಿಸಲಾಗುತ್ತದೆ.',
      close: 'ಮುಚ್ಚಿ',
    },
    hero: {
      labelLine1: 'ಸಹಿ ಮಾಡುವ ಮೊದಲು',
      labelLine2: 'ಓದಿ',
      scrollDown: 'ಕೆಳಗೆ ಸ್ಕ್ರಾಲ್ ಮಾಡಿ',
      headline: 'ನೀವು ಏನಕ್ಕೆ ಸಹಿ ಮಾಡುತ್ತಿದ್ದೀರಿ ಎಂದು ತಿಳಿಯಿರಿ.',
      paragraphPrefix:
        'ಅರ್ಥ್ ನಿಮ್ಮ ಬಾಡಿಗೆ ಒಪ್ಪಂದ, ಉದ್ಯೋಗ ಆಫರ್ ಅಥವಾ ಸಾಲವನ್ನು ಓದಿ ಅಪಾಯಗಳನ್ನು ಗುರುತಿಸುತ್ತದೆ ಮತ್ತು ಏನು ಹೇಳಬೇಕೆಂದು ತಿಳಿಸುತ್ತದೆ — ',
      paragraphHighlight: 'ನಿಜವಾದ ವೆಚ್ಚ ಎಷ್ಟು ಎಂಬುದನ್ನು.',
    },
    upload: {
      dropLabel: 'PDF ಅಥವಾ ಫೋಟೋ ಇಲ್ಲಿ ಹಾಕಿ',
      dragOverLabel: 'ಸೇರಿಸಲು ಬಿಡಿ',
      title: 'ನಿಮ್ಮ ದಾಖಲೆಯನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ',
      chooseFile: 'ಫೈಲ್ ಆಯ್ಕೆಮಾಡಿ',
      useCamera: 'ಕ್ಯಾಮೆರಾ ಬಳಸಿ',
      pasteText: 'ಪಠ್ಯವನ್ನು ಅಂಟಿಸಿ',
      hidePasteText: 'ಪಠ್ಯವನ್ನು ಮರೆಮಾಡಿ',
      pastePlaceholder: 'ನಿಮ್ಮ ಒಪ್ಪಂದ ಅಥವಾ ಆಫರ್ ಪಠ್ಯವನ್ನು ಇಲ್ಲಿ ಅಂಟಿಸಿ…',
      note: 'PDF, JPG, PNG, WEBP · ಗರಿಷ್ಠ 4 MB · ಅರ್ಥ್ ಸಂಗ್ರಹಿಸುವುದಿಲ್ಲ',
      remove: 'ತೆಗೆದುಹಾಕಿ',
      analyseButton: 'ದಾಖಲೆಯನ್ನು ವಿಶ್ಲೇಷಿಸಿ',
      analyseDisabledTooltip: 'ಓದುವ ಸೌಲಭ್ಯವನ್ನು ಮುಂದಿನ ಹಂತದಲ್ಲಿ ಸೇರಿಸಲಾಗುತ್ತದೆ',
      errors: {
        invalidType:
          'ಬೆಂಬಲವಿಲ್ಲದ ಫೈಲ್ ಪ್ರಕಾರ. ದಯವಿಟ್ಟು PDF, JPG, PNG ಅಥವಾ WEBP ಅಪ್‌ಲೋಡ್ ಮಾಡಿ.',
        tooManyImages: 'ನೀವು ಒಮ್ಮೆಲೆ ಗರಿಷ್ಠ 6 ಚಿತ್ರಗಳನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಬಹುದು.',
        mixedPdfAndImages:
          'ದಯವಿಟ್ಟು 1 PDF ಅಥವಾ ಗರಿಷ್ಠ 6 ಚಿತ್ರಗಳನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ, ಎರಡನ್ನೂ ಒಟ್ಟಿಗೆ ಅಲ್ಲ.',
        multiplePdfs: 'ದಯವಿಟ್ಟು ಒಮ್ಮೆಲೆ ಕೇವಲ 1 PDF ಅಪ್‌ಲೋಡ್ ಮಾಡಿ.',
        tooLarge: 'ಒಟ್ಟು ಫೈಲ್ ಗಾತ್ರ 4 MB ಮೀರಿದೆ.',
      },
    },
    docTypes: {
      auto: 'ಸ್ವಯಂ-ಪತ್ತೆ',
      rental_agreement: 'ಬಾಡಿಗೆ',
      job_offer: 'ಉದ್ಯೋಗ ಆಫರ್',
      loan_agreement: 'ಸಾಲ',
      insurance_policy: 'ವಿಮೆ',
      terms_conditions: 'ನಿಯಮಗಳು',
      other: 'ಇತರೆ',
    },
    howItWorks: {
      headingPrefix: 'ಇದು ಹೇಗೆ ',
      headingAccent: 'ಕೆಲಸ ಮಾಡುತ್ತದೆ',
      steps: [
        {
          title: 'ಅಪ್‌ಲೋಡ್ ಮಾಡಿ',
          body: 'ನಿಮ್ಮ ಬಾಡಿಗೆ ಒಪ್ಪಂದ, ಉದ್ಯೋಗ ಆಫರ್, ಸಾಲ ಅಥವಾ ಪಾಲಿಸಿಯ ಫೋಟೋ ಅಥವಾ PDF ಹಾಕಿ. ನಾವು ಸೆಕೆಂಡುಗಳಲ್ಲಿ ಓದುತ್ತೇವೆ.',
        },
        {
          title: 'ಅರ್ಥಮಾಡಿಕೊಳ್ಳಿ',
          body: 'ಪ್ರತಿ ಅಪಾಯಕಾರಿ ನಿಯಮವನ್ನು ನಿಮ್ಮ ದಾಖಲೆಯಿಂದಲೇ ಉಲ್ಲೇಖಿಸಲಾಗುತ್ತದೆ. ಲೆಕ್ಕಾಚಾರವನ್ನು ಕೋಡ್ ಮಾಡುತ್ತದೆ, AI ಅಲ್ಲ.',
        },
        {
          title: 'ಕ್ರಮ ಕೈಗೊಳ್ಳಿ',
          body: 'ತೀರ್ಪು, ಹೊರಬರುವ ವೆಚ್ಚ, ಕೇಳಬೇಕಾದ ಪ್ರಶ್ನೆಗಳು ಮತ್ತು ಕಳುಹಿಸಲು ಸಿದ್ಧ ಸಂದೇಶವನ್ನು ಇಂಗ್ಲಿಷ್, ಹಿಂದಿ ಅಥವಾ ಕನ್ನಡದಲ್ಲಿ ಪಡೆಯಿರಿ.',
        },
      ],
    },
    faq: {
      heading: 'ಪ್ರಶ್ನೆಗಳು',
      items: [
        {
          question: 'ಇದು ಕಾನೂನು ಸಲಹೆಯೇ?',
          answer:
            'ಇದು ಮಾಹಿತಿ, ಕಾನೂನು ಸಲಹೆಯಲ್ಲ. ಅರ್ಥ್ ನಿಮ್ಮ ದಾಖಲೆಯಿಂದ ಸಾಮಾನ್ಯ ಅಪಾಯಗಳು ಮತ್ತು ಸಂಖ್ಯೆಗಳನ್ನು ತೋರಿಸುತ್ತದೆ, ಆದರೆ ಇದು ವಕೀಲರಲ್ಲ.',
        },
        {
          question: 'ನನ್ನ ದಾಖಲೆಗೆ ಏನಾಗುತ್ತದೆ?',
          answer:
            'ನಿಮ್ಮ ದಾಖಲೆಯನ್ನು ಓದಲು Google ನ Gemini API ಗೆ ಕಳುಹಿಸಲಾಗುತ್ತದೆ. ಅರ್ಥ್ ನಿಮ್ಮ ದಾಖಲೆ, ಅದರ ಪಠ್ಯ ಅಥವಾ ಫಲಿತಾಂಶಗಳನ್ನು ತನ್ನ ಸರ್ವರ್‌ಗಳಲ್ಲಿ ಸಂಗ್ರಹಿಸುವುದಿಲ್ಲ. ನೀವು ಟ್ಯಾಬ್ ಮುಚ್ಚುವವರೆಗೆ ಫಲಿತಾಂಶಗಳು ನಿಮ್ಮ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಇರುತ್ತವೆ.',
        },
        {
          question: 'AI ತರಬೇತಿಗೆ Google ನನ್ನ ದಾಖಲೆಯನ್ನು ಬಳಸುತ್ತದೆಯೇ?',
          answer:
            'Google ನ ಉಚಿತ API ಹಂತದಲ್ಲಿ, ತನ್ನ ಉತ್ಪನ್ನಗಳನ್ನು ಸುಧಾರಿಸಲು ಸಲ್ಲಿಸಿದ ವಿಷಯವನ್ನು Google ಬಳಸಬಹುದು. ಅರ್ಥ್ ಪಾವತಿಸಿದ ಹಂತದಲ್ಲಿ ಚಾಲನೆಯಲ್ಲಿದ್ದಾಗ, ವಿಷಯವನ್ನು ಆ ರೀತಿ ಬಳಸಲಾಗುವುದಿಲ್ಲ ಎಂದು Google ಹೇಳುತ್ತದೆ.',
        },
        {
          question: 'ನಾನು ಆಧಾರ್, ಪ್ಯಾನ್ ಅಥವಾ ಪಾಸ್‌ಪೋರ್ಟ್ ಅಪ್‌ಲೋಡ್ ಮಾಡಬೇಕೇ?',
          answer:
            'ದಯವಿಟ್ಟು ಗುರುತಿನ ಪುಟಗಳನ್ನು (ಆಧಾರ್, ಪ್ಯಾನ್, ಪಾಸ್‌ಪೋರ್ಟ್) ಅಪ್‌ಲೋಡ್ ಮಾಡಬೇಡಿ. ಅರ್ಥ್‌ಗೆ ಅವುಗಳ ಅಗತ್ಯವಿಲ್ಲ.',
        },
        {
          question: 'ಯಾವ ಭಾಷೆಗಳು ಮತ್ತು ದಾಖಲೆಗಳು ಬೆಂಬಲಿತವಾಗಿವೆ?',
          answer:
            'ಅರ್ಥ್ ಇಂಗ್ಲಿಷ್, ಹಿಂದಿ ಮತ್ತು ಕನ್ನಡದಲ್ಲಿ ಬಾಡಿಗೆ ಒಪ್ಪಂದಗಳು, ಉದ್ಯೋಗ ಆಫರ್‌ಗಳು, ಸಾಲ ಒಪ್ಪಂದಗಳು, ವಿಮಾ ಪಾಲಿಸಿಗಳು ಮತ್ತು ಆ್ಯಪ್ ನಿಯಮಗಳನ್ನು ಬೆಂಬಲಿಸುತ್ತದೆ.',
        },
      ],
    },
    footer: {
      disclaimer: 'ಮಾಹಿತಿ, ಕಾನೂನು ಸಲಹೆಯಲ್ಲ.',
    },
    privacy: {
      title: 'ಗೌಪ್ಯತೆ',
      intro:
        'ನಿಮ್ಮ ದಾಖಲೆಯನ್ನು ಓದಿ ತಕ್ಷಣ ಮರೆಯುವಂತೆ ಅರ್ಥ್ ಅನ್ನು ನಿರ್ಮಿಸಲಾಗಿದೆ.',
      sections: [
        {
          heading: '1. ನಿಮ್ಮ ದಾಖಲೆಯನ್ನು ಹೇಗೆ ಓದಲಾಗುತ್ತದೆ',
          body: 'ನಿಮ್ಮ ದಾಖಲೆಯನ್ನು ಓದಲು Google ನ Gemini API ಗೆ ಕಳುಹಿಸಲಾಗುತ್ತದೆ. ಅರ್ಥ್ ನಿಮ್ಮ ದಾಖಲೆ, ಅದರ ಪಠ್ಯ ಅಥವಾ ಫಲಿತಾಂಶಗಳನ್ನು ತನ್ನ ಸರ್ವರ್‌ಗಳಲ್ಲಿ ಸಂಗ್ರಹಿಸುವುದಿಲ್ಲ. ನೀವು ಟ್ಯಾಬ್ ಮುಚ್ಚುವವರೆಗೆ ಫಲಿತಾಂಶಗಳು ನಿಮ್ಮ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಇರುತ್ತವೆ.',
        },
        {
          heading: '2. Gemini API ಹಂತ',
          body: 'Google ನ ಉಚಿತ API ಹಂತದಲ್ಲಿ, ತನ್ನ ಉತ್ಪನ್ನಗಳನ್ನು ಸುಧಾರಿಸಲು ಸಲ್ಲಿಸಿದ ವಿಷಯವನ್ನು Google ಬಳಸಬಹುದು. ಅರ್ಥ್ ಪಾವತಿಸಿದ ಹಂತದಲ್ಲಿ ಚಾಲನೆಯಲ್ಲಿದ್ದಾಗ, ವಿಷಯವನ್ನು ಆ ರೀತಿ ಬಳಸಲಾಗುವುದಿಲ್ಲ ಎಂದು Google ಹೇಳುತ್ತದೆ.',
        },
        {
          heading: '3. ಏನನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಬಾರದು',
          body: 'ದಯವಿಟ್ಟು ಗುರುತಿನ ಪುಟಗಳನ್ನು (ಆಧಾರ್, ಪ್ಯಾನ್, ಪಾಸ್‌ಪೋರ್ಟ್) ಅಪ್‌ಲೋಡ್ ಮಾಡಬೇಡಿ. ಅರ್ಥ್‌ಗೆ ಅವುಗಳ ಅಗತ್ಯವಿಲ್ಲ.',
        },
      ],
      backHome: 'ಮುಖಪುಟಕ್ಕೆ ಹಿಂತಿರುಗಿ',
    },
    notFound: {
      title: 'ಪುಟ ಕಂಡುಬಂದಿಲ್ಲ',
      body: 'ನೀವು ಹುಡುಕುತ್ತಿರುವ ಪುಟ ಅಸ್ತಿತ್ವದಲ್ಲಿಲ್ಲ.',
      backHome: 'ಮುಖಪುಟಕ್ಕೆ ಹಿಂತಿರುಗಿ',
    },
  },
};

export function getCopy(lang: Lang): LandingCopy {
  return COPY[lang] ?? COPY.en;
}

export const DISCLAIMER: Record<Lang, string> = {
  en: 'Information, not legal advice. Arth highlights common risks and calculates numbers from your document, not legal conclusions.',
  hi: 'यह जानकारी है, कानूनी सलाह नहीं। अर्थ आपके दस्तावेज़ से सामान्य जोखिम और संख्याएँ दिखाता है, कानूनी निष्कर्ष नहीं।',
  kn: 'ಇದು ಮಾಹಿತಿ, ಕಾನೂನು ಸಲಹೆಯಲ್ಲ. ಅರ್ಥ್ ನಿಮ್ಮ ದಾಖಲೆಯಿಂದ ಸಾಮಾನ್ಯ ಅಪಾಯಗಳು ಮತ್ತು ಸಂಖ್ಯೆಗಳನ್ನು ತೋರಿಸುತ್ತದೆ, ಕಾನೂನು ತೀರ್ಮಾನಗಳನ್ನಲ್ಲ.',
};

export const RULE_MESSAGES: Record<Lang, Record<string, string>> = {
  en: {
    'RENT-01': 'Security deposit is high compared to monthly rent.',
    'RENT-02': 'Lock-in period restricts when you can leave.',
    'RENT-03': 'Notice period is longer than standard.',
    'RENT-04': 'Annual rent hike is above typical levels.',
    'RENT-05': 'Early exit penalty is costly or unclear.',
    'RENT-06': 'No timeline is stated for refunding your deposit.',
    'RENT-07': 'Deposit deductions are not itemised or are one-sided.',
    'RENT-08': 'Landlord entry without prior notice is allowed.',
    'JOB-01': 'A large share of your pay is variable or at risk.',
    'JOB-02': 'Employment bond duration is long.',
    'JOB-03': 'Bond exit penalty is high compared to monthly fixed pay.',
    'JOB-04': 'Notice period is longer than standard.',
    'JOB-05': 'Money or a fee is being asked from the candidate.',
    'JOB-05b': 'This job offer shows warning signs of a scam.',
    'JOB-06': 'Notice period pay terms are unpaid or missing.',
    'LOAN-01': 'Loan processing fee is high.',
    'LOAN-02': 'Prepayment or foreclosure penalty is high.',
    'LOAN-03': 'Interest rate is floating and can increase.',
    'LOAN-04': 'Annual interest rate is very high.',
    'LOAN-05': 'Late payment penalty per month is high.',
    'LOAN-06': 'Insurance is bundled with this loan.',
    'INS-01': 'Co-pay percentage is high.',
    'INS-02': 'Waiting period for pre-existing diseases is long.',
    'INS-03': 'Daily room rent cap may reduce claim payouts.',
    'INS-04': 'Policy exclusions list is missing.',
    'TNC-01': 'Subscription auto-renews automatically.',
    'TNC-02': 'Cancellation process is missing or hard to cancel.',
    'TNC-03': 'Your data may be shared with third parties.',
    'TNC-04': 'Price can change without prior notice.',
    'TNC-05': 'Refunds are not allowed.',
    'MISS-01': 'Important terms are missing from this document.',
  },
  hi: {
    'RENT-01': 'सिक्योरिटी डिपॉज़िट मासिक किराये की तुलना में अधिक है।',
    'RENT-02': 'लॉक-इन अवधि आपके बाहर निकलने पर रोक लगाती है।',
    'RENT-03': 'नोटिस अवधि सामान्य से अधिक लंबी है।',
    'RENT-04': 'वार्षिक किराया वृद्धि सामान्य स्तर से अधिक है।',
    'RENT-05': 'समय से पहले निकलने का जुर्माना महंगा या अस्पष्ट है।',
    'RENT-06': 'डिपॉज़िट वापसी की समय-सीमा नहीं दी गई है।',
    'RENT-07': 'डिपॉज़िट कटौती का विवरण नहीं है या एकतरफ़ा है।',
    'RENT-08': 'बिना पूर्व सूचना के मकान मालिक का प्रवेश अनुमत है।',
    'JOB-01': 'आपके वेतन का बड़ा हिस्सा वेरिएबल या जोखिम में है।',
    'JOB-02': 'नौकरी बॉन्ड की अवधि लंबी है।',
    'JOB-03': 'बॉन्ड छोड़ने का जुर्माना मासिक निश्चित वेतन की तुलना में अधिक है।',
    'JOB-04': 'नोटिस अवधि सामान्य से अधिक लंबी है।',
    'JOB-05': 'उम्मीदवार से पैसे या शुल्क मांगा जा रहा है।',
    'JOB-05b': 'इस जॉब ऑफ़र में धोखाधड़ी के संकेत दिख रहे हैं।',
    'JOB-06': 'नोटिस अवधि के वेतन की शर्तें अवैतनिक या गायब हैं।',
    'LOAN-01': 'लोन प्रोसेसिंग शुल्क अधिक है।',
    'LOAN-02': 'प्रीपेमेंट या फ़ोरक्लोज़र जुर्माना अधिक है।',
    'LOAN-03': 'ब्याज दर फ्लोटिंग है और बढ़ सकती है।',
    'LOAN-04': 'वार्षिक ब्याज दर बहुत अधिक है।',
    'LOAN-05': 'देरी से भुगतान का मासिक जुर्माना अधिक है।',
    'LOAN-06': 'इस लोन के साथ बीमा जोड़ा गया है।',
    'INS-01': 'को-पे प्रतिशत अधिक है।',
    'INS-02': 'पहले से मौजूद बीमारियों की प्रतीक्षा अवधि लंबी है।',
    'INS-03': 'दैनिक रूम रेंट कैप क्लेम भुगतान को कम कर सकता है।',
    'INS-04': 'पॉलिसी अपवादों की सूची गायब है।',
    'TNC-01': 'सब्सक्रिप्शन अपने आप रिन्यू होता है।',
    'TNC-02': 'रद्द करने की प्रक्रिया गायब या कठिन है।',
    'TNC-03': 'आपका डेटा तीसरे पक्ष के साथ साझा किया जा सकता है।',
    'TNC-04': 'बिना पूर्व सूचना के कीमत बदल सकती है।',
    'TNC-05': 'रिफ़ंड की अनुमति नहीं है।',
    'MISS-01': 'इस दस्तावेज़ में कुछ ज़रूरी शर्तें गायब हैं।',
  },
  kn: {
    'RENT-01': 'ತಿಂಗಳ ಬಾಡಿಗೆಗೆ ಹೋಲಿಸಿದರೆ ಭದ್ರತಾ ಠೇವಣಿ ಹೆಚ್ಚಾಗಿದೆ.',
    'RENT-02': 'ಲಾಕ್-ಇನ್ ಅವಧಿ ನೀವು ಮನೆ ಬಿಡುವುದನ್ನು ನಿರ್ಬಂಧಿಸುತ್ತದೆ.',
    'RENT-03': 'ನೋಟಿಸ್ ಅವಧಿ ಸಾಮಾನ್ಯಕ್ಕಿಂತ ಉದ್ದವಾಗಿದೆ.',
    'RENT-04': 'ವಾರ್ಷಿಕ ಬಾಡಿಗೆ ಹೆಚ್ಚಳವು ಸಾಮಾನ್ಯ ಮಟ್ಟಕ್ಕಿಂತ ಹೆಚ್ಚಿದೆ.',
    'RENT-05': 'ಅವಧಿಗೆ ಮುನ್ನ ಬಿಡುವ ದಂಡ ದುಬಾರಿ ಅಥವಾ ಅಸ್ಪಷ್ಟವಾಗಿದೆ.',
    'RENT-06': 'ಠೇವಣಿ ಮರುಪಾವತಿಗೆ ಯಾವುದೇ ಸಮಯದ ಮಿತಿ ನೀಡಿಲ್ಲ.',
    'RENT-07': 'ಠೇವಣಿ ಕಡಿತಗಳನ್ನು ವಿವರಿಸಲಾಗಿಲ್ಲ ಅಥವಾ ಏಕಪಕ್ಷೀಯವಾಗಿದೆ.',
    'RENT-08': 'ಮುಂಚಿತ ಸೂಚನೆ ಇಲ್ಲದೆ ಮಾಲೀಕರು ಪ್ರವೇಶಿಸಲು ಅನುಮತಿ ಇದೆ.',
    'JOB-01': 'ನಿಮ್ಮ ವೇತನದ ದೊಡ್ಡ ಭಾಗ ವೇರಿಯಬಲ್ ಅಥವಾ ಅಪಾಯದಲ್ಲಿದೆ.',
    'JOB-02': 'ಉದ್ಯೋಗ ಬಾಂಡ್ ಅವಧಿ ದೀರ್ಘವಾಗಿದೆ.',
    'JOB-03': 'ಬಾಂಡ್ ದಂಡವು ತಿಂಗಳ ನಿಗದಿತ ವೇತನಕ್ಕಿಂತ ಹೆಚ್ಚಾಗಿದೆ.',
    'JOB-04': 'ನೋಟಿಸ್ ಅವಧಿ ಸಾಮಾನ್ಯಕ್ಕಿಂತ ಉದ್ದವಾಗಿದೆ.',
    'JOB-05': 'ಅಭ್ಯರ್ಥಿಯಿಂದ ಹಣ ಅಥವಾ ಶುಲ್ಕ ಕೇಳಲಾಗುತ್ತಿದೆ.',
    'JOB-05b': 'ಈ ಉದ್ಯೋಗ ಆಫರ್‌ನಲ್ಲಿ ವಂಚನೆಯ ಲಕ್ಷಣಗಳಿವೆ.',
    'JOB-06': 'ನೋಟಿಸ್ ಅವಧಿಯ ವೇತನ ನಿಯಮಗಳು ಪಾವತಿಯಿಲ್ಲದವು ಅಥವಾ ಕಾಣೆಯಾಗಿವೆ.',
    'LOAN-01': 'ಸಾಲದ ಪ್ರಕ್ರಿಯೆ ಶುಲ್ಕ ಹೆಚ್ಚಾಗಿದೆ.',
    'LOAN-02': 'ಮುಂಪಾವತಿ ದಂಡ ಹೆಚ್ಚಾಗಿದೆ.',
    'LOAN-03': 'ಬಡ್ಡಿದರ ಫ್ಲೋಟಿಂಗ್ ಆಗಿದ್ದು ಹೆಚ್ಚಾಗಬಹುದು.',
    'LOAN-04': 'ವಾರ್ಷಿಕ ಬಡ್ಡಿದರ ತುಂಬಾ ಹೆಚ್ಚಾಗಿದೆ.',
    'LOAN-05': 'ತಡವಾಗಿ ಪಾವತಿಸುವ ಮಾಸಿಕ ದಂಡ ಹೆಚ್ಚಾಗಿದೆ.',
    'LOAN-06': 'ಈ ಸಾಲದೊಂದಿಗೆ ವಿಮೆಯನ್ನು ಸೇರಿಸಲಾಗಿದೆ.',
    'INS-01': 'ಕೋ-ಪೇ ಶೇಕಡಾವಾರು ಹೆಚ್ಚಾಗಿದೆ.',
    'INS-02': 'ಪೂರ್ವ-ಅಸ್ತಿತ್ವದಲ್ಲಿರುವ ಕಾಯಿಲೆಗಳ ಕಾಯುವ ಅವಧಿ ದೀರ್ಘವಾಗಿದೆ.',
    'INS-03': 'ದೈನಂದಿನ ರೂಮ್ ಬಾಡಿಗೆ ಮಿತಿ ಕ್ಲೈಮ್ ಪಾವತಿಯನ್ನು ಕಡಿಮೆ ಮಾಡಬಹುದು.',
    'INS-04': 'ಪಾಲಿಸಿ ಹೊರಗಿಡುವಿಕೆಗಳ ಪಟ್ಟಿ ಕಾಣೆಯಾಗಿದೆ.',
    'TNC-01': 'ಚಂದಾದಾರಿಕೆ ಸ್ವಯಂಚಾಲಿತವಾಗಿ ನವೀಕರಣಗೊಳ್ಳುತ್ತದೆ.',
    'TNC-02': 'ರದ್ದುಗೊಳಿಸುವ ಪ್ರಕ್ರಿಯೆ ಕಾಣೆಯಾಗಿದೆ ಅಥವಾ ಕಷ್ಟವಾಗಿದೆ.',
    'TNC-03': 'ನಿಮ್ಮ ಡೇಟಾವನ್ನು ಮೂರನೇ ವ್ಯಕ್ತಿಗಳೊಂದಿಗೆ ಹಂಚಿಕೊಳ್ಳಬಹುದು.',
    'TNC-04': 'ಮುಂಚಿತ ಸೂಚನೆಯಿಲ್ಲದೆ ಬೆಲೆ ಬದಲಾಗಬಹುದು.',
    'TNC-05': 'ಮರುಪಾವತಿಗೆ ಅನುಮತಿಯಿಲ್ಲ.',
    'MISS-01': 'ಈ ದಾಖಲೆಯಲ್ಲಿ ಕೆಲವು ಪ್ರಮುಖ ನಿಯಮಗಳು ಕಾಣೆಯಾಗಿವೆ.',
  },
};

export const API_ERROR_MESSAGES: Record<Lang, Record<ErrorCode, string>> = {
  en: {
    INVALID_FILE: 'Please upload a valid PDF or up to 6 JPG/PNG/WEBP images.',
    INVALID_INPUT: 'Please check your input and try again.',
    FILE_TOO_LARGE: 'Total upload size exceeds 4 MB.',
    UNREADABLE_DOCUMENT:
      'This document could not be read. Please upload a clearer photo or PDF.',
    RATE_LIMITED: 'Too many requests right now. Please try again in an hour.',
    DAILY_CAP: 'Daily limit reached. Try the sample or come back tomorrow.',
    LLM_QUOTA: 'Our reading service is busy right now. Please try again in a minute.',
    LLM_FAILED: 'Could not reach the reading service. Please try again.',
    LLM_BAD_OUTPUT: 'The reading service returned an unexpected format. Please try again.',
    NOT_CONFIGURED: 'Reading is not set up on this server yet.',
    INTERNAL: 'Something went wrong while reading your document.',
  },
  hi: {
    INVALID_FILE: 'कृपया मान्य PDF या अधिकतम 6 JPG/PNG/WEBP फ़ोटो अपलोड करें।',
    INVALID_INPUT: 'कृपया अपना इनपुट जांचें और पुनः प्रयास करें।',
    FILE_TOO_LARGE: 'कुल फ़ाइल आकार 4 MB से अधिक है।',
    UNREADABLE_DOCUMENT: 'यह दस्तावेज़ पढ़ा नहीं जा सका। कृपया साफ़ फ़ोटो या PDF अपलोड करें।',
    RATE_LIMITED: 'अभी बहुत अधिक अनुरोध हैं। कृपया एक घंटे बाद प्रयास करें।',
    DAILY_CAP: 'दैनिक सीमा पूरी हो गई है। सैंपल आज़माएँ या कल वापस आएँ।',
    LLM_QUOTA: 'हमारी सेवा अभी व्यस्त है। कृपया एक मिनट बाद प्रयास करें।',
    LLM_FAILED: 'सेवा से संपर्क नहीं हो सका। कृपया पुनः प्रयास करें।',
    LLM_BAD_OUTPUT: 'सेवा से अप्रत्याशित उत्तर मिला। कृपया पुनः प्रयास करें।',
    NOT_CONFIGURED: 'इस सर्वर पर दस्तावेज़ पढ़ना अभी सेटअप नहीं है।',
    INTERNAL: 'दस्तावेज़ पढ़ते समय कुछ गलत हो गया।',
  },
  kn: {
    INVALID_FILE: 'ದಯವಿಟ್ಟು ಮಾನ್ಯವಾದ PDF ಅಥವಾ ಗರಿಷ್ಠ 6 JPG/PNG/WEBP ಚಿತ್ರಗಳನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ.',
    INVALID_INPUT: 'ದಯವಿಟ್ಟು ನಿಮ್ಮ ಇನ್‌ಪುಟ್ ಪರಿಶೀಲಿಸಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    FILE_TOO_LARGE: 'ಒಟ್ಟು ಫೈಲ್ ಗಾತ್ರ 4 MB ಮೀರಿದೆ.',
    UNREADABLE_DOCUMENT: 'ಈ ದಾಖಲೆಯನ್ನು ಓದಲಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಸ್ಪಷ್ಟವಾದ ಫೋಟೋ ಅಥವಾ PDF ಅಪ್‌ಲೋಡ್ ಮಾಡಿ.',
    RATE_LIMITED: 'ಈಗ ತುಂಬಾ ವಿನಂತಿಗಳಿವೆ. ದಯವಿಟ್ಟು ಒಂದು ಗಂಟೆಯ ನಂತರ ಪ್ರಯತ್ನಿಸಿ.',
    DAILY_CAP: 'ದೈನಂದಿನ ಮಿತಿ ತಲುಪಿದೆ. ಮಾದರಿಯನ್ನು ಪ್ರಯತ್ನಿಸಿ ಅಥವಾ ನಾಳೆ ಬನ್ನಿ.',
    LLM_QUOTA: 'ನಮ್ಮ ಸೇವೆ ಈಗ ಕಾರ್ಯನಿರತವಾಗಿದೆ. ದಯವಿಟ್ಟು ಒಂದು ನಿಮಿಷದಲ್ಲಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    LLM_FAILED: 'ಸೇವೆಯನ್ನು ತಲುಪಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    LLM_BAD_OUTPUT: 'ಸೇವೆಯಿಂದ ಅನಿರೀಕ್ಷಿತ ಉತ್ತರ ಬಂದಿದೆ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    NOT_CONFIGURED: 'ಈ ಸರ್ವರ್‌ನಲ್ಲಿ ಓದುವ ಸೌಲಭ್ಯ ಇನ್ನೂ ಸಿದ್ಧವಾಗಿಲ್ಲ.',
    INTERNAL: 'ನಿಮ್ಮ ದಾಖಲೆಯನ್ನು ಓದುವಾಗ ಏನೋ ತಪ್ಪಾಗಿದೆ.',
  },
};

export const ANALYSE_STATUS_MESSAGES: Record<Lang, readonly string[]> = {
  en: ['Reading your pages…', 'Finding the clauses…', 'Checking the numbers…'],
  hi: ['आपके पेज पढ़े जा रहे हैं…', 'क्लॉज़ खोजे जा रहे हैं…', 'संख्याएँ जांची जा रही हैं…'],
  kn: ['ನಿಮ್ಮ ಪುಟಗಳನ್ನು ಓದಲಾಗುತ್ತಿದೆ…', 'ನಿಯಮಗಳನ್ನು ಹುಡುಕಲಾಗುತ್ತಿದೆ…', 'ಸಂಖ್ಯೆಗಳನ್ನು ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ…'],
};

export interface ResultCopy {
  verdicts: Record<Verdict, string>;
  notFoundInDoc: string;
  quoteNotVerified: string;
  sourceLabel: string;
  quoteUnavailable: string;
  analyseAnother: string;
  goBackToUpload: string;
  sections: {
    keyTerms: string;
    redFlags: string;
    missing: string;
    calculator: string;
    ruleChecks: string;
  };
  actions: {
    readAloud: string;
    signingCard: string;
    copyMessage: string;
    copiedToast: string;
    addedInPhase4: string;
  };
  calculator: {
    unclear: string;
    sliderLabel: string;
    leavingCost: (month: number, amount: string) => string;
    depositAtRisk: (amount: string) => string;
  };
  emptyFlags: string;
  emptyMissing: string;
}

export const RESULT_COPY: Record<Lang, ResultCopy> = {
  en: {
    verdicts: {
      sign: 'Sign',
      negotiate: 'Negotiate',
      walk_away: 'Walk away',
    },
    notFoundInDoc: 'NOT FOUND IN YOUR DOCUMENT',
    quoteNotVerified: 'QUOTE NOT VERIFIED — CHECK THE ORIGINAL',
    sourceLabel: 'SOURCE',
    quoteUnavailable: 'No source quote recorded.',
    analyseAnother: 'Analyse another',
    goBackToUpload: 'Go back to upload',
    sections: {
      keyTerms: 'Key terms',
      redFlags: 'What to watch out for',
      missing: 'Missing from your document',
      calculator: 'What it costs you',
      ruleChecks: 'Rule checks',
    },
    actions: {
      readAloud: 'READ ALOUD',
      signingCard: 'SIGNING CARD',
      copyMessage: 'COPY MESSAGE',
      copiedToast: 'Message copied to clipboard.',
      addedInPhase4: 'Added in Phase 4',
    },
    calculator: {
      unclear: 'Unclear in your document',
      sliderLabel: 'If you leave in month',
      leavingCost: (month, amount) =>
        `Leaving in month ${month} costs ${amount}`,
      depositAtRisk: (amount) => `Deposit at risk: ${amount}`,
    },
    emptyFlags: 'No risky clauses were flagged.',
    emptyMissing: 'No missing clauses flagged.',
  },
  hi: {
    verdicts: {
      sign: 'हस्ताक्षर करें',
      negotiate: 'बातचीत करें',
      walk_away: 'दूर रहें',
    },
    notFoundInDoc: 'आपके दस्तावेज़ में नहीं मिला',
    quoteNotVerified: 'उद्धरण सत्यापित नहीं — मूल दस्तावेज़ जांचें',
    sourceLabel: 'स्रोत',
    quoteUnavailable: 'कोई स्रोत उद्धरण दर्ज नहीं है।',
    analyseAnother: 'दूसरा दस्तावेज़ जांचें',
    goBackToUpload: 'अपलोड पर वापस जाएँ',
    sections: {
      keyTerms: 'मुख्य शर्तें',
      redFlags: 'ध्यान देने योग्य बातें',
      missing: 'आपके दस्तावेज़ में गायब',
      calculator: 'इसकी असली कीमत',
      ruleChecks: 'नियम जांच',
    },
    actions: {
      readAloud: 'सुनें',
      signingCard: 'साइनिंग कार्ड',
      copyMessage: 'संदेश कॉपी करें',
      copiedToast: 'संदेश कॉपी हो गया।',
      addedInPhase4: 'फ़ेज़ 4 में जोड़ा जाएगा',
    },
    calculator: {
      unclear: 'आपके दस्तावेज़ में अस्पष्ट',
      sliderLabel: 'यदि आप इस महीने छोड़ते हैं',
      leavingCost: (month, amount) =>
        `महीने ${month} में छोड़ने की लागत ${amount}`,
      depositAtRisk: (amount) => `जोखिम में डिपॉज़िट: ${amount}`,
    },
    emptyFlags: 'कोई जोखिम भरा क्लॉज़ नहीं मिला।',
    emptyMissing: 'कोई गायब क्लॉज़ नहीं मिला।',
  },
  kn: {
    verdicts: {
      sign: 'ಸಹಿ ಮಾಡಿ',
      negotiate: 'ಮಾತುಕತೆ ನಡೆಸಿ',
      walk_away: 'ದೂರವಿರಿ',
    },
    notFoundInDoc: 'ನಿಮ್ಮ ದಾಖಲೆಯಲ್ಲಿ ಕಂಡುಬಂದಿಲ್ಲ',
    quoteNotVerified: 'ಉಲ್ಲೇಖ ದೃಢೀಕರಿಸಲಾಗಿಲ್ಲ — ಮೂಲ ದಾಖಲೆ ಪರಿಶೀಲಿಸಿ',
    sourceLabel: 'ಮೂಲ',
    quoteUnavailable: 'ಯಾವುದೇ ಮೂಲ ಉಲ್ಲೇಖ ದಾಖಲಾಗಿಲ್ಲ.',
    analyseAnother: 'ಮತ್ತೊಂದು ದಾಖಲೆ ವಿಶ್ಲೇಷಿಸಿ',
    goBackToUpload: 'ಅಪ್‌ಲೋಡ್‌ಗೆ ಹಿಂತಿರುಗಿ',
    sections: {
      keyTerms: 'ಪ್ರಮುಖ ನಿಯಮಗಳು',
      redFlags: 'ಗಮನಿಸಬೇಕಾದ ಅಂಶಗಳು',
      missing: 'ನಿಮ್ಮ ದಾಖಲೆಯಲ್ಲಿ ಕಾಣೆಯಾಗಿದೆ',
      calculator: 'ನಿಮಗೆ ತಗಲುವ ವೆಚ್ಚ',
      ruleChecks: 'ನಿಯಮ ಪರಿಶೀಲನೆಗಳು',
    },
    actions: {
      readAloud: 'ಓದಿ ಕೇಳಿ',
      signingCard: 'ಸೈನಿಂಗ್ ಕಾರ್ಡ್',
      copyMessage: 'ಸಂದೇಶ ನಕಲಿಸಿ',
      copiedToast: 'ಸಂದೇಶವನ್ನು ನಕಲಿಸಲಾಗಿದೆ.',
      addedInPhase4: 'ಹಂತ 4 ರಲ್ಲಿ ಸೇರಿಸಲಾಗುತ್ತದೆ',
    },
    calculator: {
      unclear: 'ನಿಮ್ಮ ದಾಖಲೆಯಲ್ಲಿ ಅಸ್ಪಷ್ಟವಾಗಿದೆ',
      sliderLabel: 'ನೀವು ಈ ತಿಂಗಳಲ್ಲಿ ಬಿಟ್ಟರೆ',
      leavingCost: (month, amount) =>
        `ತಿಂಗಳು ${month} ರಲ್ಲಿ ಬಿಡುವ ವೆಚ್ಚ ${amount}`,
      depositAtRisk: (amount) => `ಅಪಾಯದಲ್ಲಿರುವ ಠೇವಣಿ: ${amount}`,
    },
    emptyFlags: 'ಯಾವುದೇ ಅಪಾಯಕಾರಿ ನಿಯಮಗಳು ಕಂಡುಬಂದಿಲ್ಲ.',
    emptyMissing: 'ಯಾವುದೇ ಕಾಣೆಯಾದ ನಿಯಮಗಳಿಲ್ಲ.',
  },
};
