const express = require('express');
const config = require('./config');

// Import routes
const authRoutes = require('../routes/authRoutes');
const inventoryRoutes = require('../routes/inventoryRoutes');
const orderRoutes = require('../routes/orderRoutes');
const customerRoutes = require('../routes/customerRoutes');
const dashboardRoutes = require('../routes/dashboardRoutes');
const staffRoutes = require('../routes/staffRoutes');
const supplierRoutes = require('../routes/supplierRoutes');
const areaRoutes = require('../routes/areaRoutes')
const paymentsRoutes = require('../routes/paymentRoutes')


// Setup routes
const setupRoutes = (app) => {
  // API routes

  // if (true) {
  //   app.use((req, res, next) => {
  //     const fullUrl = `${req.protocol}://${req.get('host')}${req.originalUrl}`;
  //     console.log(`[REQUEST] ${req.method} ${fullUrl}`);
  //     next();
  //   });
  // }

  app.use(`${config.apiPrefix}/auth`, authRoutes);
  // app.use(`/`, authRoutes);

  app.use(`${config.apiPrefix}/inventory`, inventoryRoutes);
  app.use(`${config.apiPrefix}/orders`, orderRoutes);
  app.use(`${config.apiPrefix}/areas`, areaRoutes);
  app.use(`${config.apiPrefix}/payments`, paymentsRoutes);
  app.use(`${config.apiPrefix}/customers`, customerRoutes);
  app.use(`${config.apiPrefix}/dashboard`, dashboardRoutes);
  app.use(`${config.apiPrefix}/staff`, staffRoutes);
  app.use(`${config.apiPrefix}/suppliers`, supplierRoutes);

  // Health check route
  app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // 404 handler
  app.use((req, res) => {
    const fullUrl = `${req.protocol}://${req.get('host')}${req.originalUrl}`;
    res.status(404).json({ message: `${req.protocol}://${req.get('host')} === ${req.originalUrl}` });
  });

  // Error handler
  app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({
      message: config.nodeEnv === 'development' ? err.message : 'Internal server error'
    });
  });

  return app;
};

module.exports = setupRoutes; 