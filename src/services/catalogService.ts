import {
  collection,
  doc,
  getCountFromServer,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  QueryConstraint,
  startAfter,
  where,
  DocumentSnapshot,
} from 'firebase/firestore';
import { db } from '../config/firebaseConfig';
import { generate10000Products } from '../data/productGenerator';
import type { Product, ProductCategory } from '../types/pharmacy';

export type SortOption = 'relevance' | 'price_asc' | 'price_desc' | 'discount_desc';

export interface CatalogQueryParams {
  search?: string;
  category?: ProductCategory | 'All';
  dealsOnly?: boolean;
  rxFilter?: 'all' | 'rx' | 'otc';
  sort?: SortOption;
  pageSize?: number;
  offset?: number;
  firestoreCursor?: DocumentSnapshot | null;
}

export interface CatalogQueryResult {
  products: Product[];
  totalMatched: number;
  hasMore: boolean;
  nextCursor: DocumentSnapshot | null;
  source: 'firestore' | 'catalog_index';
}

let firestoreSeededCache: boolean | null = null;

export async function checkFirestoreCatalogCount(): Promise<number> {
  try {
    const snap = await getCountFromServer(collection(db, 'products'));
    const count = snap.data().count;
    firestoreSeededCache = count > 0;
    return count;
  } catch {
    firestoreSeededCache = false;
    return 0;
  }
}

export function invalidateCatalogSourceCache() {
  firestoreSeededCache = null;
}

export async function fetchCatalogProducts(params: CatalogQueryParams): Promise<CatalogQueryResult> {
  const {
    search = '',
    category = 'All',
    dealsOnly = false,
    rxFilter = 'all',
    sort = 'relevance',
    pageSize = 24,
    offset = 0,
    firestoreCursor = null,
  } = params;

  if (firestoreSeededCache === null) {
    await checkFirestoreCatalogCount();
  }

  // Query live Firestore when seeded and no multi-filter conflict prevents composite index match
  if (firestoreSeededCache && !dealsOnly && rxFilter === 'all') {
    try {
      const normalizedSearch = search.trim().toLowerCase().split(/\s+/)[0] || '';
      const constraints: QueryConstraint[] = [];

      if (normalizedSearch.length >= 2) {
        constraints.push(where('searchKeywords', 'array-contains', normalizedSearch));
      } else if (category !== 'All') {
        constraints.push(where('category', '==', category));
      }

      if (sort === 'price_asc') {
        constraints.push(orderBy('price', 'asc'));
      } else if (sort === 'price_desc') {
        constraints.push(orderBy('price', 'desc'));
      } else if (sort === 'discount_desc') {
        constraints.push(orderBy('discountPercentage', 'desc'));
      }

      if (firestoreCursor) {
        constraints.push(startAfter(firestoreCursor));
      }
      constraints.push(limit(pageSize + 1));

      const q = query(collection(db, 'products'), ...constraints);
      const snap = await getDocs(q);
      const docs = snap.docs;
      const hasMore = docs.length > pageSize;
      const sliced = hasMore ? docs.slice(0, pageSize) : docs;

      let mapped = sliced.map((d) => d.data() as Product);
      if (normalizedSearch && category !== 'All') {
        mapped = mapped.filter((p) => p.category === category);
      }

      return {
        products: mapped,
        totalMatched: hasMore ? (offset + mapped.length + pageSize) : offset + mapped.length,
        hasMore,
        nextCursor: sliced.length > 0 ? sliced[sliced.length - 1] : null,
        source: 'firestore',
      };
    } catch {
      // Fall back smoothly to deterministic 10,000-product index if composite index is still building
    }
  }

  // Fast indexed query across all 10,000 products
  const allProducts = generate10000Products();
  const terms = search
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);

  let filtered = allProducts;

  if (category !== 'All') {
    filtered = filtered.filter((p) => p.category === category);
  }
  if (dealsOnly) {
    filtered = filtered.filter((p) => p.discountPercentage >= 20);
  }
  if (rxFilter === 'rx') {
    filtered = filtered.filter((p) => p.requiresPrescription);
  } else if (rxFilter === 'otc') {
    filtered = filtered.filter((p) => !p.requiresPrescription);
  }

  if (terms.length > 0) {
    filtered = filtered.filter((p) => {
      const haystack = `${p.name} ${p.brand} ${p.category} ${p.subcategory} ${p.composition} ${p.id}`.toLowerCase();
      return terms.every((t) => haystack.includes(t));
    });
  }

  if (sort !== 'relevance') {
    filtered = [...filtered].sort((a, b) => {
      if (sort === 'price_asc') return a.price - b.price;
      if (sort === 'price_desc') return b.price - a.price;
      return b.discountPercentage - a.discountPercentage;
    });
  }

  const pageItems = filtered.slice(offset, offset + pageSize);
  return {
    products: pageItems,
    totalMatched: filtered.length,
    hasMore: offset + pageSize < filtered.length,
    nextCursor: null,
    source: 'catalog_index',
  };
}

export async function fetchProductById(productId: string): Promise<Product | null> {
  if (!productId) return null;
  try {
    const snap = await getDoc(doc(db, 'products', productId));
    if (snap.exists()) {
      return snap.data() as Product;
    }
  } catch {
    // fallback to catalog index if offline or unseeded
  }
  const all = generate10000Products();
  return all.find((p) => p.id === productId) || null;
}
