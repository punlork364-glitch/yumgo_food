import React from 'react';
import { ShoppingBag, Search, UtensilsCrossed, Facebook, Instagram, Dribbble, Twitter, User } from 'lucide-react';
import { UserProfile } from '../types';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  cartCount: number;
  onOpenCart: () => void;
  onOpenSearch: () => void;
  onOpenAuth: () => void;
  user: UserProfile | null;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  cartCount,
  onOpenCart,
  onOpenSearch,
  onOpenAuth,
  user,
}) => {
  const navItems = [
    { id: 'home', label: 'HOME' },
    { id: 'services', label: 'SERVICES' },
    { id: 'campaigns', label: 'CAMPAIGNS' },
    { id: 'menu', label: 'MENU' },
  ];

  return (
    <header className="sticky top-0 z-40 w-full bg-[#111111] text-white shadow-lg">
      {/* Top Bar with Social Icons */}
      <div className="border-b border-zinc-800/80 px-4 py-1.5">
        <div className="max-w-7xl 3xl:max-w-[1800px] mx-auto flex items-center justify-between text-xs text-zinc-400">
          <div className="flex items-center space-x-4">
            <a href="#facebook" onClick={(e) => e.preventDefault()} aria-label="Facebook" className="hover:text-white transition-colors p-1">
              <Facebook size={14} />
            </a>
            <a href="#instagram" onClick={(e) => e.preventDefault()} aria-label="Instagram" className="hover:text-white transition-colors p-1">
              <Instagram size={14} />
            </a>
            <a href="#dribbble" onClick={(e) => e.preventDefault()} aria-label="Dribbble" className="hover:text-white transition-colors p-1">
              <Dribbble size={14} />
            </a>
            <a href="#twitter" onClick={(e) => e.preventDefault()} aria-label="Twitter" className="hover:text-white transition-colors p-1">
              <Twitter size={14} />
            </a>
          </div>
          <div className="hidden sm:flex items-center space-x-4 text-[11px] tracking-wider uppercase text-zinc-400">
            <span>📞 Fast Order: +1 (800) YUM-FOOD</span>
            <span>📍 124 Fresh Street, Gourmet City</span>
          </div>
        </div>
      </div>

      {/* Main Navigation Header */}
      <div className="max-w-7xl 3xl:max-w-[1800px] mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between">
        {/* Brand Logo */}
        <button
          onClick={() => setActiveTab('menu')}
          className="flex items-center space-x-2 text-left group cursor-pointer focus:outline-none min-h-[44px]"
        >
          <div className="w-9 h-9 rounded-full bg-[#B91C1C] flex items-center justify-center text-white shadow-md group-hover:scale-105 transition-transform">
            <UtensilsCrossed size={20} />
          </div>
          <span className="text-2xl font-bold font-script tracking-wide text-white group-hover:text-red-400 transition-colors">
            YumGo
          </span>
        </button>

        {/* Center Nav Links */}
        <nav className="hidden md:flex items-center space-x-8">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`text-xs font-semibold tracking-widest transition-colors cursor-pointer relative py-2 min-h-[44px] flex items-center ${
                  isActive
                    ? 'text-white'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute bottom-1 left-0 right-0 h-0.5 bg-[#B91C1C] rounded-full" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center space-x-2 sm:space-x-3">
          {/* Search Button */}
          <button
            onClick={onOpenSearch}
            aria-label="Search"
            className="w-11 h-11 flex items-center justify-center text-zinc-300 hover:text-white hover:bg-zinc-800 rounded-full transition-colors cursor-pointer"
          >
            <Search size={20} />
          </button>

          {/* Cart Button with Count Badge */}
          <button
            onClick={onOpenCart}
            aria-label="Cart"
            className="w-11 h-11 flex items-center justify-center text-zinc-300 hover:text-white hover:bg-zinc-800 rounded-full transition-colors relative cursor-pointer"
          >
            <ShoppingBag size={21} />
            {cartCount > 0 && (
              <span className="absolute top-0 right-0 bg-[#B91C1C] text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center border-2 border-[#111111]">
                {cartCount}
              </span>
            )}
          </button>

          {/* Login / Profile Button */}
          <button
            onClick={onOpenAuth}
            className="bg-[#B91C1C] hover:bg-[#991B1B] text-white px-4 sm:px-5 min-h-[44px] rounded-xl text-xs font-semibold tracking-wider uppercase transition-all shadow-md active:scale-95 flex items-center space-x-1.5 cursor-pointer"
          >
            <User size={15} />
            <span>{user ? user.name.split(' ')[0] : 'LOGIN'}</span>
          </button>
        </div>
      </div>

      {/* Mobile Nav Menu Sub-Bar */}
      <div className="flex md:hidden border-t border-zinc-800 overflow-x-auto px-4 py-2 space-x-6 scrollbar-none">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`text-xs font-semibold tracking-wider whitespace-nowrap min-h-[40px] flex items-center ${
              activeTab === item.id ? 'text-[#B91C1C] border-b-2 border-[#B91C1C]' : 'text-zinc-400'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>
    </header>
  );
};
