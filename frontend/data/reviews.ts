export interface Review {
  id: string;
  productId: string;
  userName: string;
  rating: number;
  comment: string;
  date: string;
}

export const MOCK_REVIEWS: Review[] = [
  { id: 'r1', productId: '1', userName: 'Buyer_A', rating: 5, comment: 'Great sound quality, fast delivery!', date: '2025-02-10' },
  { id: 'r2', productId: '1', userName: 'TechFan', rating: 4, comment: 'Good value. Battery could be better.', date: '2025-02-08' },
  { id: 'r3', productId: '2', userName: 'User_X', rating: 5, comment: 'Charges my phone 3 times. Recommended.', date: '2025-02-11' },
  { id: 'r4', productId: '3', userName: 'Fitness_Y', rating: 5, comment: 'Accurate heart rate, love the design.', date: '2025-02-09' },
  { id: 'r5', productId: '1', userName: 'Anonymous', rating: 4, comment: 'As described. Would buy again.', date: '2025-02-05' },
];

export function getReviewsForProduct(productId: string): Review[] {
  return MOCK_REVIEWS.filter((r) => r.productId === productId);
}
