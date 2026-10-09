import { IUserRepository } from "@/repositories/contracts/user.repository.interface";
import { LoginDto, RegisterDto, AuthResponseDto } from "@/types/dtos/auth.dto";

export class AuthService {
  constructor(private userRepository?: IUserRepository) {}

  async register(data: RegisterDto): Promise<AuthResponseDto> {
    throw new Error("Method not implemented. Logic to be added in Auth step.");
  }

  async login(data: LoginDto): Promise<AuthResponseDto> {
    throw new Error("Method not implemented. Logic to be added in Auth step.");
  }

  async getCurrentUser(userId: string) {
    throw new Error("Method not implemented.");
  }
}
