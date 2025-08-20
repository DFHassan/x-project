import { UserRole } from '../../entities/user.entity';
export declare class UpdateUserDto {
    email?: string;
    firstName?: string;
    lastName?: string;
    role?: UserRole;
}
