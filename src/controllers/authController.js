// const { auth, db } = require('../../config/firebase');
// const User = require('../models/User');

// const authController = {
//   async register(req, res) {
//     try {
//       const { email, phoneNumber, password, confirmPassword } = req.body;

//       // Password validation
//       if (password !== confirmPassword) {
//         return res.status(400).json({
//           success: false,
//           message: 'Passwords do not match.'
//         });
//       }

//       // Check if user already exists in Firestore
//       const existingUser = await User.findByEmail(email);
//       if (existingUser) {
//         return res.status(400).json({
//           success: false,
//           message: 'User with this email already exists.'
//         });
//       }

//       // Create user in Firebase Auth (email/password only)
//       const userRecord = await auth.createUser({
//         email,
//         password,
//         emailVerified: false,
//         disabled: false
//       });
//       console.log('Firebase user created:', userRecord.uid);

//       // Save user in Firestore (include phoneNumber as a string only)
//       const firestoreUserData = {
//         uid: userRecord.uid,
//         email: userRecord.email,
//         phoneNumber: phoneNumber || null, // store but don't use for auth
//         createdAt: new Date(),
//         updatedAt: new Date()
//       };

//       await User.create(firestoreUserData);

//       // Generate custom token for client usage
//       const customToken = await auth.createCustomToken(userRecord.uid);

//       res.status(201).json({
//         success: true,
//         message: 'User registered successfully.',
//         data: {
//           uid: userRecord.uid,
//           email: userRecord.email,
//           phoneNumber: firestoreUserData.phoneNumber,
//           token: customToken
//         }
//       });

//     } catch (error) {
//       console.error('Registration error details:', error);

//       switch (error.code) {
//         case 'auth/email-already-exists':
//           return res.status(400).json({ success: false, message: 'User with this email already exists.' });
//         case 'auth/invalid-email':
//           return res.status(400).json({ success: false, message: 'Invalid email address format.' });
//         case 'auth/invalid-password':
//           return res.status(400).json({ success: false, message: 'Password must be at least 6 characters long.' });
//         default:
//           return res.status(500).json({
//             success: false,
//             message: 'Internal server error during registration.',
//             error: process.env.NODE_ENV === 'development' ? error.message : undefined
//           });
//       }
//     }
//   },

//   async login(req, res) {
//     try {
//       const { email } = req.body;

//       // Lookup user by email
//       const userRecord = await auth.getUserByEmail(email);

//       // Generate custom token (password verification should be client-side)
//       const customToken = await auth.createCustomToken(userRecord.uid);

//       res.json({
//         success: true,
//         message: 'Login successful.',
//         data: {
//           uid: userRecord.uid,
//           email: userRecord.email,
//           phoneNumber: userRecord.phoneNumber || null,
//           token: customToken
//         }
//       });

//     } catch (error) {
//       console.error('Login error:', error);

//       if (error.code === 'auth/user-not-found') {
//         return res.status(401).json({
//           success: false,
//           message: 'Invalid email or password.'
//         });
//       }

//       res.status(500).json({
//         success: false,
//         message: 'Internal server error during login.'
//       });
//     }
//   },

//   async getProfile(req, res) {
//     try {
//       res.json({
//         success: true,
//         data: {
//           user: req.user
//         }
//       });
//     } catch (error) {
//       console.error('Profile error:', error);
//       res.status(500).json({
//         success: false,
//         message: 'Error fetching user profile.'
//       });
//     }
//   }
// };

// module.exports = authController;


const { auth, db } = require('../../config/firebase');
const User = require('../models/User');

const authController = {
  async register(req, res) {
    try {
      const { email, phoneNumber, password, confirmPassword } = req.body;

      // Password validation
      if (password !== confirmPassword) {
        return res.status(400).json({
          success: false,
          message: 'Passwords do not match.'
        });
      }

      // Check if user already exists in Firestore
      const existingUser = await User.findByEmail(email);
      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: 'User with this email already exists.'
        });
      }

      // Create user in Firebase Auth (email/password only)
      const userRecord = await auth.createUser({
        email,
        password,
        emailVerified: false,
        disabled: false
      });
      console.log('Firebase user created:', userRecord.uid);

      // Save user in Firestore (include phoneNumber as a string only)
      const firestoreUserData = {
        uid: userRecord.uid,
        email: userRecord.email,
        phoneNumber: phoneNumber || null, // store but don't use for auth
        createdAt: new Date(),
        updatedAt: new Date()
      };

      await User.create(firestoreUserData);

      // Generate custom token for client usage
      const customToken = await auth.createCustomToken(userRecord.uid);

      res.status(201).json({
        success: true,
        message: 'User registered successfully.',
        data: {
          user: {  // FIXED: Added user object
            uid: userRecord.uid,
            email: userRecord.email,
            phoneNumber: firestoreUserData.phoneNumber,
          },
          token: customToken
        }
      });

    } catch (error) {
      console.error('Registration error details:', error);

      switch (error.code) {
        case 'auth/email-already-exists':
          return res.status(400).json({ success: false, message: 'User with this email already exists.' });
        case 'auth/invalid-email':
          return res.status(400).json({ success: false, message: 'Invalid email address format.' });
        case 'auth/invalid-password':
          return res.status(400).json({ success: false, message: 'Password must be at least 6 characters long.' });
        default:
          return res.status(500).json({
            success: false,
            message: 'Internal server error during registration.',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
          });
      }
    }
  },

  async login(req, res) {
    try {
      const { email } = req.body;

      // Lookup user by email
      const userRecord = await auth.getUserByEmail(email);

      // Generate custom token (password verification should be client-side)
      const customToken = await auth.createCustomToken(userRecord.uid);

      res.json({
        success: true,
        message: 'Login successful.',
        data: {
          user: {  // FIXED: Added user object
            uid: userRecord.uid,
            email: userRecord.email,
            phoneNumber: userRecord.phoneNumber || null,
          },
          token: customToken
        }
      });

    } catch (error) {
      console.error('Login error:', error);

      if (error.code === 'auth/user-not-found') {
        return res.status(401).json({
          success: false,
          message: 'Invalid email or password.'
        });
      }

      res.status(500).json({
        success: false,
        message: 'Internal server error during login.'
      });
    }
  },

  async getProfile(req, res) {
    try {
      res.json({
        success: true,
        data: {
          user: req.user
        }
      });
    } catch (error) {
      console.error('Profile error:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching user profile.'
      });
    }
  },

  // Verify Token Controller
  async verifyToken(req, res) {
    try {
      const token = req.header('Authorization')?.replace('Bearer ', '');
      
      if (!token) {
        return res.status(401).json({
          success: false,
          message: 'Access denied. No token provided.'
        });
      }

      // Verify the Firebase token
      const decodedToken = await auth.verifyIdToken(token);
      
      // Get user data from Firestore
      const user = await User.findByUid(decodedToken.uid);
      
      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'User not found.'
        });
      }

      res.json({
        success: true,
        data: {
          user: {
            uid: user.uid,
            email: user.email,
            phoneNumber: user.phoneNumber,
            createdAt: user.createdAt,
            updatedAt: user.updatedAt
          }
        }
      });

    } catch (error) {
      console.error('Token verification error:', error);
      
      if (error.code === 'auth/id-token-expired') {
        return res.status(401).json({
          success: false,
          message: 'Token has expired. Please login again.'
        });
      }
      
      if (error.code === 'auth/id-token-revoked') {
        return res.status(401).json({
          success: false,
          message: 'Token has been revoked. Please login again.'
        });
      }

      res.status(401).json({
        success: false,
        message: 'Invalid token.'
      });
    }
  }
};

module.exports = authController;