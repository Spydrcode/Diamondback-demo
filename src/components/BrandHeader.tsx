import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

import { diamondbackTheme } from '@/src/theme/diamondbackTheme';

const BrandHeader = () => {
  return (
    <View style={styles.container}>
      <Image source={require('../../assets/images/diamondback-logo.png')} style={styles.logo} />
      <View style={styles.textBlock}>
        <Text style={styles.title}>Diamondback Propane</Text>
        <Text style={styles.tagline}>For All Your Propane Needs – Residential and Commercial</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: diamondbackTheme.spacing.sm,
    paddingHorizontal: diamondbackTheme.spacing.md,
    backgroundColor: diamondbackTheme.colors.cardBackground,
    borderRadius: diamondbackTheme.radius.lg,
    borderWidth: 1,
    borderColor: diamondbackTheme.colors.border,
    marginBottom: diamondbackTheme.spacing.md,
  },
  logo: {
    width: 52,
    height: 52,
    resizeMode: 'contain',
    marginRight: diamondbackTheme.spacing.md,
  },
  textBlock: {
    flex: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    color: diamondbackTheme.colors.primary,
    marginBottom: diamondbackTheme.spacing.xs,
  },
  tagline: {
    fontSize: 13,
    color: diamondbackTheme.colors.textSecondary,
  },
});

export default BrandHeader;
