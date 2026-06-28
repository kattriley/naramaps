import { getDatabase } from './schema';
import type { Pin, GuideContent, SavedRegion } from '../types';

export async function saveRegion(region: SavedRegion): Promise<void> {
  const db = await getDatabase();
  await db.runAsync(
    'INSERT OR REPLACE INTO regions (id, name, downloaded_at, size_bytes) VALUES (?, ?, ?, ?)',
    [region.id, region.name, region.downloadedAt, region.sizeBytes]
  );
}

export async function deleteRegionRecord(regionId: string): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM regions WHERE id = ?', [regionId]);
}

export async function getAllRegions(): Promise<SavedRegion[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<SavedRegion>(
    'SELECT id, name, downloaded_at as downloadedAt, size_bytes as sizeBytes FROM regions ORDER BY downloaded_at DESC'
  );
  return rows;
}

export async function savePin(pin: Pin): Promise<void> {
  const db = await getDatabase();
  await db.runAsync(
    `INSERT OR REPLACE INTO pins (id, region_id, name, latitude, longitude, category, notes, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [pin.id, pin.regionId, pin.name, pin.latitude, pin.longitude, pin.category, pin.notes ?? null, pin.createdAt]
  );
}

export async function deletePin(pinId: string): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM pins WHERE id = ?', [pinId]);
}

export async function getPinsByRegion(regionId: string): Promise<Pin[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<Pin>(
    `SELECT id, region_id as regionId, name, latitude, longitude, category, notes, created_at as createdAt
     FROM pins WHERE region_id = ? ORDER BY created_at DESC`,
    [regionId]
  );
  return rows;
}

export async function getAllPins(): Promise<Pin[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<Pin>(
    `SELECT id, region_id as regionId, name, latitude, longitude, category, notes, created_at as createdAt
     FROM pins ORDER BY created_at DESC`
  );
  return rows;
}

export async function saveGuideContent(content: GuideContent): Promise<void> {
  const db = await getDatabase();
  await db.runAsync(
    `INSERT OR REPLACE INTO guide_content (id, region_id, type, title, description, latitude, longitude, data)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      content.id,
      content.regionId,
      content.type,
      content.title,
      content.description ?? null,
      content.latitude ?? null,
      content.longitude ?? null,
      content.data ? JSON.stringify(content.data) : null,
    ]
  );
}

export async function getGuideByRegion(regionId: string): Promise<GuideContent[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<{
    id: string;
    region_id: string;
    type: string;
    title: string;
    description: string | null;
    latitude: number | null;
    longitude: number | null;
    data: string | null;
  }>(
    'SELECT * FROM guide_content WHERE region_id = ? ORDER BY type, title',
    [regionId]
  );
  return rows.map((row) => ({
    id: row.id,
    regionId: row.region_id,
    type: row.type as GuideContent['type'],
    title: row.title,
    description: row.description ?? undefined,
    latitude: row.latitude ?? undefined,
    longitude: row.longitude ?? undefined,
    data: row.data ? JSON.parse(row.data) : undefined,
  }));
}
