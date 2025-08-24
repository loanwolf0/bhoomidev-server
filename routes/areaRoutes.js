const express = require('express');
const router = express.Router();
const AreaController = require('../controllers/area.controller');
const { auth } = require('../middleware/auth');



router.get('/areaOptions', AreaController.getAreaOptions);


// Public routes
router.get('/', AreaController.getAllAreas);
router.get('/:id', AreaController.getAreaById);

// Protected admin routes
router.post('/', AreaController.createArea);
router.put('/:id', AreaController.updateArea);
router.delete('/:id', AreaController.deleteArea);

// for options

module.exports = router;