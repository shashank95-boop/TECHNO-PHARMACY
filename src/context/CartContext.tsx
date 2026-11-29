import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../config/firebaseConfig';
import { useAuth } from './AuthContext';
import type { CartItem, Product } from '../types/pharmacy';
import { VALIDATION_LIMITS } from '../types/pharmacy';

interface CartContextValue {
  items: CartItem[];
  loading: boolean;
  totalItems: number;
  subtotal: number;
  mrpTotal: number;
  discountTotal: number;
  deliveryFee: number;
  totalAmount: number;
  requiresPrescription: boolean;
  addToCart: (product: Product, quantity?: number) => Promise<void>;
  updateQuantity: (productId: string, quantity: number) => Promise<void>;
  removeFromCart: (productId: string) => Promise<void>;
  clearCart: () => Promise<void>;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { user, isVerified, authReady } = useAuth();
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!authReady) return;

    if (!user || !isVerified) {
      return;
    }

    setLoading(true);
    const cartPath = `users/${user.uid}/cart`;
    const unsub = onSnapshot(
      collection(db, 'users', user.uid, 'cart'),
      (snap) => {
        const next: CartItem[] = snap.docs.map((d) => d.data() as CartItem);
        setItems(next);
        setLoading(false);
      },
      (error) => {
        setLoading(false);
        handleFirestoreError(error, OperationType.LIST, cartPath);
      }
    );

    return () => unsub();
  }, [user, isVerified, authReady]);

  const addToCart = useCallback(
    async (product: Product, quantity = 1) => {
      const clampedQty = Math.min(Math.max(1, Math.floor(quantity)), VALIDATION_LIMITS.CART_QTY_MAX);

      if (!user || !isVerified) {
        setItems((prev) => {
          const existing = prev.find((item) => item.productId === product.id);
          if (existing) {
            return prev.map((item) =>
              item.productId === product.id
                ? {
                    ...item,
                    quantity: Math.min(item.quantity + clampedQty, VALIDATION_LIMITS.CART_QTY_MAX),
                  }
                : item
            );
          }
          return [
            ...prev,
            {
              productId: product.id,
              name: product.name.slice(0, 180),
              brand: product.brand.slice(0, 80),
              category: product.category,
              price: product.price,
              mrp: product.mrp,
              discountPercentage: product.discountPercentage,
              imageUrl: product.imageUrl,
              requiresPrescription: product.requiresPrescription,
              quantity: clampedQty,
            },
          ];
        });
        return;
      }

      const itemRef = doc(db, 'users', user.uid, 'cart', product.id);
      const itemPath = `users/${user.uid}/cart/${product.id}`;
      try {
        const snap = await getDoc(itemRef);
        if (snap.exists()) {
          const currentQty = (snap.data() as CartItem).quantity || 0;
          const nextQty = Math.min(currentQty + clampedQty, VALIDATION_LIMITS.CART_QTY_MAX);
          await updateDoc(itemRef, {
            quantity: nextQty,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(itemRef, {
            productId: product.id,
            name: product.name.slice(0, 180),
            brand: product.brand.slice(0, 80),
            category: product.category,
            price: product.price,
            mrp: product.mrp,
            discountPercentage: product.discountPercentage,
            imageUrl: product.imageUrl,
            requiresPrescription: product.requiresPrescription,
            quantity: clampedQty,
            addedAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, itemPath);
      }
    },
    [user, isVerified]
  );

  // Sync any pre-login guest cart items to Firestore once user signs in & verifies
  useEffect(() => {
    if (!user || !isVerified || items.length === 0) return;
    const guestItems = items.filter((item) => !item.addedAt);
    if (guestItems.length === 0) return;

    const syncGuestItems = async () => {
      const batch = writeBatch(db);
      for (const item of guestItems) {
        const ref = doc(db, 'users', user.uid, 'cart', item.productId);
        batch.set(ref, {
          ...item,
          addedAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      try {
        await batch.commit();
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `users/${user.uid}/cart`);
      }
    };

    void syncGuestItems();
  }, [user, isVerified, items]);

  const updateQuantity = useCallback(
    async (productId: string, quantity: number) => {
      if (quantity <= 0) {
        if (!user || !isVerified) {
          setItems((prev) => prev.filter((item) => item.productId !== productId));
          return;
        }
        const path = `users/${user.uid}/cart/${productId}`;
        try {
          await deleteDoc(doc(db, 'users', user.uid, 'cart', productId));
        } catch (error) {
          handleFirestoreError(error, OperationType.DELETE, path);
        }
        return;
      }

      const clamped = Math.min(Math.floor(quantity), VALIDATION_LIMITS.CART_QTY_MAX);
      if (!user || !isVerified) {
        setItems((prev) =>
          prev.map((item) => (item.productId === productId ? { ...item, quantity: clamped } : item))
        );
        return;
      }

      const path = `users/${user.uid}/cart/${productId}`;
      try {
        await updateDoc(doc(db, 'users', user.uid, 'cart', productId), {
          quantity: clamped,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    [user, isVerified]
  );

  const removeFromCart = useCallback(
    async (productId: string) => {
      if (!user || !isVerified) {
        setItems((prev) => prev.filter((item) => item.productId !== productId));
        return;
      }
      const path = `users/${user.uid}/cart/${productId}`;
      try {
        await deleteDoc(doc(db, 'users', user.uid, 'cart', productId));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, path);
      }
    },
    [user, isVerified]
  );

  const clearCart = useCallback(async () => {
    if (!user || !isVerified) {
      setItems([]);
      return;
    }
    if (items.length === 0) return;
    const batch = writeBatch(db);
    for (const item of items) {
      batch.delete(doc(db, 'users', user.uid, 'cart', item.productId));
    }
    try {
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `users/${user.uid}/cart`);
    }
  }, [user, isVerified, items]);

  const totals = useMemo(() => {
    const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const mrpTotal = items.reduce((sum, item) => sum + item.mrp * item.quantity, 0);
    const discountTotal = Math.max(0, mrpTotal - subtotal);
    const deliveryFee = subtotal === 0 || subtotal >= 499 ? 0 : 39;
    const totalAmount = subtotal + deliveryFee;
    const requiresPrescription = items.some((item) => item.requiresPrescription);
    return {
      totalItems,
      subtotal,
      mrpTotal,
      discountTotal,
      deliveryFee,
      totalAmount,
      requiresPrescription,
    };
  }, [items]);

  return (
    <CartContext.Provider
      value={{
        items,
        loading,
        ...totals,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
