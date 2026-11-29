import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bike, CheckCircle2, Search, Truck, ArrowRight } from 'lucide-react';
import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../config/firebaseConfig';
import { useAuth } from '../context/AuthContext';
import { ORDER_STATUS_SEQUENCE, Order, OrderStatus } from '../types/pharmacy';

export function RiderPortalPage() {
  const { user, profile, riderProfile, isVerified, isAdmin, isRider, authReady, registerAsRider } =
    useAuth();

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [registering, setRegistering] = useState(false);
  const [regError, setRegError] = useState('');

  const [orders, setOrders] = useState<Order[]>([]);
  const [lookupOrderId, setLookupOrderId] = useState('');
  const [lookupResult, setLookupResult] = useState<Order | null>(null);
  const [lookupError, setLookupError] = useState('');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    setFullName(profile?.fullName || user?.displayName || '');
    setPhone(profile?.phone || user?.phoneNumber || '');
  }, [profile, user]);

  useEffect(() => {
    if (!authReady || !user || !isVerified || (!isRider && !isAdmin)) {
      setOrders([]);
      return;
    }

    if (isAdmin) {
      const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
      const unsub = onSnapshot(
        q,
        (snap) => setOrders(snap.docs.map((d) => d.data() as Order)),
        (err) => handleFirestoreError(err, OperationType.LIST, 'orders')
      );
      return () => unsub();
    }

    // Merge orders assigned to this rider and orders created by this user (for seamless live sync testing)
    let assignedList: Order[] = [];
    let ownList: Order[] = [];
    const merge = () => {
      const map = new Map<string, Order>();
      for (const o of [...assignedList, ...ownList]) {
        map.set(o.orderId, o);
      }
      setOrders(Array.from(map.values()));
    };

    const unsubAssigned = onSnapshot(
      query(collection(db, 'orders'), where('riderId', '==', user.uid), orderBy('createdAt', 'desc')),
      (snap) => {
        assignedList = snap.docs.map((d) => d.data() as Order);
        merge();
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'orders')
    );

    const unsubOwn = onSnapshot(
      query(collection(db, 'orders'), where('userId', '==', user.uid), orderBy('createdAt', 'desc')),
      (snap) => {
        ownList = snap.docs.map((d) => d.data() as Order);
        merge();
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'orders')
    );

    return () => {
      unsubAssigned();
      unsubOwn();
    };
  }, [authReady, user, isVerified, isRider, isAdmin]);

  const handleRegisterRider = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegError('');
    setRegistering(true);
    try {
      await registerAsRider({ fullName, phone, vehicleNumber });
    } catch (err) {
      setRegError(err instanceof Error ? err.message : 'Unable to activate rider profile.');
    } finally {
      setRegistering(false);
    }
  };

  const handleLookupOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setLookupError('');
    setLookupResult(null);
    const trimmed = lookupOrderId.trim();
    if (!trimmed) return;
    try {
      const snap = await getDoc(doc(db, 'orders', trimmed));
      if (!snap.exists()) {
        setLookupError(`No order found with ID ${trimmed}`);
      } else {
        setLookupResult(snap.data() as Order);
      }
    } catch (err) {
      setLookupError(err instanceof Error ? err.message : 'Lookup failed.');
    }
  };

  const handleClaimAndPack = async (order: Order) => {
    if (!user || !riderProfile) return;
    setUpdatingId(order.orderId);
    const path = `orders/${order.orderId}`;
    try {
      await updateDoc(doc(db, 'orders', order.orderId), {
        riderId: user.uid,
        riderName: riderProfile.fullName,
        riderPhone: riderProfile.phone,
        status: 'Packed',
        statusHistory: [
          ...(order.statusHistory || []),
          {
            status: 'Packed',
            timestamp: new Date().toISOString(),
            note: `Order claimed and packed by rider ${riderProfile.fullName} (${riderProfile.vehicleNumber}).`,
            actor: riderProfile.fullName,
          },
        ],
        updatedAt: serverTimestamp(),
      });
      if (lookupResult?.orderId === order.orderId) {
        setLookupResult(null);
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleAdvanceStatus = async (order: Order) => {
    const idx = ORDER_STATUS_SEQUENCE.indexOf(order.status);
    if (idx < 0 || idx >= ORDER_STATUS_SEQUENCE.length - 1) return;
    const nextStatus: OrderStatus = ORDER_STATUS_SEQUENCE[idx + 1];
    setUpdatingId(order.orderId);
    const path = `orders/${order.orderId}`;
    try {
      await updateDoc(doc(db, 'orders', order.orderId), {
        status: nextStatus,
        paymentStatus: nextStatus === 'Delivered' ? 'paid' : order.paymentStatus,
        statusHistory: [
          ...(order.statusHistory || []),
          {
            status: nextStatus,
            timestamp: new Date().toISOString(),
            note: `Status updated to ${nextStatus} via Rider Dispatch.`,
            actor: riderProfile?.fullName || profile?.fullName || 'Rider',
          },
        ],
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    } finally {
      setUpdatingId(null);
    }
  };

  if (!user || !isVerified) {
    return (
      <main className="max-w-3xl mx-auto px-4 py-16 text-center">
        <div className="bg-white border border-slate-200 rounded-2xl p-10">
          <Bike className="w-10 h-10 text-emerald-700 mx-auto mb-3" />
          <h1 className="font-display text-2xl font-bold text-slate-900 mb-2">
            Techno Pharmacy Rider Dispatch
          </h1>
          <p className="text-sm text-slate-600 mb-6">
            Sign in to register as a verified delivery rider and sync live order milestones.
          </p>
          <Link
            to="/auth"
            state={{ from: '/rider' }}
            className="inline-block px-5 py-2.5 bg-emerald-700 text-white text-sm font-semibold rounded-lg hover:bg-emerald-800 transition-colors"
          >
            Sign In to Rider Portal
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Rider Dispatch Console
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Updates pushed here sync live to the Customer &ldquo;My Orders&rdquo; page in real time.
          </p>
        </div>
        <Link
          to="/orders"
          className="text-xs font-semibold text-emerald-800 hover:underline whitespace-nowrap"
        >
          View Customer Tracking →
        </Link>
      </div>

      {!isRider ? (
        <div className="max-w-xl bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
          <div className="flex items-center gap-3 mb-4">
            <Bike className="w-6 h-6 text-emerald-700" />
            <h2 className="font-display text-xl font-bold text-slate-900">
              Activate Rider Dispatch Profile
            </h2>
          </div>
          <p className="text-sm text-slate-600 mb-6">
            Register your verified rider credentials in Firestore to claim orders and update live
            delivery stages.
          </p>

          {regError && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-900">
              {regError}
            </div>
          )}

          <form onSubmit={(e) => void handleRegisterRider(e)} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Rider Full Name
              </label>
              <input
                type="text"
                required
                minLength={2}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Rider Phone Number
              </label>
              <input
                type="tel"
                required
                minLength={8}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-700"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Vehicle Registration Number
              </label>
              <input
                type="text"
                required
                minLength={4}
                value={vehicleNumber}
                onChange={(e) => setVehicleNumber(e.target.value)}
                placeholder="KA01EV4821"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm font-mono uppercase focus:outline-none focus:ring-2 focus:ring-emerald-700"
              />
            </div>
            <button
              type="submit"
              disabled={registering}
              className="w-full py-3 bg-emerald-700 text-white text-sm font-semibold rounded-xl hover:bg-emerald-800 transition-colors"
            >
              {registering ? 'Activating...' : 'Activate Rider Dispatch'}
            </button>
          </form>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Active Rider Banner + Order ID Claim Lookup */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-emerald-800 uppercase tracking-wider">
                  Active Rider
                </p>
                <p className="font-display text-lg font-bold text-slate-900 mt-0.5">
                  {riderProfile?.fullName}
                </p>
                <p className="text-xs text-slate-600 font-mono mt-0.5">
                  {riderProfile?.phone} · {riderProfile?.vehicleNumber}
                </p>
              </div>
              <CheckCircle2 className="w-6 h-6 text-emerald-700 shrink-0" />
            </div>

            <form
              onSubmit={(e) => void handleLookupOrder(e)}
              className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
            >
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={lookupOrderId}
                  onChange={(e) => setLookupOrderId(e.target.value)}
                  placeholder="Enter Order ID (e.g. TPORD-...) to claim"
                  className="w-full pl-10 pr-3 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-700"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2.5 bg-slate-900 text-white text-xs font-semibold rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap"
              >
                Fetch Order
              </button>
            </form>
          </div>

          {lookupError && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-xs text-red-900">
              {lookupError}
            </div>
          )}

          {lookupResult && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs font-mono font-semibold text-emerald-900">
                  {lookupResult.orderId}
                </p>
                <p className="text-sm font-bold text-slate-900 mt-0.5">
                  {lookupResult.customerName} · {lookupResult.city} ({lookupResult.pincode})
                </p>
                <p className="text-xs text-slate-600 mt-0.5">
                  Status: {lookupResult.status} · ₹{lookupResult.totalAmount}
                </p>
              </div>
              {lookupResult.status === 'Order Placed' && !lookupResult.riderId && (
                <button
                  type="button"
                  disabled={updatingId === lookupResult.orderId}
                  onClick={() => void handleClaimAndPack(lookupResult)}
                  className="px-4 py-2.5 bg-emerald-700 text-white text-xs font-semibold rounded-lg hover:bg-emerald-800 transition-colors"
                >
                  Claim & Mark Packed
                </button>
              )}
            </div>
          )}

          {/* Active Dispatch Queue */}
          <section className="space-y-4">
            <h2 className="font-display text-xl font-bold text-slate-900">
              Dispatch Queue ({orders.length})
            </h2>

            {orders.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center text-sm text-slate-600">
                No active orders in your queue yet. Place a customer order or fetch an Order ID
                above to claim.
              </div>
            ) : (
              orders.map((order) => {
                const idx = ORDER_STATUS_SEQUENCE.indexOf(order.status);
                const nextStatus =
                  idx >= 0 && idx < ORDER_STATUS_SEQUENCE.length - 1
                    ? ORDER_STATUS_SEQUENCE[idx + 1]
                    : null;
                const canClaim = order.status === 'Order Placed' && !order.riderId;
                const canAdvance =
                  order.riderId === user.uid &&
                  nextStatus !== null &&
                  order.status !== 'Delivered' &&
                  order.status !== 'Cancelled';

                return (
                  <div
                    key={order.orderId}
                    className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="font-mono font-semibold text-slate-900">
                          {order.orderId}
                        </span>
                        <span>·</span>
                        <span className="font-semibold text-emerald-800">{order.status}</span>
                        <span>·</span>
                        <span className="font-mono">₹{order.totalAmount}</span>
                      </div>
                      <p className="text-sm font-semibold text-slate-900">
                        {order.customerName} ({order.customerPhone})
                      </p>
                      <p className="text-xs text-slate-600">
                        {order.addressLine}, {order.city} — {order.pincode}
                      </p>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      {canClaim && (
                        <button
                          type="button"
                          disabled={updatingId === order.orderId}
                          onClick={() => void handleClaimAndPack(order)}
                          className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-700 text-white text-xs font-semibold rounded-lg hover:bg-emerald-800 transition-colors disabled:opacity-50"
                        >
                          <Truck className="w-4 h-4" />
                          {updatingId === order.orderId ? 'Updating...' : 'Claim & Mark Packed'}
                        </button>
                      )}

                      {canAdvance && nextStatus && (
                        <button
                          type="button"
                          disabled={updatingId === order.orderId}
                          onClick={() => void handleAdvanceStatus(order)}
                          className="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-900 text-white text-xs font-semibold rounded-lg hover:bg-slate-800 transition-colors disabled:opacity-50"
                        >
                          <span>
                            {updatingId === order.orderId
                              ? 'Syncing...'
                              : `Mark ${nextStatus}`}
                          </span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      )}

                      {order.status === 'Delivered' && (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
                          <CheckCircle2 className="w-4 h-4" />
                          Delivered
                        </span>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </section>
        </div>
      )}
    </main>
  );
}
