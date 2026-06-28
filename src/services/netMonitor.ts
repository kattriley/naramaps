import NetInfo from '@react-native-community/netinfo';
import { useOfflineStore } from '../store/offlineStore';

let unsubscribe: (() => void) | null = null;

export function startNetMonitor(): void {
  const store = useOfflineStore.getState();

  NetInfo.fetch().then((state) => {
    store.setOffline(!(state.isConnected && state.isInternetReachable !== false));
  });

  unsubscribe = NetInfo.addEventListener((state) => {
    store.setOffline(!(state.isConnected && state.isInternetReachable !== false));
  });
}

export function stopNetMonitor(): void {
  unsubscribe?.();
}
