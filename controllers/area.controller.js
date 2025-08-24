const AreaDAO = require('../dao/area.dao');
const HttpStatus = require('http-status-codes');

const filePath = 'server/controllers/area.controller.js'

/**
 * @desc Get all areas
 * @route GET /api/areas
 * @access Public
 */
const getAllAreas = async (req, res) => {
  try {
    const { success, data, error, status } = await AreaDAO.getAllAreas({
      sort: { createdAt: -1 },
      filter: req.query // You can pass query params for filtering
    });

    if (!success) {
      return res.status(status || HttpStatus.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: error || 'Error fetching areas'
      });
    }

    res.status(HttpStatus.OK).json({
      success: true,
      count: data.length,
      data
    });
  } catch (error) {
    console.log(filePath, 'Error in getAllAreas :', error, 'query is => ', req.query);

    res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};


const getAreaOptions = async (req, res) => {
  try {
    const result = await AreaDAO.getAllAreaOptions({
      sort: { createdAt: -1 },
    });

    console.log(result, "result");
    

    res.status(HttpStatus.OK).json({
      success: true,
      result
    });

  } catch (error) {
    console.log(filePath, 'Error in getAreaOptions :', error, 'query is => ', req.query);

    res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
}

/**
 * @desc Get single area by ID
 * @route GET /api/areas/:id
 * @access Public
 */
const getAreaById = async (req, res) => {
  try {
    const { id } = req.params;
    const { success, data, error, status } = await AreaDAO.getAreaById(id);

    if (!success) {
      return res.status(status || HttpStatus.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: error || 'Error fetching area'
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

/**
 * @desc Create new area
 * @route POST /api/areas
 * @access Private/Admin
 */
const createArea = async (req, res) => {
  try {
    const { name } = req.body;
    console.log(req.body, "req.body");


    if (!name) {
      return res.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        message: 'Name is required'
      });
    }

    const { success, data, error, status } = await AreaDAO.createArea({ name });

    if (!success) {
      return res.status(status || HttpStatus.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: error || 'Error creating area'
      });
    }

    console.log(data, "data");

    res.status(HttpStatus.CREATED).json({
      success: true,
      message: 'Area created successfully',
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

/**
 * @desc Update area
 * @route PUT /api/areas/:id
 * @access Private/Admin
 */
const updateArea = async (req, res) => {
  try {
    const { id } = req.params;
    const { name } = req.body;

    if (!name) {
      return res.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        message: 'Name is required'
      });
    }

    const { success, data, error, status } = await AreaDAO.updateArea(id, { name });

    if (!success) {
      return res.status(status || HttpStatus.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: error || 'Error updating area'
      });
    }

    res.status(HttpStatus.OK).json({
      success: true,
      message: 'Area updated successfully',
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

/**
 * @desc Delete area
 * @route DELETE /api/areas/:id
 * @access Private/Admin
 */
const deleteArea = async (req, res) => {
  try {
    const { id } = req.params;
    const { success, data, error, status } = await AreaDAO.deleteArea(id);

    if (!success) {
      return res.status(status || HttpStatus.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: error || 'Error deleting area'
      });
    }

    res.status(HttpStatus.OK).json({
      success: true,
      message: 'Area deleted successfully',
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
  getAllAreas,
  getAreaById,
  createArea,
  updateArea,
  deleteArea,


  getAreaOptions,
};