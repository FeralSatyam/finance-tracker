import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },
    amount: {
        type: Number,
        required: true,
        min: 0.01
    },
    description: {
        type: String,
        required: true,
        trim: true
    },
    category: {
        type: String,
        default: 'Other',
        trim: true
    },
    notes: {
        type: String,
        trim: true
    },
    type: {
        type: String,
        enum: ['income', 'expense'],
        required: true
    },
    date: {
        type: Date,
        default: Date.now,
        index: true
    }
}, { timestamps: true });

transactionSchema.index({ userId: 1, date: -1 });

const Transaction = mongoose.model('transaction', transactionSchema)
export default Transaction