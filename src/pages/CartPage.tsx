import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  FileText,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Upload,
} from 'lucide-react';
import { getDownloadURL, ref, uploadBytesResumable } from 'firebase/storage';
import { storage } from '../config/firebaseConfig';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { ProductImage } from '../components/ProductImage';

export function CartPage() {
  const { user, isVerified, needsProfileCompletion } = useAuth();
  const {
    items,
    totalItems,
    subtotal,
    discountTotal,
    deliveryFee,
    totalAmount,
    requiresPrescription,
    updateQuantity,
    removeFromCart,
  } = useCart();
  const navigate = useNavigate();

  const [prescriptionUrl, setPrescriptionUrl] = useState('');
  const [prescriptionFileName, setPrescriptionFileName] = useState('');
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [uploadError, setUploadError] = useState('');

  const handlePrescriptionUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError('');

    if (!user || !isVerified) {
      setUploadError('Sign in and verify your account before uploading a prescription.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setUploadError('Prescription file must be 5 MB or smaller.');
      return;
    }

    if (!file.type.startsWith('image/') && file.type !== 'application/pdf') {
      setUploadError('Upload a valid JPEG, PNG, WebP image or PDF prescription.');
      return;
    }

    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const storageRef = ref(storage, `prescriptions/${user.uid}/${Date.now()}_${safeName}`);
    const uploadTask = uploadBytesResumable(storageRef, file);

    setUploadProgress(0);
    uploadTask.on(
      'state_changed',
      (snapshot) => {
        const pct = Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100);
        setUploadProgress(pct);
      },
      (err) => {
        setUploadProgress(null);
        setUploadError(
          `Upload failed (${err.code || 'storage-error'}). Ensure Firebase Storage is enabled and storage.rules are deployed.`
        );
      },
      async () => {
        const downloadUrl = await getDownloadURL(uploadTask.snapshot.ref);
        setPrescriptionUrl(downloadUrl);
        setPrescriptionFileName(file.name);
        setUploadProgress(null);
      }
    );
  };

  const handleProceedToCheckout = () => {
    if (!user || !isVerified) {
      navigate('/auth', { state: { from: '/cart' } });
      return;
    }
    if (needsProfileCompletion) {
      navigate('/profile-setup', { state: { from: '/checkout' } });
      return;
    }
    if (requiresPrescription && !prescriptionUrl) {
      setUploadError('Please upload your doctor’s prescription image before checkout.');
      return;
    }
    navigate('/checkout', { state: { prescriptionUrl } });
  };

  if (items.length === 0) {
    return (
      <main className="max-w-4xl mx-auto px-4 py-16 text-center">
        <div className="bg-white border border-slate-200 rounded-2xl p-12">
          <ShoppingBag className="w-10 h-10 text-slate-400 mx-auto mb-4" />
          <h1 className="font-display text-2xl font-bold text-slate-900 mb-2">
            Your Cart is Empty
          </h1>
          <p className="text-sm text-slate-600 mb-6">
            Explore 10,000+ prescription medicines, OTC remedies, devices, and wellness items.
          </p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-700 text-white text-sm font-semibold rounded-lg hover:bg-emerald-800 transition-colors"
          >
            Browse Pharmacy Catalog
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mb-2">
        Shopping Cart ({totalItems})
      </h1>
      <p className="text-sm text-slate-600 mb-8">
        {user && isVerified
          ? 'Real-time cart synced to your Techno Pharmacy account.'
          : 'Sign in to persist your cart across devices and complete checkout.'}
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Cart Items */}
        <div className="lg:col-span-8 space-y-4">
          {items.map((item) => (
            <div
              key={item.productId}
              className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row gap-4 sm:items-center"
            >
              <Link
                to={`/product/${item.productId}`}
                className="w-24 h-20 rounded-lg overflow-hidden bg-slate-100 shrink-0 border border-slate-200"
              >
                <ProductImage
                  src={item.imageUrl}
                  alt={item.name}
                  category={item.category}
                  className="w-full h-full object-cover"
                />
              </Link>

              <div className="flex-1 min-w-0">
                <div className="text-xs text-slate-500 mb-1">
                  {item.brand} · {item.category}
                </div>
                <Link
                  to={`/product/${item.productId}`}
                  className="font-display text-base font-semibold text-slate-900 hover:text-emerald-800 line-clamp-1"
                >
                  {item.name}
                </Link>
                <div className="flex items-center gap-3 mt-1.5">
                  <span className="text-sm font-bold text-slate-900 tabular-nums font-mono">
                    ₹{item.price}
                  </span>
                  <span className="text-xs text-slate-400 line-through tabular-nums font-mono">
                    ₹{item.mrp}
                  </span>
                  {item.requiresPrescription && (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-red-700">
                      <FileText className="w-3.5 h-3.5" />
                      Rx Required
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-4">
                <div className="inline-flex items-center border border-slate-300 rounded-lg bg-slate-50">
                  <button
                    type="button"
                    onClick={() => void updateQuantity(item.productId, item.quantity - 1)}
                    aria-label="Decrease quantity"
                    className="p-2 text-slate-700 hover:bg-white rounded-l-lg transition-colors"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-8 text-center text-sm font-semibold tabular-nums font-mono">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => void updateQuantity(item.productId, item.quantity + 1)}
                    aria-label="Increase quantity"
                    className="p-2 text-slate-700 hover:bg-white rounded-r-lg transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="text-right min-w-[72px]">
                  <p className="text-sm font-bold text-slate-900 tabular-nums font-mono">
                    ₹{item.price * item.quantity}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => void removeFromCart(item.productId)}
                  aria-label="Remove item"
                  className="p-2 text-slate-400 hover:text-red-700 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Summary & Prescription Gate */}
        <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-28">
          {requiresPrescription && (
            <div className="bg-white border border-red-200 rounded-2xl p-6">
              <div className="flex items-start gap-3 mb-3">
                <FileText className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
                <div>
                  <h2 className="font-display text-base font-bold text-slate-900">
                    Prescription Upload Required
                  </h2>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    Your cart includes scheduled Rx medicines. Upload a clear photo or PDF of
                    your doctor&apos;s prescription to proceed.
                  </p>
                </div>
              </div>

              {uploadError && (
                <div className="mb-3 p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-900">
                  {uploadError}
                </div>
              )}

              {prescriptionUrl ? (
                <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-emerald-900 truncate">
                        {prescriptionFileName || 'Prescription Uploaded'}
                      </p>
                      <a
                        href={prescriptionUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs text-emerald-700 underline"
                      >
                        View Uploaded File
                      </a>
                    </div>
                  </div>
                  <label className="text-xs font-semibold text-slate-700 hover:text-slate-900 cursor-pointer shrink-0">
                    Replace
                    <input
                      type="file"
                      accept="image/*,application/pdf"
                      onChange={(e) => void handlePrescriptionUpload(e)}
                      className="hidden"
                    />
                  </label>
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 rounded-xl p-5 text-center cursor-pointer hover:border-emerald-700 hover:bg-slate-50 transition-colors">
                  <Upload className="w-6 h-6 text-emerald-700 mb-2" />
                  <span className="text-xs font-semibold text-slate-900">
                    {uploadProgress !== null
                      ? `Uploading (${uploadProgress}%)...`
                      : 'Click to upload Rx Image or PDF'}
                  </span>
                  <span className="text-xs text-slate-500 mt-1">
                    Stored securely in Firebase Storage (Max 5 MB)
                  </span>
                  <input
                    type="file"
                    accept="image/*,application/pdf"
                    onChange={(e) => void handlePrescriptionUpload(e)}
                    className="hidden"
                  />
                </label>
              )}
            </div>
          )}

          <div className="bg-white border border-slate-200 rounded-2xl p-6">
            <h2 className="font-display text-lg font-bold text-slate-900 mb-4">
              Order Summary
            </h2>
            <dl className="space-y-2.5 text-sm">
              <div className="flex justify-between text-slate-600">
                <dt>Item Subtotal</dt>
                <dd className="font-mono tabular-nums font-medium text-slate-900">₹{subtotal}</dd>
              </div>
              <div className="flex justify-between text-emerald-700">
                <dt>Catalog Savings</dt>
                <dd className="font-mono tabular-nums font-medium">-₹{discountTotal}</dd>
              </div>
              <div className="flex justify-between text-slate-600">
                <dt>Express Delivery</dt>
                <dd className="font-mono tabular-nums font-medium text-slate-900">
                  {deliveryFee === 0 ? 'Free' : `₹${deliveryFee}`}
                </dd>
              </div>
              <div className="pt-3 border-t border-slate-200 flex justify-between text-base font-bold text-slate-900">
                <dt>Total Payable</dt>
                <dd className="font-mono tabular-nums">₹{totalAmount}</dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={handleProceedToCheckout}
              disabled={requiresPrescription && !prescriptionUrl && Boolean(user && isVerified)}
              className="w-full mt-6 inline-flex items-center justify-center gap-2 px-5 py-3 bg-emerald-700 text-white text-sm font-semibold rounded-xl hover:bg-emerald-800 transition-colors disabled:opacity-50"
            >
              {!user || !isVerified
                ? 'Sign In to Checkout'
                : requiresPrescription && !prescriptionUrl
                  ? 'Upload Prescription to Continue'
                  : 'Proceed to Checkout'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </aside>
      </div>
    </main>
  );
}
