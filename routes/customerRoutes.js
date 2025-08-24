const express = require('express');
const router = express.Router();
const CustomerController = require('../controllers/customer.controller');
const { auth } = require('../middleware/auth');



// router.get('/areaOptions', CustomerController.getAreaOptions);



router.get('/getAllCustomers', CustomerController.getAllCustomers);
router.get('/getByQuery', CustomerController.getByQuery)
router.get('/getCustomersOption', CustomerController.getCustomersOption);

// Protected admin routes
router.post('/createCustomer/', CustomerController.createCustomer);
router.put('/updateCustomer/:id', CustomerController.updateCustomer);
router.delete('/deleteCustomer/:id', CustomerController.deleteCustomer);

router.get('/:id', CustomerController.getCustomerById);

// for options

module.exports = router;