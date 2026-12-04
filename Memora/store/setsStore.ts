import { create } from 'zustand';
import { database } from '@/db/database';
import { StudySet } from '@/db/models';
import { Card } from '@/db/models';

interface SetWithCards extends StudySet {
  cardsCount: number;
  mastery: number;
}

interface SetsState {
  sets: SetWithCards[];
  isLoading: boolean;
  loadSets: (folderId?: string) => Promise<void>;
  createSet: (name: string, language: string, targetLanguage: string, folderId?: string) => Promise<string>;
  updateSet: (id: string, data: Partial<StudySet>) => Promise<void>;
  deleteSet: (id: string) => Promise<void>;
  addCard: (setId: string, word: string, definition: string, imageUri?: string) => Promise<void>;
  updateCard: (cardId: string, word: string, definition: string) => Promise<void>;
  deleteCard: (cardId: string) => Promise<void>;
  reorderCards: (setId: string, cardIds: string[]) => Promise<void>;
}

export const useSets = create<SetsState>((set, get) => ({
  sets: [],
  isLoading: true,

  loadSets: async (folderId?: string) => {
    set({ isLoading: true });
    try {
      const setsCollection = database.get<StudySet>('sets');
      let setsQuery = setsCollection.query();
      
      if (folderId) {
        setsQuery = setsCollection.query(
          (q) => q.where('folder_id', folderId)
        );
      } else {
        setsQuery = setsCollection.query(
          (q) => q.where('folder_id', null)
        );
      }
      
      const sets = await setsQuery.fetch();
      
      const setsWithCounts = await Promise.all(
        sets.map(async (s) => {
          const cards = await s.cards.fetch();
          return {
            ...s,
            cardsCount: cards.length,
            mastery: 0, // TODO: calculate from progress
          };
        })
      );
      
      set({ sets: setsWithCounts, isLoading: false });
    } catch (error) {
      console.error('Load sets error:', error);
      set({ isLoading: false });
    }
  },

  createSet: async (name, language, targetLanguage, folderId) => {
    const newSet = await database.write(async () => {
      const set = await database.get<StudySet>('sets').create((s) => {
        s.name = name;
        s.language = language;
        s.targetLanguage = targetLanguage;
        s.folderId = folderId;
      });
      return set;
    });
    get().loadSets(folderId);
    return newSet.id;
  },

  updateSet: async (id, data) => {
    await database.write(async () => {
      const set = await database.get<StudySet>('sets').find(id);
      await set.update((s) => {
        Object.assign(s, data);
      });
    });
    get().loadSets(data.folderId);
  },

  deleteSet: async (id) => {
    await database.write(async () => {
      const set = await database.get<StudySet>('sets').find(id);
      // Delete all cards first
      const cards = await set.cards.fetch();
      for (const card of cards) {
        await card.destroyPermanently();
      }
      await set.destroyPermanently();
    });
    get().loadSets();
  },

  addCard: async (setId, word, definition, imageUri) => {
    await database.write(async () => {
      const set = await database.get<StudySet>('sets').find(setId);
      const cards = await set.cards.fetch();
      const maxOrder = Math.max(...cards.map(c => c.order), -1);
      
      await database.get<Card>('cards').create((c) => {
        c.word = word;
        c.definition = definition;
        c.imageUri = imageUri;
        c.setId = setId;
        c.order = maxOrder + 1;
      });
    });
    get().loadSets();
  },

  updateCard: async (cardId, word, definition) => {
    await database.write(async () => {
      const card = await database.get<Card>('cards').find(cardId);
      await card.update((c) => {
        c.word = word;
        c.definition = definition;
      });
    });
  },

  deleteCard: async (cardId) => {
    await database.write(async () => {
      const card = await database.get<Card>('cards').find(cardId);
      await card.destroyPermanently();
    });
    get().loadSets();
  },

  reorderCards: async (setId, cardIds) => {
    await database.write(async () => {
      const cards = await database.get<Card>('cards').query(
        (q) => q.where('set_id', setId)
      ).fetch();
      
      for (let i = 0; i < cardIds.length; i++) {
        const card = cards.find(c => c.id === cardIds[i]);
        if (card) {
          await card.update((c) => { c.order = i; });
        }
      }
    });
    get().loadSets();
  },
}));