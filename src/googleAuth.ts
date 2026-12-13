import { Platform } from 'react-native';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import { GoogleAuthProvider, signInWithCredential, signOut } from 'firebase/auth';
import { firebaseAuth } from './firebase';
import googleConfig from './googleConfig.json';

export async function getGoogleIdToken(): Promise<string | null> {
  if (Constants.executionEnvironment === ExecutionEnvironment.StoreClient) {
    throw new Error('Google sign-in needs an installed app build. Use email sign-in in Expo Go, or try Google in the browser preview.');
  }
  const webClientId = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID?.trim() || googleConfig.webClientId;
  const iosClientId = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID?.trim() || googleConfig.iosClientId;
  if (!webClientId || (Platform.OS === 'ios' && !iosClientId)) {
    throw new Error('Google sign-in is not configured for this phone build yet. Please use email sign-in.');
  }
  // Load only after the Expo Go check so email sign-in remains usable there.
  const { GoogleSignin, isSuccessResponse, isErrorWithCode, statusCodes } = await import('@react-native-google-signin/google-signin');
  GoogleSignin.configure({ webClientId, iosClientId });
  try {
    if (Platform.OS === 'android') await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
    const result = await GoogleSignin.signIn();
    if (!isSuccessResponse(result)) return null;
    if (!result.data.idToken) throw new Error('Google did not return a sign-in token. Please try again.');
    const credential = GoogleAuthProvider.credential(result.data.idToken);
    const signedIn = await signInWithCredential(firebaseAuth, credential);
    return await signedIn.user.getIdToken();
  } catch (error) {
    if (isErrorWithCode(error) && error.code === statusCodes.SIGN_IN_CANCELLED) return null;
    throw error;
  } finally {
    await signOut(firebaseAuth).catch(() => {});
    await GoogleSignin.signOut().catch(() => {});
  }
}
