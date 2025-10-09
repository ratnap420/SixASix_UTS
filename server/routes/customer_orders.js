const express = require('express');

const router = express.Router();

const {
    getCustomerOrder,
    createCustomerOrder,
    updateCustomerOrder,
    deleteCustomerOrder,
    getAllOrders,
    // FOR ORDER-TRACKING
    publicLookupOrder,
    updateOrderStatus,
    confirmDelivery
  } = require('../controllers/customer_orders');

  router.route('/')
  .get(getAllOrders)
  .post(createCustomerOrder);

  router.route('/:id')
  .get(getCustomerOrder)
  .put(updateCustomerOrder) 
  .delete(deleteCustomerOrder);

  router.get('public/lookup', publicLookupOrder);
  router.patch('/:id/status', updateCustomerOrder);
  router.post('/:id/confirm-delivery', confirmDelivery);


  module.exports = router;