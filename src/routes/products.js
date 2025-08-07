const express = require('express');
const {
  createProduct,
  getProducts,
  getProduct,
  updateProduct,
  deleteProduct
} = require('../controllers/productController');
const { uploadMultiple, handleMulterError } = require('../middleware/upload');

const router = express.Router();

router
  .route('/')
  .get(getProducts)
  .post(uploadMultiple, handleMulterError, createProduct);

router
  .route('/:id')
  .get(getProduct)
  .put(uploadMultiple, handleMulterError, updateProduct)
  .delete(deleteProduct);

module.exports = router;
