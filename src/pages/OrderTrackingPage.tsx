import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  FileText,
  Package,
  Phone,
  Truck,
  XCircle,
} from 'lucide-react';
import {
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../config/firebaseConfig';
import { useAuth } from '../context/AuthContext';
import { ORDER_STATUS_SEQUENCE, Order } from '../types/pharmacy';
import { ProductImage } from '../components/ProductImage';

export function OrderTrackingPage() {
  const { user, isVerified, authReady } = useAuth();
  const location = useLocation();
  const newOrderId = (location.state as { newOrderId?: string } | null)?.newOrderId;

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  useEffect(() => {
    if (!authReady) return;
    if (!user || !isVerified) {
      setOrders([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const ordersPath = 'orders';
    const q = query(
      collection(db, 'orders'),
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );

    const unsub = onSnapshot(
      q,
      (snap) => {
        setOrders(snap.docs.map((d) => d.data() as Order));
        setLoading(false);
      },
      (error) => {
        setLoading(false);
        handleFirestoreError(error, OperationType.LIST, ordersPath);
      }
    );

    return () => unsub();
  }, [user, isVerified, authReady]);

  const handleCancelOrder = async (order: Order) => {
    if (order.status !== 'Order Placed') return;
    setCancellingId(order.orderId);
    const path = `orders/${order.orderId}`;
    try {
      await updateDoc(doc(db, 'orders', order.orderId), {
        status: 'Cancelled',
        statusHistory: [
          ...(order.statusHistory || []),
          {
            status: 'Cancelled',
            timestamp: new Date().toISOString(),
            note: 'Order cancelled by customer prior to packing.',
            actor: order.customerName,
          },
        ],
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    } finally {
      setCancellingId(null);
    }
  };

  if (!user || !isVerified) {
    return (
      <main className="max-w-3xl mx-auto px-4 py-16 text-center">
        <div className="bg-white border border-slate-200 rounded-2xl p-10">
          <Package className="w-10 h-10 text-emerald-700 mx-auto mb-3" />
          <h1 className="font-display text-2xl font-bold text-slate-900 mb-2">
            Track Your Pharmacy Orders
          </h1>
          <p className="text-sm text-slate-600 mb-6">
            Sign in to view live order updates synced directly from our dispensary and delivery
            riders.
          </p>
          <Link
            to="/auth"
            state={{ from: '/orders' }}
            className="inline-block px-5 py-2.5 bg-emerald-700 text-white text-sm font-semibold rounded-lg hover:bg-emerald-800 transition-colors"
          >
            Sign In to View Orders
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
            My Orders & Live Rider Tracking
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Order milestones update automatically in real time as riders pack and deliver.
          </p>
        </div>
        <Link
          to="/rider"
          className="text-xs font-semibold text-emerald-800 hover:underline whitespace-nowrap"
        >
          Open Rider Dispatch Portal →
        </Link>
      </div>

      {newOrderId && (
        <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-3 text-sm text-emerald-950">
          <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
          <span>
            Order <span className="font-mono font-semibold">{newOrderId}</span> confirmed —
            preparing shipment.
          </span>
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div key={i} className="h-52 bg-white border border-slate-200 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
          <Clock className="w-10 h-10 text-slate-400 mx-auto mb-3" />
          <h2 className="font-display text-xl font-bold text-slate-900 mb-2">
            No Orders Placed Yet
          </h2>
          <p className="text-sm text-slate-600 mb-6">
            Add medicines or wellness items to your cart to track live delivery here.
          </p>
          <Link
            to="/"
            className="inline-block px-5 py-2.5 bg-emerald-700 text-white text-sm font-semibold rounded-lg hover:bg-emerald-800 transition-colors"
          >
            Browse Catalog
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => {
            const currentStepIdx = ORDER_STATUS_SEQUENCE.indexOf(order.status);
            const isCancelled = order.status === 'Cancelled';

            return (
              <article
                key={order.orderId}
                className="bg-white border border-slate-200 rounded-2xl p-6"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-1">
                      <span className="font-mono font-semibold text-slate-900">
                        {order.orderId}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {order.paymentMethod} ({order.paymentStatus === 'paid' ? 'Paid' : 'Pending'})
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{order.itemCount} items</span>
                    </div>
                    <p className="text-sm font-semibold text-slate-900">
                      Current Status:{' '}
                      <span className={isCancelled ? 'text-red-700' : 'text-emerald-800'}>
                        {order.status}
                      </span>
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    <span className="text-lg font-bold text-slate-900 font-mono tabular-nums">
                      ₹{order.totalAmount}
                    </span>
                    {order.status === 'Order Placed' && (
                      <button
                        type="button"
                        disabled={cancellingId === order.orderId}
                        onClick={() => void handleCancelOrder(order)}
                        className="px-3 py-1.5 border border-red-200 text-red-700 text-xs font-semibold rounded-lg hover:bg-red-50 transition-colors"
                      >
                        {cancellingId === order.orderId ? 'Cancelling...' : 'Cancel Order'}
                      </button>
                    )}
                  </div>
                </div>

                {/* Live 5-Step Progress Bar */}
                {isCancelled ? (
                  <div className="my-5 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2.5 text-sm text-red-900">
                    <XCircle className="w-5 h-5 text-red-700 shrink-0" />
                    <span>This order has been cancelled.</span>
                  </div>
                ) : (
                  <div className="my-6">
                    <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
                      {ORDER_STATUS_SEQUENCE.map((step, idx) => {
                        const completed = idx <= currentStepIdx;
                        const isCurrent = idx === currentStepIdx;
                        return (
                          <div
                            key={step}
                            className={`p-3 rounded-xl border ${
                              isCurrent
                                ? 'border-emerald-700 bg-emerald-50'
                                : completed
                                  ? 'border-emerald-200 bg-white'
                                  : 'border-slate-200 bg-slate-50 opacity-70'
                            }`}
                          >
                            <div className="flex items-center justify-between mb-1.5">
                              <span className="text-xs font-mono text-slate-500">0{idx + 1}</span>
                              {completed && (
                                <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                              )}
                            </div>
                            <p
                              className={`text-xs font-semibold ${
                                completed ? 'text-slate-900' : 'text-slate-500'
                              }`}
                            >
                              {step}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Assigned Rider & Address */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-4 border-t border-slate-100 text-xs">
                  <div>
                    <p className="font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                      Delivery Destination
                    </p>
                    <p className="text-sm font-medium text-slate-900">{order.customerName}</p>
                    <p className="text-slate-600 mt-0.5">
                      {order.addressLine}, {order.city}, {order.state} —{' '}
                      <span className="font-mono">{order.pincode}</span>
                    </p>
                    {order.requiresPrescription && order.prescriptionUrl && (
                      <a
                        href={order.prescriptionUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 mt-2 text-emerald-800 font-semibold hover:underline"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        View Attached Prescription
                      </a>
                    )}
                  </div>

                  <div>
                    <p className="font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                      Assigned Rider
                    </p>
                    {order.riderId ? (
                      <div className="space-y-1">
                        <p className="text-sm font-medium text-slate-900 flex items-center gap-1.5">
                          <Truck className="w-4 h-4 text-emerald-700" />
                          {order.riderName}
                        </p>
                        <p className="text-slate-600 font-mono flex items-center gap-1.5">
                          <Phone className="w-3.5 h-3.5 text-slate-400" />
                          {order.riderPhone}
                        </p>
                      </div>
                    ) : (
                      <p className="text-slate-500">
                        Awaiting dispatch assignment from nearest Techno Pharmacy hub.
                      </p>
                    )}
                  </div>
                </div>

                {/* Items List */}
                <div className="pt-4 border-t border-slate-100">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {order.items.map((item) => (
                      <div
                        key={item.productId}
                        className="flex items-center gap-3 p-2.5 bg-slate-50 rounded-lg border border-slate-200"
                      >
                        <div className="w-12 h-10 rounded overflow-hidden bg-white shrink-0">
                          <ProductImage
                            src={item.imageUrl}
                            alt={item.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold text-slate-900 truncate">
                            {item.name}
                          </p>
                          <p className="text-xs text-slate-500 font-mono tabular-nums">
                            Qty {item.quantity} × ₹{item.price}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
