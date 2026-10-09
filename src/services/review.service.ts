import { IReviewRepository } from "@/repositories/contracts/review.repository.interface";
import { CreateReviewDto, ModerateReviewDto } from "@/types/dtos/review.dto";

export class ReviewService {
  constructor(private reviewRepository?: IReviewRepository) {}

  async addReview(userId: string, data: CreateReviewDto) {
    throw new Error("Method not implemented.");
  }

  async getRoomReviews(roomId: string) {
    throw new Error("Method not implemented.");
  }

  async moderateReview(reviewId: string, data: ModerateReviewDto) {
    throw new Error("Method not implemented.");
  }
}
