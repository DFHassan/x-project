import { UserService } from './user.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { User } from '../entities/user.entity';
import { Tenant } from '../entities/tenant.entity';
export declare class UserController {
    private readonly userService;
    constructor(userService: UserService);
    create(createUserDto: CreateUserDto, tenant: Tenant, user: User): Promise<User>;
    findAll(tenant: Tenant, user: User): Promise<User[]>;
    getUserStats(tenant: Tenant, user: User): Promise<any>;
    findOne(id: string, user: User): Promise<User>;
    update(id: string, updateUserDto: UpdateUserDto, user: User): Promise<User>;
    remove(id: string, user: User): Promise<void>;
    changePassword(id: string, changePasswordDto: ChangePasswordDto, user: User): Promise<void>;
}
