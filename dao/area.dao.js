const Area = require('../models/area');
const Customer = require('../models/Customer');

/**
 * Get all areas
 * @param {Object} options - Query options
 * @returns {Promise<Array>} Array of areas
 */
const getAllAreas = async (options = {}) => {
  try {
    const { sort = { createdAt: -1 }, filter = {} } = options;
    const areas = await Area.find(filter).sort(sort);
    return { success: true, data: areas };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

const getAllAreaOptions = async (options = {}) => {
  const { sort = { createdAt: -1 } } = options;

  const areas = await Area.aggregate([
    { $sort: sort },
    {
      $project: {
        value: "$_id",
        label: "$name",
        _id: 0,
      }
    }
  ]);
  return areas;
};


/**
 * Get area by ID
 * @param {String} id - Area ID
 * @returns {Promise<Object>} Area object or error
 */
const getAreaById = async (id) => {
  try {
    const area = await Area.findById(id);
    if (!area) {
      return { success: false, error: 'Area not found', status: 404 };
    }
    return { success: true, data: area };
  } catch (error) {
    return { success: false, error: error.message, status: 400 };
  }
};

/**
 * Create a new area
 * @param {Object} areaData - Area data
 * @returns {Promise<Object>} Created area or error
 */
const createArea = async (areaData) => {
  try {
    // Check if area already exists
    const exists = await Area.areaExists(areaData.name);
    if (exists) {
      return { success: false, error: 'Area with this name already exists', status: 409 };
    }

    const area = new Area(areaData);
    await area.save();
    return { success: true, data: area };
  } catch (error) {
    return { success: false, error: error.message, status: 400 };
  }
};

/**
 * Update an area
 * @param {String} id - Area ID
 * @param {Object} updateData - Data to update
 * @returns {Promise<Object>} Updated area or error
 */
const updateArea = async (id, updateData) => {
  try {
    // Check if updated name already exists
    if (updateData.name) {
      const exists = await Area.areaExists(updateData.name, id);
      if (exists) {
        return { success: false, error: 'Area with this name already exists', status: 409 };
      }
    }

    const area = await Area.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!area) {
      return { success: false, error: 'Area not found', status: 404 };
    }

    return { success: true, data: area };
  } catch (error) {
    return { success: false, error: error.message, status: 400 };
  }
};

/**
 * Delete an area
 * @param {String} id - Area ID
 * @returns {Promise<Object>} Success or error message
 */
const deleteArea = async (id) => {
  try {
    // Check if any customer is using this area
    const customerUsingArea = await Customer.findOne({ area: id });
    if (customerUsingArea) {
      return { success: false, error: 'Cannot delete. Area is assigned to one or more customers.', status: 400 };
    }

    const area = await Area.findByIdAndDelete(id);
    if (!area) {
      return { success: false, error: 'Area not found', status: 404 };
    }

    return { success: true, data: { message: 'Area deleted successfully' } };
  } catch (error) {
    return { success: false, error: error.message, status: 400 };
  }
};

module.exports = {
  getAllAreas,
  getAreaById,
  createArea,
  updateArea,
  deleteArea,


  getAllAreaOptions,
};