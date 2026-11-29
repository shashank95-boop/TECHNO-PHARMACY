import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { CheckCircle2, LogOut, MapPin, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { VALIDATION_LIMITS } from '../types/pharmacy';

export function ProfileSetupPage() {
  const { user, profile, isVerified, isAdmin, saveUserProfile, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from || '/';

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [addressLine, setAddressLine] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [pincode, setPincode] = useState('');

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/auth', { replace: true });
      return;
    }
    if (!isVerified) {
      navigate('/auth', { replace: true });
      return;
    }

    setFullName(profile?.fullName || user.displayName || '');
    setEmail(profile?.email || user.email || '');
    setPhone(profile?.phone || user.phoneNumber || '');
    setAddressLine(profile?.addressLine || '');
    setCity(profile?.city || '');
    setStateName(profile?.state || '');
    setPincode(profile?.pincode || '');
  }, [user, isVerified, profile, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSavedNotice(false);

    if (!VALIDATION_LIMITS.PINCODE_PATTERN.test(pincode.trim())) {
      setError('Enter a valid 5 to 10 digit numeric pincode.');
      return;
    }

    setSaving(true);
    try {
      await saveUserProfile({
        fullName,
        email,
        phone,
        addressLine,
        city,
        state: stateName,
        pincode,
      });
      setSavedNotice(true);
      if (from && from !== '/profile-setup') {
        setTimeout(() => navigate(from, { replace: true }), 600);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save profile.');
    } finally {
      setSaving(false);
    }
  };

  if (!user) return null;

  return (
    <main className="max-w-2xl mx-auto px-4 py-10">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-6 border-b border-slate-200">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800 mb-1">
              <MapPin className="w-4 h-4" />
              <span>{profile?.profileComplete ? 'Account & Delivery Address' : 'Complete Your Profile to Continue'}</span>
            </div>
            <h1 className="font-display text-2xl font-bold text-slate-900">
              {profile?.profileComplete ? 'Delivery Profile' : 'First-Time Profile Setup'}
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Signed in as {user.email || user.phoneNumber}
              {isAdmin ? ' · Administrator' : ''}
            </p>
          </div>

          <button
            type="button"
            onClick={async () => {
              await signOut();
              navigate('/');
            }}
            className="inline-flex items-center gap-2 px-3.5 py-2 border border-slate-300 text-slate-700 text-xs font-semibold rounded-lg hover:bg-slate-50 transition-colors self-start"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>

        {error && (
          <div className="mb-5 p-3.5 bg-red-50 border border-red-200 rounded-xl text-xs text-red-900">
            {error}
          </div>
        )}

        {savedNotice && (
          <div className="mb-5 flex items-center gap-2 p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-medium text-emerald-900">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>Profile and delivery address saved to Firestore.</span>
          </div>
        )}

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                required
                minLength={VALIDATION_LIMITS.NAME_MIN}
                maxLength={VALIDATION_LIMITS.NAME_MAX}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Aarav Mehta"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Phone Number
              </label>
              <input
                type="tel"
                required
                minLength={VALIDATION_LIMITS.PHONE_MIN}
                maxLength={VALIDATION_LIMITS.PHONE_MAX}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+919876543210"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              required
              maxLength={254}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Delivery Address (House / Street / Landmark)
            </label>
            <input
              type="text"
              required
              minLength={VALIDATION_LIMITS.ADDRESS_MIN}
              maxLength={VALIDATION_LIMITS.ADDRESS_MAX}
              value={addressLine}
              onChange={(e) => setAddressLine(e.target.value)}
              placeholder="Flat 402, Emerald Residency, MG Road"
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:bg-white"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                City
              </label>
              <input
                type="text"
                required
                minLength={VALIDATION_LIMITS.CITY_STATE_MIN}
                maxLength={VALIDATION_LIMITS.CITY_STATE_MAX}
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Bengaluru"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                State
              </label>
              <input
                type="text"
                required
                minLength={VALIDATION_LIMITS.CITY_STATE_MIN}
                maxLength={VALIDATION_LIMITS.CITY_STATE_MAX}
                value={stateName}
                onChange={(e) => setStateName(e.target.value)}
                placeholder="Karnataka"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Pincode
              </label>
              <input
                type="text"
                required
                minLength={VALIDATION_LIMITS.PINCODE_MIN}
                maxLength={VALIDATION_LIMITS.PINCODE_MAX}
                pattern="^[0-9]{5,10}$"
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                placeholder="560001"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:bg-white"
              />
            </div>
          </div>

          <div className="pt-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>Private PII protected under strict owner-only Firestore rules</span>
            </div>
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-3 bg-emerald-700 text-white text-sm font-semibold rounded-xl hover:bg-emerald-800 transition-colors disabled:opacity-50 whitespace-nowrap"
            >
              {saving ? 'Saving...' : 'Save & Continue'}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
