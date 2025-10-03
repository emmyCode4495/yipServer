const { db } = require('../../config/firebase');

class User {
  constructor({ uid, email, phoneNumber, createdAt, updatedAt }) {
    this.uid = uid;
    this.email = email;
    this.phoneNumber = phoneNumber;
    this.createdAt = createdAt || new Date();
    this.updatedAt = updatedAt || new Date();
  }

  static async create(userData) {
    try {
      const userRef = db.collection('users').doc(userData.uid);
      await userRef.set(userData);
      return new User(userData);
    } catch (error) {
      throw new Error(`Error creating user: ${error.message}`);
    }
  }

  static async findByUid(uid) {
    try {
      const userDoc = await db.collection('users').doc(uid).get();
      if (!userDoc.exists) {
        return null;
      }
      return new User(userDoc.data());
    } catch (error) {
      throw new Error(`Error finding user: ${error.message}`);
    }
  }

  static async findByEmail(email) {
    try {
      const usersRef = db.collection('users');
      const snapshot = await usersRef.where('email', '==', email).get();
      
      if (snapshot.empty) {
        return null;
      }
      
      const userDoc = snapshot.docs[0];
      return new User(userDoc.data());
    } catch (error) {
      throw new Error(`Error finding user by email: ${error.message}`);
    }
  }
}

module.exports = User;