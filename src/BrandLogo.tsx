import React from 'react';
import { Image, StyleSheet, View } from 'react-native';

export function BrandLogo() {
  return <View style={styles.container}>
    <Image
      source={require('../assets/to-analytics-logo.jpg')}
      accessibilityLabel="T.O Analytics LLC"
      accessibilityRole="image"
      resizeMode="contain"
      style={styles.image}
    />
  </View>;
}

const styles = StyleSheet.create({
  // React Native Web supplies the source image's intrinsic height (372px).
  // Override it explicitly: aspectRatio alone does not replace that height.
  container: {
    alignSelf: 'center',
    width: 288,
    maxWidth: '100%',
    height: 137,
    flexShrink: 0,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    marginTop: 0,
    marginBottom: 8,
  },
  image: {
    width: '100%',
    height: 137,
  },
});
