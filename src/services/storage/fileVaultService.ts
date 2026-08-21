import { VaultFile, SYNTHETIC_VAULT_FILES } from '../../data/syntheticDemoData';

export class FileVaultService {
  private files: VaultFile[] = [];

  constructor() {
    this.files = [...SYNTHETIC_VAULT_FILES];
  }

  public getFiles(): VaultFile[] {
    return this.files;
  }

  public getFileById(id: string): VaultFile | undefined {
    return this.files.find((f) => f.id === id);
  }

  public addFile(file: Omit<VaultFile, 'id' | 'uploadedAt'>): VaultFile {
    const newFile: VaultFile = {
      ...file,
      id: `file-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      uploadedAt: new Date().toISOString().replace('T', ' ').substring(0, 19),
    };
    this.files.unshift(newFile);
    return newFile;
  }

  public deleteFile(id: string): boolean {
    const idx = this.files.findIndex((f) => f.id === id);
    if (idx === -1) return false;
    this.files.splice(idx, 1);
    return true;
  }
}

export const defaultFileVault = new FileVaultService();
