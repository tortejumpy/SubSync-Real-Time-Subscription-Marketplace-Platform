const mongoose = require('mongoose');

const SubscriptionSchema = new mongoose.Schema(
    {
        serviceName: {
            type: String,
            required: [true, 'Service name is required'],
            trim: true,
            maxlength: [100, 'Service name cannot exceed 100 characters'],
        },
        planType: {
            type: String,
            required: [true, 'Plan type is required'],
            enum: ['Basic', 'Standard', 'Premium', 'Family', 'Student', 'Enterprise'],
        },
        description: {
            type: String,
            maxlength: [500, 'Description cannot exceed 500 characters'],
            default: '',
        },
        category: {
            type: String,
            enum: ['Streaming', 'Music', 'Software', 'Gaming', 'News', 'Education', 'Cloud', 'Other'],
            default: 'Other',
        },
        pricePerUser: {
            type: Number,
            required: [true, 'Price per user is required'],
            min: [0, 'Price cannot be negative'],
        },
        totalSlots: {
            type: Number,
            required: [true, 'Total slots is required'],
            min: [1, 'Must have at least 1 slot'],
            max: [20, 'Cannot exceed 20 slots'],
        },
        availableSlots: {
            type: Number,
            required: true,
        },
        renewalDate: {
            type: Date,
            required: [true, 'Renewal date is required'],
        },
        owner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        members: [
            {
                user: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: 'User',
                },
                joinedAt: {
                    type: Date,
                    default: Date.now,
                },
                status: {
                    type: String,
                    enum: ['pending', 'active', 'rejected'],
                    default: 'active',
                },
            },
        ],
        isActive: {
            type: Boolean,
            default: true,
        },
    },
    { timestamps: true }
);

// Virtual: total monthly cost
SubscriptionSchema.virtual('totalCost').get(function () {
    return this.pricePerUser * this.totalSlots;
});

module.exports = mongoose.model('Subscription', SubscriptionSchema);
