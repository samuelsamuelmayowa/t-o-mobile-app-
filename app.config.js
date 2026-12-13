const googleConfig = require('./src/googleConfig.json');

module.exports = ({ config }) => {
  const iosClientId = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID?.trim() || googleConfig.iosClientId;
  const webClientId = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID?.trim() || googleConfig.webClientId;
  if (process.env.EAS_BUILD_PLATFORM === 'ios' && (!iosClientId || !webClientId)) {
    throw new Error('iPhone Google sign-in requires both OAuth client IDs in src/googleConfig.json or the EAS environment variables EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID and EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID. See GOOGLE_SIGN_IN_SETUP.md before rebuilding.');
  }
  return {
    ...config,
    plugins: [
      ...(config.plugins || []),
      ...(iosClientId ? [['@react-native-google-signin/google-signin', {
        iosUrlScheme: iosClientId.split('.').reverse().join('.'),
      }]] : []),
    ],
  };
};
