import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useOfflineStore } from '../store/offlineStore';

export default function OfflineBanner() {
  const isOffline = useOfflineStore((state) => state.isOffline);

  if (!isOffline) return null;

  return (
    <View style={styles.banner}>
      <Text style={styles.icon}>✈️</Text>
      <Text style={styles.text}>Offline Mode</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    position: 'absolute',
    top: 60,
    left: 16,
    right: 16,
    backgroundColor: '#FF6B35',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
    zIndex: 100,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  icon: { fontSize: 16, marginRight: 8 },
  text: { color: '#fff', fontWeight: '700', fontSize: 14 },
});
