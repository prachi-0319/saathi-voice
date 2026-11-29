'use client';
// src/app/(app)/faq/page.tsx — Frequently Asked Questions & Help
import { useRouter } from 'next/navigation';
import { AppShell } from '@/components/layout/AppShell';
import { HelpCircle, ChevronDown, Mic, Pill, Users, AlertCircle, ShieldCheck } from 'lucide-react';

const faqs = [
  {
    q: 'माइक से बात कैसे करें? (How to use voice)',
    icon: Mic,
    a: 'स्क्रीन के बीच में बड़ा गोल माइक बटन दबाएं। जब वह गुलाबी रंग में चमके, तब आराम से बोलें। बोलना पूरा होने पर दोबारा माइक दबाएं या कुछ पल रुकें। साथी तुरंत आपको जवाब देगा।',
  },
  {
    q: 'दवाई की रिमाइंडर कैसे लगाएं? (Medicine Reminders)',
    icon: Pill,
    a: 'माइक दबाकर बोलें: "मेरी बीपी की दवाई 8 बजे लगाओ" या दवाई स्क्रीन पर जाकर ऊपर वाले "+" बटन से भी समय और नाम लिखकर दवाई जोड़ सकते हैं। समय होने पर साथी याद दिलाएगा।',
  },
  {
    q: 'इमरजेंसी / SOS बटन कैसे काम करता है? (SOS Alert)',
    icon: AlertCircle,
    a: 'मदद स्क्रीन पर जाकर लाल बटन को 2 सेकंड तक दबाए रखें। इससे परिवार के सभी सदस्यों के फोन और परिवार फ़ीड में तुरंत इमरजेंसी सूचना पहुँच जाती है।',
  },
  {
    q: 'परिवार के नए सदस्य कैसे जोड़ें? (Family Invites)',
    icon: Users,
    a: 'परिवार स्क्रीन पर "Invite Family Members" पर टैप करें। 6 अक्षरों का कोड या WhatsApp लिंक अपने परिवार को भेजें। वे अपने फ़ोन से तुरंत परिवार से जुड़ सकते हैं।',
  },
  {
    q: 'क्या बिना इंटरनेट या बिना API Key के चलेगा? (Keyless Mode)',
    icon: ShieldCheck,
    a: 'हाँ! यदि Sarvam AI की चाबी मौजूद न हो, तब भी साथी आपके ब्राउज़र (Chrome) की अंतर्निहित स्पीच तकनीक से बिना रुके पूरी तरह काम करता है। डेमो कभी रुकता नहीं।',
  },
];

export default function FAQPage() {
  const router = useRouter();

  return (
    <AppShell onBack={() => router.push('/home')} title="मदद और सवाल (FAQ)" accent="accent-sage">
      <div className="space-y-4 pb-12">
        <div className="s-card p-5 text-center">
          <div className="w-12 h-12 rounded-full bg-[#F0FDF4] text-[#16A34A] flex items-center justify-center mx-auto mb-2 shadow-sm">
            <HelpCircle size={24} />
          </div>
          <h2 className="font-display font-bold text-xl text-[#2B2A33]">
            अक्सर पूछे जाने वाले सवाल
          </h2>
          <p className="text-xs text-[#6B6880] mt-1">
            Frequently Asked Questions &amp; Help
          </p>
        </div>

        {/* FAQ Accordion List */}
        <div className="s-card p-4 space-y-1">
          {faqs.map((faq, i) => {
            const Icon = faq.icon;
            return (
              <details key={i} className="faq-item group">
                <summary className="flex items-center justify-between py-3.5 px-2 cursor-pointer select-none rounded-xl hover:bg-gray-50/80 transition-colors">
                  <div className="flex items-center gap-2.5 text-left pr-2">
                    <div className="w-8 h-8 rounded-full bg-purple-50 text-[#7C3AED] flex items-center justify-center flex-shrink-0">
                      <Icon size={16} />
                    </div>
                    <span className="font-display font-bold text-sm text-[#2B2A33]">
                      {faq.q}
                    </span>
                  </div>
                  <ChevronDown size={18} className="faq-chevron text-[#6B6880]" />
                </summary>
                <div className="faq-body px-3 pb-3 pt-1 text-xs text-[#6B6880] leading-relaxed">
                  {faq.a}
                </div>
              </details>
            );
          })}
        </div>

        {/* Contact Note */}
        <div className="s-surface-lavender p-4 rounded-2xl text-center">
          <p className="text-xs font-semibold text-[#4C1D95]">
            कुछ और पूछना चाहते हैं? अपने परिवार के सदस्य से संपर्क करें या होम स्क्रीन से माइक पर बोलकर पूछें।
          </p>
        </div>
      </div>
    </AppShell>
  );
}
