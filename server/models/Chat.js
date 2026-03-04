const mongoose = require('mongoose');

const ChatSchema = new mongoose.Schema(
    {
        subscriptionId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Subscription',
            required: true,
            index: true,
        },
        sender: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        message: {
            type: String,
            required: [true, 'Message cannot be empty'],
            trim: true,
            maxlength: [1000, 'Message cannot exceed 1000 characters'],
        },
        messageType: {
            type: String,
            enum: ['text', 'system'],
            default: 'text',
        },
    },
    { timestamps: true }
);

// Create compound index for efficient room queries
ChatSchema.index({ subscriptionId: 1, createdAt: 1 });

module.exports = mongoose.model('Chat', ChatSchema);
