import { Wifi, WifiOff, CloudOff } from 'lucide-react';
import { useOffline } from '../contexts/OfflineContext';

export function ConnectionStatus() {
  const { isOnline, syncInProgress } = useOffline();

  if (isOnline && !syncInProgress) return null;

  return (
    <div className="fixed top-4 right-4 z-50">
      {!isOnline ? (
        <div className="bg-amber-100 border border-amber-300 rounded-lg px-4 py-2 flex items-center gap-2 shadow-lg">
          <WifiOff className="w-4 h-4 text-amber-700" />
          <span className="text-sm font-medium text-amber-900">Offline Mode</span>
          <CloudOff className="w-4 h-4 text-amber-700" />
        </div>
      ) : syncInProgress ? (
        <div className="bg-blue-100 border border-blue-300 rounded-lg px-4 py-2 flex items-center gap-2 shadow-lg">
          <Wifi className="w-4 h-4 text-blue-700 animate-pulse" />
          <span className="text-sm font-medium text-blue-900">Syncing...</span>
        </div>
      ) : null}
    </div>
  );
}
