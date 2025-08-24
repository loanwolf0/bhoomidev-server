const express = require('express');
const router = express.Router();
const PaymentController = require('../controllers/payment.controller.js');
const { auth } = require('../middleware/auth');


router.get('/getAllPayments', PaymentController.getAllPayments);


router.post('/createOrder', PaymentController.createPayment);

router.get('/getOrderById/:id', PaymentController.getPaymentById);

// for options

module.exports = router;