import { getApp, getApps, initializeApp } from 'firebase/app';
import { initializeAuth, inMemoryPersistence } from 'firebase/auth';

// Public Firebase web configuration, shared with the existing website.
const app = getApps().length ? getApp() : initializeApp({
  apiKey: 'AIzaSyDQcOL2CB4f8cYB5zyenvr-LiYn9FGfYxw',
  authDomain: 'to-backend-50da6.firebaseapp.com',
  projectId: 'to-backend-50da6',
  appId: '1:74029561052:web:813cc92877d47b98163019',
});
// Only the backend session is persisted in SecureStore.
export const firebaseAuth = initializeAuth(app, { persistence: inMemoryPersistence });
