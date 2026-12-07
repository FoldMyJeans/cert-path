/**
 * Firebase web config for Tycho cloud save: project tycho-3ccf5 (Spark plan, Firestore in Montreal).
 * Public by design; firebase/firestore.rules protects the data. While apiKey is empty, cloud save is off:
 * no sign in button does anything, no Firebase code is downloaded, the games keep
 * saving to this browser only, exactly as before.
 */
export const firebaseConfig = {
  apiKey: 'AIzaSyDX_MHX7vU705Tw8t7HDpE-StKAYpYqk0I',
  authDomain: 'tycho-3ccf5.firebaseapp.com',
  projectId: 'tycho-3ccf5',
  storageBucket: 'tycho-3ccf5.firebasestorage.app',
  messagingSenderId: '725151097888',
  appId: '1:725151097888:web:47a7b61e82a0840d4a8845',
};

export const cloudEnabled = firebaseConfig.apiKey !== '';
