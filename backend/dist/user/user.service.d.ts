import { Repository } from 'typeorm';
import { User } from '../entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
export declare class UserService {
    private userRepository;
    constructor(userRepository: Repository<User>);
    create(createUserDto: CreateUserDto, tenantId: string, currentUser: User): Promise<User>;
    findAll(tenantId: string, currentUser: User): Promise<User[]>;
    findOne(id: string, currentUser: User): Promise<User>;
    update(id: string, updateUserDto: UpdateUserDto, currentUser: User): Promise<User>;
    remove(id: string, currentUser: User): Promise<void>;
    changePassword(userId: string, changePasswordDto: ChangePasswordDto, currentUser: User): Promise<void>;
    getUserStats(tenantId: string, currentUser: User): Promise<any>;
}
