import React from 'react';
import { UtensilsCrossed, Facebook, Instagram, Dribbble, Twitter } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#111111] text-zinc-400 text-xs pt-12 pb-8 border-t border-zinc-800">
      <div className="max-w-7xl 3xl:max-w-[1800px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-10">
        <div className="space-y-3">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-full bg-[#B91C1C] flex items-center justify-center text-white">
              <UtensilsCrossed size={18} />
            </div>
            <span className="text-2xl font-bold font-script text-white">
              YumGo
            </span>
          </div>
          <p className="text-zinc-500 leading-relaxed text-xs">
            Bringing freshly prepared breakfast items, artisanal bakery treats, and cold-pressed juices to your breakfast table.
          </p>
          <div className="flex items-center space-x-3 pt-2 text-zinc-400">
            <a href="#facebook" onClick={(e) => e.preventDefault()} aria-label="Facebook" className="hover:text-white transition-colors p-2 min-w-[44px] min-h-[44px] flex items-center justify-center">
              <Facebook size={16} />
            </a>
            <a href="#instagram" onClick={(e) => e.preventDefault()} aria-label="Instagram" className="hover:text-white transition-colors p-2 min-w-[44px] min-h-[44px] flex items-center justify-center">
              <Instagram size={16} />
            </a>
            <a href="#dribbble" onClick={(e) => e.preventDefault()} aria-label="Dribbble" className="hover:text-white transition-colors p-2 min-w-[44px] min-h-[44px] flex items-center justify-center">
              <Dribbble size={16} />
            </a>
            <a href="#twitter" onClick={(e) => e.preventDefault()} aria-label="Twitter" className="hover:text-white transition-colors p-2 min-w-[44px] min-h-[44px] flex items-center justify-center">
              <Twitter size={16} />
            </a>
          </div>
        </div>

        <div>
          <h4 className="font-bold text-white uppercase tracking-wider text-xs mb-3">Quick Navigation</h4>
          <ul className="space-y-2 text-zinc-400">
            <li><a href="#breakfast" className="hover:text-white transition-colors inline-block py-1">Breakfast Specials</a></li>
            <li><a href="#lunch" className="hover:text-white transition-colors inline-block py-1">Artisan Sandwiches</a></li>
            <li><a href="#coffee" className="hover:text-white transition-colors inline-block py-1">Espresso & Drinks</a></li>
            <li><a href="#desserts" className="hover:text-white transition-colors inline-block py-1">Fresh Bakery</a></li>
          </ul>
        </div>

        <div>
          <h4 className="font-bold text-white uppercase tracking-wider text-xs mb-3">Customer Support</h4>
          <ul className="space-y-2 text-zinc-400">
            <li><a href="#help" className="hover:text-white transition-colors inline-block py-1">Help Center & FAQ</a></li>
            <li><a href="#delivery" className="hover:text-white transition-colors inline-block py-1">Delivery Zones & Fees</a></li>
            <li><a href="#allergen" className="hover:text-white transition-colors inline-block py-1">Allergen Information</a></li>
            <li><a href="#contact" className="hover:text-white transition-colors inline-block py-1">Contact Kitchen</a></li>
          </ul>
        </div>

        <div className="space-y-3">
          <h4 className="font-bold text-white uppercase tracking-wider text-xs mb-1">Morning Newsletter</h4>
          <p className="text-zinc-500 text-xs">Subscribe to get 15% off coupon codes and weekend specials.</p>
          <div className="flex items-center">
            <input
              type="email"
              placeholder="Your email..."
              className="bg-zinc-900 border border-zinc-800 rounded-l-xl text-xs px-3 min-h-[44px] text-white outline-none w-full"
            />
            <button className="bg-[#B91C1C] hover:bg-[#991B1B] text-white px-4 min-h-[44px] rounded-r-xl font-bold text-xs shrink-0 cursor-pointer">
              Join
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl 3xl:max-w-[1800px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 border-t border-zinc-800/80 flex flex-col sm:flex-row items-center justify-between text-zinc-500 text-[11px] gap-2">
        <p>© 2026 YumGo Food Delivery. All rights reserved.</p>
        <div className="flex space-x-4">
          <a href="#privacy" className="hover:text-zinc-300 py-1">Privacy Policy</a>
          <a href="#terms" className="hover:text-zinc-300 py-1">Terms of Service</a>
        </div>
      </div>
    </footer>
  );
};
