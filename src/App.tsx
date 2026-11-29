import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { ProductDetailsPage } from './pages/ProductDetailsPage';
import { AuthPage } from './pages/AuthPage';
import { ProfileSetupPage } from './pages/ProfileSetupPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { OrderTrackingPage } from './pages/OrderTrackingPage';
import { RiderPortalPage } from './pages/RiderPortalPage';
import { AdminCatalogPage } from './pages/AdminCatalogPage';

function FirstLoginProfileGuard({ children }: { children: React.ReactNode }) {
  const { needsProfileCompletion } = useAuth();
  const location = useLocation();

  if (needsProfileCompletion && location.pathname !== '/profile-setup' && location.pathname !== '/auth') {
    return <Navigate to="/profile-setup" replace state={{ from: location.pathname }} />;
  }

  return <>{children}</>;
}

function AppShell() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Navbar />
      <div className="flex-1">
        <FirstLoginProfileGuard>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/product/:id" element={<ProductDetailsPage />} />
            <Route path="/auth" element={<AuthPage />} />
            <Route path="/profile-setup" element={<ProfileSetupPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/orders" element={<OrderTrackingPage />} />
            <Route path="/rider" element={<RiderPortalPage />} />
            <Route path="/admin" element={<AdminCatalogPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </FirstLoginProfileGuard>
      </div>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <CartProvider>
          <BrowserRouter>
            <AppShell />
          </BrowserRouter>
        </CartProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
