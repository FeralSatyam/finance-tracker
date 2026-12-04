import Transaction from '../models/Transaction.js';

export const getDashboardData = async(req, res) => {
    try{
        const userId = req.user._id;
        const [transaction, totals] = await Promise.all([
            Transaction.find({userId}).sort({date: -1}).limit(100),
            Transaction.aggregate([
                { $match: { userId } },
                { $group: {
                    _id: '$type',
                    total: { $sum: '$amount' }
                } }
            ])
        ]);
        const income = totals.find(({_id}) => _id === 'income')?.total || 0;
        const expense = totals.find(({_id}) => _id === 'expense')?.total || 0;
        const balance = income - expense;
        return res.json({
            balance,
            income,
            expense,
            transaction
        });
    }
    catch (error){
        console.error('Error fetching dashboard data', error);
        return res.status(500).json({message: 'Unable to fetch dashboard data'});
    }
}