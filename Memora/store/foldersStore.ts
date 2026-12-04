import { create } from 'zustand';
import { database } from '@/db/database';
import { Folder } from '@/db/models';

interface FoldersState {
  folders: Folder[];
  currentFolderId: string | null;
  isLoading: boolean;
  loadFolders: () => Promise<void>;
  createFolder: (name: string, parentId?: string) => Promise<string>;
  updateFolder: (id: string, name: string) => Promise<void>;
  deleteFolder: (id: string) => Promise<void>;
  setCurrentFolder: (id: string | null) => void;
}

export const useFolders = create<FoldersState>((set, get) => ({
  folders: [],
  currentFolderId: null,
  isLoading: true,

  loadFolders: async () => {
    set({ isLoading: true });
    try {
      const foldersCollection = database.get<Folder>('folders');
      const folders = await foldersCollection.query().fetch();
      set({ folders, isLoading: false });
    } catch (error) {
      console.error('Load folders error:', error);
      set({ isLoading: false });
    }
  },

  createFolder: async (name, parentId) => {
    const newFolder = await database.write(async () => {
      const folder = await database.get<Folder>('folders').create((f) => {
        f.name = name;
        f.parentId = parentId;
      });
      return folder;
    });
    get().loadFolders();
    return newFolder.id;
  },

  updateFolder: async (id, name) => {
    await database.write(async () => {
      const folder = await database.get<Folder>('folders').find(id);
      await folder.update((f) => { f.name = name; });
    });
    get().loadFolders();
  },

  deleteFolder: async (id) => {
    await database.write(async () => {
      const folder = await database.get<Folder>('folders').find(id);
      // Delete subfolders recursively
      const subfolders = await folder.subfolders.fetch();
      for (const sub of subfolders) {
        await sub.destroyPermanently();
      }
      // Move sets to parent or root
      const sets = await folder.sets.fetch();
      for (const s of sets) {
        await s.update((set) => { set.folderId = folder.parentId; });
      }
      await folder.destroyPermanently();
    });
    get().loadFolders();
  },

  setCurrentFolder: (id) => {
    set({ currentFolderId: id });
  },
}));