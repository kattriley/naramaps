import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import type { DownloadTask, SavedRegion } from '../types';

interface DownloadCardProps {
  region: SavedRegion;
  task?: DownloadTask;
  onDelete: (id: string) => void;
}

export default function DownloadCard({ region, task, onDelete }: DownloadCardProps) {
  const isDownloading = task?.status === 'downloading';
  const progress = task?.progress ?? 100;

  return (
    <View style={styles.card}>
      <View style={styles.info}>
        <Text style={styles.name}>{region.name}</Text>
        <Text style={styles.size}>{formatBytes(region.sizeBytes)}</Text>
      </View>

      {isDownloading ? (
        <View style={styles.progressContainer}>
          <View style={[styles.progressBar, { width: `${progress}%` }]} />
          <Text style={styles.progressText}>{Math.round(progress)}%</Text>
        </View>
      ) : (
        <TouchableOpacity onPress={() => onDelete(region.id)} style={styles.deleteBtn}>
          <Text style={styles.deleteText}>Delete</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

function formatBytes(bytes: number): string {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 6,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  info: { flex: 1 },
  name: { fontSize: 16, fontWeight: '600', color: '#1a1a2e' },
  size: { fontSize: 13, color: '#666', marginTop: 2 },
  progressContainer: {
    width: 100,
    height: 24,
    backgroundColor: '#e0e0e0',
    borderRadius: 12,
    overflow: 'hidden',
    justifyContent: 'center',
  },
  progressBar: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    backgroundColor: '#FF6B35',
    borderRadius: 12,
  },
  progressText: {
    textAlign: 'center',
    fontSize: 11,
    fontWeight: '700',
    color: '#1a1a2e',
  },
  deleteBtn: {
    backgroundColor: '#ffeeee',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  deleteText: { color: '#d32f2f', fontWeight: '600', fontSize: 13 },
});
