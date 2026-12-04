import Transaction from '../models/Transaction.js';

export const createTransaction = async (req, res) => {
    try{
        const { amount, description, category, date, notes, type } = req.body;
        const numericAmount = Number(amount);
        if (!Number.isFinite(numericAmount) || numericAmount <= 0 ||
            !description?.trim() || !['income', 'expense'].includes(type)) {
            return res.status(400).json({message: 'A positive amount, description, and valid type are required'});
        }

        const transaction = new Transaction({
            userId: req.user._id,
            amount: numericAmount,
            description: description.trim(),
            category: category?.trim() || 'Other',
            date: date || new Date(),
            notes: notes?.trim() || '',
            type
        });
        await transaction.save();
        return res.status(201).json({ transaction });
    }

    catch(e){
        if (e.name === 'ValidationError' || e.name === 'CastError') {
            return res.status(400).json({ message: 'Invalid transaction details' });
        }
        console.error('Error saving transaction', e);
        return res.status(500).json({message: 'Unable to save transaction'});
    }
}

export const getTransaction = async(req, res) => {
    try{
        const transactions = await Transaction.find({userId: req.user._id}).sort({date: -1});
        return res.json({transactions});
    }
    catch(e){
        console.error("Error finding transaction", e);
        return res.status(500).json({message: 'Unable to fetch transactions'});
    }
}

export const updateTransaction = async (req, res) => {
    try {
        const allowed = ['amount', 'description', 'category', 'date', 'notes', 'type'];
        const changes = Object.fromEntries(
            Object.entries(req.body).filter(([key]) => allowed.includes(key))
        );
        if (changes.amount !== undefined &&
            (!Number.isFinite(Number(changes.amount)) || Number(changes.amount) <= 0)) {
            return res.status(400).json({ message: 'Amount must be greater than zero' });
        }
        if (changes.type !== undefined && !['income', 'expense'].includes(changes.type)) {
            return res.status(400).json({ message: 'Type must be income or expense' });
        }
        if (changes.description !== undefined) changes.description = changes.description.trim();
        const transaction = await Transaction.findOneAndUpdate(
            { _id: req.params.id, userId: req.user._id },
            changes,
            { new: true, runValidators: true }
        );
        if (!transaction) return res.status(404).json({ message: 'Transaction not found' });
        return res.json({ transaction });
    } catch (error) {
        if (error.name === 'ValidationError' || error.name === 'CastError') {
            return res.status(400).json({ message: 'Invalid transaction details' });
        }
        console.error('Error updating transaction', error);
        return res.status(500).json({ message: 'Unable to update transaction' });
    }
};

export const deleteTransaction = async (req, res) => {
    try {
        const transaction = await Transaction.findOneAndDelete({
            _id: req.params.id,
            userId: req.user._id
        });
        if (!transaction) return res.status(404).json({ message: 'Transaction not found' });
        return res.json({ message: 'Transaction deleted' });
    } catch (error) {
        if (error.name === 'CastError') return res.status(400).json({ message: 'Invalid transaction id' });
        console.error('Error deleting transaction', error);
        return res.status(500).json({ message: 'Unable to delete transaction' });
    }
};