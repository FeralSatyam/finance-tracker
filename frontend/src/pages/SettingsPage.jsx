import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const SettingsPage = () => {
  const navigate = useNavigate();
  const [user] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('user') || 'null');
    } catch {
      localStorage.removeItem('user');
      return null;
    }
  });

  useEffect(() => {
    if (!localStorage.getItem('token')) {
      navigate('/login');
      return;
    }
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA]">
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/dashboard" className="flex items-center gap-2 text-lg font-bold text-slate-900">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-sm text-white">K</span>
            Kosh
          </Link>
          <nav className="hidden items-center gap-8 md:flex">
            {[['Dashboard', '/dashboard'], ['Transactions', '/transactions'], ['Insights', '/insights'], ['Settings', '/settings']].map(([label, path]) => (
              <Link key={path} to={path} className={`text-sm font-medium ${path === '/settings' ? 'text-indigo-600' : 'text-slate-600 hover:text-slate-900'}`}>{label}</Link>
            ))}
          </nav>
          <button type="button" onClick={handleLogout} className="text-sm text-slate-500 hover:text-slate-800">Log out</button>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <h1 className="text-2xl font-bold text-slate-900">Account</h1>
        <p className="mt-1 text-slate-500">Your Kosh account details.</p>

        <section className="mt-6 rounded-xl border border-slate-100 bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50 text-lg font-semibold text-indigo-600">
              {user?.username?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div>
              <h2 className="font-semibold text-slate-900">{user?.username || 'Account'}</h2>
              <p className="text-sm text-slate-500">Personal finance account</p>
            </div>
          </div>
          <dl className="divide-y divide-slate-100">
            <div className="grid gap-1 py-4 sm:grid-cols-3">
              <dt className="text-sm text-slate-500">Name</dt>
              <dd className="text-sm font-medium text-slate-800 sm:col-span-2">{user?.username || 'Not available'}</dd>
            </div>
            <div className="grid gap-1 py-4 sm:grid-cols-3">
              <dt className="text-sm text-slate-500">Email</dt>
              <dd className="text-sm font-medium text-slate-800 sm:col-span-2">{user?.email || 'Not available'}</dd>
            </div>
          </dl>
        </section>
      </main>
    </div>
  );
};

export default SettingsPage;
