import { browserPopupRedirectResolver, GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth';
import { firebaseAuth } from './firebase';

export async function getGoogleIdToken(): Promise<string | null> {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  try {
    const result = await signInWithPopup(firebaseAuth, provider, browserPopupRedirectResolver);
    return await result.user.getIdToken();
  } catch (error) {
    const code = (error as { code?: string }).code;
    if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') return null;
    if (code === 'auth/popup-blocked') throw new Error('Allow popups for this site, then try Google sign-in again.');
    if (code === 'auth/unauthorized-domain') throw new Error('This browser address is not enabled for Google sign-in. Add its hostname to Firebase Authentication authorized domains.');
    throw error;
  } finally {
    await signOut(firebaseAuth).catch(() => {});
  }
}
