export interface StoredVaultFile {
  id: string;
  name: string;
  category: 'Inspection Report' | 'P&ID Diagram' | 'Operating SOP' | 'Telemetry CSV' | 'Code Script' | 'Photo / Camera Capture' | 'General Technical';
  sizeBytes: number;
  fileType: string;
  classification: 'CONFIDENTIAL' | 'SECRET' | 'RESTRICTED';
  description: string;
  uploadedAt: string;
  extractedText: string;
  blobData?: Blob;
  metadata?: Record<string, any>;
  isDemo?: boolean;
}

const DB_NAME = 'SovereignAirGap_FileVault';
const STORE_NAME = 'vault_files';

class FileVaultDatabase {
  private db: IDBDatabase | null = null;

  private async getDB(): Promise<IDBDatabase> {
    if (this.db) return this.db;

    return new Promise((resolve, reject) => {
      if (typeof indexedDB === 'undefined') {
        return resolve({} as any);
      }
      const request = indexedDB.open(DB_NAME, 2);

      request.onupgradeneeded = (event: any) => {
        const db = event.target.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
          store.createIndex('name', 'name', { unique: false });
          store.createIndex('category', 'category', { unique: false });
          store.createIndex('uploadedAt', 'uploadedAt', { unique: false });
        }
      };

      request.onsuccess = (event: any) => {
        this.db = event.target.result;
        resolve(this.db!);
      };

      request.onerror = (event: any) => {
        console.error('IndexedDB open error:', event.target.error);
        reject(event.target.error);
      };
    });
  }

  public async getAllFiles(): Promise<StoredVaultFile[]> {
    if (typeof indexedDB === 'undefined') return [];
    const db = await this.getDB();
    if (!db.transaction) return [];
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME], 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.getAll();

      request.onsuccess = () => {
        resolve(request.result || []);
      };

      request.onerror = () => {
        reject(request.error);
      };
    });
  }

  public async getFileById(id: string): Promise<StoredVaultFile | undefined> {
    if (typeof indexedDB === 'undefined') return undefined;
    const db = await this.getDB();
    if (!db.transaction) return undefined;
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME], 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.get(id);

      request.onsuccess = () => {
        resolve(request.result);
      };

      request.onerror = () => {
        reject(request.error);
      };
    });
  }

  public async saveFile(file: StoredVaultFile): Promise<void> {
    if (typeof indexedDB === 'undefined') return;
    const db = await this.getDB();
    if (!db.transaction) return;
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.put(file);

      request.onsuccess = () => {
        resolve();
      };

      request.onerror = () => {
        reject(request.error);
      };
    });
  }

  public async deleteFile(id: string): Promise<void> {
    if (typeof indexedDB === 'undefined') return;
    const db = await this.getDB();
    if (!db.transaction) return;
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.delete(id);

      request.onsuccess = () => {
        resolve();
      };

      request.onerror = () => {
        reject(request.error);
      };
    });
  }

  public async clearAll(): Promise<void> {
    if (typeof indexedDB === 'undefined') return;
    const db = await this.getDB();
    if (!db.transaction) return;
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.clear();

      request.onsuccess = () => {
        resolve();
      };

      request.onerror = () => {
        reject(request.error);
      };
    });
  }
}

export const localVaultDB = new FileVaultDatabase();
