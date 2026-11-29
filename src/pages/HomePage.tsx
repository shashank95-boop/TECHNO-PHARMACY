import { useEffect, useRef, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Plus,
  Check,
  FileText,
  ArrowRight,
  SlidersHorizontal,
  ShieldCheck,
  Truck,
  Clock,
  Stethoscope,
} from 'lucide-react';
import type { DocumentSnapshot } from 'firebase/firestore';
import { HERO_BANNER_IMAGE } from '../data/productGenerator';
import { fetchCatalogProducts, SortOption } from '../services/catalogService';
import { PRODUCT_CATEGORIES, Product, ProductCategory } from '../types/pharmacy';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { ProductImage } from '../components/ProductImage';

const PAGE_SIZE = 24;

export function HomePage() {
  const { addToCart } = useCart();
  const { user } = useAuth();

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | 'All'>('All');
  const [dealsOnly, setDealsOnly] = useState(false);
  const [rxFilter, setRxFilter] = useState<'all' | 'rx' | 'otc'>('all');
  const [sort, setSort] = useState<SortOption>('relevance');

  const [products, setProducts] = useState<Product[]>([]);
  const [totalMatched, setTotalMatched] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [cursor, setCursor] = useState<DocumentSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [addedIds, setAddedIds] = useState<Record<string, boolean>>({});

  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const catalogSectionRef = useRef<HTMLElement | null>(null);

  // 220ms debounced instant search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput);
    }, 220);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // Initial query on filter change
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchCatalogProducts({
      search: debouncedSearch,
      category: selectedCategory,
      dealsOnly,
      rxFilter,
      sort,
      pageSize: PAGE_SIZE,
      offset: 0,
      firestoreCursor: null,
    }).then((res) => {
      if (cancelled) return;
      setProducts(res.products);
      setTotalMatched(res.totalMatched);
      setHasMore(res.hasMore);
      setCursor(res.nextCursor);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [debouncedSearch, selectedCategory, dealsOnly, rxFilter, sort]);

  const loadMore = useCallback(async () => {
    if (loading || loadingMore || !hasMore) return;
    setLoadingMore(true);
    const res = await fetchCatalogProducts({
      search: debouncedSearch,
      category: selectedCategory,
      dealsOnly,
      rxFilter,
      sort,
      pageSize: PAGE_SIZE,
      offset: products.length,
      firestoreCursor: cursor,
    });
    setProducts((prev) => [...prev, ...res.products]);
    setTotalMatched(res.totalMatched);
    setHasMore(res.hasMore);
    setCursor(res.nextCursor);
    setLoadingMore(false);
  }, [loading, loadingMore, hasMore, debouncedSearch, selectedCategory, dealsOnly, rxFilter, sort, products.length, cursor]);

  // Infinite scroll IntersectionObserver
  useEffect(() => {
    const node = sentinelRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          void loadMore();
        }
      },
      { rootMargin: '240px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [loadMore]);

  const handleQuickAdd = async (product: Product) => {
    await addToCart(product, 1);
    setAddedIds((prev) => ({ ...prev, [product.id]: true }));
    setTimeout(() => {
      setAddedIds((prev) => ({ ...prev, [product.id]: false }));
    }, 1100);
  };

  return (
    <main>
      {/* Section 1: Storefront Split Hero */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-medium text-emerald-800 tracking-wide mb-3">
                Licensed Digital Dispensary · 10,000+ Verified SKUs
              </p>
              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 tracking-tight leading-[1.12] [text-wrap:balance] mb-4">
                Precision medicines and everyday care, delivered live.
              </h1>
              <p className="text-base text-slate-600 leading-relaxed max-w-xl mb-6">
                Search across 10,000 prescription drugs, OTC remedies, medical devices, and
                clinical wellness essentials with verified pharmacist dispatch.
              </p>

              {/* Focal Instant Search Bar */}
              <div className="relative max-w-xl mb-5">
                <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search medicines, brands, salt composition, or SKU..."
                  aria-label="Search 10,000 pharmacy products"
                  className="w-full pl-12 pr-28 py-3.5 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:border-emerald-700 focus:bg-white transition-all"
                />
                <button
                  type="button"
                  onClick={() =>
                    catalogSectionRef.current?.scrollIntoView({ behavior: 'smooth' })
                  }
                  className="absolute right-2 top-1/2 -translate-y-1/2 px-3.5 py-2 bg-emerald-700 text-white text-xs font-semibold rounded-lg hover:bg-emerald-800 transition-colors whitespace-nowrap"
                >
                  Browse All
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-sm">
                <button
                  type="button"
                  onClick={() => {
                    setDealsOnly((prev) => !prev);
                    catalogSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-1.5 font-semibold text-emerald-800 hover:text-emerald-900 transition-colors"
                >
                  {dealsOnly ? 'Viewing Savings >= 20%' : 'Explore 20%+ Value Deals'}
                  <ArrowRight className="w-4 h-4" />
                </button>
                <span className="text-slate-300" aria-hidden="true">
                  /
                </span>
                {!user ? (
                  <Link
                    to="/auth"
                    className="font-medium text-slate-700 hover:text-slate-900 underline underline-offset-4"
                  >
                    Sign in with Google, Email or Phone OTP
                  </Link>
                ) : (
                  <Link
                    to="/orders"
                    className="font-medium text-slate-700 hover:text-slate-900 underline underline-offset-4"
                  >
                    Track Live Rider Orders
                  </Link>
                )}
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-64 sm:h-80 lg:h-full min-h-[320px] rounded-2xl overflow-hidden border border-slate-200 bg-slate-100">
                <ProductImage
                  src={HERO_BANNER_IMAGE}
                  alt="Techno Pharmacy modern clinical dispensary interior"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* 4-Column Clinical Trust Strip below Hero Split */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-10 pt-8 border-t border-slate-200">
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-slate-900">100% Authentic Stock</p>
                <p className="text-xs text-slate-600 mt-0.5">Batch-tracked directly from licensed distributors</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Stethoscope className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-slate-900">Pharmacist Verification</p>
                <p className="text-xs text-slate-600 mt-0.5">Prescription review prior to pack dispatch</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Truck className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-slate-900">Live Rider Sync</p>
                <p className="text-xs text-slate-600 mt-0.5">Real-time status from packing to doorstep</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-slate-900 tabular-nums">10,000+ Products</p>
                <p className="text-xs text-slate-600 mt-0.5">7 curated medical & daily care categories</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Category Navigation & Instant Catalog Grid */}
      <section ref={catalogSectionRef} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900">
              Pharmacy Catalog
            </h2>
            <p className="text-sm text-slate-600 mt-1 tabular-nums">
              Showing {products.length.toLocaleString()} of {totalMatched.toLocaleString()} matching products
              {debouncedSearch ? ` for "${debouncedSearch}"` : ''}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200">
              <button
                type="button"
                onClick={() => setRxFilter('all')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  rxFilter === 'all'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                All Items
              </button>
              <button
                type="button"
                onClick={() => setRxFilter('rx')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  rxFilter === 'rx'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Rx Only
              </button>
              <button
                type="button"
                onClick={() => setRxFilter('otc')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  rxFilter === 'otc'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                No Rx Needed
              </button>
            </div>

            <div className="inline-flex items-center gap-2 bg-white border border-slate-200 rounded-lg px-3 py-1.5">
              <SlidersHorizontal className="w-3.5 h-3.5 text-slate-500" />
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SortOption)}
                aria-label="Sort products"
                className="text-xs font-medium text-slate-800 bg-transparent focus:outline-none"
              >
                <option value="relevance">Sort: Relevance</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="discount_desc">Highest Discount</option>
              </select>
            </div>
          </div>
        </div>

        {/* Interactive Category Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-8 border-b border-slate-200">
          <button
            type="button"
            onClick={() => setSelectedCategory('All')}
            className={`px-4 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
              selectedCategory === 'All'
                ? 'bg-emerald-700 text-white border-emerald-700'
                : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:text-slate-900'
            }`}
          >
            All Categories
          </button>
          {PRODUCT_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                selectedCategory === cat
                  ? 'bg-emerald-700 text-white border-emerald-700'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:text-slate-900'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Product Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 9 }).map((_, idx) => (
              <div
                key={idx}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden animate-pulse"
              >
                <div className="aspect-[4/3] bg-slate-100" />
                <div className="p-5 space-y-3">
                  <div className="h-3 w-1/3 bg-slate-200 rounded" />
                  <div className="h-4 w-5/6 bg-slate-200 rounded" />
                  <div className="h-4 w-2/3 bg-slate-200 rounded" />
                  <div className="h-9 w-full bg-slate-100 rounded-lg mt-4" />
                </div>
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
            <p className="text-base font-semibold text-slate-900 mb-2">
              No matching pharmacy products found
            </p>
            <p className="text-sm text-slate-600 mb-6">
              Try clearing active filters or searching by active molecule or brand name.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchInput('');
                setSelectedCategory('All');
                setDealsOnly(false);
                setRxFilter('all');
              }}
              className="px-4 py-2 bg-emerald-700 text-white text-sm font-medium rounded-lg hover:bg-emerald-800 transition-colors"
            >
              Reset Catalog Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((product) => {
              const justAdded = Boolean(addedIds[product.id]);
              return (
                <article
                  key={product.id}
                  className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col hover:-translate-y-0.5 hover:shadow-md transition-all duration-200"
                >
                  <Link
                    to={`/product/${product.id}`}
                    className="block aspect-[4/3] bg-slate-100 overflow-hidden"
                  >
                    <ProductImage
                      src={product.imageUrl}
                      alt={product.name}
                      category={product.category}
                      className="w-full h-full object-cover"
                    />
                  </Link>

                  <div className="p-5 flex-1 flex flex-col">
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-1.5">
                      <span className="truncate">
                        {product.brand} · {product.category}
                      </span>
                      <span className="font-mono shrink-0">{product.id}</span>
                    </div>

                    <Link
                      to={`/product/${product.id}`}
                      className="font-display text-base font-semibold text-slate-900 hover:text-emerald-800 transition-colors line-clamp-2 mb-2"
                    >
                      {product.name}
                    </Link>

                    <p className="text-xs text-slate-600 line-clamp-1 mb-4">
                      {product.composition}
                    </p>

                    <div className="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                      <div>
                        <div className="flex items-baseline gap-2">
                          <span className="text-base font-bold text-slate-900 tabular-nums font-mono">
                            ₹{product.price}
                          </span>
                          <span className="text-xs text-slate-400 line-through tabular-nums font-mono">
                            ₹{product.mrp}
                          </span>
                          <span className="text-xs font-semibold text-emerald-700 tabular-nums">
                            {product.discountPercentage}% off
                          </span>
                        </div>
                        <div className="mt-1 flex items-center gap-1.5 text-xs">
                          {product.requiresPrescription ? (
                            <span className="inline-flex items-center gap-1 text-red-700 font-medium">
                              <FileText className="w-3 h-3" />
                              Rx Required
                            </span>
                          ) : (
                            <span className="text-slate-500">
                              In Stock ({product.stockCount})
                            </span>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => void handleQuickAdd(product)}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                          justAdded
                            ? 'bg-emerald-900 text-white'
                            : 'bg-emerald-700 text-white hover:bg-emerald-800'
                        }`}
                      >
                        {justAdded ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            Added
                          </>
                        ) : (
                          <>
                            <Plus className="w-3.5 h-3.5" />
                            Add
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Infinite Scroll Sentinel + Manual Load More */}
        <div ref={sentinelRef} className="mt-10 flex flex-col items-center gap-3">
          {hasMore && (
            <button
              type="button"
              onClick={() => void loadMore()}
              disabled={loadingMore}
              className="px-6 py-2.5 bg-white border border-slate-300 text-slate-800 text-sm font-semibold rounded-lg hover:bg-slate-50 transition-colors disabled:opacity-50"
            >
              {loadingMore ? 'Loading more products...' : 'Load More Products'}
            </button>
          )}
        </div>
      </section>
    </main>
  );
}
