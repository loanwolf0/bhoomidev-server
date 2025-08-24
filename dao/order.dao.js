const { default: mongoose } = require('mongoose');
const Order = require('../models/Order');
const { createCustomer } = require('./customer.dao');
const { createPayment } = require('./payment.dao');

const getAllOrders = async (options = {}) => {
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
                query.createdAt.$lte = new Date(filter.endDate);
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

        // Status filter
        if (filter.status) {
            query.status = filter.status;
        }

        // Payment status filter
        if (filter.paymentStatus) {
            query.paymentStatus = filter.paymentStatus;
        }

        const orders = await Order.aggregate([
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
                $addFields: {
                    customer: { $arrayElemAt: ['$customer', 0] },
                    area: { $arrayElemAt: ['$area', 0] }
                }
            },
            {
                $project: {
                    orderId: 1,
                    orderedBy: 1,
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
                                value: '$area._id',
                                label: '$area.name'
                            }
                        }
                    },
                    finalAmount: 1,
                    paidAmount: 1,
                    paymentStatus: 1,
                    status: 1,
                    notes: 1,
                    createdAt: 1,
                    deliveredAt: 1,
                    expectedDate: 1,
                    longitude: 1,
                    latitude: 1,
                    accuracy: 1,
                    items: 1
                }
            },
            { $sort: sort }
        ]);

        return { success: true, data: orders };
    } catch (error) {
        console.error("Error fetching orders:", error);
        return { success: false, error: error.message };
    }
};

const getOrderById = async (id) => {
    try {
        const order = await Order.findById(id)
            .populate('customerId', 'shopName phone address')
            .populate('areaId', 'name')
            .populate('items.item', 'name price unit category');

        if (!order) {
            return { success: false, error: 'Order not found', status: 404 };
        }
        return { success: true, data: order };
    } catch (error) {
        return { success: false, error: error.message, status: 400 };
    }
};

const createOrder = async (orderData) => {
    try {
        // Calculate final amount if not provided
        if (!orderData.finalAmount && orderData.items) {
            orderData.finalAmount = orderData.items.reduce((total, item) => {
                return total + (item.price * item.quantity);
            }, 0);
        }

        // Set default paidAmount if not provided
        if (orderData.paidAmount === undefined) {
            orderData.paidAmount = 0;
        }

        // Set payment status based on paid amount
        if (orderData.paidAmount === 0) {
            orderData.paymentStatus = 'pending';
        } else if (orderData.paidAmount < orderData.finalAmount) {
            orderData.paymentStatus = 'somePaid';
        } else {
            orderData.paymentStatus = 'paid';
        }

        if (!orderData.customerId) {
            const customer = await createCustomer(orderData.customerInfo)

            orderData.customerId = customer.data._id
            orderData.areaId = customer.data.areaId
        }
        // if(orderData.paidAmount > 0 ){
        //     const paymentHistory = await createPayment
        // }

        // console.log(orderData, "orderData");


        try {
            const order = new Order(orderData);
            await order.save();

            // console.log(order, "order");

            if (order && order?.paidAmount && order?.paidAmount > 0) {
                const paymentHistoryPayload = {
                    customerId: order.customerId,
                    areaId: order.areaId,
                    orderId: order._id,
                    collected_amount: order.paidAmount,
                }
                const payment = await createPayment(paymentHistoryPayload)
            }


            return { success: true, data: { order } };
        } catch (error) {
            console.log(error.message, "PPPPPPPPPPPPPPP");

            return { success: false, error: error };
        }
        const order = new Order(orderData);
        await order.save();
        return { success: true, data: { order } };
    } catch (error) {
        return { success: false, error: error.message, status: 400 };
    }
};

// const updateOrder = async (id, updateData) => {
//     try {
//         console.log(id, updateData, "id, updateData");

//         // Recalculate final amount if items are updated
//         if (updateData.items) {
//             updateData.finalAmount = updateData.items.reduce((total, item) => {
//                 return total + (item.price * item.quantity);
//             }, 0);
//         }

//         // Update payment status if paidAmount is updated
//         if (updateData.paidAmount !== undefined) {
//             const order = await Order.findById(id);
//             if (!order) {
//                 return { success: false, error: 'Order not found', status: 404 };
//             }

//             const finalAmount = updateData.finalAmount || order.finalAmount;

//             if (updateData.paidAmount === 0) {
//                 updateData.paymentStatus = 'pending';
//             } else if (updateData.paidAmount < finalAmount) {
//                 updateData.paymentStatus = 'somePaid';
//             } else {
//                 updateData.paymentStatus = 'paid';
//             }
//         }

//         console.log(updateData, "updateData");

//         // return;
//         const updatedOrder = await Order.findByIdAndUpdate(
//             id,
//             { ...updateData, updatedAt: Date.now() },
//             { new: true, runValidators: true }
//         )
//             .populate('customerId', 'shopName phone address')
//             .populate('areaId', 'name')
//             .populate('items.item', 'name price unit category');

//         console.log(updatedOrder, "updatedOrder");

//         if (!updatedOrder) {
//             return { success: false, error: 'Order not found', status: 404 };
//         }

//         if (updatedOrder && updatedOrder?.paidAmount && updatedOrder?.paidAmount > 0) {
//             const paymentHistoryPayload = {
//                 customerId: updatedOrder.customerId,
//                 areaId: updatedOrder.areaId,
//                 orderId: updatedOrder._id,
//                 collected_amount: updatedOrder.paidAmount,
//             }
//             const payment = await createPayment(paymentHistoryPayload)
//         }



//         return { success: true, data: updatedOrder };
//     } catch (error) {
//         return { success: false, error: error.message, status: 400 };
//     }
// };

const updateOrder = async (id, updateData) => {
    try {
        console.log(id, updateData, "id, updateData");

        // Get the current order to access existing paidAmount
        const order = await Order.findById(id);
        if (!order) {
            return { success: false, error: 'Order not found', status: 404 };
        }

        // If paidAmount is being updated, add it to the existing value
        if (updateData.paidAmount !== undefined) {
            const finalAmount = order.finalAmount;

            // Calculate new paid amount by adding to existing value
            const newPaidAmount = order.paidAmount + updateData.paidAmount;

            // Update the paidAmount in updateData
            updateData.paidAmount = newPaidAmount;

            // Update payment status based on new total paid amount
            if (newPaidAmount === 0) {
                updateData.paymentStatus = 'pending';
            } else if (newPaidAmount < finalAmount) {
                updateData.paymentStatus = 'somePaid';
            } else {
                updateData.paymentStatus = 'paid';
            }

            console.log(`Added ${updateData.paidAmount} to existing ${order.paidAmount}, new total: ${newPaidAmount}`);
        }

        console.log(updateData, "updateData");

        const updatedOrder = await Order.findByIdAndUpdate(
            id,
            { ...updateData, updatedAt: Date.now() },
            { new: true, runValidators: true }
        )
            .populate('customerId', 'shopName phone address')
            .populate('areaId', 'name')
            .populate('items.item', 'name price unit category');

        console.log(updatedOrder, "updatedOrder");

        if (!updatedOrder) {
            return { success: false, error: 'Order not found', status: 404 };
        }

        // Create payment history record only for the additional amount paid
        if (updateData.paidAmount !== undefined && updateData.paidAmount > 0) {
            const paymentHistoryPayload = {
                customerId: updatedOrder.customerId,
                areaId: updatedOrder.areaId,
                orderId: updatedOrder._id,
                collected_amount: updateData.paidAmount, 
            }
            const payment = await createPayment(paymentHistoryPayload);
            console.log("Payment history created:", payment);
        }

        return { success: true, data: updatedOrder };
    } catch (error) {
        return { success: false, error: error.message, status: 400 };
    }
};

const deleteOrder = async (id) => {
    try {
        const order = await Order.findByIdAndDelete(id);
        if (!order) {
            return { success: false, error: 'Order not found', status: 404 };
        }
        return { success: true, data: { message: 'Order deleted successfully' } };
    } catch (error) {
        return { success: false, error: error.message, status: 400 };
    }
};

module.exports = {
    getAllOrders,
    getOrderById,
    createOrder,
    updateOrder,
    deleteOrder
};