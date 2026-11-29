import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <h3 className="font-display text-base font-bold text-slate-900 mb-2">
              Techno Pharmacy
            </h3>
            <p className="text-sm text-slate-600 max-w-md leading-relaxed">
              Licensed digital pharmacy delivering prescription medicines, clinical devices, and
              everyday wellness essentials with temperature-controlled fulfillment and live rider
              dispatch.
            </p>
          </div>
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
              Storefront
            </h4>
            <ul className="space-y-2 text-sm text-slate-600">
              <li>
                <Link to="/" className="hover:text-slate-900 transition-colors">
                  All 10,000+ Products
                </Link>
              </li>
              <li>
                <Link to="/cart" className="hover:text-slate-900 transition-colors">
                  Cart & Prescription Upload
                </Link>
              </li>
              <li>
                <Link to="/orders" className="hover:text-slate-900 transition-colors">
                  Live Order Tracking
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
              Operations
            </h4>
            <ul className="space-y-2 text-sm text-slate-600">
              <li>
                <Link to="/auth" className="hover:text-slate-900 transition-colors">
                  Customer Sign In
                </Link>
              </li>
              <li>
                <Link to="/rider" className="hover:text-slate-900 transition-colors">
                  Rider Dispatch Portal
                </Link>
              </li>
              <li>
                <Link to="/admin" className="hover:text-slate-900 transition-colors">
                  Admin Catalog Seeder
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-200 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} Techno Pharmacy Healthcare Pvt. Ltd. All rights reserved.</p>
          <p>Prescription medicines are dispensed solely against valid physician orders.</p>
        </div>
      </div>
    </footer>
  );
}
