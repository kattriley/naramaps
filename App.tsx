import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, SafeAreaView, Alert } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import MapView from './src/components/MapView';
import OfflineBanner from './src/components/OfflineBanner';
import DownloadCard from './src/components/DownloadCard';
import { startNetMonitor, stopNetMonitor } from './src/services/netMonitor';
import { downloadRegion, deleteRegion, listDownloadedRegions, getDownloadSize } from './src/services/downloadManager';
import { getDatabase } from './src/db/schema';
import { saveRegion, getAllRegions, deleteRegionRecord } from './src/db/repository';
import { useOfflineStore } from './src/store/offlineStore';
import type { Region, SavedRegion } from './src/types';

export default function App() {
  const [view, setView] = useState<'map' | 'library'>('map');
  const [regions, setRegions] = useState<(SavedRegion & { progress?: number })[]>([]);
  const isOffline = useOfflineStore((s) => s.isOffline);

  useEffect(() => {
    startNetMonitor();
    getDatabase();
    loadRegions();
    return () => stopNetMonitor();
  }, []);

  async function loadRegions() {
    const saved = await getAllRegions();
    const withSizes = await Promise.all(
      saved.map(async (r) => {
        try {
          const packs = await listDownloadedRegions();
          const match = packs.find((p: { id: string }) => p.id === r.id);
          return { ...r, progress: match?.progress ?? 100 };
        } catch {
          return { ...r, progress: 100 };
        }
      })
    );
    setRegions(withSizes);
  }

  const handleDownload = useCallback(async () => {
    if (isOffline) {
      Alert.alert('No Connection', 'You need an internet connection to download regions.');
      return;
    }

    const region: Region = {
      id: `region_${Date.now()}`,
      name: 'Sample Region',
      bounds: [-10, 50, 2, 60],
      minZoom: 5,
      maxZoom: 14,
    };

    try {
      const size = await getDownloadSize(region);
      const sizeMB = (size / (1024 * 1024)).toFixed(1);

      Alert.alert(
        'Download Region',
        `Estimated size: ${sizeMB} MB. Download now?`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Download',
            onPress: async () => {
              await downloadRegion(region);
              await saveRegion({
                id: region.id,
                name: region.name,
                downloadedAt: Date.now(),
                sizeBytes: size,
              });
              await loadRegions();
              Alert.alert('Done', `"${region.name}" downloaded successfully.`);
            },
          },
        ]
      );
    } catch (e) {
      Alert.alert('Error', String(e));
    }
  }, [isOffline]);

  const handleDelete = useCallback(async (id: string) => {
    try {
      await deleteRegion(id);
      await deleteRegionRecord(id);
      await loadRegions();
    } catch (e) {
      Alert.alert('Error', String(e));
    }
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>naramaps</Text>
        <View style={styles.tabs}>
          <TouchableOpacity
            style={[styles.tab, view === 'map' && styles.tabActive]}
            onPress={() => setView('map')}
          >
            <Text style={[styles.tabText, view === 'map' && styles.tabTextActive]}>Map</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, view === 'library' && styles.tabActive]}
            onPress={() => setView('library')}
          >
            <Text style={[styles.tabText, view === 'library' && styles.tabTextActive]}>Library</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Content */}
      {view === 'map' ? (
        <View style={styles.mapContainer}>
          <MapView />
          <OfflineBanner />
          <TouchableOpacity style={styles.downloadBtn} onPress={handleDownload}>
            <Text style={styles.downloadBtnText}>+ Download Region</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.libraryContainer}>
          {regions.length === 0 ? (
            <View style={styles.empty}>
              <Text style={styles.emptyText}>No downloaded regions yet</Text>
              <Text style={styles.emptySub}>Go to the Map tab to download a region</Text>
            </View>
          ) : (
            <FlatList
              data={regions}
              keyExtractor={(item) => item.id}
              contentContainerStyle={{ paddingVertical: 8 }}
              renderItem={({ item }) => (
                <DownloadCard
                  region={item}
                  task={undefined}
                  onDelete={handleDelete}
                />
              )}
            />
          )}
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  header: {
    backgroundColor: '#fff',
    paddingTop: 8,
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  title: { fontSize: 24, fontWeight: '800', color: '#1a1a2e', marginBottom: 8 },
  tabs: { flexDirection: 'row', gap: 8 },
  tab: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
  },
  tabActive: { backgroundColor: '#1a1a2e' },
  tabText: { fontSize: 14, fontWeight: '600', color: '#666' },
  tabTextActive: { color: '#fff' },
  mapContainer: { flex: 1 },
  libraryContainer: { flex: 1 },
  downloadBtn: {
    position: 'absolute',
    bottom: 30,
    alignSelf: 'center',
    backgroundColor: '#FF6B35',
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 28,
    elevation: 5,
    shadowColor: '#FF6B35',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  downloadBtnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32 },
  emptyText: { fontSize: 18, fontWeight: '600', color: '#1a1a2e' },
  emptySub: { fontSize: 14, color: '#999', marginTop: 4 },
});
