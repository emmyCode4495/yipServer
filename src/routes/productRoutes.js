const express = require('express');
const router = express.Router();
const productController = require('../controllers/ProductController');
const { upload, handleMulterError } = require('../middleware/upload');

// Apply multer middleware for file uploads
router.post('/add', upload.single('image'), handleMulterError, productController.create);
router.get('/get-all', productController.getAll);
router.get('/get/:id', productController.getById);
router.put('/:id', upload.single('image'), handleMulterError, productController.update);
router.delete('/:id', productController.delete);

module.exports = router;