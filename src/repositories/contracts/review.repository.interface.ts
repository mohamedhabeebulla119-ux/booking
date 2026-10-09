import { ReviewEntity } from "@/types/entities/review.entity";
import { CreateReviewDto } from "@/types/dtos/review.dto";

export interface IReviewRepository {
  findById(id: string): Promise<ReviewEntity | null>;
  findByRoomId(roomId: string): Promise<ReviewEntity[]>;
  create(userId: string, data: CreateReviewDto): Promise<ReviewEntity>;
  setApproval(id: string, isApproved: boolean): Promise<ReviewEntity>;
}
