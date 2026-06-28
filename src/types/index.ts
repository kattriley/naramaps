export interface Region {
  id: string;
  name: string;
  bounds: [number, number, number, number];
  minZoom: number;
  maxZoom: number;
}

export interface SavedRegion {
  id: string;
  name: string;
  downloadedAt: number;
  sizeBytes: number;
}

export interface Pin {
  id: string;
  regionId: string;
  name: string;
  latitude: number;
  longitude: number;
  category: 'custom' | 'hotel' | 'meeting' | 'attraction';
  notes?: string;
  createdAt: number;
}

export interface GuideContent {
  id: string;
  regionId: string;
  type: 'attraction' | 'restaurant' | 'transport' | 'phrase';
  title: string;
  description?: string;
  latitude?: number;
  longitude?: number;
  data?: Record<string, unknown>;
}

export interface DownloadTask {
  regionId: string;
  progress: number;
  status: 'queued' | 'downloading' | 'completed' | 'failed';
  error?: string;
}
