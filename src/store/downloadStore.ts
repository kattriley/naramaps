import { create } from 'zustand';
import type { DownloadTask } from '../types';

interface DownloadState {
  tasks: Record<string, DownloadTask>;
  addToQueue: (regionId: string) => void;
  updateProgress: (regionId: string, progress: number) => void;
  complete: (regionId: string) => void;
  fail: (regionId: string, error: string) => void;
  remove: (regionId: string) => void;
}

export const useDownloadStore = create<DownloadState>((set) => ({
  tasks: {},
  addToQueue: (regionId) =>
    set((state) => ({
      tasks: {
        ...state.tasks,
        [regionId]: { regionId, progress: 0, status: 'queued' },
      },
    })),
  updateProgress: (regionId, progress) =>
    set((state) => ({
      tasks: state.tasks[regionId]
        ? {
            ...state.tasks,
            [regionId]: { ...state.tasks[regionId], progress, status: 'downloading' },
          }
        : state.tasks,
    })),
  complete: (regionId) =>
    set((state) => ({
      tasks: state.tasks[regionId]
        ? {
            ...state.tasks,
            [regionId]: { ...state.tasks[regionId], progress: 100, status: 'completed' },
          }
        : state.tasks,
    })),
  fail: (regionId, error) =>
    set((state) => ({
      tasks: state.tasks[regionId]
        ? {
            ...state.tasks,
            [regionId]: { ...state.tasks[regionId], status: 'failed', error },
          }
        : state.tasks,
    })),
  remove: (regionId) =>
    set((state) => {
      const { [regionId]: _, ...rest } = state.tasks;
      return { tasks: rest };
    }),
}));
