import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { dbManager } from '../lib/indexedDB';

interface OfflineContextType {
  isOnline: boolean;
  syncInProgress: boolean;
  cacheSize: number;
  lowGraphicsMode: boolean;
  setLowGraphicsMode: (enabled: boolean) => void;
  syncOfflineQueue: () => Promise<void>;
  clearCache: () => Promise<void>;
  refreshCacheSize: () => Promise<void>;
}

const OfflineContext = createContext<OfflineContextType | undefined>(undefined);

export function OfflineProvider({ children }: { children: ReactNode }) {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [syncInProgress, setSyncInProgress] = useState(false);
  const [cacheSize, setCacheSize] = useState(0);
  const [lowGraphicsMode, setLowGraphicsMode] = useState(() => {
    const stored = localStorage.getItem('lowGraphicsMode');
    return stored === 'true';
  });

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    dbManager.init().then(() => {
      refreshCacheSize();
    });

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    localStorage.setItem('lowGraphicsMode', String(lowGraphicsMode));
  }, [lowGraphicsMode]);

  const refreshCacheSize = async () => {
    try {
      const size = await dbManager.getCacheSize();
      setCacheSize(size);
    } catch (error) {
      console.error('Error getting cache size:', error);
    }
  };

  const syncOfflineQueue = async () => {
    if (!isOnline || syncInProgress) return;

    setSyncInProgress(true);
    try {
      const actions = await dbManager.getQueuedActions();

      for (const action of actions) {
        try {
          console.log('Syncing action:', action);
          await dbManager.clearQueuedAction(action.id);
        } catch (error) {
          console.error('Error syncing action:', error);
        }
      }
    } catch (error) {
      console.error('Error syncing offline queue:', error);
    } finally {
      setSyncInProgress(false);
    }
  };

  const clearCache = async () => {
    try {
      await dbManager.clearCache();
      await refreshCacheSize();
    } catch (error) {
      console.error('Error clearing cache:', error);
    }
  };

  return (
    <OfflineContext.Provider
      value={{
        isOnline,
        syncInProgress,
        cacheSize,
        lowGraphicsMode,
        setLowGraphicsMode,
        syncOfflineQueue,
        clearCache,
        refreshCacheSize,
      }}
    >
      {children}
    </OfflineContext.Provider>
  );
}

export function useOffline() {
  const context = useContext(OfflineContext);
  if (context === undefined) {
    throw new Error('useOffline must be used within an OfflineProvider');
  }
  return context;
}
