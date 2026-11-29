import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  CreditCard,
  FileText,
  MapPin,
  Smartphone,
  Truck,
  Upload,
} from 'lucide-react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytesResumable } from 'firebase/storage';
import { db, handleFirestoreError, OperationType, storage } from '../config/firebaseConfig';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import type { PaymentMethod } from '../types/pharmacy';

export function CheckoutPage() {
  const { user, profile, isVerified, needsProfileCompletion } = useAuth();
  const {
    items,
    totalItems,
    subtotal,
    discountTotal,
    deliveryFee,
    totalAmount,
    requiresPrescription,
    clearCart,
  } = useCart();

  const location = useLocation();
  const navigate = useNavigate();

  const initialRx = (location.state as { prescriptionUrl?: string } | null)?.prescriptionUrl || '';
  const [prescriptionUrl, setPrescriptionUrl] = useState(initialRx);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI');
  const [upiId, setUpiId] = useState('');
  const [cardLast4, setCardLast4] = useState('');
  const [placing, setPlacing] = useState(false);
  const [uploadingRx, setUploadingRx] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user || !isVerified) {
      navigate('/auth', { replace: true, state: { from: '/checkout' } });
      return;
    }
    if (needsProfileCompletion) {
      navigate('/profile-setup', { replace: true, state: { from: '/checkout' } });
    }
  }, [user, isVerified, needsProfileCompletion, navigate]);

  const handleInlineRxUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    setError('');
    if (file.size > 5 * 1024 * 1024) {
      setError('Prescription file must be 5 MB or smaller.');
      return;
    }
    setUploadingRx(true);
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const storageRef = ref(storage, `prescriptions/${user.uid}/${Date.now()}_${safeName}`);
    const task = uploadBytesResumable(storageRef, file);
    task.on(
      'state_changed',
      () => {},
      (err) => {
        setUploadingRx(false);
        setError(`Storage upload failed: ${err.message}`);
      },
      async () => {
        const url = await getDownloadURL(task.snapshot.ref);
        setPrescriptionUrl(url);
        setUploadingRx(false);
      }
    );
  };

  const handlePlaceOrder = async () => {
    if (!user || !profile) return;
    setError('');

    if (items.length === 0) {
      setError('Your cart is empty.');
      return;
    }
    if (requiresPrescription && !prescriptionUrl.startsWith('https://')) {
      setError('A valid uploaded prescription is required before placing this order.');
      return;
    }
    if (paymentMethod === 'UPI' && !upiId.includes('@')) {
      setError('Enter a valid UPI ID (for example name@upi).');
      return;
    }
    if (paymentMethod === 'CARD' && cardLast4.trim().length < 4) {
      setError('Enter the last 4 digits of your payment card to confirm.');
      return;
    }

    setPlacing(true);
    const orderId = `TPORD-${Date.now()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
    const orderPath = `orders/${orderId}`;
    const nowIso = new Date().toISOString();

    const payload = {
      orderId,
      userId: user.uid,
      customerName: profile.fullName,
      customerPhone: profile.phone,
      customerEmail: profile.email || '',
      addressLine: profile.addressLine,
      city: profile.city,
      state: profile.state,
      pincode: profile.pincode,
      items: items.slice(0, 50).map((item) => ({
        productId: item.productId,
        name: item.name,
        brand: item.brand,
        price: item.price,
        mrp: item.mrp,
        quantity: item.quantity,
        requiresPrescription: item.requiresPrescription,
        imageUrl: item.imageUrl,
      })),
      itemCount: totalItems,
      subtotal,
      discountTotal,
      deliveryFee,
      totalAmount,
      paymentMethod,
      paymentStatus: paymentMethod === 'COD' ? 'pending' : 'paid',
      requiresPrescription,
      prescriptionUrl: requiresPrescription ? prescriptionUrl : '',
      status: 'Order Placed',
      riderId: '',
      riderName: '',
      riderPhone: '',
      statusHistory: [
        {
          status: 'Order Placed',
          timestamp: nowIso,
          note: `Order received via ${paymentMethod}${requiresPrescription ? ' with prescription attached' : ''}.`,
          actor: profile.fullName,
        },
      ],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    try {
      await setDoc(doc(db, 'orders', orderId), payload);
      await clearCart();
      navigate('/orders', { replace: true, state: { newOrderId: orderId } });
    } catch (err) {
      setPlacing(false);
      handleFirestoreError(err, OperationType.CREATE, orderPath);
    }
  };

  if (!user || !profile) return null;

  if (items.length === 0) {
    return (
      <main className="max-w-3xl mx-auto px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-slate-900 mb-3">
          No Items Ready for Checkout
        </h1>
        <Link
          to="/"
          className="inline-block px-5 py-2.5 bg-emerald-700 text-white text-sm font-semibold rounded-lg hover:bg-emerald-800 transition-colors"
        >
          Return to Catalog
        </Link>
      </main>
    );
  }

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mb-8">
        Checkout & Order Confirmation
      </h1>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-900">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-6">
          {/* Delivery Address */}
          <section className="bg-white border border-slate-200 rounded-2xl p-6">
            <div className="flex items-center justify-between gap-4 mb-4">
              <div className="flex items-center gap-2.5">
                <MapPin className="w-5 h-5 text-emerald-700" />
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Delivery Address
                </h2>
              </div>
              <Link
                to="/profile-setup"
                state={{ from: '/checkout' }}
                className="text-xs font-semibold text-emerald-800 hover:underline"
              >
                Edit Address
              </Link>
            </div>
            <div className="text-sm text-slate-700 space-y-1">
              <p className="font-semibold text-slate-900">
                {profile.fullName} · <span className="font-mono">{profile.phone}</span>
              </p>
              <p>{profile.addressLine}</p>
              <p>
                {profile.city}, {profile.state} —{' '}
                <span className="font-mono font-semibold">{profile.pincode}</span>
              </p>
            </div>
          </section>

          {/* Prescription Verification */}
          {requiresPrescription && (
            <section className="bg-white border border-slate-200 rounded-2xl p-6">
              <div className="flex items-center gap-2.5 mb-3">
                <FileText className="w-5 h-5 text-red-700" />
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Verified Prescription
                </h2>
              </div>
              {prescriptionUrl ? (
                <div className="flex items-center justify-between gap-4 p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl">
                  <div className="flex items-center gap-2 text-xs font-semibold text-emerald-900">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                    <span>Prescription attached to order</span>
                  </div>
                  <a
                    href={prescriptionUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-semibold text-emerald-800 underline"
                  >
                    Preview File
                  </a>
                </div>
              ) : (
                <label className="flex items-center justify-center gap-2 border-2 border-dashed border-slate-300 rounded-xl p-5 cursor-pointer hover:border-emerald-700">
                  <Upload className="w-4 h-4 text-emerald-700" />
                  <span className="text-xs font-semibold text-slate-900">
                    {uploadingRx ? 'Uploading Prescription...' : 'Upload Prescription Image / PDF'}
                  </span>
                  <input
                    type="file"
                    accept="image/*,application/pdf"
                    onChange={(e) => void handleInlineRxUpload(e)}
                    className="hidden"
                  />
                </label>
              )}
            </section>
          )}

          {/* Payment Selection */}
          <section className="bg-white border border-slate-200 rounded-2xl p-6">
            <h2 className="font-display text-lg font-bold text-slate-900 mb-4">
              Payment Method
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
              <button
                type="button"
                onClick={() => setPaymentMethod('UPI')}
                className={`p-4 rounded-xl border text-left transition-colors ${
                  paymentMethod === 'UPI'
                    ? 'border-emerald-700 bg-emerald-50'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <Smartphone className="w-5 h-5 text-emerald-700 mb-2" />
                <p className="text-sm font-semibold text-slate-900">UPI</p>
                <p className="text-xs text-slate-500 mt-0.5">Instant GPay / PhonePe</p>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('CARD')}
                className={`p-4 rounded-xl border text-left transition-colors ${
                  paymentMethod === 'CARD'
                    ? 'border-emerald-700 bg-emerald-50'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <CreditCard className="w-5 h-5 text-emerald-700 mb-2" />
                <p className="text-sm font-semibold text-slate-900">Card</p>
                <p className="text-xs text-slate-500 mt-0.5">Visa / Mastercard / RuPay</p>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('COD')}
                className={`p-4 rounded-xl border text-left transition-colors ${
                  paymentMethod === 'COD'
                    ? 'border-emerald-700 bg-emerald-50'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <Truck className="w-5 h-5 text-emerald-700 mb-2" />
                <p className="text-sm font-semibold text-slate-900">Cash on Delivery</p>
                <p className="text-xs text-slate-500 mt-0.5">Pay rider at doorstep</p>
              </button>
            </div>

            {paymentMethod === 'UPI' && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Enter UPI VPA
                </label>
                <input
                  type="text"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="username@okaxis"
                  className="w-full sm:max-w-sm px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-700"
                />
              </div>
            )}

            {paymentMethod === 'CARD' && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Card Last 4 Digits (Verification Reference)
                </label>
                <input
                  type="text"
                  maxLength={4}
                  value={cardLast4}
                  onChange={(e) => setCardLast4(e.target.value.replace(/\D/g, ''))}
                  placeholder="4242"
                  className="w-full sm:max-w-xs px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-700"
                />
              </div>
            )}

            {paymentMethod === 'COD' && (
              <p className="text-xs text-slate-600">
                Pay <span className="font-mono font-semibold text-slate-900">₹{totalAmount}</span> via
                cash or UPI QR directly to your assigned Techno Pharmacy rider on arrival. Free
                express shipping applies above ₹499.
              </p>
            )}
          </section>
        </div>

        {/* Final Order Summary */}
        <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-6 lg:sticky lg:top-28">
          <h2 className="font-display text-lg font-bold text-slate-900 mb-4">
            Order Total ({totalItems} items)
          </h2>
          <div className="space-y-2.5 text-sm mb-6">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span className="font-mono tabular-nums text-slate-900">₹{subtotal}</span>
            </div>
            <div className="flex justify-between text-emerald-700">
              <span>Discount</span>
              <span className="font-mono tabular-nums">-₹{discountTotal}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Delivery Fee</span>
              <span className="font-mono tabular-nums text-slate-900">
                {deliveryFee === 0 ? 'Free' : `₹${deliveryFee}`}
              </span>
            </div>
            <div className="pt-3 border-t border-slate-200 flex justify-between text-base font-bold text-slate-900">
              <span>Amount Payable</span>
              <span className="font-mono tabular-nums">₹{totalAmount}</span>
            </div>
          </div>

          <button
            type="button"
            disabled={placing || (requiresPrescription && !prescriptionUrl)}
            onClick={() => void handlePlaceOrder()}
            className="w-full py-3.5 bg-emerald-700 text-white text-sm font-semibold rounded-xl hover:bg-emerald-800 transition-colors disabled:opacity-50"
          >
            {placing ? 'Confirming Order...' : `Place Order · ₹${totalAmount}`}
          </button>
        </aside>
      </div>
    </main>
  );
}
