import Transaction from '../models/Transaction.js';
import { generateGeminiInsights, GeminiServiceError } from '../services/geminiService.js';

const summarizeTransactions = (transactions) => {
    const categories = new Map();
    const months = new Map();
    const totals = { income: 0, expense: 0 };

    for (const transaction of transactions) {
        const type = transaction.type;
        const amount = Number(transaction.amount);
        totals[type] += amount;

        if (type === 'expense') {
            const category = String(transaction.category || 'Other').slice(0, 60);
            categories.set(category, (categories.get(category) || 0) + amount);
        }

        const date = new Date(transaction.date);
        const month = `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`;
        const monthlyTotals = months.get(month) || { income: 0, expense: 0 };
        monthlyTotals[type] += amount;
        months.set(month, monthlyTotals);
    }

    return {
        transactionCount: transactions.length,
        totals: {
            income: Number(totals.income.toFixed(2)),
            expenses: Number(totals.expense.toFixed(2)),
            net: Number((totals.income - totals.expense).toFixed(2)),
        },
        spendingByCategory: [...categories.entries()]
            .map(([category, amount]) => ({ category, amount: Number(amount.toFixed(2)) }))
            .sort((first, second) => second.amount - first.amount)
            .slice(0, 10),
        monthlyTotals: [...months.entries()]
            .sort(([first], [second]) => first.localeCompare(second))
            .slice(-6)
            .map(([month, values]) => ({
                month,
                income: Number(values.income.toFixed(2)),
                expenses: Number(values.expense.toFixed(2)),
            })),
    };
};

export const getAIInsights = async (req, res) => {
    try {
        const transactions = await Transaction.find({ userId: req.user._id })
            .sort({ date: -1 })
            .limit(100)
            .select('amount category type date')
            .lean();

        if (transactions.length === 0) {
            return res.json({
                summary: 'Add transactions to receive personalized spending insights.',
                observations: [],
                suggestions: [],
            });
        }

        const insights = await generateGeminiInsights(summarizeTransactions(transactions));
        return res.json(insights);
    } catch (error) {
        if (error instanceof GeminiServiceError) {
            return res.status(error.status).json({ message: error.message });
        }
        console.error('Unable to generate AI insights:', error.message);
        return res.status(500).json({ message: 'Unable to generate AI insights' });
    }
};
