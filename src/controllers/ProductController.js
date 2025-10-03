const Product = require('../models/Product');
const { bucket } = require('../../config/firebase');

const productController = {
  async create(req, res) {
    try {
      console.log('Request body:', req.body);
      console.log('Request file:', req.file);

      // Check if file was uploaded via Multer
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: "Product image is required"
        });
      }

      const { name, price } = req.body;

      // Validate required fields
      if (!name || !price) {
        return res.status(400).json({
          success: false,
          message: "Name and price are required fields"
        });
      }

      // Upload image to Firebase Storage using Multer file
      const imageFile = req.file;
      const timestamp = Date.now();
      
      // Get file extension from original name or use default
      const fileExtension = imageFile.originalname.split('.').pop() || 'jpg';
      const imageName = `products/${timestamp}_${Math.random().toString(36).substring(7)}.${fileExtension}`;
      
      const file = bucket.file(imageName);

      // Upload the file buffer from Multer to Firebase Storage
      await file.save(imageFile.buffer, {
        metadata: {
          contentType: imageFile.mimetype,
        },
      });

      // Make the file publicly accessible
      await file.makePublic();
      
      // Get the public URL
      const imageUrl = `https://storage.googleapis.com/${bucket.name}/${imageName}`;

      console.log('Image uploaded to:', imageUrl);

      // Create product in Firestore
      const product = await Product.create({
        name: name.trim(),
        price: parseFloat(price),
        imageUrl: imageUrl
      });

      res.status(201).json({
        success: true,
        message: "Product created successfully",
        data: product
      });

    } catch (error) {
      console.error("Create product error:", error);
      
      // Handle specific Firebase storage errors
      if (error.code === 400) {
        return res.status(400).json({
          success: false,
          message: "Invalid image file"
        });
      }
      
      res.status(500).json({
        success: false,
        message: "Error creating product",
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  },

  async getAll(req, res) {
    try {
      const products = await Product.findAll();
      res.json({
        success: true,
        data: products
      });
    } catch (error) {
      console.error("Get products error:", error);
      res.status(500).json({
        success: false,
        message: "Error fetching products"
      });
    }
  },

  async getById(req, res) {
    try {
      const { id } = req.params;
      const product = await Product.findById(id);

      if (!product) {
        return res.status(404).json({
          success: false,
          message: "Product not found"
        });
      }

      res.json({
        success: true,
        data: product
      });
    } catch (error) {
      console.error("Get product by ID error:", error);
      res.status(500).json({
        success: false,
        message: "Error fetching product"
      });
    }
  },

  async update(req, res) {
    try {
      const { id } = req.params;
      const { name, price } = req.body;
      let imageUrl;

      // Check if product exists
      const existingProduct = await Product.findById(id);
      if (!existingProduct) {
        return res.status(404).json({
          success: false,
          message: "Product not found"
        });
      }

      // Handle new image upload if provided
      if (req.file) {
        const imageFile = req.file;
        const timestamp = Date.now();
        const fileExtension = imageFile.originalname.split('.').pop() || 'jpg';
        const imageName = `products/${timestamp}_${Math.random().toString(36).substring(7)}.${fileExtension}`;
        
        const file = bucket.file(imageName);

        await file.save(imageFile.buffer, {
          metadata: {
            contentType: imageFile.mimetype,
          },
        });

        await file.makePublic();
        imageUrl = `https://storage.googleapis.com/${bucket.name}/${imageName}`;

        // TODO: Optional - Delete old image from storage
        // await deleteOldImage(existingProduct.imageUrl);
      }

      const updateData = {
        name: name || existingProduct.name,
        price: price ? parseFloat(price) : existingProduct.price,
        updatedAt: new Date()
      };

      if (imageUrl) {
        updateData.imageUrl = imageUrl;
      }

      const product = await Product.update(id, updateData);

      res.json({
        success: true,
        message: "Product updated successfully",
        data: product
      });

    } catch (error) {
      console.error("Update product error:", error);
      res.status(500).json({
        success: false,
        message: "Error updating product"
      });
    }
  },

  async delete(req, res) {
    try {
      const { id } = req.params;
      const product = await Product.findById(id);

      if (!product) {
        return res.status(404).json({
          success: false,
          message: "Product not found"
        });
      }

      // Optional: Delete image from Firebase Storage
      if (product.imageUrl) {
        try {
          // Extract the file path from the URL
          const urlParts = product.imageUrl.split('/');
          const imagePath = urlParts.slice(3).join('/'); // Remove https://storage.googleapis.com/bucket-name/
          const file = bucket.file(imagePath);
          await file.delete();
          console.log('Deleted image from storage:', imagePath);
        } catch (storageError) {
          console.error('Error deleting image from storage:', storageError);
          // Continue with product deletion even if image deletion fails
        }
      }

      await Product.delete(id);

      res.json({
        success: true,
        message: "Product deleted successfully"
      });

    } catch (error) {
      console.error("Delete product error:", error);
      res.status(500).json({
        success: false,
        message: "Error deleting product"
      });
    }
  }
};

// Helper function to delete old images (optional)
async function deleteOldImage(imageUrl) {
  try {
    if (imageUrl && imageUrl.includes('storage.googleapis.com')) {
      const urlParts = imageUrl.split('/');
      const imagePath = urlParts.slice(3).join('/');
      const file = bucket.file(imagePath);
      await file.delete();
      console.log('Deleted old image:', imagePath);
    }
  } catch (error) {
    console.error('Error deleting old image:', error);
    // Don't throw error - we don't want to fail the main operation
  }
}

module.exports = productController;