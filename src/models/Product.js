const { db } = require('../../config/firebase');

class Product {
  constructor({ id, name, price, imageUrl, createdAt, updatedAt }) {
    this.id = id;
    this.name = name;
    this.price = price;
    this.imageUrl = imageUrl;
    this.createdAt = createdAt || new Date();
    this.updatedAt = updatedAt || new Date();
  }

  static async create(productData) {
    try {
      const productRef = db.collection('products').doc();
      const data = {
        ...productData,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      await productRef.set(data);
      return new Product({ id: productRef.id, ...data });
    } catch (error) {
      throw new Error(`Error creating product: ${error.message}`);
    }
  }

  static async findAll() {
    try {
      const snapshot = await db.collection('products').orderBy('createdAt', 'desc').get();
      const products = snapshot.docs.map(doc => new Product({ id: doc.id, ...doc.data() }));
      return products;
    } catch (error) {
      throw new Error(`Error fetching products: ${error.message}`);
    }
  }

  static async findById(id) {
    try {
      const doc = await db.collection('products').doc(id).get();
      if (!doc.exists) return null;
      return new Product({ id: doc.id, ...doc.data() });
    } catch (error) {
      throw new Error(`Error fetching product: ${error.message}`);
    }
  }
}

module.exports = Product;
