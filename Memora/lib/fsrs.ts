import { createFSRS, Rating, Card as FSRSCard } from 'ts-fsrs';

const fsrs = createFSRS();

export interface ReviewResult {
  interval: number; // days
  dueDate: number; // timestamp
  mastery: number; // 0-1
}

export function processReview(
  card: FSRSCard,
  rating: Rating
): ReviewResult {
  const { card: updatedCard } = fsrs.repeat(card, new Date(), rating);
  
  const intervalDays = updatedCard.interval;
  const dueDate = updatedCard.due.getTime();
  const mastery = Math.min(1, updatedCard.stability / 365); // Normalize to 0-1 roughly
  
  return {
    interval: intervalDays,
    dueDate,
    mastery,
  };
}

export function createNewCard(): FSRSCard {
  return fsrs.createCard(new Date());
}

export function getDueCards(cards: FSRSCard[]): FSRSCard[] {
  const now = new Date();
  return cards.filter(c => c.due <= now);
}

export const RATINGS = {
  AGAIN: 'Again' as Rating,
  HARD: 'Hard' as Rating,
  GOOD: 'Good' as Rating,
  EASY: 'Easy' as Rating,
} as const;

export type RatingType = 'Again' | 'Hard' | 'Good' | 'Easy';