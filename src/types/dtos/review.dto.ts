export interface CreateReviewDto {
  bookingId: string;
  rating: number; // 1-5
  title?: string;
  comment: string;
}

export interface ModerateReviewDto {
  isApproved: boolean;
}
