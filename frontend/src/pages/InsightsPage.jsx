import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getDashboardData } from '../api/getDashboardData.js';
import { getAIInsights } from '../api/ai.js';

const InsightsPage = () => {
  const navigate = useNavigate();
  const [user] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('user') || 'null');
    } catch {
      localStorage.removeItem('user');
      return null;
    }
  });
  const [data, setData] = useState({ balance: 0, income: 0, expense: 0, transaction: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [aiInsights, setAiInsights] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');

  const requestAIInsights = useCallback(async () => {
    setAiLoading(true);
    setAiError('');
    try {
      setAiInsights(await getAIInsights());
    } catch (requestError) {
      setAiError(requestError.response?.data?.message || 'Could not generate AI insights. Please try again.');
    } finally {
      setAiLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!localStorage.getItem('token')) {
      navigate('/login');
      return;
    }
    getDashboardData()
      .then((result) => {
        setData(result);
      })
      .catch((requestError) => {
        setError(requestError.response?.data?.message || 'Could not load insights. Please try again.');
      })
      .finally(() => setLoading(false));
  }, [navigate, requestAIInsights]);

  const categories = useMemo(() => {
    const spending = new Map();
    for (const transaction of data.transaction || []) {
      if (transaction.type === 'expense') {
        const category = transaction.category || 'Other';
        spending.set(category, (spending.get(category) || 0) + Number(transaction.amount));
      }
    }
    return [...spending.entries()]
      .map(([name, amount]) => ({ name, amount }))
      .sort((first, second) => second.amount - first.amount);
  }, [data.transaction]);

  const savingsRate = data.income > 0
    ? Math.max(0, ((data.income - data.expense) / data.income) * 100)
    : 0;
  const topCategory = categories[0];
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center bg-[#FAFAFA] text-indigo-600">Preparing your insights...</div>;
  }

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
              <Link key={path} to={path} className={`text-sm font-medium ${path === '/insights' ? 'text-indigo-600' : 'text-slate-600 hover:text-slate-900'}`}>{label}</Link>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <span className="hidden text-sm font-medium text-slate-700 sm:block">{user?.username || 'Account'}</span>
            <button type="button" onClick={handleLogout} className="text-sm text-slate-500 hover:text-slate-800">Log out</button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-7">
          <h1 className="text-2xl font-bold text-slate-900">Your financial insights</h1>
          <p className="mt-1 text-slate-500">A breakdown of your recorded spending, with optional Gemini-powered observations.</p>
        </div>

        {error && <div role="alert" className="mb-5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">{error}</div>}

        <section className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ['Total balance', data.balance, 'text-slate-900'],
            ['Total income', data.income, 'text-emerald-600'],
            ['Total expenses', data.expense, 'text-rose-600'],
            ['Savings rate', savingsRate, 'text-indigo-600'],
          ].map(([label, amount, color]) => (
            <article key={label} className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">{label}</p>
              <p className={`mt-2 text-2xl font-bold ${color}`}>
                {label === 'Savings rate' ? `${Number(amount).toFixed(1)}%` : `$${Number(amount).toFixed(2)}`}
              </p>
            </article>
          ))}
        </section>

        <div className="grid gap-6 lg:grid-cols-3">
          <section className="rounded-xl border border-slate-100 bg-white p-6 shadow-sm lg:col-span-2">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">Spending by category</h2>
                <p className="mt-1 text-xs text-slate-500">Based on your 100 most recent transactions.</p>
              </div>
              <Link to="/transactions" className="text-sm font-medium text-indigo-600 hover:text-indigo-700">Transactions →</Link>
            </div>
            {categories.length ? (
              <div className="space-y-5">
                {categories.map((category) => (
                  <div key={category.name}>
                    <div className="mb-1.5 flex justify-between text-sm">
                      <span className="text-slate-600">{category.name}</span>
                      <span className="font-medium text-slate-900">${category.amount.toFixed(2)}</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                      <div className="h-full rounded-full bg-indigo-600" style={{ width: `${Math.min(100, (category.amount / categories[0].amount) * 100)}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-xl bg-slate-50 px-5 py-10 text-center">
                <p className="font-medium text-slate-700">No spending data yet</p>
                <p className="mt-1 text-sm text-slate-500">Add some expenses and your category breakdown will appear here.</p>
                <Link to="/transactions" className="mt-4 inline-block text-sm font-semibold text-indigo-600">Add a transaction</Link>
              </div>
            )}
          </section>

          <aside className="rounded-xl bg-gradient-to-br from-indigo-600 to-violet-700 p-6 text-white">
            <p className="text-sm font-medium text-indigo-100">Quick observation</p>
            <h2 className="mt-3 text-xl font-bold">Your recorded activity</h2>
            <p className="mt-3 text-sm leading-6 text-white/85">
              {!data.transaction?.length
                ? 'Start by recording income and expenses. Kosh will summarize the information you enter.'
                : data.expense > data.income
                  ? 'Your expenses are currently greater than your income in the recorded transactions. Check your recent activity for anything unexpected.'
                  : topCategory
                    ? `${topCategory.name} is your highest expense category in the recent transactions shown.`
                    : 'You have recorded income, but no expenses yet.'}
            </p>
            <p className="mt-6 border-t border-white/20 pt-4 text-xs leading-5 text-indigo-100">
              Summaries are calculated from your entries and are not investment or financial advice.
            </p>
          </aside>
        </div>

        <section className="mt-6 rounded-xl border border-slate-100 bg-white p-6 shadow-sm">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-semibold text-slate-900">AI spending insights</h2>
                <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700">Gemini</span>
              </div>
              <p className="mt-1 text-sm text-slate-500">Generated from category and monthly totals only. Transaction descriptions are not sent.</p>
            </div>
            {data.transaction?.length > 0 && (
              <button type="button" onClick={requestAIInsights} disabled={aiLoading} className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50">
                {aiLoading ? 'Generating...' : aiInsights ? 'Refresh insights' : 'Generate insights'}
              </button>
            )}
          </div>

          {aiLoading && <p className="text-sm text-slate-500">Generating insights from your recent spending...</p>}
          {aiError && (
            <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-rose-50 p-4 text-sm text-rose-700">
              <span>{aiError}</span>
              <button type="button" onClick={requestAIInsights} disabled={aiLoading} className="font-semibold underline">Try again</button>
            </div>
          )}
          {!aiLoading && !aiError && aiInsights && (
            <div className="space-y-5">
              <p className="text-sm leading-6 text-slate-700">{aiInsights.summary}</p>
              {aiInsights.observations?.length > 0 && (
                <div>
                  <h3 className="mb-2 text-sm font-semibold text-slate-900">What stands out</h3>
                  <ul className="list-disc space-y-1 pl-5 text-sm text-slate-600">
                    {aiInsights.observations.map((observation, index) => <li key={`${index}-${observation}`}>{observation}</li>)}
                  </ul>
                </div>
              )}
              {aiInsights.suggestions?.length > 0 && (
                <div>
                  <h3 className="mb-2 text-sm font-semibold text-slate-900">Budgeting ideas</h3>
                  <ul className="list-disc space-y-1 pl-5 text-sm text-slate-600">
                    {aiInsights.suggestions.map((suggestion, index) => <li key={`${index}-${suggestion}`}>{suggestion}</li>)}
                  </ul>
                </div>
              )}
              <p className="border-t border-slate-100 pt-4 text-xs leading-5 text-slate-400">
                AI-generated content can be inaccurate and is for general information only—not financial or investment advice.
              </p>
            </div>
          )}
          {!aiLoading && !aiError && !aiInsights && !data.transaction?.length && (
            <p className="text-sm text-slate-500">Add some transactions to generate personalized insights.</p>
          )}
        </section>
      </main>
    </div>
  );
};

export default InsightsPage;
