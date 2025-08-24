const mongoose = require('mongoose');
const Payment = require('../models/payment');

const getAllPayments = async (options = {}) => {
    try {
        const { sort = { createdAt: -1 }, filter = {} } = options;

        // Build query based on filters
        const query = {};

        // Date range filter
        if (filter.startDate || filter.endDate) {
            query.createdAt = {};
            if (filter.startDate) {
                query.createdAt.$gte = new Date(filter.startDate);
            }
            if (filter.endDate) {
                // Set end date to end of day
                const endDate = new Date(filter.endDate);
                endDate.setHours(23, 59, 59, 999);
                query.createdAt.$lte = endDate;
            }
        }

        // Area filter
        if (filter.areaId) {
            query.areaId = new mongoose.Types.ObjectId(filter.areaId);
        }

        // Customer filter
        if (filter.customerId) {
            query.customerId = new mongoose.Types.ObjectId(filter.customerId);
        }

        // Payment mode filter
        if (filter.paymentMode) {
            query.paymentMode = filter.paymentMode;
        }

        const payments = await Payment.aggregate([
            { $match: query },
            {
                $lookup: {
                    from: 'Customer',
                    localField: 'customerId',
                    foreignField: '_id',
                    as: 'customer'
                }
            },
            {
                $lookup: {
                    from: 'areas',
                    localField: 'areaId',
                    foreignField: '_id',
                    as: 'area'
                }
            },
            {
                $lookup: {
                    from: 'orders',
                    localField: 'orderId',
                    foreignField: '_id',
                    as: 'order'
                }
            },
            {
                $addFields: {
                    customer: { $arrayElemAt: ['$customer', 0] },
                    area: { $arrayElemAt: ['$area', 0] },
                    order: { $arrayElemAt: ['$order', 0] }
                }
            },
            {
                $project: {
                    customerId: 1,
                    customer: {
                        $cond: {
                            if: { $eq: ['$customer', null] },
                            then: null,
                            else: {
                                _id: '$customer._id',
                                shopName: '$customer.shopName',
                                phone: '$customer.phone',
                                address: '$customer.address'
                            }
                        }
                    },
                    areaId: 1,
                    area: {
                        $cond: {
                            if: { $eq: ['$area', null] },
                            then: null,
                            else: {
                                _id: '$area._id',
                                name: '$area.name'
                            }
                        }
                    },
                    orderId: 1,
                    order: {
                        $cond: {
                            if: { $eq: ['$order', null] },
                            then: null,
                            else: {
                                _id: '$order._id',
                                orderId: '$order.orderId'
                            }
                        }
                    },
                    isActive: 1,
                    paymentMode: 1,
                    collected_amount: 1,
                    proof: 1,
                    notes: 1,
                    createdAt: 1,
                    updatedAt: 1
                }
            },
            { $sort: sort }
        ]);

        return { success: true, data: payments };
    } catch (error) {
        console.error("Error fetching payments:", error);
        return { success: false, error: error.message };
    }
};

const getPaymentById = async (id) => {
    try {
        const payment = await Payment.findById(id)
            .populate('customerId', 'shopName phone address')
            .populate('areaId', 'name')
            .populate('orderId', 'orderId');

        if (!payment) {
            return { success: false, error: 'Payment not found', status: 404 };
        }
        return { success: true, data: payment };
    } catch (error) {
        return { success: false, error: error.message, status: 400 };
    }
};

const createPayment = async (paymentData) => {
    try {
        const payment = new Payment(paymentData);
        await payment.save();
        
        // Populate the saved payment with customer and area details
        const populatedPayment = await Payment.findById(payment._id)
            .populate('customerId', 'shopName phone address')
            .populate('areaId', 'name')
            .populate('orderId', 'orderId');
            
        return { success: true, data: populatedPayment };
    } catch (error) {
        return { success: false, error: error.message, status: 400 };
    }
};

module.exports = {
    getAllPayments,
    getPaymentById,
    createPayment
};