// src/lib/i18n/translations.ts
// Comprehensive translation keys for Saathi UI strings across Hindi, English, and Hinglish

export type TranslationKey = keyof typeof translations['hi-IN'];

export const translations = {
  'hi-IN': {
    // Navigation tabs
    nav_talk: 'बात करें',
    nav_medicine: 'दवाई',
    nav_family: 'परिवार',
    nav_feed: 'फ़ीड',
    nav_help: 'मदद',

    // App header
    app_title: 'साथी',
    tagline: 'Your voice companion',
    who_is_talking: 'कौन बात कर रहा है?',
    tap_your_name: 'अपनी फोटो या नाम पर टैप करें',
    namaste: 'नमस्ते!',
    welcome_back: 'वापस आइए!',

    // Landing / Onboarding page
    landing_hero_sub: 'बोलकर सब कुछ करें — बोलें, टाइप न करें',
    landing_family_title: 'परिवार के लिए',
    landing_family_sub: 'फैमिली अकाउंट — माता-पिता व बुजुर्ग',
    landing_individual_title: 'अपने लिए',
    landing_individual_sub: 'व्यक्तिगत अकाउंट',
    landing_already_account: 'पहले से खाता है?',
    landing_login_btn: 'Login करें →',
    landing_try_demo: 'डेमो चलाएं — शर्मा परिवार',

    // Talk / Voice screen
    tap_and_speak: 'Tap and speak',
    tap_mic_sub: 'माइक दबाएं और बोलें',
    mic_idle: 'माइक दबाएं',
    mic_listening: 'सुन रहा हूँ...',
    mic_thinking: 'सोच रहा हूँ...',
    mic_speaking: 'बोल रहा हूँ...',
    browser_speech_mode: 'ब्राउज़र वॉइस मोड सक्रिय (No keys needed)',
    shortcut_medicine: 'दवाई (Medicine)',
    shortcut_medicine_sub: 'Reminders & Log',
    shortcut_family: 'परिवार (Family)',
    shortcut_family_sub: 'Members & Roles',
    shortcut_help: 'मदद (Help)',
    shortcut_help_sub: 'Emergency Alert',
    you_said: 'आपने कहा:',
    saathi_reply: 'साथी:',

    // Medicine screen
    medicine_title: 'दवाई Reminders',
    medicine_schedule: 'दवाइयाँ (Schedule)',
    speak_to_add: 'बोलकर दवाई लगाएं',
    speak_to_add_example: '"बीपी की गोली 8 बजे लगाओ"',
    daily_progress: 'आज का शेड्यूल (Daily Progress)',
    taken_of: '{taken} / {total} ले ली',
    all_taken: 'आज की सभी दवाइयाँ ले ली हैं! बहुत खूब 🙏',
    time_badge: 'समय: {time} बजे',
    i_took_it: 'I took it (दवाई ले ली)',
    taken: 'Taken (ले ली)',
    new_medicine: 'नई दवाई',
    close_form: 'बंद करें',
    medicine_name_label: 'दवाई का नाम',
    medicine_name_placeholder: 'जैसे: बीपी की गोली',
    time_label: 'समय',
    save_medicine: 'दवाई जोड़ें (Save)',
    no_reminders: 'कोई रिमाइंडर नहीं है',
    no_reminders_sub: 'माइक दबाकर बोलें या ऊपर "+" बटन दबाएं',

    // Family screen
    family_title: 'परिवार (Family)',
    family_members_section: 'परिवार के सदस्य',
    invite_members_section: 'परिवार के लोगों को जोड़ें',
    invite_sub: 'परिवार के सदस्यों को जोड़ने के लिए कोड या लिंक भेजें',
    invite_code_label: 'Invite Code',
    copy_link: 'Copy Link',
    copied: 'Copied ✓',
    share_whatsapp: 'WhatsApp पर शेयर करें',
    add_member_btn: '+ नया सदस्य जोड़ें',
    generate_code_btn: 'Invite Code बनाएं',
    role_grandparent: 'दादा/दादी • नाना/नानी',
    role_parent: 'माता/पिता',
    role_child: 'बेटा/बेटी',
    role_other: 'अन्य सदस्य',

    // Feed screen
    feed_title: 'परिवार का फ़ीड (Family Feed)',
    feed_sub: 'संदेश, वॉइस नोट्स और अपडेट्स',
    speak_to_family: 'परिवार को संदेश बोलें',
    type_message_placeholder: 'परिवार को संदेश लिखें...',
    send_btn: 'भेजें',
    no_messages: 'अभी कोई संदेश नहीं है',
    no_messages_sub: 'परिवार को नमस्ते बोलें!',
    emergency_alert_badge: 'इमरजेंसी अलर्ट',

    // Emergency / Help screen
    emergency_title: 'इमरजेंसी मदद (SOS)',
    emergency_guidance: 'बटन को 2 सेकंड दबाए रखें • परिवार को तुरंत सूचना जाएगी',
    hold_sos: 'HOLD FOR SOS',
    holding: 'दबाए रखें...',
    emergency_sent_title: 'Alert भेज दिया!',
    emergency_sent_sub: 'आपके परिवार को तुरंत सूचना मिल गई है। वे आपसे संपर्क कर रहे हैं।',
    cancel_btn: 'गलती से खुल गया? वापस जाएं (Cancel)',
    go_home: 'वापस जाएं (Go Home)',

    // Profile screen & Settings
    profile_title: 'मेरी प्रोफ़ाइल (Profile)',
    profile_details: 'प्रोफ़ाइल विवरण',
    language_setting: 'भाषा (Language)',
    language_setting_sub: 'साथी आपसे इसी भाषा में बोलेगा और सुनेगा',
    text_size_title: 'अक्षरों का आकार (Text Size)',
    text_size_sub: 'पढ़ने में आसानी के लिए आकार चुनें',
    size_normal: 'Aa (Normal)',
    size_large: 'Aa+ (Large)',
    size_xl: 'Aa++ (Extra Large)',
    contrast_title: 'High Contrast Mode',
    contrast_sub: 'डार्क टेक्स्ट और स्पष्ट बॉर्डर्स',
    switch_profile: 'Switch Profile (प्रोफ़ाइल बदलें)',
    family_role_label: 'परिवार में भूमिका',
    manage_members: 'सदस्य जोड़ें और प्रबंधित करें',
    logout: 'Log Out (बाहर निकलें)',
    caregiver_controls: 'परिवार प्रबंधन (Family Controls)',
  },

  'en-IN': {
    // Navigation tabs
    nav_talk: 'Talk',
    nav_medicine: 'Medicine',
    nav_family: 'Family',
    nav_feed: 'Feed',
    nav_help: 'Help',

    // App header
    app_title: 'Saathi',
    tagline: 'Your voice companion',
    who_is_talking: 'Who is talking?',
    tap_your_name: 'Tap your photo or name',
    namaste: 'Hello!',
    welcome_back: 'Welcome back!',

    // Landing / Onboarding page
    landing_hero_sub: 'Do everything with your voice — speak, don\'t type',
    landing_family_title: 'For Family',
    landing_family_sub: 'Family Account — Parents & Elders',
    landing_individual_title: 'For Myself',
    landing_individual_sub: 'Individual Account',
    landing_already_account: 'Already have an account?',
    landing_login_btn: 'Log in →',
    landing_try_demo: 'Try Demo — Sharma Family',

    // Talk / Voice screen
    tap_and_speak: 'Tap and speak',
    tap_mic_sub: 'Tap the mic and speak',
    mic_idle: 'Tap to speak',
    mic_listening: 'Listening...',
    mic_thinking: 'Thinking...',
    mic_speaking: 'Speaking...',
    browser_speech_mode: 'Browser Speech Mode active (No keys needed)',
    shortcut_medicine: 'Medicine',
    shortcut_medicine_sub: 'Reminders & Log',
    shortcut_family: 'Family',
    shortcut_family_sub: 'Members & Roles',
    shortcut_help: 'Help',
    shortcut_help_sub: 'Emergency Alert',
    you_said: 'You said:',
    saathi_reply: 'Saathi:',

    // Medicine screen
    medicine_title: 'Medicine Reminders',
    medicine_schedule: 'Medicine Schedule',
    speak_to_add: 'Set reminder by voice',
    speak_to_add_example: '"Remind BP pill at 8 AM"',
    daily_progress: 'Daily Progress',
    taken_of: '{taken} of {total} taken',
    all_taken: 'All medicines taken today! Great job 🙏',
    time_badge: 'Time: {time}',
    i_took_it: 'I took it',
    taken: 'Taken ✓',
    new_medicine: 'New Medicine',
    close_form: 'Close',
    medicine_name_label: 'Medicine Name',
    medicine_name_placeholder: 'e.g. BP tablet',
    time_label: 'Time',
    save_medicine: 'Save Medicine',
    no_reminders: 'No reminders set',
    no_reminders_sub: 'Tap the mic to add, or click "+"',

    // Family screen
    family_title: 'Family',
    family_members_section: 'Family Members',
    invite_members_section: 'Invite Members',
    invite_sub: 'Share code or invite link with your family',
    invite_code_label: 'Invite Code',
    copy_link: 'Copy Link',
    copied: 'Copied ✓',
    share_whatsapp: 'Share on WhatsApp',
    add_member_btn: '+ Add Family Member',
    generate_code_btn: 'Generate Invite Code',
    role_grandparent: 'Grandparent',
    role_parent: 'Parent',
    role_child: 'Child',
    role_other: 'Member',

    // Feed screen
    feed_title: 'Family Feed',
    feed_sub: 'Messages, voice notes & updates',
    speak_to_family: 'Speak message to family',
    type_message_placeholder: 'Type a message to family...',
    send_btn: 'Send',
    no_messages: 'No messages yet',
    no_messages_sub: 'Say hello to your family!',
    emergency_alert_badge: 'Emergency Alert',

    // Emergency / Help screen
    emergency_title: 'Emergency Help (SOS)',
    emergency_guidance: 'Press & hold for 2 seconds • Instantly alerts family',
    hold_sos: 'HOLD FOR SOS',
    holding: 'Keep holding...',
    emergency_sent_title: 'Alert Sent!',
    emergency_sent_sub: 'Your family has been notified. They are reaching out.',
    cancel_btn: 'Cancel',
    go_home: 'Go Home',

    // Profile screen & Settings
    profile_title: 'My Profile',
    profile_details: 'Profile Details',
    language_setting: 'Language',
    language_setting_sub: 'Saathi will speak and listen in this language',
    text_size_title: 'Text Size',
    text_size_sub: 'Choose reading size for comfort',
    size_normal: 'Aa (Normal)',
    size_large: 'Aa+ (Large)',
    size_xl: 'Aa++ (Extra Large)',
    contrast_title: 'High Contrast Mode',
    contrast_sub: 'Darker text and sharp borders',
    switch_profile: 'Switch Profile',
    family_role_label: 'Family Role',
    manage_members: 'Add & Manage Members',
    logout: 'Log Out',
    caregiver_controls: 'Family & Caregiver Controls',
  },

  'hi-Latn': {
    // Navigation tabs
    nav_talk: 'Baat karein',
    nav_medicine: 'Dawai',
    nav_family: 'Parivaar',
    nav_feed: 'Feed',
    nav_help: 'Madad',

    // App header
    app_title: 'Saathi',
    tagline: 'Your voice companion',
    who_is_talking: 'Kaun baat kar raha hai?',
    tap_your_name: 'Apni photo ya naam par tap karein',
    namaste: 'Namaste!',
    welcome_back: 'Welcome back!',

    // Landing / Onboarding page
    landing_hero_sub: 'Bolkar sab kuch karein — speak, don\'t type',
    landing_family_title: 'Parivaar ke liye',
    landing_family_sub: 'Family Account — Parents & Elders',
    landing_individual_title: 'Apne liye',
    landing_individual_sub: 'Individual Account',
    landing_already_account: 'Pehle se account hai?',
    landing_login_btn: 'Login karein →',
    landing_try_demo: 'Demo chalayein — Sharma Parivar',

    // Talk / Voice screen
    tap_and_speak: 'Tap and speak',
    tap_mic_sub: 'Mic dabayein aur bolein',
    mic_idle: 'Mic dabayein',
    mic_listening: 'Sun raha hoon...',
    mic_thinking: 'Soch raha hoon...',
    mic_speaking: 'Bol raha hoon...',
    browser_speech_mode: 'Browser Voice Mode active (No keys needed)',
    shortcut_medicine: 'Dawai (Medicine)',
    shortcut_medicine_sub: 'Reminders & Log',
    shortcut_family: 'Parivaar (Family)',
    shortcut_family_sub: 'Members & Roles',
    shortcut_help: 'Madad (Help)',
    shortcut_help_sub: 'Emergency Alert',
    you_said: 'Aapne kaha:',
    saathi_reply: 'Saathi:',

    // Medicine screen
    medicine_title: 'Dawai Reminders',
    medicine_schedule: 'Dawai Schedule',
    speak_to_add: 'Bolkar dawai lagayein',
    speak_to_add_example: '"BP ki goli 8 baje lagao"',
    daily_progress: 'Aaj ka schedule (Daily Progress)',
    taken_of: '{taken} of {total} le li',
    all_taken: 'Aaj ki saari dawaiyan le li hain! Bahut badhiya 🙏',
    time_badge: 'Time: {time} baje',
    i_took_it: 'I took it (Dawai le li)',
    taken: 'Taken (Le li ✓)',
    new_medicine: 'Nayi Dawai',
    close_form: 'Band karein',
    medicine_name_label: 'Dawai ka naam',
    medicine_name_placeholder: 'Jaise: BP ki goli',
    time_label: 'Time',
    save_medicine: 'Save Dawai',
    no_reminders: 'Koi reminder nahi hai',
    no_reminders_sub: 'Mic dabakar bolein ya "+" dabayein',

    // Family screen
    family_title: 'Parivaar (Family)',
    family_members_section: 'Parivaar ke members',
    invite_members_section: 'Parivaar ko invite karein',
    invite_sub: 'Code ya invite link share karein',
    invite_code_label: 'Invite Code',
    copy_link: 'Copy Link',
    copied: 'Copied ✓',
    share_whatsapp: 'WhatsApp par share karein',
    add_member_btn: '+ Naya member jodein',
    generate_code_btn: 'Invite Code banayein',
    role_grandparent: 'Dada/Dadi • Nana/Nani',
    role_parent: 'Mummy/Papa',
    role_child: 'Beta/Beti',
    role_other: 'Member',

    // Feed screen
    feed_title: 'Parivaar ka Feed',
    feed_sub: 'Messages, voice notes & updates',
    speak_to_family: 'Parivaar ko message bolein',
    type_message_placeholder: 'Parivaar ko message likhein...',
    send_btn: 'Send',
    no_messages: 'Abhi koi message nahi hai',
    no_messages_sub: 'Parivaar ko namaste bolein!',
    emergency_alert_badge: 'Emergency Alert',

    // Emergency / Help screen
    emergency_title: 'Emergency Madad (SOS)',
    emergency_guidance: 'Button ko 2 second dabaye rakhein • Family ko alert jayega',
    hold_sos: 'HOLD FOR SOS',
    holding: 'Dabaye rakhein...',
    emergency_sent_title: 'Alert bhej diya!',
    emergency_sent_sub: 'Aapki family ko alert mil gaya hai. Wo aapse contact kar rahe hain.',
    cancel_btn: 'Galti se khul gaya? Wapas jayein (Cancel)',
    go_home: 'Wapas jayein (Go Home)',

    // Profile screen & Settings
    profile_title: 'Meri Profile',
    profile_details: 'Profile Details',
    language_setting: 'Language (Bhasha)',
    language_setting_sub: 'Saathi aapse isi bhasha mein baat karega',
    text_size_title: 'Text Size',
    text_size_sub: 'Padhne ke liye font size chunein',
    size_normal: 'Aa (Normal)',
    size_large: 'Aa+ (Large)',
    size_xl: 'Aa++ (Extra Large)',
    contrast_title: 'High Contrast Mode',
    contrast_sub: 'Darker text aur sharp borders',
    switch_profile: 'Switch Profile',
    family_role_label: 'Family Role',
    manage_members: 'Members manage karein',
    logout: 'Log Out',
    caregiver_controls: 'Family & Caregiver Controls',
  },
};

export function getTranslation(lang: string = 'hi-IN', key: TranslationKey, params?: Record<string, string | number>): string {
  let langKey: string = lang;
  if (lang?.toLowerCase().startsWith('en')) {
    langKey = 'en-IN';
  } else if (lang === 'hi-Latn') {
    langKey = 'hi-Latn';
  } else if ((translations as any)[lang]) {
    langKey = lang;
  } else {
    langKey = 'hi-IN';
  }

  const dict = (translations as any)[langKey] || translations['hi-IN'];
  let str: string = dict[key] || translations['en-IN'][key] || translations['hi-IN'][key] || key;

  if (params) {
    Object.entries(params).forEach(([paramKey, val]) => {
      str = str.replace(new RegExp(`\\{${paramKey}\\}`, 'g'), String(val));
    });
  }

  return str;
}
