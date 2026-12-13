(function () {
  "use strict";

  var STORAGE_KEYS = {
    TX: "kb_pro_transactions_v1",
    KHATA: "kb_pro_khata_v1",
    BUDGET: "kb_pro_budget_v1",
    REMINDER: "kb_pro_reminder_v1",
    PROFILE: "kb_pro_profile_v1",
    LANG: "kb_pro_lang_v1",
    LANG_CHOSEN: "kb_pro_lang_chosen_v1",
    AD_COUNTER: "kb_pro_ad_counter_v1"
  };

  // Replace with your support email before Play Store launch
  var SUPPORT_EMAIL = "support@kharchabook.app";
  var APP_VERSION = "1.2.0";
  var NOTIF_CHANNEL_ID = "kharchabook_exact_alerts";

  // Replace with your real AdMob Ad Unit IDs before Play Store production release
  var ADMOB_CONFIG = {
    BANNER_ID: "ca-app-pub-3940256099942544/6300978111",
    INTERSTITIAL_ID: "ca-app-pub-3940256099942544/1033173712"
  };

  // ---------- 10 Indian Languages Dictionary ----------
  var I18N = {
    en: {
      net_balance: "Net Available Balance",
      offline_badge: "Offline",
      cash_hand: "Cash in Hand",
      upi_bank: "UPI / Bank",
      in_label: "In",
      out_label: "Out",
      monthly_budget: "Monthly Expense Budget",
      set_limit: "Set Limit",
      expense_btn: "Expense (-)",
      income_btn: "Income (+)",
      amount_label: "Amount (₹)",
      payment_mode: "Payment Mode",
      category_label: "Category",
      date_label: "Date",
      note_label: "Note (Optional)",
      save_tx: "Save Transaction",
      tx_history: "Transaction History",
      lena_label: "You Will Get (Lena)",
      dena_label: "You Will Give (Dena)",
      add_khata_title: "Add Udhar / Len-Den Entry",
      lena_btn: "Lena (To Receive)",
      dena_btn: "Dena (To Pay)",
      person_name: "Person Name",
      reason_note: "Reason / Note",
      save_khata: "Save Khata Entry",
      pending_khata: "Pending Khata Records",
      cat_spending: "Category-wise Spending",
      payment_ratio: "Payment Mode Ratio",
      upi_spend: "UPI / Digital Spend",
      cash_spend: "Cash Spend",
      about_ads_title: "Offline Privacy & Ads Info",
      ad_disclosure_text: "Your ledger, budget, and Khata entries stay offline on your device. Non-intrusive ads appear only at the bottom bar when internet is connected, without blocking app controls.",
      nav_ledger: "Ledger",
      nav_khata: "Udhar Khata",
      nav_insights: "Insights",
      choose_lang_title: "Choose App Language",
      choose_lang_sub: "Select your preferred language. Menus, buttons, and offline notifications will appear in this language.",
      export_title: "Export Ledger Statement",
      export_sub: "Saves directly to Documents/KharchaBook and opens Share/Save options.",
      export_pdf_btn: "Export PDF Statement (.pdf)",
      export_csv_btn: "Export Excel / CSV (.csv)",
      profile_title: "Account & Settings",
      your_name: "Your Name (For Offline Notifications)",
      account_mode: "Account Mode",
      instant_alerts: "Instant Activity Notifications",
      backup_heading: "Full Account Backup & Restore",
      download_backup: "Save Backup",
      restore_backup: "Restore File",
      backup_hint: "Saves to Documents/KharchaBook & Share menu. Select that .json file anytime to restore all records.",
      support_heading: "Support & Policy",
      feedback_btn: "Contact & Feedback",
      privacy_btn: "Privacy Policy",
      reset_btn: "Reset Data",
      close_btn: "Close",
      save_profile: "Save",
      feedback_title: "Contact & Submit Feedback",
      fb_type_label: "Feedback Type",
      fb_msg_label: "Your Message",
      fb_privacy_note: "Opens your Email or Share app so you stay in full control of sending. No hidden background tracking.",
      fb_send_email: "Submit via Email App",
      fb_send_share: "Share / Copy Feedback",
      privacy_title: "Privacy Policy & App Info",
      budget_modal_title: "Set Monthly Expense Budget",
      monthly_limit_label: "Monthly Limit (₹)",
      cancel_btn: "Cancel",
      save_budget: "Save Budget",
      reminder_modal_title: "Daily Offline Reminder",
      reminder_time_label: "Reminder Time (Daily)",
      turn_off_btn: "Turn Off",
      set_reminder_btn: "Set Reminder",
      confirm_btn: "Confirm",
      toast_tx_saved: "Transaction saved",
      toast_khata_saved: "Khata entry saved",
      toast_valid_amt: "Please enter a valid amount",
      toast_valid_name: "Please enter person's name",
      toast_fb_empty: "Please write your message first",
      notif_exp_title: "Expense Logged",
      notif_exp_body: "spent on {cat} ({mode}). Today's total spend: {today}.",
      notif_inc_title: "Income Added",
      notif_inc_body: "received via {mode} ({cat}).",
      notif_budget_title: "Budget Alert ({pct}% Used)",
      notif_budget_body: "you spent {amt} on {cat}. Monthly total: {spent} of {limit}.",
      notif_khata_title: "Khata Record Updated",
      notif_khata_body: "{amt} recorded for {person}.",
      notif_daily_title: "KharchaBook Pro Daily Reminder",
      notif_daily_body: "don't forget to log today's expenses and update your Khata."
    },
    hi: {
      net_balance: "कुल उपलब्ध बैलेंस",
      offline_badge: "ऑफ़लाइन",
      cash_hand: "नकद (Cash)",
      upi_bank: "UPI / बैंक",
      in_label: "आवक",
      out_label: "खर्च",
      monthly_budget: "मासिक खर्च बजट",
      set_limit: "लिमिट सेट करें",
      expense_btn: "खर्च (-)",
      income_btn: "आमदनी (+)",
      amount_label: "राशि (₹)",
      payment_mode: "भुगतान का तरीका",
      category_label: "श्रेणी (Category)",
      date_label: "तारीख",
      note_label: "नोट (वैकल्पिक)",
      save_tx: "लेन-देन सेव करें",
      tx_history: "लेन-देन का इतिहास",
      lena_label: "आपको लेना है (लेना)",
      dena_label: "आपको देना है (देना)",
      add_khata_title: "उधार / लेन-देन जोड़ें",
      lena_btn: "लेना (मिलेगा)",
      dena_btn: "देना (देना है)",
      person_name: "व्यक्ति का नाम",
      reason_note: "कारण / नोट",
      save_khata: "खाता एंट्री सेव करें",
      pending_khata: "बाकी उधार खाता",
      cat_spending: "श्रेणी के अनुसार खर्च",
      payment_ratio: "भुगतान माध्यम अनुपात",
      upi_spend: "UPI / ऑनलाइन खर्च",
      cash_spend: "नकद (Cash) खर्च",
      about_ads_title: "ऑफ़लाइन प्राइवेसी और विज्ञापन जानकारी",
      ad_disclosure_text: "आपका पूरा हिसाब, बजट और खाता डेटा केवल आपके फ़ोन में ऑफ़लाइन सुरक्षित रहता है। विज्ञापन केवल इंटरनेट चालू होने पर स्क्रीन के निचले हिस्से में बिना किसी रुकावट के दिखते हैं।",
      nav_ledger: "हिसाब",
      nav_khata: "उधार खाता",
      nav_insights: "रिपोर्ट",
      choose_lang_title: "ऐप की भाषा चुनें",
      choose_lang_sub: "अपनी पसंदीदा भाषा चुनें। ऐप के बटन और ऑफ़लाइन नोटिफिकेशन इसी भाषा में दिखेंगे।",
      export_title: "स्टेटमेंट एक्सपोर्ट करें",
      export_sub: "फ़ोन के Documents/KharchaBook फ़ोल्डर में सेव होगा और शेयर विकल्प खुलेगा।",
      export_pdf_btn: "PDF स्टेटमेंट एक्सपोर्ट करें (.pdf)",
      export_csv_btn: "Excel / CSV एक्सपोर्ट करें (.csv)",
      profile_title: "अकाउंट और सेटिंग्स",
      your_name: "आपका नाम (ऑफ़लाइन नोटिफिकेशन के लिए)",
      account_mode: "खाता प्रकार",
      instant_alerts: "तुरंत एक्टिविटी नोटिफिकेशन",
      backup_heading: "पूरा अकाउंट बैकअप और रिस्टोर",
      download_backup: "बैकअप सेव करें",
      restore_backup: "फ़ाइल रिस्टोर करें",
      backup_hint: "Documents/KharchaBook में सेव होगा। कभी भी उस .json फ़ाइल को चुनकर पूरा डेटा वापस पाएं।",
      support_heading: "सहायता और नीति (Support & Policy)",
      feedback_btn: "संपर्क और फ़ीडबैक",
      privacy_btn: "प्राइवेसी पॉलिसी",
      reset_btn: "डेटा रीसेट",
      close_btn: "बंद करें",
      save_profile: "सेव करें",
      feedback_title: "संपर्क और फ़ीडबैक भेजें",
      fb_type_label: "फ़ीडबैक प्रकार",
      fb_msg_label: "आपका संदेश",
      fb_privacy_note: "यह आपके ईमेल या शेयर ऐप को खोलेगा ताकि आप स्वयं संदेश भेज सकें। कोई बैकग्राउंड ट्रैकिंग नहीं है।",
      fb_send_email: "ईमेल ऐप से भेजें",
      fb_send_share: "शेयर / कॉपी करें",
      privacy_title: "प्राइवेसी पॉलिसी और ऐप जानकारी",
      budget_modal_title: "मासिक खर्च बजट सेट करें",
      monthly_limit_label: "मासिक सीमा (₹)",
      cancel_btn: "रद्द करें",
      save_budget: "बजट सेव करें",
      reminder_modal_title: "दैनिक ऑफ़लाइन रिमाइंडर",
      reminder_time_label: "रिमाइंडर का समय (रोज़ाना)",
      turn_off_btn: "बंद करें",
      set_reminder_btn: "रिमाइंडर सेट करें",
      confirm_btn: "पुष्टि करें",
      toast_tx_saved: "लेन-देन सेव हो गया",
      toast_khata_saved: "खाता एंट्री सेव हो गई",
      toast_valid_amt: "कृपया सही राशि दर्ज करें",
      toast_valid_name: "कृपया व्यक्ति का नाम लिखें",
      toast_fb_empty: "कृपया पहले अपना संदेश लिखें",
      notif_exp_title: "खर्च दर्ज हुआ",
      notif_exp_body: "{cat} ({mode}) पर खर्च हुआ। आज का कुल खर्च: {today}।",
      notif_inc_title: "आमदनी जुड़ी",
      notif_inc_body: "{mode} ({cat}) के माध्यम से प्राप्त हुए।",
      notif_budget_title: "बजट अलर्ट ({pct}% उपयोग)",
      notif_budget_body: "आपने {cat} पर {amt} खर्च किए। इस महीने का कुल खर्च: {spent} / {limit}।",
      notif_khata_title: "उधार खाता अपडेट",
      notif_khata_body: "{person} के नाम {amt} दर्ज किया गया।",
      notif_daily_title: "KharchaBook Pro दैनिक रिमाइंडर",
      notif_daily_body: "आज का खर्च लिखना और अपना खाता अपडेट करना न भूलें।"
    },
    bn: {
      net_balance: "মোট উপলব্ধ ব্যালেন্স",
      offline_badge: "অফলাইন",
      cash_hand: "নগদ (Cash)",
      upi_bank: "UPI / ব্যাংক",
      in_label: "আয়",
      out_label: "ব্যয়",
      monthly_budget: "মাসিক খরচের বাজেট",
      set_limit: "সীমা সেট করুন",
      expense_btn: "খরচ (-)",
      income_btn: "আয় (+)",
      amount_label: "পরিমাণ (₹)",
      payment_mode: "পেমেন্ট পদ্ধতি",
      category_label: "বিভাগ",
      date_label: "তারিখ",
      note_label: "নোট (ঐচ্ছিক)",
      save_tx: "লেনদেন সেভ করুন",
      tx_history: "লেনদেনের ইতিহাস",
      lena_label: "আপনি পাবেন (লেনা)",
      dena_label: "আপনি দেবেন (দেনা)",
      add_khata_title: "ধার / লেনদেন যোগ করুন",
      lena_btn: "লেনা (পাবেন)",
      dena_btn: "দেনা (দেবেন)",
      person_name: "ব্যক্তির নাম",
      reason_note: "কারণ / নোট",
      save_khata: "খাতা এন্ট্রি সেভ করুন",
      pending_khata: "বাকি খাতার হিসাব",
      cat_spending: "বিভাগ অনুযায়ী খরচ",
      payment_ratio: "পেমেন্ট মাধ্যম অনুপাত",
      upi_spend: "UPI / ডিজিটাল খরচ",
      cash_spend: "নগদ খরচ",
      about_ads_title: "অফলাইন প্রাইভেসি ও বিজ্ঞাপন তথ্য",
      ad_disclosure_text: "আপনার সব হিসাব ও খাতার তথ্য আপনার ফোনে অফলাইনে সুরক্ষিত থাকে। শুধুমাত্র ইন্টারনেট চালু থাকলে নিচের বারে বিজ্ঞাপন দেখা যায়।",
      nav_ledger: "হিসাব",
      nav_khata: "ধার খাতা",
      nav_insights: "রিপোর্ট",
      choose_lang_title: "অ্যাপের ভাষা নির্বাচন করুন",
      choose_lang_sub: "আপনার পছন্দের ভাষা বেছে নিন। সব মেনু এবং অফলাইন নোটিফিকেশন এই ভাষায় দেখাবে।",
      export_title: "স্টেটমেন্ট এক্সপোর্ট করুন",
      export_sub: "Documents/KharchaBook ফোল্ডারে সেভ হবে এবং শেয়ার অপশন খুলবে।",
      export_pdf_btn: "PDF স্টেটমেন্ট এক্সপোর্ট (.pdf)",
      export_csv_btn: "Excel / CSV এক্সপোর্ট (.csv)",
      profile_title: "অ্যাকাউন্ট ও সেটিংস",
      your_name: "আপনার নাম (নোটিফিকেশনের জন্য)",
      account_mode: "অ্যাকাউন্ট মোড",
      instant_alerts: "তাৎক্ষণিক অ্যাক্টিভিটি নোটিফিকেশন",
      backup_heading: "সম্পূর্ণ ব্যাকআপ এবং রিস্টোর",
      download_backup: "ব্যাকআপ সেভ",
      restore_backup: "ফাইল রিস্টোর",
      backup_hint: "Documents/KharchaBook-এ সেভ হবে। যেকোনো সময় .json ফাইল নির্বাচন করে ডেটা ফেরত পান।",
      support_heading: "সাপোর্ট ও নীতি",
      feedback_btn: "যোগাযোগ ও ফিডব্যাক",
      privacy_btn: "প্রাইভেসি পলিসি",
      reset_btn: "ডেটা রিসেট",
      close_btn: "বন্ধ করুন",
      save_profile: "সেভ",
      feedback_title: "যোগাযোগ ও ফিডব্যাক পাঠান",
      fb_type_label: "ফিডব্যাক ধরন",
      fb_msg_label: "আপনার বার্তা",
      fb_privacy_note: "আপনার ইমেইল বা শেয়ার অ্যাপ খুলবে যাতে আপনি নিজে বার্তা পাঠাতে পারেন।",
      fb_send_email: "ইমেইলের মাধ্যমে পাঠান",
      fb_send_share: "শেয়ার / কপি করুন",
      privacy_title: "প্রাইভেসি পলিসি ও অ্যাপ তথ্য",
      budget_modal_title: "মাসিক বাজেট সেট করুন",
      monthly_limit_label: "মাসিক সীমা (₹)",
      cancel_btn: "বাতিল",
      save_budget: "বাজেট সেভ",
      reminder_modal_title: "দৈনিক অফলাইন রিমাইন্ডার",
      reminder_time_label: "রিমাইন্ডার সময়",
      turn_off_btn: "বন্ধ করুন",
      set_reminder_btn: "রিমাইন্ডার সেট করুন",
      confirm_btn: "নিশ্চিত করুন",
      toast_tx_saved: "লেনদেন সেভ হয়েছে",
      toast_khata_saved: "খাতা এন্ট্রি সেভ হয়েছে",
      toast_valid_amt: "সঠিক পরিমাণ লিখুন",
      toast_valid_name: "ব্যক্তির নাম লিখুন",
      toast_fb_empty: "আগে আপনার বার্তা লিখুন",
      notif_exp_title: "খরচ নথিভুক্ত হয়েছে",
      notif_exp_body: "{cat} ({mode})-এ খরচ হয়েছে। আজকের মোট খরচ: {today}।",
      notif_inc_title: "আয় যোগ হয়েছে",
      notif_inc_body: "{mode} ({cat}) মাধ্যমে প্রাপ্ত।",
      notif_budget_title: "বাজেট সতর্কতা ({pct}% ব্যবহৃত)",
      notif_budget_body: "{cat}-এ {amt} খরচ হয়েছে। মাসিক মোট: {spent} / {limit}।",
      notif_khata_title: "খাতা আপডেট",
      notif_khata_body: "{person}-এর নামে {amt} নথিভুক্ত হয়েছে।",
      notif_daily_title: "KharchaBook Pro দৈনিক রিমাইন্ডার",
      notif_daily_body: "আজকের খরচ লিখতে এবং খাতা আপডেট করতে ভুলবেন না।"
    },
    mr: {
      net_balance: "एकूण उपलब्ध शिल्लक",
      offline_badge: "ऑफलाइन",
      cash_hand: "रोख (Cash)",
      upi_bank: "UPI / बँक",
      in_label: "जमा",
      out_label: "खर्च",
      monthly_budget: "मासिक खर्च बजेट",
      set_limit: "मर्यादा सेट करा",
      expense_btn: "खर्च (-)",
      income_btn: "उत्पन्न (+)",
      amount_label: "रक्कम (₹)",
      payment_mode: "पेमेंट पद्धत",
      category_label: "प्रकार (Category)",
      date_label: "तारीख",
      note_label: "टीप (ऐच्छिक)",
      save_tx: "व्यवहार सेव्ह करा",
      tx_history: "व्यवहारांचा इतिहास",
      lena_label: "तुम्हाला येणार (येणे)",
      dena_label: "तुम्हाला द्यायचे (देणे)",
      add_khata_title: "उधार / लेन-देन नोंदवा",
      lena_btn: "येणे (घ्यायचे)",
      dena_btn: "देणे (द्यायचे)",
      person_name: "व्यक्तीचे नाव",
      reason_note: "कारण / टीप",
      save_khata: "खाते नोंद सेव्ह करा",
      pending_khata: "प्रलंबित उधार खाते",
      cat_spending: "प्रकारानुसार खर्च",
      payment_ratio: "पेमेंट माध्यम प्रमाण",
      upi_spend: "UPI / डिजिटल खर्च",
      cash_spend: "रोख खर्च",
      about_ads_title: "ऑफलाइन गोपनीयता आणि जाहिरात माहिती",
      ad_disclosure_text: "तुमचा सर्व हिशोब आणि खाते डेटा तुमच्या फोनमध्ये ऑफलाइन सुरक्षित राहतो. इंटरनेट सुरू असतानाच तळाशी जाहिराती दिसतात.",
      nav_ledger: "हिशोब",
      nav_khata: "उधार खाते",
      nav_insights: "तपशील",
      choose_lang_title: "ॲपची भाषा निवडा",
      choose_lang_sub: "तुमची पसंतीची भाषा निवडा. सर्व बटणे आणि ऑफलाइन नोटिफिकेशन्स या भाषेत दिसतील.",
      export_title: "स्टेटमेंट एक्सपोर्ट करा",
      export_sub: "Documents/KharchaBook मध्ये सेव्ह होईल आणि शेअर पर्याय उघडेल.",
      export_pdf_btn: "PDF स्टेटमेंट एक्सपोर्ट (.pdf)",
      export_csv_btn: "Excel / CSV एक्सपोर्ट (.csv)",
      profile_title: "खाते आणि सेटिंग्ज",
      your_name: "तुमचे नाव (नोटिफिकेशनसाठी)",
      account_mode: "खाते प्रकार",
      instant_alerts: "त्वरित ऑफलाइन नोटिफिकेशन्स",
      backup_heading: "संपूर्ण बॅकअप आणि रिस्टोअर",
      download_backup: "बॅकअप सेव्ह करा",
      restore_backup: "फाइल रिस्टोअर करा",
      backup_hint: "Documents/KharchaBook मध्ये सेव्ह होईल. कधीही ती .json फाइल निवडून सर्व डेटा परत मिळवा.",
      support_heading: "मदत आणि धोरण",
      feedback_btn: "संपर्क आणि अभिप्राय",
      privacy_btn: "गोपनीयता धोरण",
      reset_btn: "डेटा रीसेट",
      close_btn: "बंद करा",
      save_profile: "सेव्ह करा",
      feedback_title: "संपर्क आणि अभिप्राय पाठवा",
      fb_type_label: "अभिप्राय प्रकार",
      fb_msg_label: "तुमचा संदेश",
      fb_privacy_note: "तुमचे ईमेल किंवा शेअर ॲप उघडेल जेणेकरून तुम्ही स्वतः संदेश पाठवू शकाल.",
      fb_send_email: "ईमेलद्वारे पाठवा",
      fb_send_share: "शेअर / कॉपी करा",
      privacy_title: "गोपनीयता धोरण आणि ॲप माहिती",
      budget_modal_title: "मासिक बजेट सेट करा",
      monthly_limit_label: "मासिक मर्यादा (₹)",
      cancel_btn: "रद्द करा",
      save_budget: "बजेट सेव्ह करा",
      reminder_modal_title: "दैनिक ऑफलाइन रिमाइंडर",
      reminder_time_label: "रिमाइंडर वेळ",
      turn_off_btn: "बंद करा",
      set_reminder_btn: "रिमाइंडर सेट करा",
      confirm_btn: "निश्चित करा",
      toast_tx_saved: "व्यवहार सेव्ह झाला",
      toast_khata_saved: "खाते नोंद सेव्ह झाली",
      toast_valid_amt: "कृपया योग्य रक्कम टाका",
      toast_valid_name: "कृपया व्यक्तीचे नाव टाका",
      toast_fb_empty: "कृपया आधी संदेश लिहा",
      notif_exp_title: "खर्च नोंदवला गेला",
      notif_exp_body: "{cat} ({mode}) वर खर्च झाला. आजचा एकूण खर्च: {today}.",
      notif_inc_title: "उत्पन्न जमा झाले",
      notif_inc_body: "{mode} ({cat}) द्वारे प्राप्त झाले.",
      notif_budget_title: "बजेट अलर्ट ({pct}% वापरले)",
      notif_budget_body: "{cat} वर {amt} खर्च केले. मासिक एकूण: {spent} / {limit}.",
      notif_khata_title: "उधार खाते अपडेट",
      notif_khata_body: "{person} यांच्या नावावर {amt} नोंदवले.",
      notif_daily_title: "KharchaBook Pro दैनिक रिमाइंडर",
      notif_daily_body: "आजचा खर्च नोंदवायला आणि खाते अपडेट करायला विसरू नका."
    },
    te: {
      net_balance: "మొత్తం అందుబాటులో ఉన్న బ్యాలెన్స్",
      offline_badge: "ఆఫ్‌లైన్",
      cash_hand: "నగదు (Cash)",
      upi_bank: "UPI / బ్యాంక్",
      in_label: "ఆదాయం",
      out_label: "ఖర్చు",
      monthly_budget: "నెలవారీ ఖర్చు బడ్జెట్",
      set_limit: "పరిమితి సెట్ చేయండి",
      expense_btn: "ఖర్చు (-)",
      income_btn: "ఆదాయం (+)",
      amount_label: "మొత్తం (₹)",
      payment_mode: "చెల్లింపు విధానం",
      category_label: "వర్గం (Category)",
      date_label: "తేదీ",
      note_label: "గమనిక (ఐచ్ఛికం)",
      save_tx: "లావాదేవీ సేవ్ చేయండి",
      tx_history: "లావాదేవీల చరిత్ర",
      lena_label: "మీకు రావాల్సినవి",
      dena_label: "మీరు ఇవ్వాల్సినవి",
      add_khata_title: "అప్పు / ఖాతా నమోదు చేయండి",
      lena_btn: "రావాల్సినవి",
      dena_btn: "ఇవ్వాల్సినవి",
      person_name: "వ్యక్తి పేరు",
      reason_note: "కారణం / గమనిక",
      save_khata: "ఖాతా సేవ్ చేయండి",
      pending_khata: "పెండింగ్ ఖాతా రికార్డులు",
      cat_spending: "వర్గాల వారీగా ఖర్చు",
      payment_ratio: "చెల్లింపు విధాన నిష్పత్తి",
      upi_spend: "UPI / డిజిటల్ ఖర్చు",
      cash_spend: "నగదు ఖర్చు",
      about_ads_title: "ఆఫ్‌లైన్ గోప్యత & ప్రకటనల సమాచారం",
      ad_disclosure_text: "మీ ఖర్చులు మరియు ఖాతా వివరాలు మీ ఫోన్‌లోనే ఆఫ్‌లైన్‌లో సురక్షితంగా ఉంటాయి. ఇంటర్నెట్ ఆన్‌లో ఉన్నప్పుడు మాత్రమే దిగువన ప్రకటనలు కనిపిస్తాయి.",
      nav_ledger: "ఖర్చులు",
      nav_khata: "అప్పు ఖాతా",
      nav_insights: "విశ్లేషణ",
      choose_lang_title: "యాప్ భాషను ఎంచుకోండి",
      choose_lang_sub: "మీకు నచ్చిన భాషను ఎంచుకోండి. అన్ని మెనూలు మరియు ఆఫ్‌లైన్ నోటిఫికేషన్‌లు ఈ భాషలో కనిపిస్తాయి.",
      export_title: "స్టేట్‌మెంట్ ఎక్స్‌పోర్ట్",
      export_sub: "Documents/KharchaBook లో సేవ్ అవుతుంది మరియు షేర్ ఆప్షన్ ఓపెన్ అవుతుంది.",
      export_pdf_btn: "PDF స్టేట్‌మెంట్ ఎక్స్‌పోర్ట్ (.pdf)",
      export_csv_btn: "Excel / CSV ఎక్స్‌పోర్ట్ (.csv)",
      profile_title: "ఖాతా & సెట్టింగ్స్",
      your_name: "మీ పేరు (నోటిఫికేషన్ల కోసం)",
      account_mode: "ఖాతా రకం",
      instant_alerts: "తక్షణ ఆఫ్‌లైన్ నోటిఫికేషన్‌లు",
      backup_heading: "పూర్తి బ్యాకప్ & రీస్టోర్",
      download_backup: "బ్యాకప్ సేవ్",
      restore_backup: "ఫైల్ రీస్టోర్",
      backup_hint: "Documents/KharchaBook లో సేవ్ అవుతుంది. ఎప్పుడైనా .json ఫైల్ ఎంచుకుని డేటాను తిరిగి పొందండి.",
      support_heading: "సహాయం & విధానం",
      feedback_btn: "సంప్రదించండి & ఫీడ్‌బ్యాక్",
      privacy_btn: "గోప్యతా విధానం",
      reset_btn: "డేటా రీసెట్",
      close_btn: "మూసివేయండి",
      save_profile: "సేవ్",
      feedback_title: "సంప్రదించండి & ఫీడ్‌బ్యాక్ పంపండి",
      fb_type_label: "ఫీడ్‌బ్యాక్ రకం",
      fb_msg_label: "మీ సందేశం",
      fb_privacy_note: "మీరు స్వయంగా పంపడానికి మీ ఇమెయిల్ లేదా షేర్ యాప్ తెరుచుకుంటుంది.",
      fb_send_email: "ఇమెయిల్ ద్వారా పంపండి",
      fb_send_share: "షేర్ / కాపీ చేయండి",
      privacy_title: "గోప్యతా విధానం & యాప్ సమాచారం",
      budget_modal_title: "నెలవారీ బడ్జెట్ సెట్ చేయండి",
      monthly_limit_label: "నెలవారీ పరిమితి (₹)",
      cancel_btn: "రద్దు",
      save_budget: "బడ్జెట్ సేవ్",
      reminder_modal_title: "రోజువారీ ఆఫ్‌లైన్ రిమైండర్",
      reminder_time_label: "రిమైండర్ సమయం",
      turn_off_btn: "ఆఫ్ చేయండి",
      set_reminder_btn: "రిమైండర్ సెట్ చేయండి",
      confirm_btn: "నిర్ధారించండి",
      toast_tx_saved: "లావాదేవీ సేవ్ చేయబడింది",
      toast_khata_saved: "ఖాతా నమోదు సేవ్ చేయబడింది",
      toast_valid_amt: "సరైన మొత్తాన్ని నమోదు చేయండి",
      toast_valid_name: "వ్యక్తి పేరు నమోదు చేయండి",
      toast_fb_empty: "ముందుగా మీ సందేశాన్ని వ్రాయండి",
      notif_exp_title: "ఖర్చు నమోదైంది",
      notif_exp_body: "{cat} ({mode}) పై ఖర్చు అయింది. నేటి మొత్తం ఖర్చు: {today}.",
      notif_inc_title: "ఆదాయం జతచేయబడింది",
      notif_inc_body: "{mode} ({cat}) ద్వారా అందింది.",
      notif_budget_title: "బడ్జెట్ హెచ్చరిక ({pct}% వాడబడింది)",
      notif_budget_body: "{cat} పై {amt} ఖర్చు చేశారు. నెలవారీ మొత్తం: {spent} / {limit}.",
      notif_khata_title: "ఖాతా అప్‌డేట్",
      notif_khata_body: "{person} పేరుతో {amt} నమోదైంది.",
      notif_daily_title: "KharchaBook Pro రోజువారీ రిమైండర్",
      notif_daily_body: "నేటి ఖర్చులను నమోదు చేయడం మర్చిపోకండి."
    },
    ta: {
      net_balance: "மொத்த இருப்புத் தொகை",
      offline_badge: "ஆஃப்லைன்",
      cash_hand: "ரொக்கம் (Cash)",
      upi_bank: "UPI / வங்கி",
      in_label: "வரவு",
      out_label: "செலவு",
      monthly_budget: "மாதாந்திர செலவு பட்ஜெட்",
      set_limit: "வரம்பு அமை",
      expense_btn: "செலவு (-)",
      income_btn: "வருமானம் (+)",
      amount_label: "தொகை (₹)",
      payment_mode: "கட்டண முறை",
      category_label: "வகை (Category)",
      date_label: "தேதி",
      note_label: "குறிப்பு (விருப்பம்)",
      save_tx: "பதிவை சேமி",
      tx_history: "பரிவர்த்தனை வரலாறு",
      lena_label: "வரவேண்டியது",
      dena_label: "தரவேண்டியது",
      add_khata_title: "கடன் / கணக்கு சேர்",
      lena_btn: "வரவேண்டியது",
      dena_btn: "தரவேண்டியது",
      person_name: "நபரின் பெயர்",
      reason_note: "காரணம் / குறிப்பு",
      save_khata: "கணக்கை சேமி",
      pending_khata: "நிலுவை கணக்குகள்",
      cat_spending: "வகை வாரியான செலவு",
      payment_ratio: "கட்டண முறை விகிதம்",
      upi_spend: "UPI / டிஜிட்டல் செலவு",
      cash_spend: "ரொக்க செலவு",
      about_ads_title: "ஆஃப்லைன் தனியுரிமை & விளம்பர தகவல்",
      ad_disclosure_text: "உங்கள் கணக்கு மற்றும் கடன் விவரங்கள் உங்கள் சாதனத்தில் ஆஃப்லைனில் பாதுகாப்பாக இருக்கும். இணையம் இணைக்கப்பட்டால் மட்டுமே கீழே விளம்பரங்கள் தோன்றும்.",
      nav_ledger: "கணக்கு",
      nav_khata: "கடன் ஏடு",
      nav_insights: "புள்ளிவிவரம்",
      choose_lang_title: "மொழியைத் தேர்ந்தெடுக்கவும்",
      choose_lang_sub: "உங்கள் விருப்ப மொழியைத் தேர்ந்தெடுக்கவும். அனைத்து அறிவிப்புகளும் இந்த மொழியில் வரும்.",
      export_title: "அறிக்கையை ஏற்றுமதி செய்",
      export_sub: "Documents/KharchaBook கோப்புறையில் சேமிக்கப்பட்டு பகிர்வு விருப்பம் திறக்கும்.",
      export_pdf_btn: "PDF அறிக்கை ஏற்றுமதி (.pdf)",
      export_csv_btn: "Excel / CSV ஏற்றுமதி (.csv)",
      profile_title: "கணக்கு & அமைப்புகள்",
      your_name: "உங்கள் பெயர் (அறிவிப்புகளுக்கு)",
      account_mode: "கணக்கு வகை",
      instant_alerts: "உடனடி ஆஃப்லைன் அறிவிப்புகள்",
      backup_heading: "முழு காப்பு & மீட்டமைப்பு",
      download_backup: "காப்பு சேமி",
      restore_backup: "கோப்பை மீட்டமை",
      backup_hint: "Documents/KharchaBook-இல் சேமிக்கப்படும். எப்போது வேண்டுமானாலும் .json கோப்பைத் தேர்ந்தெடுத்து மீட்டமைக்கவும்.",
      support_heading: "ஆதரவு & கொள்கை",
      feedback_btn: "தொடர்பு & கருத்து",
      privacy_btn: "தனியுரிமைக் கொள்கை",
      reset_btn: "தரவை மீட்டமை",
      close_btn: "மூடு",
      save_profile: "சேமி",
      feedback_title: "தொடர்பு & கருத்து அனுப்பு",
      fb_type_label: "கருத்து வகை",
      fb_msg_label: "உங்கள் செய்தி",
      fb_privacy_note: "நீங்களே அனுப்ப உங்கள் மின்னஞ்சல் அல்லது பகிர்வு செயலி திறக்கும்.",
      fb_send_email: "மின்னஞ்சல் மூலம் அனுப்பு",
      fb_send_share: "பகிர் / நகலெடு",
      privacy_title: "தனியுரிமைக் கொள்கை & தகவல்",
      budget_modal_title: "மாதாந்திர பட்ஜெட் அமை",
      monthly_limit_label: "மாத வரம்பு (₹)",
      cancel_btn: "ரத்து",
      save_budget: "பட்ஜெட் சேமி",
      reminder_modal_title: "தினசரி ஆஃப்லைன் நினைவூட்டல்",
      reminder_time_label: "நினைவூட்டல் நேரம்",
      turn_off_btn: "நிறுத்து",
      set_reminder_btn: "நினைவூட்டல் அமை",
      confirm_btn: "உறுதி செய்",
      toast_tx_saved: "பதிவு சேமிக்கப்பட்டது",
      toast_khata_saved: "கணக்கு சேமிக்கப்பட்டது",
      toast_valid_amt: "சரியான தொகையை உள்ளிடவும்",
      toast_valid_name: "நபரின் பெயரை உள்ளிடவும்",
      toast_fb_empty: "முதலில் உங்கள் செய்தியை எழுதவும்",
      notif_exp_title: "செலவு பதிவு செய்யப்பட்டது",
      notif_exp_body: "{cat} ({mode}) செலவிடப்பட்டது. இன்றைய மொத்த செலவு: {today}.",
      notif_inc_title: "வருமானம் சேர்க்கப்பட்டது",
      notif_inc_body: "{mode} ({cat}) மூலம் பெறப்பட்டது.",
      notif_budget_title: "பட்ஜெட் எச்சரிக்கை ({pct}%)",
      notif_budget_body: "{cat}-க்கு {amt} செலவிடப்பட்டது. மாத மொத்தம்: {spent} / {limit}.",
      notif_khata_title: "கடன் கணக்கு புதுப்பிப்பு",
      notif_khata_body: "{person} பெயரில் {amt} பதிவு செய்யப்பட்டது.",
      notif_daily_title: "KharchaBook Pro தினசரி நினைவூட்டல்",
      notif_daily_body: "இன்றைய செலவுகளைப் பதிவு செய்ய மறக்காதீர்கள்."
    },
    gu: {
      net_balance: "કુલ ઉપલબ્ધ બેલેન્સ",
      offline_badge: "ઓફલાઇન",
      cash_hand: "રોકડ (Cash)",
      upi_bank: "UPI / બેંક",
      in_label: "આવક",
      out_label: "ખર્ચ",
      monthly_budget: "માસિક ખર્ચ બજેટ",
      set_limit: "મર્યાદા સેટ કરો",
      expense_btn: "ખર્ચ (-)",
      income_btn: "આવક (+)",
      amount_label: "રકમ (₹)",
      payment_mode: "ચુકવણીની રીત",
      category_label: "શ્રેણી (Category)",
      date_label: "તારીખ",
      note_label: "નોંધ (વૈકલ્પિક)",
      save_tx: "વ્યવહાર સેવ કરો",
      tx_history: "વ્યવહારનો ઇતિહાસ",
      lena_label: "તમારે લેવાના (લેણા)",
      dena_label: "તમારે દેવાના (દેણા)",
      add_khata_title: "ઉધાર / લેણ-દેણ ઉમેરો",
      lena_btn: "લેણા (મળશે)",
      dena_btn: "દેણા (આપવાના)",
      person_name: "વ્યક્તિનું નામ",
      reason_note: "કારણ / નોંધ",
      save_khata: "ખાતા એન્ટ્રી સેવ કરો",
      pending_khata: "બાકી ઉધાર ખાતું",
      cat_spending: "શ્રેણી મુજબ ખર્ચ",
      payment_ratio: "ચુકવણી માધ્યમ ગુણોત્તર",
      upi_spend: "UPI / ડિજિટલ ખર્ચ",
      cash_spend: "રોકડ ખર્ચ",
      about_ads_title: "ઓફલાઇન પ્રાઇવસી અને જાહેરાત માહિતી",
      ad_disclosure_text: "તમારો બધો હિસાબ અને ખાતાનો ડેટા તમારા ફોનમાં ઓફલાઇન સુરક્ષિત રહે છે. ઇન્ટરનેટ ચાલુ હોય ત્યારે જ નીચે જાહેરાતો દેખાય છે.",
      nav_ledger: "હિસાબ",
      nav_khata: "ઉધાર ખાતું",
      nav_insights: "રિપોર્ટ",
      choose_lang_title: "એપની ભાષા પસંદ કરો",
      choose_lang_sub: "તમારી પસંદગીની ભાષા પસંદ કરો. બધા બટનો અને ઓફલાઇન નોટિફિકેશન આ ભાષામાં દેખાશે.",
      export_title: "સ્ટેટમેન્ટ એક્સપોર્ટ કરો",
      export_sub: "Documents/KharchaBook ફોલ્ડરમાં સેવ થશે અને શેર વિકલ્પ ખુલશે.",
      export_pdf_btn: "PDF સ્ટેટમેન્ટ એક્સપોર્ટ (.pdf)",
      export_csv_btn: "Excel / CSV એક્સપોર્ટ (.csv)",
      profile_title: "એકાઉન્ટ અને સેટિંગ્સ",
      your_name: "તમારું નામ (નોટિફિકેશન માટે)",
      account_mode: "એકાઉન્ટ પ્રકાર",
      instant_alerts: "તાત્કાલિક ઓફલાઇન નોટિફિકેશન",
      backup_heading: "સંપૂર્ણ બેકઅપ અને રિસ્ટોર",
      download_backup: "બેકઅપ સેવ કરો",
      restore_backup: "ફાઇલ રિસ્ટોર કરો",
      backup_hint: "Documents/KharchaBook માં સેવ થશે. ગમે ત્યારે તે .json ફાઇલ પસંદ કરીને ડેટા પાછો મેળવો.",
      support_heading: "સપોર્ટ અને પોલિસી",
      feedback_btn: "સંપર્ક અને ફીડબેક",
      privacy_btn: "પ્રાઇવસી પોલિસી",
      reset_btn: "ડેટા રીસેટ",
      close_btn: "બંધ કરો",
      save_profile: "સેવ કરો",
      feedback_title: "સંપર્ક અને ફીડબેક મોકલો",
      fb_type_label: "ફીડબેક પ્રકાર",
      fb_msg_label: "તમારો સંદેશ",
      fb_privacy_note: "તમારી ઇમેઇલ અથવા શેર એપ ખુલશે જેથી તમે જાતે સંદેશ મોકલી શકો.",
      fb_send_email: "ઇમેઇલ દ્વારા મોકલો",
      fb_send_share: "શેર / કોપી કરો",
      privacy_title: "પ્રાઇવસી પોલિસી અને એપ માહિતી",
      budget_modal_title: "માસિક બજેટ સેટ કરો",
      monthly_limit_label: "માસિક મર્યાદા (₹)",
      cancel_btn: "રદ કરો",
      save_budget: "બજેટ સેવ કરો",
      reminder_modal_title: "દૈનિક ઓફલાઇન રિમાઇન્ડર",
      reminder_time_label: "રિમાઇન્ડર સમય",
      turn_off_btn: "બંધ કરો",
      set_reminder_btn: "રિમાઇન્ડર સેટ કરો",
      confirm_btn: "ખાતરી કરો",
      toast_tx_saved: "વ્યવહાર સેવ થઈ ગયો",
      toast_khata_saved: "ખાતા એન્ટ્રી સેવ થઈ ગઈ",
      toast_valid_amt: "કૃપા કરીને યોગ્ય રકમ દાખલ કરો",
      toast_valid_name: "કૃપા કરીને વ્યક્તિનું નામ લખો",
      toast_fb_empty: "કૃપા કરીને પહેલા સંદેશ લખો",
      notif_exp_title: "ખર્ચ નોંધાયો",
      notif_exp_body: "{cat} ({mode}) પર ખર્ચ થયો. આજનો કુલ ખર્ચ: {today}.",
      notif_inc_title: "આવક ઉમેરાઈ",
      notif_inc_body: "{mode} ({cat}) દ્વારા પ્રાપ્ત થયા.",
      notif_budget_title: "બજેટ એલર્ટ ({pct}% વપરાયું)",
      notif_budget_body: "{cat} પર {amt} ખર્ચ્યા. માસિક કુલ: {spent} / {limit}.",
      notif_khata_title: "ઉધાર ખાતું અપડેટ",
      notif_khata_body: "{person} ના નામે {amt} નોંધાયા.",
      notif_daily_title: "KharchaBook Pro દૈનિક રિમાઇન્ડર",
      notif_daily_body: "આજનો ખર્ચ લખવાનું અને ખાતું અપડેટ કરવાનું ભૂલશો નહીં."
    },
    kn: {
      net_balance: "ಒಟ್ಟು ಲಭ್ಯವಿರುವ ಬ್ಯಾಲೆನ್ಸ್",
      offline_badge: "ಆಫ್‌ಲೈನ್",
      cash_hand: "ನಗದು (Cash)",
      upi_bank: "UPI / ಬ್ಯಾಂಕ್",
      in_label: "ಆದಾಯ",
      out_label: "ಖರ್ಚು",
      monthly_budget: "ಮಾಸಿಕ ಖರ್ಚು ಬಜೆಟ್",
      set_limit: "ಮಿತಿ ಹೊಂದಿಸಿ",
      expense_btn: "ಖರ್ಚು (-)",
      income_btn: "ಆದಾಯ (+)",
      amount_label: "ಮೊತ್ತ (₹)",
      payment_mode: "ಪಾವತಿ ವಿಧಾನ",
      category_label: "ವರ್ಗ (Category)",
      date_label: "ದಿನಾಂಕ",
      note_label: "ಟಿಪ್ಪಣಿ (ಐಚ್ಛಿಕ)",
      save_tx: "ವಹಿವಾಟು ಉಳಿಸಿ",
      tx_history: "ವಹಿವಾಟಿನ ಇತಿಹಾಸ",
      lena_label: "ನಿಮಗೆ ಬರಬೇಕಾದದ್ದು",
      dena_label: "ನೀವು ಕೊಡಬೇಕಾದದ್ದು",
      add_khata_title: "ಸಾಲ / ಖಾತೆ ದಾಖಲಿಸಿ",
      lena_btn: "ಬರಬೇಕಾದದ್ದು",
      dena_btn: "ಕೊಡಬೇಕಾದದ್ದು",
      person_name: "ವ್ಯಕ್ತಿಯ ಹೆಸರು",
      reason_note: "ಕಾರಣ / ಟಿಪ್ಪಣಿ",
      save_khata: "ಖಾತೆ ಉಳಿಸಿ",
      pending_khata: "ಬಾಕಿ ಖಾತೆ ದಾಖಲೆಗಳು",
      cat_spending: "ವರ್ಗವಾರು ಖರ್ಚು",
      payment_ratio: "ಪಾವತಿ ವಿಧಾನ ಅನುಪಾತ",
      upi_spend: "UPI / ಡಿಜಿಟಲ್ ಖರ್ಚು",
      cash_spend: "ನಗದು ಖರ್ಚು",
      about_ads_title: "ಆಫ್‌ಲೈನ್ ಗೌಪ್ಯತೆ ಮತ್ತು ಜಾಹೀರಾತು ಮಾಹಿತಿ",
      ad_disclosure_text: "ನಿಮ್ಮ ಎಲ್ಲಾ ಲೆಕ್ಕ ಮತ್ತು ಖಾತೆ ವಿವರಗಳು ನಿಮ್ಮ ಫೋನಿನಲ್ಲಿ ಆಫ್‌ಲೈನ್‌ನಲ್ಲಿ ಸುರಕ್ಷಿತವಾಗಿರುತ್ತವೆ. ಇಂಟರ್ನೆಟ್ ಆನ್ ಇದ್ದಾಗ ಮಾತ್ರ ಕೆಳಭಾಗದಲ್ಲಿ ಜಾಹೀರಾತುಗಳು ಕಾಣಿಸುತ್ತವೆ.",
      nav_ledger: "ಲೆಕ್ಕ",
      nav_khata: "ಸಾಲ ಖಾತೆ",
      nav_insights: "ವರದಿ",
      choose_lang_title: "ಆಪ್ ಭಾಷೆ ಆಯ್ಕೆಮಾಡಿ",
      choose_lang_sub: "ನಿಮ್ಮ ಇಷ್ಟದ ಭಾಷೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ. ಎಲ್ಲಾ ಮೆನು ಮತ್ತು ಆಫ್‌ಲೈನ್ ಸೂಚನೆಗಳು ಈ ಭಾಷೆಯಲ್ಲಿ ಕಾಣಿಸುತ್ತವೆ.",
      export_title: "ಸ್ಟೇಟ್‌ಮೆಂಟ್ ರಫ್ತು ಮಾಡಿ",
      export_sub: "Documents/KharchaBook ಫೋಲ್ಡರ್‌ನಲ್ಲಿ ಉಳಿಸಲಾಗುತ್ತದೆ ಮತ್ತು ಹಂಚಿಕೆ ಆಯ್ಕೆ ತೆರೆಯುತ್ತದೆ.",
      export_pdf_btn: "PDF ಸ್ಟೇಟ್‌ಮೆಂಟ್ ರಫ್ತು (.pdf)",
      export_csv_btn: "Excel / CSV ರಫ್ತು (.csv)",
      profile_title: "ಖಾತೆ ಮತ್ತು ಸೆಟ್ಟಿಂಗ್‌ಗಳು",
      your_name: "ನಿಮ್ಮ ಹೆಸರು (ಸೂಚನೆಗಳಿಗಾಗಿ)",
      account_mode: "ಖಾತೆ ಪ್ರಕಾರ",
      instant_alerts: "ತಕ್ಷಣದ ಆಫ್‌ಲೈನ್ ಸೂಚನೆಗಳು",
      backup_heading: "ಪೂರ್ಣ ಬ್ಯಾಕಪ್ & ಮರುಸ್ಥಾಪನೆ",
      download_backup: "ಬ್ಯಾಕಪ್ ಉಳಿಸಿ",
      restore_backup: "ಫೈಲ್ ಮರುಸ್ಥಾಪಿಸಿ",
      backup_hint: "Documents/KharchaBook ನಲ್ಲಿ ಉಳಿಸಲಾಗುತ್ತದೆ. ಯಾವಾಗ ಬೇಕಾದರೂ .json ಫೈಲ್ ಆಯ್ಕೆಮಾಡಿ ಡೇಟಾ ಮರಳಿ ಪಡೆಯಿರಿ.",
      support_heading: "ಬೆಂಬಲ ಮತ್ತು ನೀತಿ",
      feedback_btn: "ಸಂಪರ್ಕ ಮತ್ತು ಪ್ರತಿಕ್ರಿಯೆ",
      privacy_btn: "ಗೌಪ್ಯತಾ ನೀತಿ",
      reset_btn: "ಡೇಟಾ ಮರುಹೊಂದಿಸಿ",
      close_btn: "ಮುಚ್ಚಿ",
      save_profile: "ಉಳಿಸಿ",
      feedback_title: "ಸಂಪರ್ಕ ಮತ್ತು ಪ್ರತಿಕ್ರಿಯೆ ಕಳುಹಿಸಿ",
      fb_type_label: "ಪ್ರತಿಕ್ರಿಯೆ ವಿಧ",
      fb_msg_label: "ನಿಮ್ಮ ಸಂದೇಶ",
      fb_privacy_note: "ನೀವೇ ಕಳುಹಿಸಲು ನಿಮ್ಮ ಇಮೇಲ್ ಅಥವಾ ಹಂಚಿಕೆ ಆಪ್ ತೆರೆಯುತ್ತದೆ.",
      fb_send_email: "ಇಮೇಲ್ ಮೂಲಕ ಕಳುಹಿಸಿ",
      fb_send_share: "ಹಂಚಿಕೊಳ್ಳಿ / ನಕಲಿಸಿ",
      privacy_title: "ಗೌಪ್ಯತಾ ನೀತಿ ಮತ್ತು ಆಪ್ ಮಾಹಿತಿ",
      budget_modal_title: "ಮಾಸಿಕ ಬಜೆಟ್ ಹೊಂದಿಸಿ",
      monthly_limit_label: "ಮಾಸಿಕ ಮಿತಿ (₹)",
      cancel_btn: "ರದ್ದು",
      save_budget: "ಬಜೆಟ್ ಉಳಿಸಿ",
      reminder_modal_title: "ದೈನಂದಿನ ಆಫ್‌ಲೈನ್ ಜ್ಞಾಪನೆ",
      reminder_time_label: "ಜ್ಞಾಪನೆ ಸಮಯ",
      turn_off_btn: "ಆಫ್ ಮಾಡಿ",
      set_reminder_btn: "ಜ್ಞಾಪನೆ ಹೊಂದಿಸಿ",
      confirm_btn: "ದೃಢೀಕರಿಸಿ",
      toast_tx_saved: "ವಹಿವಾಟು ಉಳಿಸಲಾಗಿದೆ",
      toast_khata_saved: "ಖಾತೆ ದಾಖಲೆ ಉಳಿಸಲಾಗಿದೆ",
      toast_valid_amt: "ಸರಿಯಾದ ಮೊತ್ತವನ್ನು ನಮೂದಿಸಿ",
      toast_valid_name: "ವ್ಯಕ್ತಿಯ ಹೆಸರನ್ನು ನಮೂದಿಸಿ",
      toast_fb_empty: "ಮೊದಲು ನಿಮ್ಮ ಸಂದೇಶವನ್ನು ಬರೆಯಿರಿ",
      notif_exp_title: "ಖರ್ಚು ದಾಖಲಾಗಿದೆ",
      notif_exp_body: "{cat} ({mode}) ಗೆ ಖರ್ಚಾಗಿದೆ. ಇಂದಿನ ಒಟ್ಟು ಖರ್ಚು: {today}.",
      notif_inc_title: "ಆದಾಯ ಸೇರಿಸಲಾಗಿದೆ",
      notif_inc_body: "{mode} ({cat}) ಮೂಲಕ ಸ್ವೀಕರಿಸಲಾಗಿದೆ.",
      notif_budget_title: "ಬಜೆಟ್ ಎಚ್ಚರಿಕೆ ({pct}% ಬಳಸಲಾಗಿದೆ)",
      notif_budget_body: "{cat} ಗೆ {amt} ಖರ್ಚು ಮಾಡಲಾಗಿದೆ. ಮಾಸಿಕ ಒಟ್ಟು: {spent} / {limit}.",
      notif_khata_title: "ಖಾತೆ ನವೀಕರಣ",
      notif_khata_body: "{person} ಹೆಸರಿನಲ್ಲಿ {amt} ದಾಖಲಾಗಿದೆ.",
      notif_daily_title: "KharchaBook Pro ದೈನಂದಿನ ಜ್ಞಾಪನೆ",
      notif_daily_body: "ಇಂದಿನ ಖರ್ಚುಗಳನ್ನು ದಾಖಲಿಸಲು ಮರೆಯಬೇಡಿ."
    },
    ml: {
      net_balance: "ആകെ ലഭ്യമായ ബാലൻസ്",
      offline_badge: "ഓഫ്‌ലൈൻ",
      cash_hand: "പണം (Cash)",
      upi_bank: "UPI / ബാങ്ക്",
      in_label: "വരവ്",
      out_label: "ചെലവ്",
      monthly_budget: "പ്രതിമാസ ചെലവ് ബജറ്റ്",
      set_limit: "പരിധി സജ്ജമാക്കുക",
      expense_btn: "ചെലവ് (-)",
      income_btn: "വരുമാനം (+)",
      amount_label: "തുക (₹)",
      payment_mode: "പേയ്‌മെന്റ് രീതി",
      category_label: "വിഭാഗം (Category)",
      date_label: "തീയതി",
      note_label: "കുറിപ്പ് (ഓപ്ഷണൽ)",
      save_tx: "ഇടപാട് സേവ് ചെയ്യുക",
      tx_history: "ഇടപാട് ചരിത്രം",
      lena_label: "ലഭിക്കാനുള്ളത്",
      dena_label: "നൽകാനുള്ളത്",
      add_khata_title: "കടം / അക്കൗണ്ട് ചേർക്കുക",
      lena_btn: "ലഭിക്കാനുള്ളത്",
      dena_btn: "നൽകാനുള്ളത്",
      person_name: "വ്യക്തിയുടെ പേര്",
      reason_note: "കാരണം / കുറിപ്പ്",
      save_khata: "ഖാത സേവ് ചെയ്യുക",
      pending_khata: "ബാക്കിയുള്ള ഖാത രേഖകൾ",
      cat_spending: "വിഭാഗം തിരിച്ചുള്ള ചെലവ്",
      payment_ratio: "പേയ്‌മെന്റ് രീതി അനുപാതം",
      upi_spend: "UPI / ഡിജിറ്റൽ ചെലവ്",
      cash_spend: "പണം ചെലവ്",
      about_ads_title: "ഓഫ്‌ലൈൻ സ്വകാര്യത & പരസ്യ വിവരങ്ങൾ",
      ad_disclosure_text: "നിങ്ങളുടെ എല്ലാ കണക്കുകളും ഖാത വിവരങ്ങളും നിങ്ങളുടെ ഫോണിൽ ഓഫ്‌ലൈനായി സുരക്ഷിതമായിരിക്കും. ഇന്റർനെറ്റ് ഓണായിരിക്കുമ്പോൾ മാത്രമേ താഴെ പരസ്യങ്ങൾ കാണിക്കുകയുള്ളൂ.",
      nav_ledger: "കണക്ക്",
      nav_khata: "കടം ഖാത",
      nav_insights: "റിപ്പോർട്ട്",
      choose_lang_title: "ആപ്പ് ഭാഷ തിരഞ്ഞെടുക്കുക",
      choose_lang_sub: "നിങ്ങളുടെ ഇഷ്ട ഭാഷ തിരഞ്ഞെടുക്കുക. എല്ലാ മെനുകളും ഓഫ്‌ലൈൻ അറിയിപ്പുകളും ഈ ഭാഷയിൽ ലഭിക്കും.",
      export_title: "സ്റ്റേറ്റ്‌മെന്റ് എക്‌സ്‌പോർട്ട്",
      export_sub: "Documents/KharchaBook ഫോൾഡറിൽ സേവ് ആവുകയും ഷെയർ ഓപ്ഷൻ തുറക്കുകയും ചെയ്യും.",
      export_pdf_btn: "PDF സ്റ്റേറ്റ്‌മെന്റ് എക്‌സ്‌പോർട്ട് (.pdf)",
      export_csv_btn: "Excel / CSV എക്‌സ്‌പോർട്ട് (.csv)",
      profile_title: "അക്കൗണ്ട് & ക്രമീകരണങ്ങൾ",
      your_name: "നിങ്ങളുടെ പേര് (അറിയിപ്പുകൾക്കായി)",
      account_mode: "അക്കൗണ്ട് രീതി",
      instant_alerts: "തൽക്ഷണ ഓഫ്‌ലൈൻ അറിയിപ്പുകൾ",
      backup_heading: "പൂർണ്ണ ബാക്കപ്പ് & റീസ്റ്റോർ",
      download_backup: "ബാക്കപ്പ് സേവ്",
      restore_backup: "ഫയൽ റീസ്റ്റോർ",
      backup_hint: "Documents/KharchaBook-ൽ സേവ് ആകും. എപ്പോൾ വേണമെങ്കിലും .json ഫയൽ തിരഞ്ഞെടുത്ത് ഡാറ്റ വീണ്ടെടുക്കുക.",
      support_heading: "പിന്തുണയും നയവും",
      feedback_btn: "ബന്ധപ്പെടുക & ഫീഡ്‌ബാക്ക്",
      privacy_btn: "സ്വകാര്യതാ നയം",
      reset_btn: "ഡാറ്റ റീസെറ്റ്",
      close_btn: "അടയ്ക്കുക",
      save_profile: "സേവ്",
      feedback_title: "ബന്ധപ്പെടുക & ഫീഡ്‌ബാക്ക് അയയ്ക്കുക",
      fb_type_label: "ഫീഡ്‌ബാക്ക് തരം",
      fb_msg_label: "നിങ്ങളുടെ സന്ദേശം",
      fb_privacy_note: "നിങ്ങൾക്ക് സ്വയം അയയ്ക്കാൻ ഇമെയിൽ അല്ലെങ്കിൽ ഷെയർ ആപ്പ് തുറക്കും.",
      fb_send_email: "ഇമെയിൽ വഴി അയയ്ക്കുക",
      fb_send_share: "ഷെയർ / കോപ്പി",
      privacy_title: "സ്വകാര്യതാ നയം & വിവരങ്ങൾ",
      budget_modal_title: "പ്രതിമാസ ബജറ്റ് സജ്ജമാക്കുക",
      monthly_limit_label: "പ്രതിമാസ പരിധി (₹)",
      cancel_btn: "റദ്ദാക്കുക",
      save_budget: "ബജറ്റ് സേവ്",
      reminder_modal_title: "പ്രതിദിന ഓഫ്‌ലൈൻ റിമൈൻഡർ",
      reminder_time_label: "റിമൈൻഡർ സമയം",
      turn_off_btn: "ഓഫ് ചെയ്യുക",
      set_reminder_btn: "റിമൈൻഡർ സജ്ജമാക്കുക",
      confirm_btn: "സ്ഥിരീകരിക്കുക",
      toast_tx_saved: "ഇടപാട് സേവ് ചെയ്തു",
      toast_khata_saved: "ഖാത രേഖ സേവ് ചെയ്തു",
      toast_valid_amt: "ശരിയായ തുക നൽകുക",
      toast_valid_name: "വ്യക്തിയുടെ പേര് നൽകുക",
      toast_fb_empty: "ആദ്യം നിങ്ങളുടെ സന്ദേശം എഴുതുക",
      notif_exp_title: "ചെലവ് രേഖപ്പെടുത്തി",
      notif_exp_body: "{cat} ({mode}) ചെലവഴിച്ചു. ഇന്നത്തെ ആകെ ചെലവ്: {today}.",
      notif_inc_title: "വരുമാനം ചേർത്തു",
      notif_inc_body: "{mode} ({cat}) വഴി ലഭിച്ചു.",
      notif_budget_title: "ബജറ്റ് മുന്നറിയിപ്പ് ({pct}%)",
      notif_budget_body: "{cat}-നായി {amt} ചെലവഴിച്ചു. പ്രതിമാസ ആകെ: {spent} / {limit}.",
      notif_khata_title: "ഖാത അപ്‌ഡേറ്റ്",
      notif_khata_body: "{person} എന്ന പേരിൽ {amt} രേഖപ്പെടുത്തി.",
      notif_daily_title: "KharchaBook Pro പ്രതിദിന റിമൈൻഡർ",
      notif_daily_body: "ഇന്നത്തെ ചെലവുകൾ രേഖപ്പെടുത്താൻ മറക്കരുത്."
    },
    pa: {
      net_balance: "ਕੁੱਲ ਉਪਲਬਧ ਬੈਲੇਂਸ",
      offline_badge: "ਆਫ਼ਲਾਈਨ",
      cash_hand: "ਨਕਦ (Cash)",
      upi_bank: "UPI / ਬੈਂਕ",
      in_label: "ਆਮਦਨ",
      out_label: "ਖਰਚਾ",
      monthly_budget: "ਮਹੀਨਾਵਾਰ ਖਰਚ ਬਜਟ",
      set_limit: "ਸੀਮਾ ਸੈੱਟ ਕਰੋ",
      expense_btn: "ਖਰਚਾ (-)",
      income_btn: "ਆਮਦਨ (+)",
      amount_label: "ਰਕਮ (₹)",
      payment_mode: "ਭੁਗਤਾਨ ਦਾ ਤਰੀਕਾ",
      category_label: "ਸ਼੍ਰੇਣੀ (Category)",
      date_label: "ਤਾਰੀਖ",
      note_label: "ਨੋਟ (ਵਿਕਲਪਿਕ)",
      save_tx: "ਲੈਣ-ਦੇਣ ਸੇਵ ਕਰੋ",
      tx_history: "ਲੈਣ-ਦੇਣ ਦਾ ਇਤਿਹਾਸ",
      lena_label: "ਤੁਸੀਂ ਲੈਣੇ ਹਨ (ਲੈਣਾ)",
      dena_label: "ਤੁਸੀਂ ਦੇਣੇ ਹਨ (ਦੇਣਾ)",
      add_khata_title: "ਉਧਾਰ / ਲੈਣ-ਦੇਣ ਜੋੜੋ",
      lena_btn: "ਲੈਣਾ (ਮਿਲੇਗਾ)",
      dena_btn: "ਦੇਣਾ (ਦੇਣਾ ਹੈ)",
      person_name: "ਵਿਅਕਤੀ ਦਾ ਨਾਮ",
      reason_note: "ਕਾਰਨ / ਨੋਟ",
      save_khata: "ਖਾਤਾ ਐਂਟਰੀ ਸੇਵ ਕਰੋ",
      pending_khata: "ਬਾਕੀ ਉਧਾਰ ਖਾਤਾ",
      cat_spending: "ਸ਼੍ਰੇਣੀ ਅਨੁਸਾਰ ਖਰਚਾ",
      payment_ratio: "ਭੁਗਤਾਨ ਮਾਧਿਅਮ ਅਨੁਪਾਤ",
      upi_spend: "UPI / ਡਿਜੀਟਲ ਖਰਚਾ",
      cash_spend: "ਨਕਦ ਖਰਚਾ",
      about_ads_title: "ਆਫ਼ਲਾਈਨ ਪ੍ਰਾਈਵੇਸੀ ਅਤੇ ਇਸ਼ਤਿਹਾਰ ਜਾਣਕਾਰੀ",
      ad_disclosure_text: "ਤੁਹਾਡਾ ਸਾਰਾ ਹਿਸਾਬ ਅਤੇ ਖਾਤਾ ਡਾਟਾ ਤੁਹਾਡੇ ਫ਼ੋਨ ਵਿੱਚ ਆਫ਼ਲਾਈਨ ਸੁਰੱਖਿਅਤ ਰਹਿੰਦਾ ਹੈ। ਇੰਟਰਨੈੱਟ ਚਾਲੂ ਹੋਣ ਤੇ ਹੀ ਹੇਠਾਂ ਇਸ਼ਤਿਹਾਰ ਦਿਖਦੇ ਹਨ।",
      nav_ledger: "ਹਿਸਾਬ",
      nav_khata: "ਉਧਾਰ ਖਾਤਾ",
      nav_insights: "ਰਿਪੋਰਟ",
      choose_lang_title: "ਐਪ ਦੀ ਭਾਸ਼ਾ ਚੁਣੋ",
      choose_lang_sub: "ਆਪਣੀ ਪਸੰਦੀਦਾ ਭਾਸ਼ਾ ਚੁਣੋ। ਸਾਰੇ ਬਟਨ ਅਤੇ ਆਫ਼ਲਾਈਨ ਨੋਟੀਫਿਕੇਸ਼ਨ ਇਸ ਭਾਸ਼ਾ ਵਿੱਚ ਦਿਖਣਗੇ।",
      export_title: "ਸਟੇਟਮੈਂਟ ਐਕਸਪੋਰਟ ਕਰੋ",
      export_sub: "Documents/KharchaBook ਫੋਲਡਰ ਵਿੱਚ ਸੇਵ ਹੋਵੇਗਾ ਅਤੇ ਸ਼ੇਅਰ ਵਿਕਲਪ ਖੁੱਲ੍ਹੇਗਾ।",
      export_pdf_btn: "PDF ਸਟੇਟਮੈਂਟ ਐਕਸਪੋਰਟ (.pdf)",
      export_csv_btn: "Excel / CSV ਐਕਸਪੋਰਟ (.csv)",
      profile_title: "ਅਕਾਊਂਟ ਅਤੇ ਸੈਟਿੰਗਾਂ",
      your_name: "ਤੁਹਾਡਾ ਨਾਮ (ਨੋਟੀਫਿਕੇਸ਼ਨ ਲਈ)",
      account_mode: "ਖਾਤਾ ਕਿਸਮ",
      instant_alerts: "ਤੁਰੰਤ ਆਫ਼ਲਾਈਨ ਨੋਟੀਫਿਕੇਸ਼ਨ",
      backup_heading: "ਪੂਰਾ ਬੈਕਅੱਪ ਅਤੇ ਰੀਸਟੋਰ",
      download_backup: "ਬੈਕਅੱਪ ਸੇਵ ਕਰੋ",
      restore_backup: "ਫਾਈਲ ਰੀਸਟੋਰ ਕਰੋ",
      backup_hint: "Documents/KharchaBook ਵਿੱਚ ਸੇਵ ਹੋਵੇਗਾ। ਕਦੇ ਵੀ .json ਫਾਈਲ ਚੁਣ ਕੇ ਡਾਟਾ ਵਾਪਸ ਲਓ।",
      support_heading: "ਸਹਾਇਤਾ ਅਤੇ ਨੀਤੀ",
      feedback_btn: "ਸੰਪਰਕ ਅਤੇ ਫੀਡਬੈਕ",
      privacy_btn: "ਪ੍ਰਾਈਵੇਸੀ ਨੀਤੀ",
      reset_btn: "ਡਾਟਾ ਰੀਸੈਟ",
      close_btn: "ਬੰਦ ਕਰੋ",
      save_profile: "ਸੇਵ ਕਰੋ",
      feedback_title: "ਸੰਪਰਕ ਅਤੇ ਫੀਡਬੈਕ ਭੇਜੋ",
      fb_type_label: "ਫੀਡਬੈਕ ਕਿਸਮ",
      fb_msg_label: "ਤੁਹਾਡਾ ਸੁਨੇਹਾ",
      fb_privacy_note: "ਤੁਹਾਡੀ ਈਮੇਲ ਜਾਂ ਸ਼ੇਅਰ ਐਪ ਖੁੱਲ੍ਹੇਗੀ ਤਾਂ ਜੋ ਤੁਸੀਂ ਖੁਦ ਸੁਨੇਹਾ ਭੇਜ ਸਕੋ।",
      fb_send_email: "ਈਮੇਲ ਰਾਹੀਂ ਭੇਜੋ",
      fb_send_share: "ਸ਼ੇਅਰ / ਕਾਪੀ ਕਰੋ",
      privacy_title: "ਪ੍ਰਾਈਵੇਸੀ ਨੀਤੀ ਅਤੇ ਜਾਣਕਾਰੀ",
      budget_modal_title: "ਮਹੀਨਾਵਾਰ ਬਜਟ ਸੈੱਟ ਕਰੋ",
      monthly_limit_label: "ਮਹੀਨਾਵਾਰ ਸੀਮਾ (₹)",
      cancel_btn: "ਰੱਦ ਕਰੋ",
      save_budget: "ਬਜਟ ਸੇਵ ਕਰੋ",
      reminder_modal_title: "ਰੋਜ਼ਾਨਾ ਆਫ਼ਲਾਈਨ ਰਿਮਾਈਂਡਰ",
      reminder_time_label: "ਰਿਮਾਈਂਡਰ ਸਮਾਂ",
      turn_off_btn: "ਬੰਦ ਕਰੋ",
      set_reminder_btn: "ਰਿਮਾਈਂਡਰ ਸੇਵ ਕਰੋ",
      confirm_btn: "ਪੁਸ਼ਟੀ ਕਰੋ",
      toast_tx_saved: "ਲੈਣ-ਦੇਣ ਸੇਵ ਹੋ ਗਿਆ",
      toast_khata_saved: "ਖਾਤਾ ਐਂਟਰੀ ਸੇਵ ਹੋ ਗਈ",
      toast_valid_amt: "ਕਿਰਪਾ ਕਰਕੇ ਸਹੀ ਰਕਮ ਦਰਜ ਕਰੋ",
      toast_valid_name: "ਕਿਰਪਾ ਕਰਕੇ ਵਿਅਕਤੀ ਦਾ ਨਾਮ ਲਿਖੋ",
      toast_fb_empty: "ਕਿਰਪਾ ਕਰਕੇ ਪਹਿਲਾਂ ਆਪਣਾ ਸੁਨੇਹਾ ਲਿਖੋ",
      notif_exp_title: "ਖਰਚਾ ਦਰਜ ਹੋਇਆ",
      notif_exp_body: "{cat} ({mode}) ਤੇ ਖਰਚ ਹੋਇਆ। ਅੱਜ ਦਾ ਕੁੱਲ ਖਰਚਾ: {today}।",
      notif_inc_title: "ਆਮਦਨ ਜੁੜੀ",
      notif_inc_body: "{mode} ({cat}) ਰਾਹੀਂ ਪ੍ਰਾਪਤ ਹੋਏ।",
      notif_budget_title: "ਬਜਟ ਅਲਰਟ ({pct}% ਵਰਤਿਆ)",
      notif_budget_body: "{cat} ਤੇ {amt} ਖਰਚ ਕੀਤੇ। ਮਹੀਨਾਵਾਰ ਕੁੱਲ: {spent} / {limit}।",
      notif_khata_title: "ਉਧਾਰ ਖਾਤਾ ਅਪਡੇਟ",
      notif_khata_body: "{person} ਦੇ ਨਾਮ {amt} ਦਰਜ ਕੀਤਾ ਗਿਆ।",
      notif_daily_title: "KharchaBook Pro ਰੋਜ਼ਾਨਾ ਰਿਮਾਈਂਡਰ",
      notif_daily_body: "ਅੱਜ ਦਾ ਖਰਚਾ ਲਿਖਣਾ ਅਤੇ ਖਾਤਾ ਅਪਡੇਟ ਕਰਨਾ ਨਾ ਭੁੱਲੋ।"
    }
  };

  var state = {
    transactions: [],
    khata: [],
    budgetLimit: 0,
    reminderTime: "",
    lang: "en",
    profile: {
      name: "",
      role: "Personal",
      instantNotif: true
    },
    entryType: "expense",
    khataType: "lena",
    adActionCount: 0,
    interstitialReady: false,
    bannerShown: false
  };

  var confirmCallback = null;
  var initialized = false;
  var isSavingLock = false;

  // ---------- Translation Helper ----------
  function t(key) {
    var dict = I18N[state.lang] || I18N.en;
    return dict[key] || I18N.en[key] || key;
  }

  function applyLanguageToUI() {
    var nodes = document.querySelectorAll("[data-i18n]");
    for (var i = 0; i < nodes.length; i++) {
      var key = nodes[i].getAttribute("data-i18n");
      var text = t(key);
      if (text) nodes[i].textContent = text;
    }

    var langBtns = document.querySelectorAll("[data-lang]");
    for (var j = 0; j < langBtns.length; j++) {
      var code = langBtns[j].getAttribute("data-lang");
      if (code === state.lang) langBtns[j].classList.add("selected");
      else langBtns[j].classList.remove("selected");
    }
  }

  // ---------- Helpers ----------
  function formatINR(amount) {
    var num = Number(amount) || 0;
    return "₹" + num.toLocaleString("en-IN", {
      minimumFractionDigits: num % 1 === 0 ? 0 : 2,
      maximumFractionDigits: 2
    });
  }

  function formatPlainINR(amount) {
    var num = Number(amount) || 0;
    return "Rs. " + num.toFixed(num % 1 === 0 ? 0 : 2);
  }

  function getTodayISO() {
    var now = new Date();
    var offset = now.getTimezoneOffset();
    var local = new Date(now.getTime() - offset * 60000);
    return local.toISOString().split("T")[0];
  }

  function getCurrentMonthKey() {
    return getTodayISO().slice(0, 7);
  }

  function formatMonthLabel() {
    try {
      return new Date().toLocaleDateString("en-IN", { month: "long", year: "numeric" });
    } catch (e) {
      return "Offline Ledger";
    }
  }

  function escapeHTML(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function setButtonLoading(btnId, spinnerId, isLoading) {
    var btn = document.getElementById(btnId);
    var spinner = document.getElementById(spinnerId);
    if (btn) btn.disabled = isLoading;
    if (spinner) {
      if (isLoading) spinner.classList.remove("hidden");
      else spinner.classList.add("hidden");
    }
  }

  function showToast(message) {
    var container = document.getElementById("toast-container");
    if (!container) return;
    var el = document.createElement("div");
    el.className = "toast";
    el.textContent = message;
    container.appendChild(el);
    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 3000);
  }

  function openModal(id) {
    var modal = document.getElementById(id);
    if (modal) modal.classList.remove("hidden");
  }

  function closeModal(id) {
    var modal = document.getElementById(id);
    if (modal) modal.classList.add("hidden");
  }

  function openConfirm(title, message, onConfirm) {
    var titleEl = document.getElementById("confirm-title");
    var msgEl = document.getElementById("confirm-message");
    if (titleEl) titleEl.textContent = title;
    if (msgEl) msgEl.textContent = message;
    confirmCallback = onConfirm;
    openModal("modal-confirm");
  }

  // ---------- Storage ----------
  function loadState() {
    try {
      var txRaw = localStorage.getItem(STORAGE_KEYS.TX);
      var khataRaw = localStorage.getItem(STORAGE_KEYS.KHATA);
      var budgetRaw = localStorage.getItem(STORAGE_KEYS.BUDGET);
      var reminderRaw = localStorage.getItem(STORAGE_KEYS.REMINDER);
      var profileRaw = localStorage.getItem(STORAGE_KEYS.PROFILE);
      var langRaw = localStorage.getItem(STORAGE_KEYS.LANG);
      var adRaw = localStorage.getItem(STORAGE_KEYS.AD_COUNTER);

      state.transactions = txRaw ? JSON.parse(txRaw) : [];
      state.khata = khataRaw ? JSON.parse(khataRaw) : [];
      state.budgetLimit = budgetRaw ? Number(budgetRaw) : 0;
      state.reminderTime = reminderRaw || "";
      state.lang = langRaw && I18N[langRaw] ? langRaw : "en";
      state.adActionCount = adRaw ? Number(adRaw) : 0;

      if (profileRaw) {
        var parsed = JSON.parse(profileRaw);
        state.profile.name = parsed.name || "";
        state.profile.role = parsed.role || "Personal";
        state.profile.instantNotif = parsed.instantNotif !== false;
      }
    } catch (e) {
      state.transactions = [];
      state.khata = [];
    }
  }

  function saveTransactions() {
    try {
      localStorage.setItem(STORAGE_KEYS.TX, JSON.stringify(state.transactions));
    } catch (e) {
      showToast("Storage full on device");
    }
  }

  function saveKhata() {
    try {
      localStorage.setItem(STORAGE_KEYS.KHATA, JSON.stringify(state.khata));
    } catch (e) {
      showToast("Storage full on device");
    }
  }

  function saveProfile() {
    try {
      localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(state.profile));
    } catch (e) {}
  }

  function setLanguage(langCode) {
    if (!I18N[langCode]) langCode = "en";
    state.lang = langCode;
    try {
      localStorage.setItem(STORAGE_KEYS.LANG, langCode);
      localStorage.setItem(STORAGE_KEYS.LANG_CHOSEN, "1");
    } catch (e) {}
    applyLanguageToUI();
    renderAll();
    if (state.reminderTime) {
      scheduleExactDailyReminder(state.reminderTime, true);
    }
  }

  // ---------- Capacitor Plugins ----------
  function getCapacitorPlugins() {
    if (window.Capacitor && window.Capacitor.Plugins) {
      return window.Capacitor.Plugins;
    }
    return {};
  }

  async function initNotificationChannel() {
    var plugins = getCapacitorPlugins();
    var LocalNotifications = plugins.LocalNotifications;
    if (!LocalNotifications) return;

    try {
      await LocalNotifications.requestPermissions();
      if (LocalNotifications.createChannel) {
        await LocalNotifications.createChannel({
          id: NOTIF_CHANNEL_ID,
          name: "KharchaBook Offline Alerts",
          description: "Daily reminders and instant expense notifications",
          importance: 5,
          visibility: 1,
          vibration: true
        });
      }
    } catch (e) {}
  }

  async function sendInstantOfflineNotification(title, body) {
    if (!state.profile.instantNotif) return;
    var plugins = getCapacitorPlugins();
    var LocalNotifications = plugins.LocalNotifications;
    if (!LocalNotifications) return;

    try {
      var perm = await LocalNotifications.checkPermissions();
      if (perm && perm.display !== "granted") {
        perm = await LocalNotifications.requestPermissions();
        if (!perm || perm.display !== "granted") return;
      }

      var notifId = Math.floor(2000 + (Date.now() % 80000));
      var fireTime = new Date(Date.now() + 700);

      await LocalNotifications.schedule({
        notifications: [
          {
            id: notifId,
            title: title,
            body: body,
            channelId: NOTIF_CHANNEL_ID,
            schedule: {
              at: fireTime,
              allowWhileIdle: true
            }
          }
        ]
      });
    } catch (e) {}
  }

  async function scheduleExactDailyReminder(timeStr, silentToast) {
    var plugins = getCapacitorPlugins();
    var LocalNotifications = plugins.LocalNotifications;
    var userName = state.profile.name ? state.profile.name + ", " : "";
    var titleText = t("notif_daily_title");
    var bodyText = userName + t("notif_daily_body");

    if (!LocalNotifications) {
      if (!silentToast) showToast("Daily reminder saved for " + timeStr);
      return;
    }

    try {
      var perm = await LocalNotifications.requestPermissions();
      if (perm && perm.display !== "granted") {
        if (!silentToast) showToast("Allow notification permission in phone Settings");
        return;
      }

      await LocalNotifications.cancel({ notifications: [{ id: 1001 }] });

      var parts = timeStr.split(":");
      var hour = parseInt(parts[0], 10);
      var minute = parseInt(parts[1], 10);

      await LocalNotifications.schedule({
        notifications: [
          {
            id: 1001,
            title: titleText,
            body: bodyText,
            channelId: NOTIF_CHANNEL_ID,
            schedule: {
              on: { hour: hour, minute: minute },
              repeats: true,
              allowWhileIdle: true
            }
          }
        ]
      });

      if (!silentToast) showToast("Daily reminder set: " + timeStr);
    } catch (err) {
      if (!silentToast) showToast("Daily reminder saved: " + timeStr);
    }
  }

  async function cancelOfflineReminder() {
    var plugins = getCapacitorPlugins();
    var LocalNotifications = plugins.LocalNotifications;
    if (LocalNotifications) {
      try {
        await LocalNotifications.cancel({ notifications: [{ id: 1001 }] });
      } catch (e) {}
    }
  }

  // ---------- Native File Save + Share Helper ----------
  function uint8ToBase64(uint8Arr) {
    var CHUNK = 0x8000;
    var index = 0;
    var length = uint8Arr.length;
    var result = "";
    while (index < length) {
      var slice = uint8Arr.subarray(index, Math.min(index + CHUNK, length));
      result += String.fromCharCode.apply(null, slice);
      index += CHUNK;
    }
    return btoa(result);
  }

  async function saveAndShareFile(fileName, contentBytes, mimeType) {
    var plugins = getCapacitorPlugins();
    var Filesystem = plugins.Filesystem;
    var Share = plugins.Share;

    if (Filesystem) {
      var base64Data = uint8ToBase64(contentBytes);
      var savedPath = "KharchaBook/" + fileName;

      try {
        await Filesystem.mkdir({
          path: "KharchaBook",
          directory: "DOCUMENTS",
          recursive: true
        });
      } catch (mkErr) {}

      try {
        await Filesystem.writeFile({
          path: savedPath,
          data: base64Data,
          directory: "DOCUMENTS",
          recursive: true
        });
      } catch (docErr) {}

      try {
        var cacheWrite = await Filesystem.writeFile({
          path: fileName,
          data: base64Data,
          directory: "CACHE"
        });

        if (Share && cacheWrite && cacheWrite.uri) {
          await Share.share({
            title: fileName,
            text: "KharchaBook Pro - " + fileName,
            url: cacheWrite.uri,
            dialogTitle: "Save or Share " + fileName
          });
        }
        showToast("Saved: Documents/KharchaBook/" + fileName);
        return true;
      } catch (shareErr) {
        showToast("Saved: Documents/KharchaBook/" + fileName);
        return true;
      }
    }

    try {
      var blob = new Blob([contentBytes], { type: mimeType });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      showToast("Downloaded: " + fileName);
      return true;
    } catch (webErr) {
      showToast("Unable to save file");
      return false;
    }
  }

  // ---------- Pure Offline PDF Generator ----------
  function sanitizePdfAscii(str) {
    return String(str || "")
      .replace(/₹/g, "Rs.")
      .replace(/[^\x20-\x7E]/g, " ")
      .replace(/\\/g, "\\\\")
      .replace(/\(/g, "\\(")
      .replace(/\)/g, "\\)");
  }

  function buildStatementPdfBytes() {
    var totalIn = 0;
    var totalOut = 0;
    state.transactions.forEach(function (tx) {
      var a = Number(tx.amount) || 0;
      if (tx.type === "income") totalIn += a;
      else totalOut += a;
    });

    var lines = [];
    lines.push("BT");
    lines.push("/F2 16 Tf");
    lines.push("40 795 Td");
    lines.push("(KHARCHABOOK PRO - OFFLINE LEDGER STATEMENT) Tj");

    lines.push("/F1 10 Tf");
    lines.push("0 -18 Td");
    var userLine = "Account: " + (state.profile.name || "User") + " (" + state.profile.role + ")   |   Date: " + getTodayISO();
    lines.push("(" + sanitizePdfAscii(userLine) + ") Tj");

    lines.push("0 -18 Td");
    var sumLine = "Total Income: " + formatPlainINR(totalIn) + "   |   Total Expense: " + formatPlainINR(totalOut) + "   |   Net Balance: " + formatPlainINR(totalIn - totalOut);
    lines.push("(" + sanitizePdfAscii(sumLine) + ") Tj");

    lines.push("0 -22 Td");
    lines.push("/F2 10 Tf");
    lines.push("(DATE         TYPE      MODE    CATEGORY              AMOUNT        NOTE) Tj");
    lines.push("0 -10 Td");
    lines.push("/F1 9 Tf");
    lines.push("(----------------------------------------------------------------------------------------) Tj");

    var maxRows = Math.min(state.transactions.length, 42);
    for (var i = 0; i < maxRows; i++) {
      var tx = state.transactions[i];
      var dStr = (tx.date || "").padEnd(12, " ");
      var tStr = (tx.type === "income" ? "INCOME" : "EXPENSE").padEnd(9, " ");
      var mStr = (tx.mode || "").padEnd(7, " ");
      var cStr = (tx.category || "").slice(0, 20).padEnd(21, " ");
      var aStr = ((tx.type === "income" ? "+" : "-") + formatPlainINR(tx.amount)).padEnd(13, " ");
      var nStr = (tx.note || "-").slice(0, 22);
      var rowText = dStr + " " + tStr + " " + mStr + " " + cStr + " " + aStr + " " + nStr;

      lines.push("0 -14 Td");
      lines.push("(" + sanitizePdfAscii(rowText) + ") Tj");
    }

    if (state.transactions.length > maxRows) {
      lines.push("0 -18 Td");
      lines.push("(... Showing latest " + maxRows + " of " + state.transactions.length + " entries. Export CSV for full history.) Tj");
    }

    lines.push("ET");
    var streamContent = lines.join("\n");

    var objects = [];
    objects.push("1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj");
    objects.push("2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj");
    objects.push("3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> >>\nendobj");
    objects.push("4 0 obj\n<< /Length " + streamContent.length + " >>\nstream\n" + streamContent + "\nendstream\nendobj");
    objects.push("5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Courier >>\nendobj");
    objects.push("6 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Courier-Bold >>\nendobj");

    var pdf = "%PDF-1.4\n";
    var offsets = [0];
    for (var j = 0; j < objects.length; j++) {
      offsets.push(pdf.length);
      pdf += objects[j] + "\n";
    }

    var xrefStart = pdf.length;
    pdf += "xref\n0 " + (objects.length + 1) + "\n";
    pdf += "0000000000 65535 f \n";
    for (var k = 1; k < offsets.length; k++) {
      var offStr = String(offsets[k]).padStart(10, "0");
      pdf += offStr + " 00000 n \n";
    }

    pdf += "trailer\n<< /Size " + (objects.length + 1) + " /Root 1 0 R >>\nstartxref\n" + xrefStart + "\n%%EOF";

    return new TextEncoder().encode(pdf);
  }

  // ---------- Export, Backup & Feedback Actions ----------
  async function handleExportCSV() {
    if (state.transactions.length === 0) {
      showToast("No transactions to export");
      return;
    }

    setButtonLoading("btn-export-csv", "spinner-csv", true);
    var headers = ["Date", "Type", "Category", "Mode", "Amount", "Note"];
    var rows = state.transactions.map(function (tx) {
      return [
        tx.date,
        tx.type.toUpperCase(),
        '"' + String(tx.category).replace(/"/g, '""') + '"',
        tx.mode,
        tx.amount,
        '"' + String(tx.note || "").replace(/"/g, '""') + '"'
      ].join(",");
    });

    var csvText = "\uFEFF" + headers.join(",") + "\n" + rows.join("\n");
    var bytes = new TextEncoder().encode(csvText);
    var fileName = "KharchaBook_Statement_" + getTodayISO() + ".csv";

    await saveAndShareFile(fileName, bytes, "text/csv;charset=utf-8");
    setButtonLoading("btn-export-csv", "spinner-csv", false);
    closeModal("modal-export");
  }

  async function handleExportPDF() {
    if (state.transactions.length === 0) {
      showToast("No transactions to export");
      return;
    }

    setButtonLoading("btn-export-pdf", "spinner-pdf", true);
    await new Promise(function (r) { setTimeout(r, 120); });

    var pdfBytes = buildStatementPdfBytes();
    var fileName = "KharchaBook_Statement_" + getTodayISO() + ".pdf";

    await saveAndShareFile(fileName, pdfBytes, "application/pdf");
    setButtonLoading("btn-export-pdf", "spinner-pdf", false);
    closeModal("modal-export");
  }

  async function handleDownloadBackup() {
    var payload = {
      app: "KharchaBook Pro",
      version: APP_VERSION,
      exportedAt: new Date().toISOString(),
      lang: state.lang,
      profile: state.profile,
      budgetLimit: state.budgetLimit,
      reminderTime: state.reminderTime,
      transactions: state.transactions,
      khata: state.khata
    };

    var jsonStr = JSON.stringify(payload, null, 2);
    var bytes = new TextEncoder().encode(jsonStr);
    var fileName = "KharchaBook_Backup_" + getTodayISO() + ".json";

    await saveAndShareFile(fileName, bytes, "application/json");
  }

  function applyRestoredPayload(data) {
    if (!data || !Array.isArray(data.transactions) || !Array.isArray(data.khata)) {
      showToast("Invalid backup file format");
      return false;
    }
    state.transactions = data.transactions;
    state.khata = data.khata;

    if (typeof data.budgetLimit === "number") {
      state.budgetLimit = data.budgetLimit;
      localStorage.setItem(STORAGE_KEYS.BUDGET, String(state.budgetLimit));
    }
    if (typeof data.reminderTime === "string") {
      state.reminderTime = data.reminderTime;
      if (state.reminderTime) {
        localStorage.setItem(STORAGE_KEYS.REMINDER, state.reminderTime);
        scheduleExactDailyReminder(state.reminderTime, true);
      }
    }
    if (data.lang && I18N[data.lang]) {
      state.lang = data.lang;
      localStorage.setItem(STORAGE_KEYS.LANG, state.lang);
      localStorage.setItem(STORAGE_KEYS.LANG_CHOSEN, "1");
    }
    if (data.profile && typeof data.profile === "object") {
      state.profile.name = data.profile.name || "";
      state.profile.role = data.profile.role || "Personal";
      state.profile.instantNotif = data.profile.instantNotif !== false;
      saveProfile();
    }

    saveTransactions();
    saveKhata();
    applyLanguageToUI();
    renderAll();
    return true;
  }

  function handleRestoreFile(file) {
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function (ev) {
      try {
        var text = String(ev.target.result || "").replace(/^\uFEFF/, "");
        var data = JSON.parse(text);
        if (applyRestoredPayload(data)) {
          closeModal("modal-profile");
          showToast("Full account & data restored (" + state.transactions.length + " entries)");
        }
      } catch (err) {
        showToast("Could not read backup file. Select a valid .json backup.");
      }
    };
    reader.onerror = function () {
      showToast("File read error on device");
    };
    reader.readAsText(file);
  }

  function buildFeedbackText() {
    var catEl = document.getElementById("fb-category");
    var msgEl = document.getElementById("fb-message");
    var cat = catEl ? catEl.value : "Feedback";
    var msg = msgEl ? msgEl.value.trim() : "";
    if (!msg) return null;

    var userLine = state.profile.name ? state.profile.name + " (" + state.profile.role + ")" : state.profile.role;
    return {
      subject: "KharchaBook Pro - " + cat,
      body:
        "Category: " + cat + "\n" +
        "User: " + userLine + "\n" +
        "App Version: " + APP_VERSION + " | Lang: " + state.lang.toUpperCase() + "\n\n" +
        "Message:\n" + msg
    };
  }

  async function handleSubmitFeedbackEmail() {
    var fb = buildFeedbackText();
    if (!fb) {
      showToast(t("toast_fb_empty"));
      return;
    }
    setButtonLoading("btn-submit-feedback-email", "spinner-fb-email", true);
    await new Promise(function (r) { setTimeout(r, 150); });

    var mailUrl =
      "mailto:" + encodeURIComponent(SUPPORT_EMAIL) +
      "?subject=" + encodeURIComponent(fb.subject) +
      "&body=" + encodeURIComponent(fb.body);

    window.location.href = mailUrl;
    setButtonLoading("btn-submit-feedback-email", "spinner-fb-email", false);
    document.getElementById("fb-message").value = "";
    closeModal("modal-feedback");
  }

  async function handleSubmitFeedbackShare() {
    var fb = buildFeedbackText();
    if (!fb) {
      showToast(t("toast_fb_empty"));
      return;
    }
    var plugins = getCapacitorPlugins();
    var Share = plugins.Share;
    var fullText = fb.subject + "\n\n" + fb.body + "\n\nSupport: " + SUPPORT_EMAIL;

    if (Share) {
      try {
        await Share.share({
          title: fb.subject,
          text: fullText,
          dialogTitle: "Send Feedback"
        });
        document.getElementById("fb-message").value = "";
        closeModal("modal-feedback");
        return;
      } catch (e) {}
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(fullText);
        showToast("Feedback copied to clipboard");
        document.getElementById("fb-message").value = "";
        closeModal("modal-feedback");
        return;
      } catch (cErr) {}
    }
    showToast("Support Email: " + SUPPORT_EMAIL);
  }

  // ---------- AdMob (Online Only, Bottom Safe Placement) ----------
  async function initAdMob() {
    if (!navigator.onLine) return;
    var plugins = getCapacitorPlugins();
    var AdMob = plugins.AdMob;
    if (!AdMob) return;

    try {
      await AdMob.initialize({
        requestTrackingAuthorization: false,
        initializeForTesting: true
      });

      if (!state.bannerShown) {
        await AdMob.showBanner({
          adId: ADMOB_CONFIG.BANNER_ID,
          adSize: "BANNER",
          position: "BOTTOM_CENTER",
          margin: 0,
          isTesting: true
        });
        state.bannerShown = true;
        document.body.classList.add("has-ad-banner");
      }

      await prepareInterstitial();
    } catch (err) {
      document.body.classList.remove("has-ad-banner");
    }
  }

  async function prepareInterstitial() {
    if (!navigator.onLine) return;
    var plugins = getCapacitorPlugins();
    var AdMob = plugins.AdMob;
    if (!AdMob) return;

    try {
      await AdMob.prepareInterstitial({
        adId: ADMOB_CONFIG.INTERSTITIAL_ID,
        isTesting: true
      });
      state.interstitialReady = true;
    } catch (err) {
      state.interstitialReady = false;
    }
  }

  async function maybeShowInterstitial() {
    state.adActionCount += 1;
    try {
      localStorage.setItem(STORAGE_KEYS.AD_COUNTER, String(state.adActionCount));
    } catch (e) {}

    if (!navigator.onLine || state.adActionCount % 5 !== 0) return;
    var plugins = getCapacitorPlugins();
    var AdMob = plugins.AdMob;
    if (!AdMob || !state.interstitialReady) return;

    try {
      await AdMob.showInterstitial();
      state.interstitialReady = false;
      prepareInterstitial();
    } catch (err) {
      state.interstitialReady = false;
    }
  }

  // ---------- Rendering ----------
  function renderHeaderGreeting() {
    var greetEl = document.getElementById("header-user-greeting");
    if (!greetEl) return;
    if (state.profile.name) {
      greetEl.textContent = state.profile.name + " • " + formatMonthLabel();
    } else {
      greetEl.textContent = formatMonthLabel();
    }
  }

  function populateMonthFilter() {
    var selectEl = document.getElementById("filter-month");
    if (!selectEl) return;
    var prevVal = selectEl.value || "ALL";
    var monthsMap = {};
    var currentMonth = getCurrentMonthKey();
    monthsMap[currentMonth] = true;

    state.transactions.forEach(function (tx) {
      if (tx.date && tx.date.length >= 7) {
        monthsMap[tx.date.slice(0, 7)] = true;
      }
    });

    var sortedMonths = Object.keys(monthsMap).sort().reverse();
    var html = '<option value="ALL">All Months</option>';
    sortedMonths.forEach(function (ym) {
      var label = ym === currentMonth ? "Current Month (" + ym + ")" : ym;
      html += '<option value="' + ym + '">' + label + '</option>';
    });
    selectEl.innerHTML = html;
    if (monthsMap[prevVal] || prevVal === "ALL") {
      selectEl.value = prevVal;
    }
  }

  function renderBalancesAndBudget() {
    var totalIn = 0;
    var totalOut = 0;
    var cashBal = 0;
    var upiBal = 0;
    var currentMonthExpense = 0;

    var currentMonth = getCurrentMonthKey();

    for (var i = 0; i < state.transactions.length; i++) {
      var tx = state.transactions[i];
      var amt = Number(tx.amount) || 0;
      if (tx.type === "income") {
        totalIn += amt;
        if (tx.mode === "Cash") cashBal += amt;
        else upiBal += amt;
      } else {
        totalOut += amt;
        if (tx.mode === "Cash") cashBal -= amt;
        else upiBal -= amt;
        if (tx.date && tx.date.indexOf(currentMonth) === 0) {
          currentMonthExpense += amt;
        }
      }
    }

    var net = totalIn - totalOut;
    document.getElementById("net-balance").textContent = formatINR(net);
    document.getElementById("cash-balance").textContent = formatINR(cashBal);
    document.getElementById("upi-balance").textContent = formatINR(upiBal);
    document.getElementById("total-income").textContent = formatINR(totalIn);
    document.getElementById("total-expense").textContent = formatINR(totalOut);

    var limit = state.budgetLimit;
    var summaryEl = document.getElementById("budget-summary-text");
    var barEl = document.getElementById("budget-progress-bar");
    var pctEl = document.getElementById("budget-percent-label");
    var badgeEl = document.getElementById("budget-alert-badge");

    if (limit > 0) {
      var pct = Math.round((currentMonthExpense / limit) * 100);
      var clampedPct = Math.min(pct, 100);
      summaryEl.textContent = formatINR(currentMonthExpense) + " / " + formatINR(limit);
      barEl.style.width = clampedPct + "%";
      pctEl.textContent = pct + "%";

      barEl.classList.remove("warn", "danger");
      if (pct >= 100) {
        barEl.classList.add("danger");
        badgeEl.textContent = "100%+";
        badgeEl.classList.remove("hidden");
      } else if (pct >= 80) {
        barEl.classList.add("warn");
        badgeEl.textContent = "80%+ Alert";
        badgeEl.classList.remove("hidden");
      } else {
        badgeEl.classList.add("hidden");
      }
    } else {
      summaryEl.textContent = formatINR(currentMonthExpense) + " / ₹0";
      barEl.style.width = "0%";
      barEl.classList.remove("warn", "danger");
      pctEl.textContent = "0%";
      badgeEl.classList.add("hidden");
    }
  }

  function renderTransactionList() {
    var listEl = document.getElementById("transaction-list");
    var searchInput = document.getElementById("search-tx");
    var filterSelect = document.getElementById("filter-mode");
    var monthSelect = document.getElementById("filter-month");

    var searchVal = (searchInput ? searchInput.value : "").trim().toLowerCase();
    var modeFilter = filterSelect ? filterSelect.value : "ALL";
    var monthFilter = monthSelect ? monthSelect.value : "ALL";

    var filtered = state.transactions.filter(function (tx) {
      var matchMode = modeFilter === "ALL" || tx.mode === modeFilter;
      var matchMonth = monthFilter === "ALL" || (tx.date && tx.date.indexOf(monthFilter) === 0);
      var hay = (tx.category + " " + (tx.note || "") + " " + tx.date).toLowerCase();
      var matchSearch = !searchVal || hay.indexOf(searchVal) !== -1;
      return matchMode && matchMonth && matchSearch;
    });

    document.getElementById("tx-count-pill").textContent = String(filtered.length);

    if (filtered.length === 0) {
      listEl.innerHTML = '<div class="empty-state">No matching transactions found.</div>';
      return;
    }

    var fragment = document.createDocumentFragment();
    filtered.forEach(function (tx) {
      var row = document.createElement("div");
      row.className = "tx-item";
      var sign = tx.type === "income" ? "+" : "-";
      var noteText = tx.note ? " • " + escapeHTML(tx.note) : "";

      row.innerHTML =
        '<div class="tx-left">' +
          '<div class="tx-cat-row">' +
            '<span class="tx-cat">' + escapeHTML(tx.category) + '</span>' +
            '<span class="mode-tag">' + escapeHTML(tx.mode) + '</span>' +
          '</div>' +
          '<div class="tx-meta">' + escapeHTML(tx.date) + noteText + '</div>' +
        '</div>' +
        '<div class="tx-right">' +
          '<span class="tx-amt ' + tx.type + '">' + sign + formatINR(tx.amount) + '</span>' +
          '<button type="button" class="btn-del-item" data-del-tx="' + tx.id + '" aria-label="Delete entry">' +
            '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2">' +
              '<polyline points="3 6 5 6 21 6"></polyline>' +
              '<path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path>' +
              '<path d="M10 11v6"></path>' +
              '<path d="M14 11v6"></path>' +
            '</svg>' +
          '</button>' +
        '</div>';
      fragment.appendChild(row);
    });

    listEl.innerHTML = "";
    listEl.appendChild(fragment);
  }

  function renderKhata() {
    var totalLena = 0;
    var totalDena = 0;

    state.khata.forEach(function (item) {
      var amt = Number(item.amount) || 0;
      if (item.type === "lena") totalLena += amt;
      else totalDena += amt;
    });

    document.getElementById("total-lena").textContent = formatINR(totalLena);
    document.getElementById("total-dena").textContent = formatINR(totalDena);
    document.getElementById("khata-count-pill").textContent = String(state.khata.length);

    var listEl = document.getElementById("khata-list");
    if (state.khata.length === 0) {
      listEl.innerHTML = '<div class="empty-state">No pending Udhar / Len-Den records.</div>';
      return;
    }

    var fragment = document.createDocumentFragment();
    state.khata.forEach(function (item) {
      var row = document.createElement("div");
      row.className = "tx-item";
      var typeLabel = item.type === "lena" ? "LENA" : "DENA";
      var amtClass = item.type === "lena" ? "income" : "expense";
      var noteText = item.note ? " • " + escapeHTML(item.note) : "";

      row.innerHTML =
        '<div class="tx-left">' +
          '<div class="tx-cat-row">' +
            '<span class="tx-cat">' + escapeHTML(item.person) + '</span>' +
            '<span class="mode-tag">' + typeLabel + '</span>' +
          '</div>' +
          '<div class="tx-meta">' + escapeHTML(item.date) + noteText + '</div>' +
        '</div>' +
        '<div class="tx-right">' +
          '<span class="tx-amt ' + amtClass + '">' + formatINR(item.amount) + '</span>' +
          '<button type="button" class="btn-settle-item" data-settle-khata="' + item.id + '">Settle</button>' +
        '</div>';
      fragment.appendChild(row);
    });

    listEl.innerHTML = "";
    listEl.appendChild(fragment);
  }

  function renderInsights() {
    var monthSelect = document.getElementById("filter-month");
    var selectedMonth = monthSelect && monthSelect.value !== "ALL" ? monthSelect.value : getCurrentMonthKey();

    var subtitleEl = document.getElementById("insights-subtitle");
    if (subtitleEl) {
      subtitleEl.textContent = selectedMonth;
    }

    var monthExpenses = state.transactions.filter(function (tx) {
      return tx.type === "expense" && tx.date && tx.date.indexOf(selectedMonth) === 0;
    });

    var totalMonthSpend = 0;
    var upiSpend = 0;
    var cashSpend = 0;
    var categoryTotals = {};

    monthExpenses.forEach(function (tx) {
      var amt = Number(tx.amount) || 0;
      totalMonthSpend += amt;
      if (tx.mode === "UPI") upiSpend += amt;
      else cashSpend += amt;
      categoryTotals[tx.category] = (categoryTotals[tx.category] || 0) + amt;
    });

    document.getElementById("insights-total-badge").textContent = formatINR(totalMonthSpend);

    var breakdownEl = document.getElementById("category-breakdown-list");
    var sortedCats = Object.entries(categoryTotals).sort(function (a, b) {
      return b[1] - a[1];
    });

    if (sortedCats.length === 0) {
      breakdownEl.innerHTML = '<div class="empty-state">No expenses recorded for this month.</div>';
    } else {
      breakdownEl.innerHTML = sortedCats
        .map(function (pair) {
          var cat = pair[0];
          var amt = pair[1];
          var pct = totalMonthSpend > 0 ? Math.round((amt / totalMonthSpend) * 100) : 0;
          return (
            '<div class="breakdown-row">' +
              '<div class="breakdown-top">' +
                '<span><strong>' + escapeHTML(cat) + '</strong></span>' +
                '<span>' + formatINR(amt) + ' (' + pct + '%)</span>' +
              '</div>' +
              '<div class="progress-track">' +
                '<div class="progress-fill" style="width: ' + pct + '%;"></div>' +
              '</div>' +
            '</div>'
          );
        })
        .join("");
    }

    var upiPct = totalMonthSpend > 0 ? Math.round((upiSpend / totalMonthSpend) * 100) : 0;
    var cashPct = totalMonthSpend > 0 ? Math.round((cashSpend / totalMonthSpend) * 100) : 0;

    document.getElementById("insight-upi-spend").textContent = formatINR(upiSpend) + " (" + upiPct + "%)";
    document.getElementById("insight-upi-bar").style.width = upiPct + "%";
    document.getElementById("insight-cash-spend").textContent = formatINR(cashSpend) + " (" + cashPct + "%)";
    document.getElementById("insight-cash-bar").style.width = cashPct + "%";
  }

  function renderAll() {
    renderHeaderGreeting();
    populateMonthFilter();
    renderBalancesAndBudget();
    renderTransactionList();
    renderKhata();
    renderInsights();
    var dot = document.getElementById("reminder-active-dot");
    if (dot) {
      if (state.reminderTime) dot.classList.remove("hidden");
      else dot.classList.add("hidden");
    }
  }

  // ---------- Transaction & Khata Actions (With Double-Tap Lock) ----------
  async function handleSaveTransaction() {
    if (isSavingLock) return;
    var amountEl = document.getElementById("tx-amount");
    var modeEl = document.getElementById("tx-mode");
    var categoryEl = document.getElementById("tx-category");
    var dateEl = document.getElementById("tx-date");
    var noteEl = document.getElementById("tx-note");

    var amountVal = parseFloat(amountEl.value);
    if (!amountVal || amountVal <= 0) {
      showToast(t("toast_valid_amt"));
      amountEl.focus();
      return;
    }

    isSavingLock = true;
    setButtonLoading("btn-save-tx", "spinner-save-tx", true);
    await new Promise(function (r) { setTimeout(r, 140); });

    var todayStr = getTodayISO();
    var entry = {
      id: Date.now().toString() + Math.floor(Math.random() * 100),
      type: state.entryType,
      amount: amountVal,
      mode: modeEl.value,
      category: categoryEl.value,
      date: dateEl.value || todayStr,
      note: noteEl.value.trim()
    };

    state.transactions.unshift(entry);
    saveTransactions();
    renderAll();

    amountEl.value = "";
    noteEl.value = "";
    setButtonLoading("btn-save-tx", "spinner-save-tx", false);
    isSavingLock = false;

    var userNamePrefix = state.profile.name ? state.profile.name + ", " : "";
    var todaySpend = state.transactions
      .filter(function (tx) { return tx.type === "expense" && tx.date === todayStr; })
      .reduce(function (acc, tx) { return acc + Number(tx.amount); }, 0);

    if (state.entryType === "expense") {
      if (state.budgetLimit > 0) {
        var cm = getCurrentMonthKey();
        var monthSpent = state.transactions
          .filter(function (tx) { return tx.type === "expense" && tx.date.indexOf(cm) === 0; })
          .reduce(function (acc, tx) { return acc + Number(tx.amount); }, 0);
        var pct = Math.round((monthSpent / state.budgetLimit) * 100);

        if (pct >= 80) {
          var bTitle = t("notif_budget_title").replace("{pct}", String(pct));
          var bBody = userNamePrefix + t("notif_budget_body")
            .replace("{amt}", formatINR(amountVal))
            .replace("{cat}", entry.category)
            .replace("{spent}", formatINR(monthSpent))
            .replace("{limit}", formatINR(state.budgetLimit));
          showToast(bTitle);
          sendInstantOfflineNotification(bTitle, bBody);
        } else {
          showToast(t("toast_tx_saved"));
          var eTitle = t("notif_exp_title") + ": " + formatINR(amountVal);
          var eBody = userNamePrefix + formatINR(amountVal) + " " + t("notif_exp_body")
            .replace("{cat}", entry.category)
            .replace("{mode}", entry.mode)
            .replace("{today}", formatINR(todaySpend));
          sendInstantOfflineNotification(eTitle, eBody);
        }
      } else {
        showToast(t("toast_tx_saved"));
        var eTitle2 = t("notif_exp_title") + ": " + formatINR(amountVal);
        var eBody2 = userNamePrefix + formatINR(amountVal) + " " + t("notif_exp_body")
          .replace("{cat}", entry.category)
          .replace("{mode}", entry.mode)
          .replace("{today}", formatINR(todaySpend));
        sendInstantOfflineNotification(eTitle2, eBody2);
      }
    } else {
      showToast(t("toast_tx_saved"));
      var iTitle = t("notif_inc_title") + ": +" + formatINR(amountVal);
      var iBody = userNamePrefix + formatINR(amountVal) + " " + t("notif_inc_body")
        .replace("{mode}", entry.mode)
        .replace("{cat}", entry.category);
      sendInstantOfflineNotification(iTitle, iBody);
    }

    maybeShowInterstitial();
  }

  async function handleSaveKhata() {
    if (isSavingLock) return;
    var personEl = document.getElementById("khata-person");
    var amountEl = document.getElementById("khata-amount");
    var dateEl = document.getElementById("khata-date");
    var noteEl = document.getElementById("khata-note");

    var personVal = personEl.value.trim();
    var amountVal = parseFloat(amountEl.value);

    if (!personVal) {
      showToast(t("toast_valid_name"));
      personEl.focus();
      return;
    }
    if (!amountVal || amountVal <= 0) {
      showToast(t("toast_valid_amt"));
      amountEl.focus();
      return;
    }

    isSavingLock = true;
    setButtonLoading("btn-save-khata", "spinner-save-khata", true);
    await new Promise(function (r) { setTimeout(r, 140); });

    var kType = state.khataType;
    state.khata.unshift({
      id: Date.now().toString() + Math.floor(Math.random() * 100),
      type: kType,
      person: personVal,
      amount: amountVal,
      date: dateEl.value || getTodayISO(),
      note: noteEl.value.trim()
    });

    saveKhata();
    renderKhata();

    personEl.value = "";
    amountEl.value = "";
    noteEl.value = "";
    setButtonLoading("btn-save-khata", "spinner-save-khata", false);
    isSavingLock = false;
    showToast(t("toast_khata_saved"));

    var userNamePrefix = state.profile.name ? state.profile.name + ", " : "";
    var kBody = userNamePrefix + t("notif_khata_body")
      .replace("{amt}", formatINR(amountVal))
      .replace("{person}", personVal + " (" + kType.toUpperCase() + ")");
    sendInstantOfflineNotification(t("notif_khata_title"), kBody);

    maybeShowInterstitial();
  }

  async function handleSaveProfile() {
    var nameEl = document.getElementById("input-user-name");
    var roleEl = document.getElementById("input-user-role");
    var notifEl = document.getElementById("toggle-instant-notif");

    setButtonLoading("btn-save-profile", "spinner-save-profile", true);
    await new Promise(function (r) { setTimeout(r, 140); });

    state.profile.name = nameEl.value.trim();
    state.profile.role = roleEl.value;
    state.profile.instantNotif = notifEl.checked;
    saveProfile();
    renderHeaderGreeting();

    if (state.reminderTime) {
      await scheduleExactDailyReminder(state.reminderTime, true);
    }

    setButtonLoading("btn-save-profile", "spinner-save-profile", false);
    closeModal("modal-profile");
    showToast("Saved");
  }

  async function handleSaveBudget() {
    var inputEl = document.getElementById("input-budget-limit");
    var val = parseFloat(inputEl.value);
    if (isNaN(val) || val < 0) {
      showToast(t("toast_valid_amt"));
      return;
    }

    setButtonLoading("btn-save-budget", "spinner-save-budget", true);
    await new Promise(function (r) { setTimeout(r, 140); });

    state.budgetLimit = val;
    try {
      localStorage.setItem(STORAGE_KEYS.BUDGET, String(val));
    } catch (e) {}
    renderBalancesAndBudget();

    setButtonLoading("btn-save-budget", "spinner-save-budget", false);
    closeModal("modal-budget");
    showToast(val > 0 ? "Budget: " + formatINR(val) : "Budget cleared");
  }

  async function handleSaveReminder() {
    var timeEl = document.getElementById("input-reminder-time");
    var timeVal = timeEl.value;
    if (!timeVal) return;

    setButtonLoading("btn-save-reminder", "spinner-save-reminder", true);
    state.reminderTime = timeVal;
    try {
      localStorage.setItem(STORAGE_KEYS.REMINDER, timeVal);
    } catch (e) {}
    await scheduleExactDailyReminder(timeVal, false);
    renderAll();

    setButtonLoading("btn-save-reminder", "spinner-save-reminder", false);
    closeModal("modal-reminder");
  }

  async function handleDisableReminder() {
    state.reminderTime = "";
    try {
      localStorage.removeItem(STORAGE_KEYS.REMINDER);
    } catch (e) {}
    await cancelOfflineReminder();
    renderAll();
    closeModal("modal-reminder");
    showToast("Daily reminder off");
  }

  // ---------- Global Event Delegation ----------
  function setupEventListeners() {
    document.addEventListener("click", function (e) {
      var target = e.target;

      // Bottom Navigation
      var navBtn = target.closest(".nav-btn");
      if (navBtn) {
        var viewId = navBtn.getAttribute("data-target");
        document.querySelectorAll(".nav-btn").forEach(function (b) { b.classList.remove("active"); });
        document.querySelectorAll(".tab-view").forEach(function (v) { v.classList.remove("active"); });
        navBtn.classList.add("active");
        var view = document.getElementById(viewId);
        if (view) view.classList.add("active");
        var scroller = document.getElementById("main-scroll");
        if (scroller) scroller.scrollTop = 0;
        return;
      }

      // Language Modal
      if (target.closest("#btn-open-lang")) {
        applyLanguageToUI();
        openModal("modal-language");
        return;
      }
      var langOpt = target.closest("[data-lang]");
      if (langOpt) {
        setLanguage(langOpt.getAttribute("data-lang"));
        closeModal("modal-language");
        showToast("Language updated");
        return;
      }

      // Export Modal & Buttons
      if (target.closest("#btn-open-export")) {
        openModal("modal-export");
        return;
      }
      if (target.closest("#btn-export-csv")) {
        handleExportCSV();
        return;
      }
      if (target.closest("#btn-export-pdf")) {
        handleExportPDF();
        return;
      }

      // Entry Type Toggle
      var entryTypeBtn = target.closest("[data-entry-type]");
      if (entryTypeBtn) {
        state.entryType = entryTypeBtn.getAttribute("data-entry-type");
        document.querySelectorAll("[data-entry-type]").forEach(function (b) { b.classList.remove("active"); });
        entryTypeBtn.classList.add("active");
        return;
      }

      // Quick Amount Chips
      var chipBtn = target.closest("[data-quick-amt]");
      if (chipBtn) {
        var addAmt = Number(chipBtn.getAttribute("data-quick-amt")) || 0;
        var amtInput = document.getElementById("tx-amount");
        if (amtInput) {
          var current = parseFloat(amtInput.value) || 0;
          amtInput.value = String(current + addAmt);
        }
        return;
      }

      // Khata Type Toggle
      var khataTypeBtn = target.closest("[data-khata-type]");
      if (khataTypeBtn) {
        state.khataType = khataTypeBtn.getAttribute("data-khata-type");
        document.querySelectorAll("[data-khata-type]").forEach(function (b) { b.classList.remove("active"); });
        khataTypeBtn.classList.add("active");
        return;
      }

      // Save Buttons
      if (target.closest("#btn-save-tx")) {
        handleSaveTransaction();
        return;
      }
      if (target.closest("#btn-save-khata")) {
        handleSaveKhata();
        return;
      }

      // Profile Modal, Backup, Feedback & Privacy
      if (target.closest("#btn-open-profile")) {
        document.getElementById("input-user-name").value = state.profile.name || "";
        document.getElementById("input-user-role").value = state.profile.role || "Personal";
        document.getElementById("toggle-instant-notif").checked = state.profile.instantNotif !== false;
        openModal("modal-profile");
        return;
      }
      if (target.closest("#btn-save-profile")) {
        handleSaveProfile();
        return;
      }
      if (target.closest("#btn-backup-json")) {
        handleDownloadBackup();
        return;
      }
      if (target.closest("#btn-restore-trigger")) {
        var fileIn = document.getElementById("input-restore-file");
        if (fileIn) fileIn.click();
        return;
      }
      if (target.closest("#btn-open-feedback")) {
        closeModal("modal-profile");
        openModal("modal-feedback");
        return;
      }
      if (target.closest("#btn-open-privacy")) {
        closeModal("modal-profile");
        openModal("modal-privacy");
        return;
      }
      if (target.closest("#btn-submit-feedback-email")) {
        handleSubmitFeedbackEmail();
        return;
      }
      if (target.closest("#btn-submit-feedback-share")) {
        handleSubmitFeedbackShare();
        return;
      }
      if (target.closest("#btn-reset-all")) {
        closeModal("modal-profile");
        openConfirm(
          "Reset All Data",
          "This will clear all transactions, Khata entries, and budget settings on this phone. Save a backup first if needed.",
          function () {
            state.transactions = [];
            state.khata = [];
            state.budgetLimit = 0;
            saveTransactions();
            saveKhata();
            localStorage.removeItem(STORAGE_KEYS.BUDGET);
            renderAll();
            showToast("All records cleared");
          }
        );
        return;
      }

      // Budget Modal
      if (target.closest("#btn-open-budget")) {
        var inputEl = document.getElementById("input-budget-limit");
        if (inputEl) inputEl.value = state.budgetLimit || "";
        openModal("modal-budget");
        return;
      }
      if (target.closest("#btn-save-budget")) {
        handleSaveBudget();
        return;
      }

      // Reminder Modal
      if (target.closest("#btn-open-reminder")) {
        var timeEl = document.getElementById("input-reminder-time");
        var statusNote = document.getElementById("reminder-status-note");
        if (timeEl && state.reminderTime) timeEl.value = state.reminderTime;
        if (statusNote) {
          statusNote.textContent = state.reminderTime
            ? "Active daily offline alarm set for " + state.reminderTime + "."
            : "Triggers offline system notification daily at your chosen time.";
        }
        openModal("modal-reminder");
        return;
      }
      if (target.closest("#btn-save-reminder")) {
        handleSaveReminder();
        return;
      }
      if (target.closest("#btn-disable-reminder")) {
        handleDisableReminder();
        return;
      }

      // Delete Transaction
      var delBtn = target.closest("[data-del-tx]");
      if (delBtn) {
        var txId = delBtn.getAttribute("data-del-tx");
        openConfirm("Delete Transaction", "Remove this entry permanently from your ledger?", function () {
          state.transactions = state.transactions.filter(function (tx) { return tx.id !== txId; });
          saveTransactions();
          renderAll();
          showToast("Deleted");
        });
        return;
      }

      // Settle Khata
      var settleBtn = target.closest("[data-settle-khata]");
      if (settleBtn) {
        var kId = settleBtn.getAttribute("data-settle-khata");
        var record = state.khata.find(function (k) { return k.id === kId; });
        if (record) {
          openConfirm(
            "Settle Khata Record",
            "Mark " + record.person + "'s " + formatINR(record.amount) + " (" + record.type.toUpperCase() + ") as settled?",
            function () {
              state.khata = state.khata.filter(function (k) { return k.id !== kId; });
              saveKhata();
              renderKhata();
              showToast("Settled");
            }
          );
        }
        return;
      }

      // Modal Close & Confirm
      var closeBtn = target.closest("[data-close-modal]");
      if (closeBtn) {
        var mId = closeBtn.getAttribute("data-close-modal");
        if (mId === "modal-language") {
          try { localStorage.setItem(STORAGE_KEYS.LANG_CHOSEN, "1"); } catch (ex) {}
        }
        closeModal(mId);
        return;
      }
      if (target.closest("#btn-confirm-cancel")) {
        confirmCallback = null;
        closeModal("modal-confirm");
        return;
      }
      if (target.closest("#btn-confirm-ok")) {
        if (typeof confirmCallback === "function") confirmCallback();
        confirmCallback = null;
        closeModal("modal-confirm");
        return;
      }
    });

    document.addEventListener("submit", function (e) {
      e.preventDefault();
    });

    var searchInput = document.getElementById("search-tx");
    if (searchInput) searchInput.addEventListener("input", renderTransactionList);

    var filterSelect = document.getElementById("filter-mode");
    if (filterSelect) filterSelect.addEventListener("change", renderTransactionList);

    var monthSelect = document.getElementById("filter-month");
    if (monthSelect) {
      monthSelect.addEventListener("change", function () {
        renderTransactionList();
        renderInsights();
      });
    }

    var restoreInput = document.getElementById("input-restore-file");
    if (restoreInput) {
      restoreInput.addEventListener("change", function (e) {
        if (e.target.files && e.target.files[0]) {
          handleRestoreFile(e.target.files[0]);
          e.target.value = "";
        }
      });
    }

    window.addEventListener("online", initAdMob);
  }

  // ---------- Safe Boot ----------
  function bootApp() {
    if (initialized) return;
    initialized = true;

    loadState();
    var today = getTodayISO();
    var txDateEl = document.getElementById("tx-date");
    var khataDateEl = document.getElementById("khata-date");

    if (txDateEl) txDateEl.value = today;
    if (khataDateEl) khataDateEl.value = today;

    setupEventListeners();
    applyLanguageToUI();
    renderAll();
    initNotificationChannel();
    initAdMob();

    try {
      if (!localStorage.getItem(STORAGE_KEYS.LANG_CHOSEN)) {
        setTimeout(function () {
          openModal("modal-language");
        }, 450);
      }
    } catch (e) {}
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootApp);
  } else {
    bootApp();
  }
})();
