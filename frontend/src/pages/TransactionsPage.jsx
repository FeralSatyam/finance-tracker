import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import TransactionModal from '../components/TransactionModal.jsx';
import { createTransaction, deleteTransaction, getTransaction, updateTransaction } from '../api/transactions.js';

const TransactionsPage = () => {
  const navigate = useNavigate();
  const [user] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('user') || 'null');
    } catch {
      localStorage.removeItem('user');
      return null;
    }
  });
  const [transactions, setTransactions] = useState([]);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState('expense');
  const [editingTransaction, setEditingTransaction] = useState(null);

  const loadTransactions = async () => {
    try {
      const response = await getTransaction();
      setTransactions(response.transactions || []);
      setError('');
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not load transactions. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!localStorage.getItem('token')) {
      navigate('/login');
      return;
    }
    getTransaction()
      .then((response) => setTransactions(response.transactions || []))
      .catch((requestError) => {
        setError(requestError.response?.data?.message || 'Could not load transactions. Please try again.');
      })
      .finally(() => setLoading(false));
  }, [navigate]);

  const filteredTransactions = useMemo(() => transactions.filter((transaction) => {
    const matchesType = filter === 'all' || transaction.type === filter;
    const query = searchTerm.trim().toLowerCase();
    const matchesSearch = !query ||
      transaction.description?.toLowerCase().includes(query) ||
      transaction.category?.toLowerCase().includes(query);
    return matchesType && matchesSearch;
  }), [filter, searchTerm, transactions]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const openModal = (type) => {
    setEditingTransaction(null);
    setModalType(type);
    setIsModalOpen(true);
  };

  const handleSave = async (data) => {
    if (editingTransaction) {
      await updateTransaction(editingTransaction._id, data);
    } else {
      await createTransaction(data);
    }
    await loadTransactions();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this transaction? This cannot be undone.')) return;
    try {
      await deleteTransaction(id);
      setTransactions((current) => current.filter((transaction) => transaction._id !== id));
      setError('');
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not delete this transaction.');
    }
  };

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center bg-[#FAFAFA] text-indigo-600">Loading transactions...</div>;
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
              <Link key={path} to={path} className={`text-sm font-medium ${path === '/transactions' ? 'text-indigo-600' : 'text-slate-600 hover:text-slate-900'}`}>{label}</Link>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <span className="hidden text-sm font-medium text-slate-700 sm:block">{user?.username || 'Account'}</span>
            <button type="button" onClick={handleLogout} className="text-sm text-slate-500 hover:text-slate-800">Log out</button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Transactions</h1>
            <p className="mt-1 text-slate-500">A clear view of your income and spending.</p>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={() => openModal('income')} className="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700">Add income</button>
            <button type="button" onClick={() => openModal('expense')} className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700">Add expense</button>
          </div>
        </div>

        {error && <div role="alert" className="mb-5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">{error}</div>}

        <section className="mb-5 flex flex-col gap-3 rounded-xl border border-slate-100 bg-white p-4 sm:flex-row">
          <input
            type="search"
            placeholder="Search descriptions or categories..."
            aria-label="Search transactions"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            className="min-w-0 flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-indigo-500"
          />
          <div className="flex gap-2">
            {['all', 'income', 'expense'].map((type) => (
              <button key={type} type="button" onClick={() => setFilter(type)} className={`rounded-lg px-4 py-2 text-sm font-medium capitalize ${filter === type ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
                {type}
              </button>
            ))}
          </div>
        </section>

        <section className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px]">
              <thead className="border-b border-slate-100 bg-slate-50">
                <tr>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Description</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Category</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Date</th>
                  <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">Amount</th>
                  <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredTransactions.map((transaction) => (
                  <tr key={transaction._id} className="hover:bg-slate-50">
                    <td className="px-5 py-4 text-sm font-medium text-slate-900">{transaction.description}</td>
                    <td className="px-5 py-4 text-sm text-slate-600">{transaction.category}</td>
                    <td className="px-5 py-4 text-sm text-slate-600">{new Date(transaction.date).toLocaleDateString()}</td>
                    <td className={`px-5 py-4 text-right text-sm font-semibold ${transaction.type === 'income' ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {transaction.type === 'income' ? '+' : '-'}${Number(transaction.amount).toFixed(2)}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="flex justify-end gap-3">
                        <button type="button" onClick={() => {
                          setEditingTransaction(transaction);
                          setModalType(transaction.type);
                          setIsModalOpen(true);
                        }} className="text-sm font-medium text-indigo-600 hover:text-indigo-800">Edit</button>
                        <button type="button" onClick={() => handleDelete(transaction._id)} className="text-sm font-medium text-slate-400 hover:text-rose-600">Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {filteredTransactions.length === 0 && (
            <p className="px-6 py-12 text-center text-sm text-slate-500">
              {transactions.length ? 'No transactions match your search.' : 'No transactions yet. Add your first income or expense.'}
            </p>
          )}
        </section>
      </main>

      <TransactionModal
        key={`${isModalOpen}-${modalType}-${editingTransaction?._id || 'new'}`}
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingTransaction(null);
        }}
        onSubmit={handleSave}
        type={modalType}
        initialData={editingTransaction}
      />
    </div>
  );
};

export default TransactionsPage;
