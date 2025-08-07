const Product = require('../models/Product');
const cloudinary = require('../config/cloudinary');

// Utility to upload a buffer to Cloudinary
const uploadToCloudinary = (fileBuffer) => {
  return new Promise((resolve, reject) => {
    if (!fileBuffer) {
      return reject(new Error('File buffer is required'));
    }

    cloudinary.uploader.upload_stream(
      { 
        resource_type: 'image',
        folder: 'products'
      },
      (error, result) => {
        if (error) {
          console.error('Cloudinary upload error:', error);
          return reject(error);
        }
        resolve(result);
      }
    ).end(fileBuffer);
  });
};

// @desc    Create new product
// @route   POST /api/products
const createProduct = async (req, res) => {
  try {
    const { title, description, productCode, price, quantity, attributes } = req.body;

    const images = [];

    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        const result = await uploadToCloudinary(file.buffer);
        images.push(result.secure_url);
      }
    }

    // Parse attributes
    let parsedAttributes = [];
    if (attributes) {
      try {
        parsedAttributes = typeof attributes === 'string' ? JSON.parse(attributes) : attributes;
      } catch (error) {
        return res.status(400).json({
          success: false,
          error: 'Invalid attributes format'
        });
      }
    }

    const product = new Product({
      title,
      description,
      productCode: productCode.toUpperCase(),
      price: parseFloat(price),
      quantity: parseInt(quantity),
      images,
      attributes: parsedAttributes
    });

    await product.save();

    res.status(201).json({
      success: true,
      data: product
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get all products
// @route   GET /api/products
const getProducts = async (req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: products.length,
      data: products
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get single product
// @route   GET /api/products/:id
const getProduct = async (req, res) => {
  try {
    const productCode = req.params.id.toUpperCase();
    const product = await Product.findOne({ productCode });

    if (!product) {
      return res.status(404).json({
        success: false,
        error: 'Product not found'
      });
    }

    res.status(200).json({
      success: true,
      data: product
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Update product
// @route   PUT /api/products/:id
const updateProduct = async (req, res) => {
  try {
    const productCode = req.params.id.toUpperCase();
    let product = await Product.findOne({ productCode });

    if (!product) {
      return res.status(404).json({
        success: false,
        error: 'Product not found'
      });
    }

    const {
      title,
      description,
      productCode: newProductCode,
      price,
      quantity,
      attributes
    } = req.body;

    const newImages = [...product.images];

    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        const result = await uploadToCloudinary(file.buffer);
        newImages.push(result.secure_url);
      }
    }

    let parsedAttributes = product.attributes;
    if (attributes) {
      try {
        parsedAttributes = typeof attributes === 'string' ? JSON.parse(attributes) : attributes;
      } catch (error) {
        return res.status(400).json({
          success: false,
          error: 'Invalid attributes format'
        });
      }
    }

    const updateData = {
      title: title || product.title,
      description: description || product.description,
      productCode: newProductCode ? newProductCode.toUpperCase() : product.productCode,
      price: price ? parseFloat(price) : product.price,
      quantity: quantity ? parseInt(quantity) : product.quantity,
      images: newImages,
      attributes: parsedAttributes
    };

    product = await Product.findByIdAndUpdate(product._id, updateData, {
      new: true,
      runValidators: true
    });

    res.status(200).json({
      success: true,
      data: product
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Delete product
// @route   DELETE /api/products/:id
const deleteProduct = async (req, res) => {
  try {
    const productCode = req.params.id.toUpperCase();
    const product = await Product.findOne({ productCode });

    if (!product) {
      return res.status(404).json({
        success: false,
        error: 'Product not found'
      });
    }

    await Product.findByIdAndDelete(product._id);

    res.status(200).json({
      success: true,
      message: 'Product deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

module.exports = {
  createProduct,
  getProducts,
  getProduct,
  updateProduct,
  deleteProduct
};
