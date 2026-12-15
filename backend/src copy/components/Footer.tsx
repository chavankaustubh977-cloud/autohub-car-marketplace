import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, ArrowUpRight } from 'lucide-react';
import { AutoHubLogo } from './BrandLogo';

export function Footer() {
  return (
    <footer className="bg-[#101820] text-white border-t border-white/10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-4">
            <AutoHubLogo light />
            <p className="text-sm text-white/70 leading-relaxed max-w-sm">
              Find Your Perfect Drive. AutoHub connects discerning car buyers and direct sellers through structured vehicle specifications, moderated listings, and data-backed market tools.
            </p>
            <div className="flex items-center gap-3 pt-1">
              {[
                { label: 'Instagram', href: 'https://instagram.com' },
                { label: 'X / Twitter', href: 'https://x.com' },
                { label: 'LinkedIn', href: 'https://linkedin.com' },
                { label: 'YouTube', href: 'https://youtube.com' },
              ].map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-white/80 hover:bg-[#F97316] hover:border-[#F97316] hover:text-white transition-colors"
                >
                  <span>{s.label}</span>
                  <ArrowUpRight className="w-3 h-3" />
                </a>
              ))}
            </div>
          </div>

          {/* Marketplace */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white/50">Marketplace</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/explore" className="text-white/80 hover:text-[#F97316] transition-colors">
                  Browse Cars
                </Link>
              </li>
              <li>
                <Link to="/sell" className="text-white/80 hover:text-[#F97316] transition-colors">
                  Sell Your Car
                </Link>
              </li>
              <li>
                <Link to="/compare" className="text-white/80 hover:text-[#F97316] transition-colors">
                  Compare Cars
                </Link>
              </li>
              <li>
                <Link to="/wishlist" className="text-white/80 hover:text-[#F97316] transition-colors">
                  Wishlist
                </Link>
              </li>
            </ul>
          </div>

          {/* Company & Support */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white/50">Company & Legal</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/about" className="text-white/80 hover:text-[#F97316] transition-colors">
                  About AutoHub
                </Link>
              </li>
              <li>
                <Link to="/faqs" className="text-white/80 hover:text-[#F97316] transition-colors">
                  FAQs
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-white/80 hover:text-[#F97316] transition-colors">
                  Contact
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="text-white/80 hover:text-[#F97316] transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="text-white/80 hover:text-[#F97316] transition-colors">
                  Terms and Conditions
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white/50">Concierge</h4>
            <ul className="space-y-2.5 text-sm text-white/75">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#F97316] shrink-0 mt-0.5" />
                <span>Indiranagar 100 Feet Rd, Bengaluru 560038</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#F97316] shrink-0" />
                <span>+91 80 4120 9800</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#F97316] shrink-0" />
                <span>concierge@autohub.in</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/50">
          <p>© {new Date().getFullYear()} AutoHub Automotive Technologies Pvt. Ltd. All rights reserved.</p>
          <p>AutoHub — Find Your Perfect Drive.</p>
        </div>
      </div>
    </footer>
  );
}

