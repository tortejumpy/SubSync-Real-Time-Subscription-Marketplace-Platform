const express = require('express');
const router = express.Router();
const {
    getAllSubscriptions,
    getSubscription,
    createSubscription,
    updateSubscription,
    deleteSubscription,
    joinSubscription,
    getMessages,
} = require('../controllers/subscriptionController');
const { protect } = require('../middleware/auth');

router.get('/', getAllSubscriptions);
router.get('/:id', getSubscription);
router.get('/:id/messages', protect, getMessages);
router.post('/', protect, createSubscription);
router.put('/:id', protect, updateSubscription);
router.delete('/:id', protect, deleteSubscription);
router.post('/join/:id', protect, joinSubscription);

module.exports = router;
