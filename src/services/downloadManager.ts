import { OfflineManager } from '@maplibre/maplibre-react-native';
import { useDownloadStore } from '../store/downloadStore';
import type { Region } from '../types';
import type { OfflinePackStatus } from '@maplibre/maplibre-react-native';

export async function getDownloadSize(region: Region): Promise<number> {
  const { minZoom, maxZoom, bounds } = region;
  const [swLng, swLat, neLng, neLat] = bounds;
  const midLat = (swLat + neLat) / 2;
  const cosLat = Math.cos((midLat * Math.PI) / 180);

  let totalTiles = 0;
  for (let z = minZoom; z <= maxZoom; z++) {
    const tilesX = ((neLng - swLng) / 360) * Math.pow(2, z);
    const tilesY = ((neLat - swLat) / 170) * Math.pow(2, z) * cosLat;
    totalTiles += Math.max(1, Math.ceil(tilesX)) * Math.max(1, Math.ceil(tilesY));
  }

  return totalTiles * 512 * 1024;
}

export async function downloadRegion(region: Region): Promise<void> {
  const store = useDownloadStore.getState();
  store.addToQueue(region.id);

  try {
    const pack = await OfflineManager.createPack(
      {
        mapStyle: 'https://demotiles.maplibre.org/style.json',
        bounds: region.bounds,
        minZoom: region.minZoom,
        maxZoom: region.maxZoom,
        metadata: { name: region.name },
      },
      (_pack, status: OfflinePackStatus) => {
        store.updateProgress(region.id, status.percentage);
      },
      (_pack, error) => {
        store.fail(region.id, error.message);
      }
    );

    await waitForPack(pack.id);
    store.complete(region.id);
  } catch (error) {
    store.fail(region.id, String(error));
    throw error;
  }
}

function waitForPack(packId: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const check = async () => {
      try {
        const packs = await OfflineManager.getPacks();
        const pack = packs.find((p) => p.id === packId);
        if (!pack) {
          reject(new Error('Pack not found'));
          return;
        }
        const status = await pack.status();
        if (status.state === 'complete') {
          resolve();
        } else if (status.state === 'inactive') {
          setTimeout(check, 500);
        }
      } catch (e) {
        reject(e);
      }
    };
    check();
  });
}

export async function deleteRegion(regionId: string): Promise<void> {
  await OfflineManager.deletePack(regionId);
  useDownloadStore.getState().remove(regionId);
}

export async function listDownloadedRegions() {
  const packs = await OfflineManager.getPacks();
  const result = [];
  for (const pack of packs) {
    const status = await pack.status();
    result.push({
      id: pack.id,
      name: (pack.metadata as { name?: string })?.name ?? pack.id,
      size: status.completedResourceSize,
      progress:
        status.requiredResourceCount > 0
          ? (status.completedResourceCount / status.requiredResourceCount) * 100
          : 0,
    });
  }
  return result;
}
