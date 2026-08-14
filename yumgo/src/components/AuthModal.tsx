import React, { useState } from 'react';
import logo from '../assets/logo.png';
import { X, User, Mail, Phone, MapPin, CheckCircle } from 'lucide-react';
import { UserProfile } from '../types';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserProfile | null;
  onSaveUser: (user: UserProfile) => void;
  onLogout: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  user,
  onSaveUser,
  onLogout,
}) => {
  if (!isOpen) return null;

  const [name, setName] = useState(user?.name || 'Alex Morgan');
  const [email, setEmail] = useState(user?.email || 'alex@example.com');
  const [phone, setPhone] = useState(user?.phone || '+1 (555) 234-5678');
  const [address, setAddress] = useState(user?.address || '124 Fresh Street, Gourmet City');
  const [isSavedToast, setIsSavedToast] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveUser({
      name,
      email,
      phone,
      address,
      savedFavorites: user?.savedFavorites || [],
    });
    setIsSavedToast(true);
    setTimeout(() => {
      setIsSavedToast(false);
      onClose();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
      <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border border-zinc-100 relative">
        {/* Logo */}
        <img src={logo} alt="YumGo logo" className="mx-auto mt-6 mb-2 w-16 h-16" />
        {/* Header */}
        <div className="bg-[#111111] text-white p-6 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-full bg-[#B91C1C] flex items-center justify-center font-bold text-lg">
              {name.charAt(0)}
            </div>
            <div>
              <h3 className="font-bold text-base">{user ? 'My YumGo Profile' : 'Welcome Back'}</h3>
              <p className="text-xs text-zinc-400">Manage your address & contact details</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-zinc-400 hover:text-white hover:bg-zinc-800"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {isSavedToast && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs p-3 rounded-xl flex items-center space-x-2 animate-fade-in">
              <CheckCircle size={16} className="text-emerald-600" />
              <span>Profile updated successfully!</span>
            </div>
          )}

          <div className="space-y-1">
            <label className="text-xs font-bold uppercase tracking-wider text-zinc-400">Full Name</label>
            <div className="relative">
              <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full text-xs pl-9 pr-3 py-2.5 rounded-xl border border-zinc-200 focus:ring-2 focus:ring-[#B91C1C] outline-none"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold uppercase tracking-wider text-zinc-400">Email Address</label>
            <div className="relative">
              <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full text-xs pl-9 pr-3 py-2.5 rounded-xl border border-zinc-200 focus:ring-2 focus:ring-[#B91C1C] outline-none"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold uppercase tracking-wider text-zinc-400">Phone Number</label>
            <div className="relative">
              <Phone size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
              <input
                type="text"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full text-xs pl-9 pr-3 py-2.5 rounded-xl border border-zinc-200 focus:ring-2 focus:ring-[#B91C1C] outline-none"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold uppercase tracking-wider text-zinc-400">Default Delivery Address</label>
            <div className="relative">
              <MapPin size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full text-xs pl-9 pr-3 py-2.5 rounded-xl border border-zinc-200 focus:ring-2 focus:ring-[#B91C1C] outline-none"
              />
            </div>
          </div>

          <div className="pt-2 flex items-center gap-3">
            <button
              type="submit"
              className="flex-1 bg-[#B91C1C] hover:bg-[#991B1B] text-white py-2.5 rounded-xl text-xs font-bold shadow-md transition-all cursor-pointer"
            >
              Save Profile
            </button>
            {user && (
              <button
                type="button"
                onClick={onLogout}
                className="px-4 py-2.5 rounded-xl text-xs font-semibold text-zinc-500 hover:text-red-600 hover:bg-zinc-100 border border-zinc-200 cursor-pointer"
              >
                Sign Out
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};
