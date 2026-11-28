'use client';

import React, { useState, useEffect } from 'react';
import {
  Lock,
  UserPlus,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Share2,
  Trash2,
  Check,
  Copy,
  X,
  Phone,
  Mail,
  Zap,
} from 'lucide-react';
import { Crush } from '@/lib/db';

interface HomeTabProps {
  onGoToDiscover: () => void;
}

export const HomeTab: React.FC<HomeTabProps> = ({ onGoToDiscover }) => {
  const [crushes, setCrushes] = useState<Crush[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isExtraSlotsOpen, setIsExtraSlotsOpen] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [crushName, setCrushName] = useState('');
  const [crushContact, setCrushContact] = useState('');
  const [contactType, setContactType] = useState<'phone' | 'email'>('phone');
  const [countryCode, setCountryCode] = useState('+91');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const TOTAL_SLOTS = 3;

  const loadCrushes = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/crush', { cache: 'no-store' });
      const data = await res.json();
      if (data.success) {
        setCrushes(data.crushes || []);
      }
    } catch (err) {
      console.error('Failed to load crushes:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCrushes();
  }, []);

  const handleAddCrush = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!crushContact.trim()) return;

    try {
      setIsSubmitting(true);
      const formattedContact =
        contactType === 'phone' && !crushContact.startsWith('+')
          ? `${countryCode} ${crushContact.trim()}`
          : crushContact.trim();

      const res = await fetch('/api/crush', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: crushName.trim() || 'Secret Crush',
          contact: formattedContact,
          type: contactType,
        }),
      });

      const data = await res.json();
      if (data.success && data.crush) {
        setCrushes((prev) => [...prev, data.crush]);
        setCrushName('');
        setCrushContact('');
        setIsAddModalOpen(false);
      }
    } catch (err) {
      console.error('Failed to add crush:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRemoveCrush = async (id: string) => {
    try {
      await fetch(`/api/crush?id=${id}`, { method: 'DELETE' });
      setCrushes((prev) => prev.filter((c) => c.id !== id));
    } catch (err) {
      console.error('Failed to remove crush:', err);
    }
  };

  const handleCopyInvite = (id: string, name: string) => {
    const inviteUrl = `https://app.getcoy.com/invite?ref=${id.slice(0, 8)}`;
    navigator.clipboard.writeText(
      `Hey! Someone you know secretly added you as their crush on Coy. Add your crushes double-blind: ${inviteUrl}`
    );
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  const maskContact = (contact: string) => {
    if (contact.includes('@')) {
      const parts = contact.split('@');
      const user = parts[0];
      const visible = user.slice(0, 2);
      return `${visible}${'•'.repeat(Math.max(3, user.length - 2))}@${parts[1]}`;
    }
    const clean = contact.replace(/\s+/g, '');
    const prefix = clean.slice(0, 5);
    return `${prefix} •••••`;
  };

  const slotsAvailable = Math.max(0, TOTAL_SLOTS - crushes.length);

  return (
    <div className="w-full max-w-md mx-auto flex-1 flex flex-col px-4 py-2 text-left pb-8 overflow-y-auto">
      <div className="mb-5">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-semibold mb-2">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Double-Blind Encryption</span>
        </div>
        <h1 className="text-2xl font-black text-white tracking-tight">
          Who's on your mind?
        </h1>
        <p className="text-xs text-slate-400 mt-1 leading-relaxed">
          Add up to {TOTAL_SLOTS} people you know in real life. No one ever knows unless they also add you back.
        </p>

        <div className="flex items-center justify-between mt-3 px-3 py-2 rounded-xl bg-slate-900/90 border border-slate-800">
          <span className="text-xs font-medium text-slate-300">Crush Slots Used</span>
          <span className="text-xs font-bold text-rose-400">
            {crushes.length} / {TOTAL_SLOTS} filled
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-3 mb-6">
        {crushes.map((crush, index) => (
          <div
            key={crush.id}
            className="p-4 rounded-2xl bg-gradient-to-r from-slate-900 to-slate-900/90 border border-slate-800 flex flex-col gap-2.5 shadow-md relative overflow-hidden group"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-rose-500/20 border border-rose-500/30 flex items-center justify-center text-rose-400 font-bold">
                  {crush.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <div className="text-sm font-bold text-white flex items-center gap-1.5">
                    <span>{crush.name}</span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">
                      Slot #{index + 1}
                    </span>
                  </div>
                  <div className="text-xs text-slate-400 font-mono mt-0.5">
                    {maskContact(crush.contact)}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleRemoveCrush(crush.id)}
                className="p-2 text-slate-500 hover:text-rose-400 rounded-lg hover:bg-slate-800 transition-colors"
                title="Remove crush"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-800/80 text-[11px]">
              <span className="text-emerald-400 font-medium flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Anonymous notification sent
              </span>

              <button
                type="button"
                onClick={() => handleCopyInvite(crush.id, crush.name)}
                className="flex items-center gap-1 text-rose-400 hover:text-rose-300 font-semibold"
              >
                {copiedId === crush.id ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-400">Link Copied!</span>
                  </>
                ) : (
                  <>
                    <Share2 className="w-3.5 h-3.5" />
                    <span>Send Invite</span>
                  </>
                )}
              </button>
            </div>
          </div>
        ))}

        {Array.from({ length: slotsAvailable }).map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            className="p-4 rounded-2xl bg-slate-900/40 hover:bg-slate-900/80 border-2 border-dashed border-slate-700 hover:border-rose-500/50 flex items-center justify-between transition-all duration-200 cursor-pointer group text-left"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-slate-800 group-hover:bg-rose-500/20 text-slate-400 group-hover:text-rose-400 flex items-center justify-center transition-colors">
                <UserPlus className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-semibold text-slate-200 group-hover:text-white">
                  Add Secret Crush #{crushes.length + i + 1}
                </div>
                <div className="text-xs text-slate-500">
                  Enter mobile number or email address
                </div>
              </div>
            </div>
            <span className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-slate-800 group-hover:bg-rose-500 group-hover:text-white text-slate-300 transition-all">
              + Add
            </span>
          </button>
        ))}

        {slotsAvailable === 0 && (
          <button
            type="button"
            onClick={() => setIsExtraSlotsOpen(true)}
            className="p-3.5 rounded-2xl bg-gradient-to-r from-purple-950/40 to-slate-900 border border-purple-500/30 flex items-center justify-between text-left hover:border-purple-500/60 transition-all"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-purple-500/20 text-purple-400 flex items-center justify-center">
                <Zap className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-white">All 3 Slots Filled</div>
                <div className="text-[11px] text-purple-300">Unlock Extra Crush Slots</div>
              </div>
            </div>
            <span className="text-xs font-semibold text-purple-400 hover:text-purple-300">
              View Options →
            </span>
          </button>
        )}
      </div>

      <div className="mt-auto p-4 rounded-2xl bg-gradient-to-br from-rose-950/40 via-slate-900 to-slate-900 border border-rose-500/30 shadow-lg">
        <div className="flex items-center gap-2 text-rose-400 font-bold text-xs uppercase tracking-wider mb-1">
          <Sparkles className="w-4 h-4" />
          <span>New Experience</span>
        </div>
        <h3 className="text-sm font-bold text-white mb-1">
          Meet people on Campus with Discover
        </h3>
        <p className="text-xs text-slate-300 mb-3 leading-relaxed">
          Browse students, swipe discreetly, and get matched double-blind!
        </p>
        <button
          type="button"
          onClick={onGoToDiscover}
          className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-md shadow-rose-500/20 cursor-pointer"
        >
          <span>Open Discover Tab</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
          <div className="relative w-full max-w-sm rounded-3xl bg-slate-900 border border-slate-700/80 p-6 text-left shadow-2xl">
            <button
              onClick={() => setIsAddModalOpen(false)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-full bg-slate-800"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-10 h-10 rounded-2xl bg-rose-500/20 border border-rose-500/30 text-rose-400 flex items-center justify-center mb-3">
              <UserPlus className="w-5 h-5" />
            </div>

            <h3 className="text-lg font-bold text-white mb-1">Add a Secret Crush</h3>
            <p className="text-xs text-slate-400 mb-4 leading-relaxed">
              We send them an anonymous heads-up via WhatsApp/SMS. Neither of you learns who it is unless both add each other.
            </p>

            <form onSubmit={handleAddCrush} className="flex flex-col gap-3">
              <div>
                <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                  Their Name / Nickname
                </label>
                <input
                  type="text"
                  value={crushName}
                  onChange={(e) => setCrushName(e.target.value)}
                  placeholder="e.g. Tara (Psych batch)"
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-rose-500"
                  required
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[11px] font-semibold text-slate-300">
                    Contact Method
                  </label>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setContactType('phone')}
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-lg transition-colors ${
                        contactType === 'phone'
                          ? 'bg-rose-500 text-white'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      Phone
                    </button>
                    <button
                      type="button"
                      onClick={() => setContactType('email')}
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-lg transition-colors ${
                        contactType === 'email'
                          ? 'bg-rose-500 text-white'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      Email
                    </button>
                  </div>
                </div>

                {contactType === 'phone' ? (
                  <div className="flex gap-2">
                    <select
                      value={countryCode}
                      onChange={(e) => setCountryCode(e.target.value)}
                      className="bg-slate-800 border border-slate-700 rounded-xl px-2.5 py-2 text-xs text-white focus:outline-none focus:border-rose-500"
                    >
                      <option value="+91">+91 (IN)</option>
                      <option value="+1">+1 (US)</option>
                      <option value="+44">+44 (UK)</option>
                      <option value="+971">+971 (AE)</option>
                    </select>
                    <input
                      type="tel"
                      value={crushContact}
                      onChange={(e) => setCrushContact(e.target.value)}
                      placeholder="98765 43210"
                      className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-rose-500"
                      required
                    />
                  </div>
                ) : (
                  <input
                    type="email"
                    value={crushContact}
                    onChange={(e) => setCrushContact(e.target.value)}
                    placeholder="crush@campus.edu"
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-rose-500"
                    required
                  />
                )}
              </div>

              <div className="p-2.5 rounded-xl bg-slate-800/60 border border-slate-700/60 text-[11px] text-slate-400 flex items-center gap-2 mt-1">
                <Lock className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                <span>Encrypted & completely double-blind.</span>
              </div>

              <div className="flex gap-2.5 mt-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="flex-1 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold hover:bg-slate-700 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-rose-500 to-pink-500 text-white text-xs font-semibold hover:from-rose-600 transition-all shadow-md shadow-rose-500/20 disabled:opacity-50"
                >
                  {isSubmitting ? 'Adding...' : 'Add Secretly'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isExtraSlotsOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
          <div className="relative w-full max-w-sm rounded-3xl bg-slate-900 border border-purple-500/40 p-6 text-center shadow-2xl">
            <button
              onClick={() => setIsExtraSlotsOpen(false)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-full bg-slate-800"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-2xl bg-purple-500/20 border border-purple-500/30 text-purple-400 flex items-center justify-center mx-auto mb-3">
              <Zap className="w-6 h-6" />
            </div>

            <h3 className="text-xl font-bold text-white mb-1">Get Extra Crush Slots</h3>
            <p className="text-xs text-slate-300 mb-5 leading-relaxed">
              Coy gives 3 free slots. You can unlock additional slots to nominate more people from your campus!
            </p>

            <div className="flex flex-col gap-2.5 mb-5 text-left">
              <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700 flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-white">+3 Extra Slots</div>
                  <div className="text-[10px] text-slate-400">One-time pass for this season</div>
                </div>
                <span className="text-xs font-bold text-purple-400">₹199 / $2.99</span>
              </div>

              <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700 flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-white">Refer 2 Friends</div>
                  <div className="text-[10px] text-slate-400">Unlock 1 free permanent slot</div>
                </div>
                <span className="text-xs font-bold text-emerald-400">FREE</span>
              </div>
            </div>

            <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-[11px] mb-4">
              Assignment Note: Extra slots demo view only — no payment required!
            </div>

            <button
              onClick={() => setIsExtraSlotsOpen(false)}
              className="w-full py-2.5 rounded-xl bg-slate-800 text-slate-200 text-xs font-semibold hover:bg-slate-700 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
