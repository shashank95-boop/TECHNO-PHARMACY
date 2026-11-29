import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  FileText,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from 'lucide-react';
import { fetchProductById } from '../services/catalogService';
import type { Product } from '../types/pharmacy';
import { useCart } from '../context/CartContext';
import { ProductImage } from '../components/ProductImage';

export function ProductDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchProductById(id || '').then((item) => {
      if (!cancelled) {
        setProduct(item);
        setLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return (
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 animate-pulse">
          <div className="lg:col-span-6 aspect-[4/3] bg-slate-200 rounded-2xl" />
          <div className="lg:col-span-6 space-y-4">
            <div className="h-4 w-1/3 bg-slate-200 rounded" />
            <div className="h-8 w-5/6 bg-slate-200 rounded" />
            <div className="h-24 w-full bg-slate-200 rounded" />
          </div>
        </div>
      </main>
    );
  }

  if (!product) {
    return (
      <main className="max-w-4xl mx-auto px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-slate-900 mb-2">
          Product Not Found
        </h1>
        <p className="text-sm text-slate-600 mb-6">
          The requested SKU could not be located in the Techno Pharmacy catalog.
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-700 text-white text-sm font-semibold rounded-lg hover:bg-emerald-800 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Catalog
        </Link>
      </main>
    );
  }

  const handleAdd = async () => {
    await addToCart(product, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  };

  const handleBuyNow = async () => {
    await addToCart(product, quantity);
    navigate('/cart');
  };

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900 mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Catalog
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Sticky Left Gallery */}
        <div className="lg:col-span-6 lg:sticky lg:top-28">
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden aspect-[4/3]">
            <ProductImage
              src={product.imageUrl}
              alt={product.name}
              category={product.category}
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Sticky Right Contiguous Purchase Module */}
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-2">
            <span>{product.category}</span>
            <span aria-hidden="true">·</span>
            <span>{product.subcategory}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono">{product.id}</span>
          </div>

          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 [text-wrap:balance] mb-2">
            {product.name}
          </h1>
          <p className="text-sm text-slate-600 mb-5">
            Manufactured by <span className="font-semibold text-slate-800">{product.brand}</span>
          </p>

          {product.requiresPrescription ? (
            <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-xl mb-6">
              <FileText className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
              <div className="text-xs text-red-900 leading-relaxed">
                <p className="font-semibold text-sm mb-0.5">Prescription Required (Rx)</p>
                <p>
                  A valid doctor&apos;s prescription must be uploaded during cart review before
                  this item can be dispatched.
                </p>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-xs font-medium text-emerald-800 mb-6">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>Available Over-the-Counter · No Prescription Required</span>
            </div>
          )}

          {/* Price Block */}
          <div className="pb-6 mb-6 border-b border-slate-200">
            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-bold text-slate-900 tabular-nums font-mono">
                ₹{product.price}
              </span>
              <span className="text-base text-slate-400 line-through tabular-nums font-mono">
                MRP ₹{product.mrp}
              </span>
              <span className="text-sm font-semibold text-emerald-700 tabular-nums">
                Save {product.discountPercentage}%
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1.5 tabular-nums">
              Inclusive of all taxes · Stock Available: {product.stockCount} units
            </p>
          </div>

          {/* Quantity & Actions */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mb-6">
            <div className="inline-flex items-center justify-between border border-slate-300 rounded-lg px-2 py-1.5 bg-slate-50">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="p-2 text-slate-700 hover:bg-white rounded-md transition-colors"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-10 text-center text-sm font-semibold tabular-nums font-mono">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(50, q + 1))}
                aria-label="Increase quantity"
                className="p-2 text-slate-700 hover:bg-white rounded-md transition-colors"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => void handleAdd()}
              className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 bg-emerald-700 text-white text-sm font-semibold rounded-lg hover:bg-emerald-800 transition-colors"
            >
              {added ? (
                <>
                  <Check className="w-4 h-4" />
                  Added to Cart
                </>
              ) : (
                <>
                  <ShoppingBag className="w-4 h-4" />
                  Add to Cart
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => void handleBuyNow()}
              className="px-5 py-3 bg-slate-900 text-white text-sm font-semibold rounded-lg hover:bg-slate-800 transition-colors"
            >
              Proceed to Cart
            </button>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-600 mb-8">
            <Truck className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>Free express rider delivery on orders above ₹499</span>
          </div>

          {/* Clinical Specification Details */}
          <div className="space-y-5 pt-6 border-t border-slate-200">
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                Active Composition / Specifications
              </h2>
              <p className="text-sm text-slate-900 font-medium leading-relaxed">
                {product.composition}
              </p>
            </div>
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                Usage Instructions
              </h2>
              <p className="text-sm text-slate-700 leading-relaxed">
                {product.usageInstructions}
              </p>
            </div>
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                Clinical Description
              </h2>
              <p className="text-sm text-slate-700 leading-relaxed">{product.description}</p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
