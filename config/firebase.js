const admin = require('firebase-admin');
require('dotenv').config();



const serviceAccount = JSON.parse(
  Buffer.from(process.env.FIREBASE_SERVICE_ACCOUNT_KEY, 'base64').toString('utf8')
);

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  storageBucket: 'yiponline-88c1b.firebasestorage.app'
});

const auth = admin.auth();
const db = admin.firestore();
const bucket = admin.storage().bucket(); 

module.exports = { admin, auth, db, bucket };