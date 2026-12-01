'use client';

import React, { useState, useEffect } from 'react';
import {
  Lock,
  Plus,
  Share2,
  Trash2,
  Check,
  X,
  Zap,
} from 'lucide-react';
import { Crush } from '@/lib/db';

interface HomeTabProps {
  onGoToDiscover: () => void;
}

export const HomeTab: React.FC<HomeTabProps> = () => {
  const [crushes, setCrushes] = useState<Crush[]>([]);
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
      const res = await fetch('/api/crush', { cache: 'no-store' });
      const data = await res.json();
      if (data.success) {
        setCrushes(data.crushes || []);
      }
    } catch (err) {
      console.error('Failed to load crushes:', err);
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

  const handleCopyInvite = (id: string) => {
    const inviteUrl = `https://app.getcoy.com/invite?ref=${id.slice(0, 8)}`;
    navigator.clipboard.writeText(
      `Someone you know secretly added you on Coy: ${inviteUrl}`
    );
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2200);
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
    <div className="w-full flex-1 flex flex-col px-5 py-2 text-left overflow-y-auto">
      <div className="mb-5">
        <div className="flex items-baseline justify-between">
          <h1 className="text-[22px] font-bold text-[#181615] tracking-tight">
            Your crushes
          </h1>
          <span className="text-xs font-semibold text-[#78726b]">
            {crushes.length} of {TOTAL_SLOTS}
          </span>
        </div>
        <p className="text-xs text-[#6f6a64] mt-1 leading-relaxed">
          Add up to {TOTAL_SLOTS} people you know. They will only find out if they add you back.
        </p>
      </div>

      <div className="flex flex-col gap-3">
        {crushes.map((crush) => (
          <div
            key={crush.id}
            className="p-4 rounded-[22px] bg-white border border-[#eae3db] shadow-sm flex flex-col gap-3 animate-pop-in"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-[#fff1f3] text-[#ff385c] font-bold text-sm flex items-center justify-center">
                  {crush.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <div className="text-sm font-bold text-[#181615]">
                    {crush.name}
                  </div>
                  <div className="text-xs text-[#78726b] font-mono mt-0.5">
                    {maskContact(crush.contact)}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleRemoveCrush(crush.id)}
                className="p-2 text-[#a39c93] hover:text-[#ff385c] rounded-full hover:bg-[#faf7f5] transition-colors cursor-pointer"
                title="Remove crush"
                aria-label="Remove crush"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center justify-between pt-2.5 border-t border-[#f3ede6] text-[11px]">
              <span className="text-emerald-600 font-medium flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                Waiting for match
              </span>

              <button
                type="button"
                onClick={() => handleCopyInvite(crush.id)}
                className="flex items-center gap-1 text-[#ff385c] hover:text-[#e02648] font-semibold cursor-pointer"
              >
                {copiedId === crush.id ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-emerald-600">Copied</span>
                  </>
                ) : (
                  <>
                    <Share2 className="w-3.5 h-3.5" />
                    <span>Invite link</span>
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
            className="p-4 rounded-[22px] bg-white/60 hover:bg-white border border-dashed border-[#d9d0c5] hover:border-[#ff385c]/60 flex items-center justify-between transition-all duration-200 cursor-pointer group text-left active:scale-[0.99]"
          >
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-full bg-[#f4efe9] group-hover:bg-[#fff1f3] text-[#78726b] group-hover:text-[#ff385c] flex items-center justify-center transition-colors">
                <Plus className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-semibold text-[#181615]">
                  Add someone
                </div>
                <div className="text-xs text-[#8c857d]">
                  Phone number or email
                </div>
              </div>
            </div>
            <span className="text-xs font-semibold text-[#ff385c] opacity-80 group-hover:opacity-100 pr-1">
              Add
            </span>
          </button>
        ))}

        {slotsAvailable === 0 && (
          <button
            type="button"
            onClick={() => setIsExtraSlotsOpen(true)}
            className="p-4 rounded-[22px] bg-white border border-[#eae3db] hover:border-[#ff385c]/40 flex items-center justify-between text-left transition-all shadow-sm cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#fff1f3] text-[#ff385c] flex items-center justify-center">
                <Zap className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-[#181615]">Need more slots?</div>
                <div className="text-[11px] text-[#78726b]">Unlock extra crush slots</div>
              </div>
            </div>
            <span className="text-xs font-semibold text-[#ff385c]">View</span>
          </button>
        )}
      </div>

      {isAddModalOpen && (
        <div
          onClick={() => setIsAddModalOpen(false)}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/45 backdrop-blur-sm animate-fade-in"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[400px] rounded-t-[30px] sm:rounded-[30px] bg-[#faf7f5] border border-[#eae3db] p-6 text-left shadow-2xl animate-sheet-up"
          >
            <button
              type="button"
              onClick={() => setIsAddModalOpen(false)}
              className="absolute top-4 right-4 w-8 h-8 text-[#78726b] hover:text-[#181615] rounded-full bg-white border border-[#eae3db] flex items-center justify-center cursor-pointer"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-lg font-bold text-[#181615] mb-1">Add a crush</h3>
            <p className="text-xs text-[#6f6a64] mb-4 leading-relaxed">
              They get an anonymous heads-up. Your name stays hidden unless they add you too.
            </p>

            <form onSubmit={handleAddCrush} className="flex flex-col gap-3">
              <div>
                <label className="text-[11px] font-semibold text-[#6f6a64] block mb-1">
                  Name
                </label>
                <input
                  type="text"
                  value={crushName}
                  onChange={(e) => setCrushName(e.target.value)}
                  placeholder="First name or nickname"
                  className="w-full bg-white border border-[#e4ddd4] rounded-2xl px-3.5 py-2.5 text-xs text-[#181615] placeholder-[#a39c93] focus:outline-none focus:border-[#ff385c]"
                  required
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[11px] font-semibold text-[#6f6a64]">
                    Contact
                  </label>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => setContactType('phone')}
                      className={`text-[10px] font-semibold px-2.5 py-0.5 rounded-full transition-colors cursor-pointer ${
                        contactType === 'phone'
                          ? 'bg-[#181615] text-white'
                          : 'bg-white border border-[#e4ddd4] text-[#78726b]'
                      }`}
                    >
                      Phone
                    </button>
                    <button
                      type="button"
                      onClick={() => setContactType('email')}
                      className={`text-[10px] font-semibold px-2.5 py-0.5 rounded-full transition-colors cursor-pointer ${
                        contactType === 'email'
                          ? 'bg-[#181615] text-white'
                          : 'bg-white border border-[#e4ddd4] text-[#78726b]'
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
                      className="bg-white border border-[#e4ddd4] rounded-2xl px-2.5 py-2.5 text-xs text-[#181615] focus:outline-none focus:border-[#ff385c]"
                    >
                      <option value="+91">+91</option>
                      <option value="+1">+1</option>
                      <option value="+44">+44</option>
                      <option value="+971">+971</option>
                    </select>
                    <input
                      type="tel"
                      value={crushContact}
                      onChange={(e) => setCrushContact(e.target.value)}
                      placeholder="98765 43210"
                      className="flex-1 bg-white border border-[#e4ddd4] rounded-2xl px-3.5 py-2.5 text-xs text-[#181615] placeholder-[#a39c93] focus:outline-none focus:border-[#ff385c]"
                      required
                    />
                  </div>
                ) : (
                  <input
                    type="email"
                    value={crushContact}
                    onChange={(e) => setCrushContact(e.target.value)}
                    placeholder="name@college.edu"
                    className="w-full bg-white border border-[#e4ddd4] rounded-2xl px-3.5 py-2.5 text-xs text-[#181615] placeholder-[#a39c93] focus:outline-none focus:border-[#ff385c]"
                    required
                  />
                )}
              </div>

              <div className="flex items-center gap-2 text-[11px] text-[#78726b] pt-1">
                <Lock className="w-3.5 h-3.5 text-[#ff385c] shrink-0" />
                <span>Private until mutual.</span>
              </div>

              <div className="flex gap-2.5 mt-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="flex-1 py-3 rounded-2xl bg-white border border-[#e4ddd4] text-[#6f6a64] text-xs font-semibold hover:text-[#181615] transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 py-3 rounded-2xl bg-[#ff385c] hover:bg-[#f0284c] text-white text-xs font-semibold transition-all shadow-[0_8px_20px_-6px_rgba(255,56,92,0.45)] disabled:opacity-50 cursor-pointer active:scale-95"
                >
                  {isSubmitting ? 'Adding...' : 'Add secretly'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isExtraSlotsOpen && (
        <div
          onClick={() => setIsExtraSlotsOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-sm animate-fade-in"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[360px] rounded-[30px] bg-[#faf7f5] border border-[#eae3db] p-6 text-center shadow-2xl animate-pop-in"
          >
            <button
              type="button"
              onClick={() => setIsExtraSlotsOpen(false)}
              className="absolute top-4 right-4 w-8 h-8 text-[#78726b] hover:text-[#181615] rounded-full bg-white border border-[#eae3db] flex items-center justify-center cursor-pointer"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-full bg-[#fff1f3] text-[#ff385c] flex items-center justify-center mx-auto mb-3">
              <Zap className="w-6 h-6" />
            </div>

            <h3 className="text-lg font-bold text-[#181615] mb-1">Extra crush slots</h3>
            <p className="text-xs text-[#6f6a64] mb-5 leading-relaxed">
              Your 3 free slots are full. Unlock more slots to add more people.
            </p>

            <div className="flex flex-col gap-2.5 mb-5 text-left">
              <div className="p-3.5 rounded-2xl bg-white border border-[#eae3db] flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-[#181615]">+3 Extra Slots</div>
                  <div className="text-[11px] text-[#78726b]">Add 3 more contacts</div>
                </div>
                <span className="text-xs font-bold text-[#ff385c]">₹199</span>
              </div>

              <div className="p-3.5 rounded-2xl bg-white border border-[#eae3db] flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-[#181615]">Invite 2 Friends</div>
                  <div className="text-[11px] text-[#78726b]">Earn 1 extra slot</div>
                </div>
                <span className="text-xs font-bold text-emerald-600">Free</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsExtraSlotsOpen(false)}
              className="w-full py-3 rounded-2xl bg-[#181615] text-white text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
