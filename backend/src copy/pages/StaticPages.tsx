import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, Mail, MapPin, Phone, ArrowRight, ShieldCheck, Layers, Sparkles } from 'lucide-react';
import { useToast } from '@/context/ToastContext';

export function AboutPage() {
  return (
    <div className="min-h-screen bg-[#F7F8FA] pt-28 pb-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="rounded-3xl bg-[#101820] text-white p-8 sm:p-12">
          <span className="text-xs font-bold uppercase tracking-wider text-[#F97316]">About AutoHub</span>
          <h1 className="mt-2 text-3xl sm:text-5xl font-extrabold tracking-tight">
            Find Your Perfect Drive.
          </h1>
          <p className="mt-4 text-base text-white/75 max-w-2xl leading-relaxed">
            AutoHub is an automotive technology marketplace built to bring clarity, structured vehicle specifications, and direct buyer-seller communication to pre-owned car transactions.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              title: 'Moderated Inventory',
              desc: 'Every newly submitted vehicle starts in a PENDING moderation queue so administrators inspect listing completeness and uploaded photographs before publishing.',
              icon: <ShieldCheck className="w-5 h-5 text-[#F97316]" />,
            },
            {
              title: 'Structured Comparisons',
              desc: 'Standardized specifications across fuel, gearbox, ownership, mileage, and pricing let buyers compare vehicles side-by-side without guesswork.',
              icon: <Layers className="w-5 h-5 text-[#F97316]" />,
            },
            {
              title: 'Data-Backed Estimates',
              desc: 'Our AI Price Estimator and Smart Recommendations query live marketplace records and depreciation curves, clearly marking calculated estimates.',
              icon: <Sparkles className="w-5 h-5 text-[#F97316]" />,
            },
          ].map((item) => (
            <div key={item.title} className="rounded-2xl border border-[#E5E7EB] bg-white p-6 space-y-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F7F8FA] border border-[#E5E7EB]">
                {item.icon}
              </div>
              <h2 className="text-lg font-extrabold text-[#101820]">{item.title}</h2>
              <p className="text-sm text-[#737373] leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-4">
          <Link to="/explore" className="inline-flex items-center gap-2 rounded-xl bg-[#F97316] px-6 py-3 text-sm font-bold text-white">
            <span>Explore Cars</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link to="/sell" className="inline-flex items-center gap-2 rounded-xl border border-[#E5E7EB] bg-white px-6 py-3 text-sm font-bold text-[#101820]">
            <span>Sell Your Car</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

export function FaqsPage() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const faqs = [
    {
      q: 'Why do new seller listings start in PENDING status?',
      a: 'All newly submitted listings enter PENDING moderation so administrators can verify that the uploaded photographs match the vehicle and specifications are complete before appearing in public search.',
    },
    {
      q: 'How does the AI Car Price Estimator work?',
      a: 'It combines comparable approved vehicles currently in AutoHub’s database with age, mileage, fuel, transmission, and ownership depreciation curves. Results are clearly labeled as estimates.',
    },
    {
      q: 'Can I edit or remove my car listing after submitting it?',
      a: 'Yes. From your User Dashboard under My Listings, you can edit details, mark a vehicle as Sold, archive it, or delete it permanently.',
    },
    {
      q: 'Does AutoHub physically inspect every vehicle?',
      a: 'No—AutoHub moderates listing data and photos online and facilitates direct enquiries between buyers and sellers. We recommend buyers inspect the vehicle and service records in person prior to purchase.',
    },
  ];

  return (
    <div className="min-h-screen bg-[#F7F8FA] pt-28 pb-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <span className="text-xs font-bold uppercase tracking-wider text-[#F97316]">Support</span>
        <h1 className="mt-1 text-3xl sm:text-4xl font-extrabold text-[#101820]">Frequently Asked Questions</h1>

        <div className="mt-8 space-y-3">
          {faqs.map((f, idx) => {
            const open = openIdx === idx;
            return (
              <div key={f.q} className="rounded-2xl border border-[#E5E7EB] bg-white overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenIdx(open ? null : idx)}
                  className="flex w-full items-center justify-between p-5 text-left font-bold text-[#101820]"
                >
                  <span>{f.q}</span>
                  <ChevronDown className={`w-5 h-5 text-[#737373] transition-transform ${open ? 'rotate-180' : ''}`} />
                </button>
                {open && <div className="px-5 pb-5 text-sm text-[#737373] leading-relaxed">{f.a}</div>}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function ContactPage() {
  const { showToast } = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    showToast('Thanks for reaching out! Our concierge team will respond shortly.', 'success');
    setName('');
    setEmail('');
    setMsg('');
  };

  return (
    <div className="min-h-screen bg-[#F7F8FA] pt-28 pb-20">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-4">
          <span className="text-xs font-bold uppercase tracking-wider text-[#F97316]">Concierge</span>
          <h1 className="text-3xl font-extrabold text-[#101820]">Contact AutoHub</h1>
          <p className="text-sm text-[#737373]">
            Questions about listing moderation, account access, or vehicle enquiries? Reach our support desk.
          </p>
          <div className="space-y-3 pt-4 text-sm text-[#101820]">
            <p className="flex items-center gap-2.5"><MapPin className="w-4 h-4 text-[#F97316]" /> Indiranagar 100 Feet Rd, Bengaluru</p>
            <p className="flex items-center gap-2.5"><Phone className="w-4 h-4 text-[#F97316]" /> +91 80 4120 9800</p>
            <p className="flex items-center gap-2.5"><Mail className="w-4 h-4 text-[#F97316]" /> concierge@autohub.in</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="rounded-2xl border border-[#E5E7EB] bg-white p-6 space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#101820] mb-1">Your Name</label>
            <input required value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] px-3.5 py-2.5 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#101820] mb-1">Email</label>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] px-3.5 py-2.5 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#101820] mb-1">Message</label>
            <textarea rows={4} required value={msg} onChange={(e) => setMsg(e.target.value)} className="w-full rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] px-3.5 py-2.5 text-sm" />
          </div>
          <button type="submit" className="w-full rounded-xl bg-[#F97316] py-3 text-sm font-bold text-white hover:bg-[#EA580C]">
            Send Message
          </button>
        </form>
      </div>
    </div>
  );
}

export function LegalPage({ title }: { title: string }) {
  return (
    <div className="min-h-screen bg-[#F7F8FA] pt-28 pb-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 rounded-2xl border border-[#E5E7EB] bg-white p-8 space-y-4">
        <h1 className="text-3xl font-extrabold text-[#101820]">{title}</h1>
        <p className="text-sm text-[#737373] leading-relaxed">
          AutoHub operates an online vehicle listing and discovery marketplace. Seller accounts are responsible for the accuracy of vehicle details, ownership documents, and uploaded photographs.
        </p>
        <p className="text-sm text-[#737373] leading-relaxed">
          Authentication sessions use secure HTTP-only cookies. Personal contact information shared in enquiries is delivered exclusively to the corresponding listing seller to facilitate direct vehicle communication.
        </p>
      </div>
    </div>
  );
}

