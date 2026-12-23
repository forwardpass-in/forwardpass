/**
 * Shared Firebase project configuration for the Quiz Portal application.
 * Must be loaded (via <script>) after the Firebase compat SDKs and before
 * any page controller that calls `firebase.initializeApp`.
 */

const FIREBASE_CONFIG = {
  apiKey: "AIzaSyD0VwgCJIFkG0DwiFPfrLGwVGptd4i9_lc",
  authDomain: "forwardpass-prod.firebaseapp.com",
  databaseURL: "https://forwardpass-prod-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "forwardpass-prod",
  storageBucket: "forwardpass-prod.firebasestorage.app",
  messagingSenderId: "470929099597",
  appId: "1:470929099597:web:b12e30c02cb70d80990504"
};

// Initialized here (not inside a page controller) so App Check can activate
// immediately after, before any page-specific script runs.
firebase.initializeApp(FIREBASE_CONFIG);