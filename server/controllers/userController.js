const User = require('../models/User');
const Subscription = require('../models/Subscription');

// @route GET /api/users/profile
exports.getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id)
            .populate({
                path: 'createdSubscriptions',
                select: 'serviceName planType pricePerUser totalSlots availableSlots renewalDate isActive',
            })
            .populate({
                path: 'joinedSubscriptions',
                select: 'serviceName planType pricePerUser totalSlots availableSlots renewalDate isActive owner',
                populate: { path: 'owner', select: 'name email' },
            });

        res.status(200).json({ success: true, user });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

// @route PUT /api/users/profile
exports.updateProfile = async (req, res) => {
    try {
        const { name, bio } = req.body;
        const updates = {};
        if (name) updates.name = name;
        if (bio !== undefined) updates.bio = bio;

        const user = await User.findByIdAndUpdate(req.user._id, updates, {
            new: true,
            runValidators: true,
        });

        res.status(200).json({ success: true, user });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

// @route GET /api/users/dashboard
exports.getDashboard = async (req, res) => {
    try {
        const user = await User.findById(req.user._id)
            .populate('createdSubscriptions')
            .populate({
                path: 'joinedSubscriptions',
                populate: { path: 'owner', select: 'name email' },
            });

        const now = new Date();
        const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, now.getDate());

        const ownedActive = user.createdSubscriptions.filter((s) => s.isActive);
        const joinedActive = user.joinedSubscriptions.filter((s) => s.isActive);

        const monthlySpending = joinedActive.reduce((sum, s) => sum + s.pricePerUser, 0);
        const monthlyIncome = ownedActive.reduce((sum, s) => sum + s.pricePerUser * (s.totalSlots - s.availableSlots), 0);

        const upcomingRenewals = [...ownedActive, ...joinedActive].filter(
            (s) => s.renewalDate && s.renewalDate <= nextMonth
        );

        res.status(200).json({
            success: true,
            stats: {
                ownedCount: ownedActive.length,
                joinedCount: joinedActive.length,
                monthlySpending: monthlySpending.toFixed(2),
                monthlyIncome: monthlyIncome.toFixed(2),
                upcomingRenewals: upcomingRenewals.length,
            },
            ownedSubscriptions: ownedActive,
            joinedSubscriptions: joinedActive,
            upcomingRenewals,
        });
    } catch (error) {
        console.error('Dashboard error:', error);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};
