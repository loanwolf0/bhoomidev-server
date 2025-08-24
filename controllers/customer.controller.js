const CustomerDAO = require('../dao/customer.dao');
const HttpStatus = require('http-status-codes');

const filePath = 'server/controllers/customer.controller.js';

const getAllCustomers = async (req, res) => {
    try {
        const { success, data, error, status } = await CustomerDAO.getAllCustomers({
            sort: { createdAt: -1 },
            filter: req.query
        });

        if (!success) {
            return res.status(status || HttpStatus.INTERNAL_SERVER_ERROR).json({
                success: false,
                message: error || 'Error fetching customers'
            });
        }

        res.status(HttpStatus.OK).json({
            success: true,
            count: data.length,
            data
        });
    } catch (error) {
        console.log(filePath, 'Error in getAllCustomers:', error, 'query =>', req.query);
        res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

const getCustomersOption = async (req, res) => {
    try {
        console.log(req.query, "req.query ...............");

        const { success, data, error, status } = await CustomerDAO.getCustomersOption({
            sort: { createdAt: -1 },
            filter: req.query
        });

        console.log(data, "?????????????????????");

        if (!success) {
            return res.status(status || HttpStatus.StatusCodes.INTERNAL_SERVER_ERROR).json({
                success: false,
                message: error || "Error fetching customers"
            });
        }

        res.status(HttpStatus.StatusCodes.OK).json({
            success: true,
            data
        });
    } catch (error) {
        console.error("Error in getCustomersOption:", error, "query =>", req.query);
        res.status(HttpStatus.StatusCodes.INTERNAL_SERVER_ERROR).json({
            success: false,
            message: "Server error",
            error: error.message
        });
    }
};

const getCustomerById = async (req, res) => {
    try {
        const { id } = req.params;
        const { success, data, error, status } = await CustomerDAO.getCustomerById(id);

        if (!success) {
            return res.status(status || HttpStatus.INTERNAL_SERVER_ERROR).json({
                success: false,
                message: error || 'Error fetching customer'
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

// getByQuery

const getByQuery = async (req, res) => {
    try {
        const { phone } = req.query;
        const { success, data, status } = await CustomerDAO.getByQuery(phone);

        if (!success) {
            return res.status(HttpStatus.OK).json({
                success: false,
            });
        }

        res.status(HttpStatus.OK).json({
            success: true,
            data
        });
    } catch (error) {
        console.log("getByQuery", error.message);

        res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};


const createCustomer = async (req, res) => {
    try {
        const { success, data, error, status } = await CustomerDAO.createCustomer(req.body);

        if (!success) {
            return res.status(status || HttpStatus.INTERNAL_SERVER_ERROR).json({
                success: false,
                message: error || 'Error creating customer'
            });
        }

        res.status(HttpStatus.CREATED).json({
            success: true,
            message: 'Customer created successfully',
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

const updateCustomer = async (req, res) => {
    try {
        const { id } = req.params;
        const { success, data, error, status } = await CustomerDAO.updateCustomer(id, req.body);

        if (!success) {
            return res.status(status || HttpStatus.INTERNAL_SERVER_ERROR).json({
                success: false,
                message: error || 'Error updating customer'
            });
        }

        res.status(HttpStatus.OK).json({
            success: true,
            message: 'Customer updated successfully',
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

const deleteCustomer = async (req, res) => {
    try {
        const { id } = req.params;
        const { success, data, error, status } = await CustomerDAO.deleteCustomer(id);

        if (!success) {
            return res.status(status || HttpStatus.INTERNAL_SERVER_ERROR).json({
                success: false,
                message: error || 'Error deleting customer'
            });
        }

        res.status(HttpStatus.OK).json({
            success: true,
            message: 'Customer deleted successfully',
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
    getAllCustomers,
    getCustomerById,
    createCustomer,
    updateCustomer,
    deleteCustomer,
    getByQuery,
    getCustomersOption,
};
