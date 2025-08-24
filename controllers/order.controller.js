const OrderDAO = require('../dao/order.dao.js');
const HttpStatus = require('http-status-codes');

const filePath = 'server/controllers/order.controller.js';

const getAllOrders = async (req, res) => {
    try {
        const { success, data, error, status } = await OrderDAO.getAllOrders({
            sort: { createdAt: -1 },
            filter: req.query
        });

        if (!success) {
            return res.status(status || HttpStatus.INTERNAL_SERVER_ERROR).json({
                success: false,
                message: error || 'Error fetching orders'
            });
        }

        res.status(HttpStatus.OK).json({
            success: true,
            count: data.length,
            data
        });
    } catch (error) {
        console.log(filePath, 'Error in getAllOrders:', error, 'query =>', req.query);
        res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

const getOrderById = async (req, res) => {
    try {
        const { id } = req.params;
        const { success, data, error, status } = await OrderDAO.getOrderById(id);

        if (!success) {
            return res.status(status || HttpStatus.INTERNAL_SERVER_ERROR).json({
                success: false,
                message: error || 'Error fetching order'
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

const createOrder = async (req, res) => {
    try {
        const { success, data, error, status } = await OrderDAO.createOrder(req.body);

        if (!success) {
            return res.status(status || HttpStatus.INTERNAL_SERVER_ERROR).json({
                success: false,
                message: error || 'Error creating order'
            });
        }

        res.status(HttpStatus.CREATED).json({
            success: true,
            message: 'Order created successfully',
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

const updateOrder = async (req, res) => {
    try {
        const { id } = req.params;
        const { success, data, error, status } = await OrderDAO.updateOrder(id, req.body);

        if (!success) {
            return res.status(status || HttpStatus.INTERNAL_SERVER_ERROR).json({
                success: false,
                message: error || 'Error updating order'
            });
        }

        res.status(HttpStatus.OK).json({
            success: true,
            message: 'Order updated successfully',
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

const deleteOrder = async (req, res) => {
    try {
        const { id } = req.params;
        const { success, data, error, status } = await OrderDAO.deleteOrder(id);

        if (!success) {
            return res.status(status || HttpStatus.INTERNAL_SERVER_ERROR).json({
                success: false,
                message: error || 'Error deleting order'
            });
        }

        res.status(HttpStatus.OK).json({
            success: true,
            message: 'Order deleted successfully',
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
    getAllOrders,
    getOrderById,
    createOrder,
    updateOrder,
    deleteOrder
};