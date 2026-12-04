import { useState } from 'react';

const categories = [
  'Food', 'Rent', 'Utilities', 'Entertainment', 'Transport',
  'Shopping', 'Healthcare', 'Education', 'Income', 'Other'
];

const emptyForm = () => ({
  amount: '',
  description: '',
  category: 'Other',
  date: new Date().toISOString().slice(0, 10),
  notes: '',
});

const TransactionModal = ({ isOpen, onClose, onSubmit, type, initialData = null }) => {
  const [formData, setFormData] = useState(() => initialData ? {
    amount: String(initialData.amount),
    description: initialData.description || '',
    category: initialData.category || 'Other',
    date: new Date(initialData.date).toISOString().slice(0, 10),
    notes: initialData.notes || '',
  } : emptyForm());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleChange = (event) => {
    setFormData((previous) => ({
      ...previous,
      [event.target.name]: event.target.value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      await onSubmit({
        ...formData,
        amount: Number(formData.amount),
        type: initialData?.type || type,
      });
      onClose();
    } catch (submitError) {
      setError(submitError.response?.data?.message || 'Could not save this transaction. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section role="dialog" aria-modal="true" aria-labelledby="transaction-title" className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
        <div className="mb-5 flex items-center justify-between">
          <h2 id="transaction-title" className="text-xl font-bold text-slate-900">
            {initialData ? 'Edit transaction' : `Add ${type === 'income' ? 'income' : 'expense'}`}
          </h2>
          <button type="button" onClick={onClose} aria-label="Close dialog" className="text-2xl leading-none text-slate-400 hover:text-slate-700">×</button>
        </div>

        {error && <p role="alert" className="mb-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block text-sm font-medium text-slate-700">
            Amount
            <input
              name="amount"
              type="number"
              min="0.01"
              step="0.01"
              value={formData.amount}
              onChange={handleChange}
              required
              className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Description
            <input
              name="description"
              type="text"
              maxLength="120"
              value={formData.description}
              onChange={handleChange}
              required
              className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block text-sm font-medium text-slate-700">
              Category
              <select name="category" value={formData.category} onChange={handleChange} className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-3">
                {categories.map((category) => <option key={category}>{category}</option>)}
              </select>
            </label>
            <label className="block text-sm font-medium text-slate-700">
              Date
              <input name="date" type="date" value={formData.date} onChange={handleChange} required className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3" />
            </label>
          </div>
          <label className="block text-sm font-medium text-slate-700">
            Notes <span className="font-normal text-slate-400">(optional)</span>
            <textarea name="notes" rows="2" maxLength="500" value={formData.notes} onChange={handleChange} className="mt-1 w-full resize-none rounded-xl border border-slate-200 px-4 py-3" />
          </label>
          <button type="submit" disabled={loading} className={`w-full rounded-xl py-3 font-semibold text-white disabled:opacity-60 ${type === 'income' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-rose-600 hover:bg-rose-700'}`}>
            {loading ? 'Saving...' : initialData ? 'Update transaction' : 'Save transaction'}
          </button>
        </form>
      </section>
    </div>
  );
};

export default TransactionModal;
