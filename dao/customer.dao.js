const { default: mongoose } = require('mongoose');
const Customer = require('../models/Customer');
const Order = require('../models/Order');
const { normalizePhone } = require('../utils/phone.utils');

const getAllCustomers = async (options = {}) => {
    try {
        const { sort = { createdAt: -1 }, filter = {} } = options;

        const query = {}
        if (filter.area) {
            query.area = new mongoose.Types.ObjectId(filter.area);
        }
        if (filter.search && filter.search.trim().length > 0) {
            query.shopName = new RegExp(filter.search.trim(), 'i'); // 'i' = case-insensitive
        }

        // console.log(query, "ertyuioijhvbn");


        const customers = await Customer.aggregate([
            { $match: query },
            {
                $lookup: {
                    from: 'areas',              // collection name in MongoDB
                    localField: 'area',         // field in Customer
                    foreignField: '_id',        // field in Area
                    as: 'areaData'
                }
            },
            {
                $unwind: {
                    path: '$areaData',
                    preserveNullAndEmptyArrays: true // keep customers without an area
                }
            },
            {
                $project: {
                    shopName: 1,
                    email: 1,
                    phone: 1,
                    address: 1,
                    tokenNumber: 1,
                    assignedStaff: 1,
                    isActive: 1,
                    notes: 1,
                    longitude: 1,
                    latitude: 1,
                    addedBy: 1,
                    priority: 1,
                    createdAt: 1,
                    updatedAt: 1,
                    area: {
                        value: '$areaData._id',
                        label: '$areaData.name'
                    }
                }
            },
            { $sort: sort }
        ]);

        return { success: true, data: customers };
    } catch (error) {
        return { success: false, error: error.message };
    }
};

const getCustomersOption = async (options = {}) => {
    try {
        const { sort = { createdAt: -1 }, filter = {} } = options;

        const query = {};
        if (filter.areaId) {
            query.areaId = new mongoose.Types.ObjectId(filter.areaId);
        }
        if (filter.shopName && filter.shopName.trim().length > 0) {
            query.shopName = new RegExp(filter.shopName.trim(), "i"); 
        }

        const customers = await Customer.aggregate([
            { $match: query },
            {
                $project: {
                    label: "$shopName",
                    value: "$_id",
                    _id: 0
                }
            },
            { $sort: sort }
        ]);

        console.log(customers, "customers ????????");
        return { success: true, data: customers };
    } catch (error) {
        return { success: false, error: error.message };
    }
};


const getCustomerById = async (id) => {
    try {
        const customer = await Customer.findById(id).populate('assignedStaff');
        if (!customer) {
            return { success: false, error: 'Customer not found', status: 404 };
        }
        return { success: true, data: customer };
    } catch (error) {
        return { success: false, error: error.message, status: 400 };
    }
};

const getByQuery = async (phone) => {
    try {

        const normalized = normalizePhone(phone);

        const customer = await Customer.findOne({ phone: normalized });

        if (!customer) {
            return { success: false, status: 404 };
        }
        return { success: true, data: customer };
    } catch (error) {
        return { success: false, error: error.message, status: 400 };
    }
};

const createCustomer = async (customerData) => {
    try {
        console.log(customerData, "customerData");

        const exists = await Customer.customerExists(customerData.phone, customerData.email);
        if (exists) {
            return { success: false, error: 'Customer with this phone/email already exists', status: 409 };
        }

        const customer = new Customer(customerData);
        await customer.save();
        return { success: true, data: customer };
    } catch (error) {
        return { success: false, error: error.message, status: 400 };
    }
};

const updateCustomer = async (id, updateData) => {
    try {
        if (updateData.phone || updateData.email) {
            const exists = await Customer.customerExists(updateData.phone, updateData.email, id);
            if (exists) {
                return { success: false, error: 'Customer with this phone/email already exists', status: 409 };
            }
        }

        const customer = await Customer.findByIdAndUpdate(
            id,
            { ...updateData, updatedAt: Date.now() },
            { new: true, runValidators: true }
        );

        if (!customer) {
            return { success: false, error: 'Customer not found', status: 404 };
        }

        return { success: true, data: customer };
    } catch (error) {
        return { success: false, error: error.message, status: 400 };
    }
};

const deleteCustomer = async (id) => {
    try {
        const unpaidOrders = await Order.find({
            customerId: id,
            paymentStatus: { $in: ['pending', 'somePaid', 'npa'] }
        });

        if (unpaidOrders.length > 0) {
            return {
                success: false,
                error: 'Cannot delete customer with unpaid orders',
                status: 400,
                details: {
                    unpaidOrdersCount: unpaidOrders.length,
                    orderIds: unpaidOrders.map(order => order.orderId)
                }
            };
        }
        const customer = await Customer.findByIdAndDelete(id);
        if (!customer) {
            return { success: false, error: 'Customer not found', status: 404 };
        }
        return { success: true, data: { message: 'Customer deleted successfully' } };
    } catch (error) {
        return { success: false, error: error.message, status: 400 };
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
