const express = require('express');
const router = express.Router();
const OrderController = require('../controllers/order.controller');
const { auth } = require('../middleware/auth');


router.get('/getAllOrders', OrderController.getAllOrders);

router.post('/createOrder', OrderController.createOrder);
router.put('/updateOrder/:id', OrderController.updateOrder);
router.delete('/deleteOrder/:id', OrderController.deleteOrder);

router.get('/getOrderById/:id', OrderController.getOrderById);

// for options

module.exports = router;