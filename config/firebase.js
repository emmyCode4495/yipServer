const admin = require('firebase-admin');

// Initialize Firebase Admin
const serviceAccount = require('../serviceAccounts.json');


admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  storageBucket: 'yiponline-88c1b.firebasestorage.app'
});

const auth = admin.auth();
const db = admin.firestore();
const bucket = admin.storage().bucket(); 

module.exports = { admin, auth, db, bucket };