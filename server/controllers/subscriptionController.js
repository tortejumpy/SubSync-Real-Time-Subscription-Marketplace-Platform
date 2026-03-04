const Subscription = require('../models/Subscription');
const User = require('../models/User');

// @route GET /api/subscriptions
exports.getAllSubscriptions = async (req, res) => {
    try {
        const { category, planType, search, sort = '-createdAt' } = req.query;
        const filter = { isActive: true };

        if (category) filter.category = category;
        if (planType) filter.planType = planType;
        if (search) filter.serviceName = { $regex: search, $options: 'i' };

        const subscriptions = await Subscription.find(filter)
            .populate('owner', 'name email')
            .sort(sort)
            .limit(50);

        res.status(200).json({ success: true, count: subscriptions.length, subscriptions });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

// @route GET /api/subscriptions/:id
exports.getSubscription = async (req, res) => {
    try {
        const subscription = await Subscription.findById(req.params.id)
            .populate('owner', 'name email bio')
            .populate('members.user', 'name email');

        if (!subscription) {
            return res.status(404).json({ success: false, message: 'Subscription not found.' });
        }

        res.status(200).json({ success: true, subscription });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

// @route POST /api/subscriptions
exports.createSubscription = async (req, res) => {
    try {
        const { serviceName, planType, description, category, pricePerUser, totalSlots, renewalDate } = req.body;

        const subscription = await Subscription.create({
            serviceName,
            planType,
            description,
            category,
            pricePerUser,
            totalSlots,
            availableSlots: totalSlots,
            renewalDate,
            owner: req.user._id,
        });

        // Add to owner's createdSubscriptions
        await User.findByIdAndUpdate(req.user._id, {
            $push: { createdSubscriptions: subscription._id },
        });

        const populated = await subscription.populate('owner', 'name email');
        res.status(201).json({ success: true, subscription: populated });
    } catch (error) {
        console.error('Create subscription error:', error);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

// @route PUT /api/subscriptions/:id
exports.updateSubscription = async (req, res) => {
    try {
        let subscription = await Subscription.findById(req.params.id);
        if (!subscription) {
            return res.status(404).json({ success: false, message: 'Subscription not found.' });
        }

        if (subscription.owner.toString() !== req.user._id.toString()) {
            return res.status(403).json({ success: false, message: 'Not authorized to update this subscription.' });
        }

        const allowedUpdates = ['serviceName', 'planType', 'description', 'category', 'pricePerUser', 'renewalDate', 'isActive'];
        const updates = {};
        allowedUpdates.forEach((field) => {
            if (req.body[field] !== undefined) updates[field] = req.body[field];
        });

        subscription = await Subscription.findByIdAndUpdate(req.params.id, updates, {
            new: true,
            runValidators: true,
        }).populate('owner', 'name email');

        res.status(200).json({ success: true, subscription });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

// @route DELETE /api/subscriptions/:id
exports.deleteSubscription = async (req, res) => {
    try {
        const subscription = await Subscription.findById(req.params.id);
        if (!subscription) {
            return res.status(404).json({ success: false, message: 'Subscription not found.' });
        }

        if (subscription.owner.toString() !== req.user._id.toString()) {
            return res.status(403).json({ success: false, message: 'Not authorized to delete this subscription.' });
        }

        // Remove from owner's list
        await User.findByIdAndUpdate(req.user._id, {
            $pull: { createdSubscriptions: subscription._id },
        });

        await subscription.deleteOne();
        res.status(200).json({ success: true, message: 'Subscription deleted.' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

// @route POST /api/subscriptions/join/:id
exports.joinSubscription = async (req, res) => {
    try {
        const subscription = await Subscription.findById(req.params.id);
        if (!subscription) {
            return res.status(404).json({ success: false, message: 'Subscription not found.' });
        }

        if (subscription.owner.toString() === req.user._id.toString()) {
            return res.status(400).json({ success: false, message: 'You own this subscription.' });
        }

        const alreadyMember = subscription.members.some(
            (m) => m.user.toString() === req.user._id.toString()
        );
        if (alreadyMember) {
            return res.status(400).json({ success: false, message: 'You are already a member.' });
        }

        if (subscription.availableSlots <= 0) {
            return res.status(400).json({ success: false, message: 'No available slots.' });
        }

        subscription.members.push({ user: req.user._id });
        subscription.availableSlots -= 1;
        await subscription.save();

        await User.findByIdAndUpdate(req.user._id, {
            $push: { joinedSubscriptions: subscription._id },
        });

        res.status(200).json({ success: true, message: 'Joined subscription successfully.', subscription });
    } catch (error) {
        console.error('Join error:', error);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

// @route GET /api/subscriptions/:id/messages
exports.getMessages = async (req, res) => {
    try {
        const Chat = require('../models/Chat');
        const messages = await Chat.find({ subscriptionId: req.params.id })
            .populate('sender', 'name email')
            .sort({ createdAt: 1 })
            .limit(100);

        res.status(200).json({ success: true, messages });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};
