import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import BrandHeader from '@/src/components/BrandHeader';
import { diamondbackTheme } from '@/src/theme/diamondbackTheme';

const RouteScreen = () => {
  return (
    <View style={styles.container}>
      <BrandHeader />
      <View style={styles.content}>
        <Text style={styles.title}>Route Screen</Text>
        <Text style={styles.message}>
          Map functionality is only available on iOS and Android.
        </Text>
        <Text style={styles.message}>
          Please use the mobile app to view routes and manage deliveries.
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: diamondbackTheme.colors.background,
    padding: diamondbackTheme.spacing.md,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: diamondbackTheme.spacing.lg,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: diamondbackTheme.colors.text,
    marginBottom: diamondbackTheme.spacing.md,
  },
  message: {
    fontSize: 16,
    color: diamondbackTheme.colors.textSecondary,
    textAlign: 'center',
    marginBottom: diamondbackTheme.spacing.sm,
  },
});

export default RouteScreen;
