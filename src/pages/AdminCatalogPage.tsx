import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Database, CheckCircle2, ShieldAlert, UploadCloud } from 'lucide-react';
import { doc, serverTimestamp, writeBatch } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../config/firebaseConfig';
import { useAuth } from '../context/AuthContext';
import { generate10000Products } from '../data/productGenerator';
import {
  checkFirestoreCatalogCount,
  invalidateCatalogSourceCache,
} from '../services/catalogService';

export function AdminCatalogPage() {
  const { user, isAdmin } = useAuth();
  const [firestoreCount, setFirestoreCount] = useState<number | null>(null);
  const [seeding, setSeeding] = useState(false);
  const [progressCount, setProgressCount] = useState(0);
  const [targetCount, setTargetCount] = useState(0);
  const [statusMessage, setStatusMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    void checkFirestoreCatalogCount().then(setFirestoreCount);
  }, []);

  const runBatchSeed = async (limitTotal: number) => {
    setError('');
    setStatusMessage('');
    setSeeding(true);
    const allProducts = generate10000Products().slice(0, limitTotal);
    setTargetCount(allProducts.length);
    setProgressCount(0);

    const BATCH_SIZE = 500;
    const totalBatches = Math.ceil(allProducts.length / BATCH_SIZE);

    try {
      for (let b = 0; b < totalBatches; b++) {
        const start = b * BATCH_SIZE;
        const slice = allProducts.slice(start, start + BATCH_SIZE);
        const batch = writeBatch(db);
        for (const product of slice) {
          batch.set(doc(db, 'products', product.id), {
            ...product,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        await batch.commit();
        setProgressCount(Math.min(start + BATCH_SIZE, allProducts.length));
      }

      invalidateCatalogSourceCache();
      const updatedCount = await checkFirestoreCatalogCount();
      setFirestoreCount(updatedCount);
      setStatusMessage(
        `Successfully uploaded ${allProducts.length.toLocaleString()} products into Cloud Firestore.`
      );
    } catch (err) {
      setSeeding(false);
      handleFirestoreError(err, OperationType.WRITE, 'products');
    } finally {
      setSeeding(false);
    }
  };

  if (!user || !isAdmin) {
    return (
      <main className="max-w-3xl mx-auto px-4 py-16 text-center">
        <div className="bg-white border border-slate-200 rounded-2xl p-10">
          <ShieldAlert className="w-10 h-10 text-red-700 mx-auto mb-3" />
          <h1 className="font-display text-2xl font-bold text-slate-900 mb-2">
            Administrator Access Required
          </h1>
          <p className="text-sm text-slate-600 mb-6">
            Sign in with the verified pharmacy administrator account to run the Firestore catalog
            seeder.
          </p>
          <Link
            to="/auth"
            state={{ from: '/admin' }}
            className="inline-block px-5 py-2.5 bg-emerald-700 text-white text-sm font-semibold rounded-lg hover:bg-emerald-800 transition-colors"
          >
            Sign In as Admin
          </Link>
        </div>
      </main>
    );
  }

  const pct = targetCount > 0 ? Math.round((progressCount / targetCount) * 100) : 0;

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
        <div className="flex items-center gap-3 mb-2">
          <Database className="w-6 h-6 text-emerald-700" />
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Firestore 10,000-Product Bulk Seeder
          </h1>
        </div>
        <p className="text-sm text-slate-600 mb-6">
          Populate your live Cloud Firestore <code className="font-mono text-xs">products</code>{' '}
          collection in 500-document atomic batches directly from your authenticated admin session
          (or run <code className="font-mono text-xs">node seedProducts.js</code> from terminal).
        </p>

        <div className="p-5 bg-slate-50 border border-slate-200 rounded-xl mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Live Firestore Documents
            </p>
            <p className="font-mono text-3xl font-bold text-slate-900 tabular-nums mt-1">
              {firestoreCount === null ? '...' : firestoreCount.toLocaleString()}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              disabled={seeding}
              onClick={() => void runBatchSeed(500)}
              className="px-4 py-2.5 bg-white border border-slate-300 text-slate-800 text-xs font-semibold rounded-lg hover:bg-slate-100 transition-colors disabled:opacity-50"
            >
              Seed First 500 SKUs
            </button>
            <button
              type="button"
              disabled={seeding}
              onClick={() => void runBatchSeed(10000)}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-700 text-white text-xs font-semibold rounded-lg hover:bg-emerald-800 transition-colors disabled:opacity-50"
            >
              <UploadCloud className="w-4 h-4" />
              {seeding ? `Seeding (${pct}%)...` : 'Seed All 10,000 Products'}
            </button>
          </div>
        </div>

        {seeding && (
          <div className="mb-6">
            <div className="flex justify-between text-xs font-mono text-slate-600 mb-1.5">
              <span>Batch Upload Progress</span>
              <span className="tabular-nums">
                {progressCount.toLocaleString()} / {targetCount.toLocaleString()} ({pct}%)
              </span>
            </div>
            <div className="h-2.5 w-full bg-slate-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-700 transition-all duration-200"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        )}

        {error && (
          <div className="mb-4 p-3.5 bg-red-50 border border-red-200 rounded-xl text-xs text-red-900">
            {error}
          </div>
        )}

        {statusMessage && (
          <div className="flex items-center gap-2.5 p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-sm text-emerald-950">
            <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
            <span>{statusMessage}</span>
          </div>
        )}
      </div>
    </main>
  );
}
