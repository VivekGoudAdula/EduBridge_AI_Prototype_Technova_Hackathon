const DB_NAME = 'edubridge-cache';
const DB_VERSION = 1;

export interface CachedLecture {
  id: string;
  title: string;
  originalText: string;
  translatedText: Record<string, string>;
  simplifiedText: Record<string, string>;
  language: string;
  audioBlobUrl: string;
  timestamp: number;
}

export interface OfflineAction {
  id: string;
  type: 'upload' | 'translate' | 'simplify';
  data: any;
  timestamp: number;
}

class IndexedDBManager {
  private db: IDBDatabase | null = null;

  async init(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.db = request.result;
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;

        if (!db.objectStoreNames.contains('lectures')) {
          db.createObjectStore('lectures', { keyPath: 'id' });
        }

        if (!db.objectStoreNames.contains('offlineActions')) {
          const store = db.createObjectStore('offlineActions', { keyPath: 'id', autoIncrement: true });
          store.createIndex('timestamp', 'timestamp', { unique: false });
        }

        if (!db.objectStoreNames.contains('audioBlobs')) {
          db.createObjectStore('audioBlobs', { keyPath: 'id' });
        }
      };
    });
  }

  async saveLecture(lecture: CachedLecture): Promise<void> {
    if (!this.db) await this.init();
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['lectures'], 'readwrite');
      const store = transaction.objectStore('lectures');
      const request = store.put(lecture);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async getLecture(id: string): Promise<CachedLecture | null> {
    if (!this.db) await this.init();
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['lectures'], 'readonly');
      const store = transaction.objectStore('lectures');
      const request = store.get(id);
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error);
    });
  }

  async getAllLectures(): Promise<CachedLecture[]> {
    if (!this.db) await this.init();
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['lectures'], 'readonly');
      const store = transaction.objectStore('lectures');
      const request = store.getAll();
      request.onsuccess = () => resolve(request.result || []);
      request.onerror = () => reject(request.error);
    });
  }

  async deleteLecture(id: string): Promise<void> {
    if (!this.db) await this.init();
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['lectures'], 'readwrite');
      const store = transaction.objectStore('lectures');
      const request = store.delete(id);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async queueAction(action: Omit<OfflineAction, 'id' | 'timestamp'>): Promise<void> {
    if (!this.db) await this.init();
    const fullAction: Omit<OfflineAction, 'id'> = {
      ...action,
      timestamp: Date.now(),
    };
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['offlineActions'], 'readwrite');
      const store = transaction.objectStore('offlineActions');
      const request = store.add(fullAction);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async getQueuedActions(): Promise<OfflineAction[]> {
    if (!this.db) await this.init();
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['offlineActions'], 'readonly');
      const store = transaction.objectStore('offlineActions');
      const request = store.getAll();
      request.onsuccess = () => resolve(request.result || []);
      request.onerror = () => reject(request.error);
    });
  }

  async clearQueuedAction(id: string): Promise<void> {
    if (!this.db) await this.init();
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['offlineActions'], 'readwrite');
      const store = transaction.objectStore('offlineActions');
      const request = store.delete(id);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async saveAudioBlob(id: string, blob: Blob): Promise<string> {
    if (!this.db) await this.init();
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['audioBlobs'], 'readwrite');
      const store = transaction.objectStore('audioBlobs');
      const request = store.put({ id, blob });
      request.onsuccess = () => resolve(id);
      request.onerror = () => reject(request.error);
    });
  }

  async getAudioBlob(id: string): Promise<Blob | null> {
    if (!this.db) await this.init();
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['audioBlobs'], 'readonly');
      const store = transaction.objectStore('audioBlobs');
      const request = store.get(id);
      request.onsuccess = () => resolve(request.result?.blob || null);
      request.onerror = () => reject(request.error);
    });
  }

  async getCacheSize(): Promise<number> {
    if (!this.db) await this.init();
    const lectures = await this.getAllLectures();
    return lectures.reduce((acc, lecture) => {
      return acc + new Blob([JSON.stringify(lecture)]).size;
    }, 0);
  }

  async clearCache(): Promise<void> {
    if (!this.db) await this.init();
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['lectures', 'audioBlobs'], 'readwrite');
      const lecturesStore = transaction.objectStore('lectures');
      const audioBlobsStore = transaction.objectStore('audioBlobs');

      const req1 = lecturesStore.clear();
      const req2 = audioBlobsStore.clear();

      let completed = 0;
      const checkComplete = () => {
        completed++;
        if (completed === 2) resolve();
      };

      req1.onsuccess = checkComplete;
      req2.onsuccess = checkComplete;
      req1.onerror = () => reject(req1.error);
      req2.onerror = () => reject(req2.error);
    });
  }
}

export const dbManager = new IndexedDBManager();
