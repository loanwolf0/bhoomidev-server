const PaymentDAO = require('../dao/payment.dao.js');
const HttpStatus = require('http-status-codes');

const filePath = 'server/controllers/payment.controller.js';

const getAllPayments = async (req, res) => {
    try {
        const { success, data, error, status } = await PaymentDAO.getAllPayments({
            sort: { createdAt: -1 },
            filter: req.query
        });

        if (!success) {
            return res.status(status || HttpStatus.INTERNAL_SERVER_ERROR).json({
                success: false,
                message: error || 'Error fetching payments'
            });
        }

        res.status(HttpStatus.OK).json({
            success: true,
            count: data.length,
            data
        });
    } catch (error) {
        console.log(filePath, 'Error in getAllPayments:', error, 'query =>', req.query);
        res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

const getPaymentById = async (req, res) => {
    try {
        const { id } = req.params;
        const { success, data, error, status } = await PaymentDAO.getPaymentById(id);

        if (!success) {
            return res.status(status || HttpStatus.INTERNAL_SERVER_ERROR).json({
                success: false,
                message: error || 'Error fetching payment'
            });
        }

        res.status(HttpStatus.OK).json({
            success: true,
            data
        });
    } catch (error) {
        res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

const createPayment = async (req, res) => {
    try {
        const { success, data, error, status } = await PaymentDAO.createPayment(req.body);

        if (!success) {
            return res.status(status || HttpStatus.INTERNAL_SERVER_ERROR).json({
                success: false,
                message: error || 'Error creating payment'
            });
        }

        res.status(HttpStatus.CREATED).json({
            success: true,
            message: 'Payment created successfully',
            data
        });
    } catch (error) {
        res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

module.exports = {
    getAllPayments,
    getPaymentById,
    createPayment
};