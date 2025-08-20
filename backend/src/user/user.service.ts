import { Injectable, NotFoundException, ConflictException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { User, UserRole } from '../entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { ChangePasswordDto } from './dto/change-password.dto';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async create(createUserDto: CreateUserDto, tenantId: string, currentUser: User): Promise<User> {
    // Check if current user has permission to create users
    if (currentUser.tenantId !== tenantId || currentUser.role !== UserRole.ADMIN) {
      throw new ForbiddenException('Insufficient permissions to create users');
    }

    // Check if user already exists
    const existingUser = await this.userRepository.findOne({
      where: { email: createUserDto.email },
    });

    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(createUserDto.password, 12);

    const user = this.userRepository.create({
      ...createUserDto,
      password: hashedPassword,
      tenantId,
    });

    const savedUser = await this.userRepository.save(user);

    // Return user without password
    const { password, ...userWithoutPassword } = savedUser;
    return userWithoutPassword as User;
  }

  async findAll(tenantId: string, currentUser: User): Promise<User[]> {
    // Check if current user has permission to view users
    if (currentUser.tenantId !== tenantId) {
      throw new ForbiddenException('Insufficient permissions to view users');
    }

    return this.userRepository.find({
      where: { tenantId, isActive: true },
      select: ['id', 'email', 'firstName', 'lastName', 'role', 'createdAt', 'lastLoginAt'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string, currentUser: User): Promise<User> {
    const user = await this.userRepository.findOne({
      where: { id, isActive: true },
      select: ['id', 'email', 'firstName', 'lastName', 'role', 'createdAt', 'lastLoginAt', 'tenantId'],
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Check if current user has permission to view this user
    if (currentUser.tenantId !== user.tenantId && currentUser.id !== user.id) {
      throw new ForbiddenException('Insufficient permissions to view this user');
    }

    return user;
  }

  async update(id: string, updateUserDto: UpdateUserDto, currentUser: User): Promise<User> {
    const user = await this.userRepository.findOne({
      where: { id, isActive: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Check permissions
    const canUpdate = 
      currentUser.id === user.id || // User updating themselves
      (currentUser.tenantId === user.tenantId && currentUser.role === UserRole.ADMIN); // Admin updating user in same tenant

    if (!canUpdate) {
      throw new ForbiddenException('Insufficient permissions to update this user');
    }

    // If updating role, only admins can do it
    if (updateUserDto.role && currentUser.role !== UserRole.ADMIN) {
      throw new ForbiddenException('Only admins can update user roles');
    }

    // If updating email, check for conflicts
    if (updateUserDto.email && updateUserDto.email !== user.email) {
      const existingUser = await this.userRepository.findOne({
        where: { email: updateUserDto.email },
      });

      if (existingUser) {
        throw new ConflictException('User with this email already exists');
      }
    }

    Object.assign(user, updateUserDto);
    const savedUser = await this.userRepository.save(user);

    // Return user without password
    const { password, ...userWithoutPassword } = savedUser;
    return userWithoutPassword as User;
  }

  async remove(id: string, currentUser: User): Promise<void> {
    const user = await this.userRepository.findOne({
      where: { id, isActive: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Check permissions - only admins can delete users, and users can't delete themselves
    if (currentUser.tenantId !== user.tenantId || currentUser.role !== UserRole.ADMIN || currentUser.id === user.id) {
      throw new ForbiddenException('Insufficient permissions to delete this user');
    }

    // Soft delete by setting isActive to false
    await this.userRepository.update(id, { isActive: false });
  }

  async changePassword(userId: string, changePasswordDto: ChangePasswordDto, currentUser: User): Promise<void> {
    // Users can only change their own password
    if (currentUser.id !== userId) {
      throw new ForbiddenException('You can only change your own password');
    }

    const user = await this.userRepository.findOne({
      where: { id: userId, isActive: true },
      select: ['id', 'password'],
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Verify current password
    const isCurrentPasswordValid = await bcrypt.compare(changePasswordDto.currentPassword, user.password);
    if (!isCurrentPasswordValid) {
      throw new BadRequestException('Current password is incorrect');
    }

    // Hash new password
    const hashedNewPassword = await bcrypt.hash(changePasswordDto.newPassword, 12);

    // Update password
    await this.userRepository.update(userId, { password: hashedNewPassword });
  }

  async getUserStats(tenantId: string, currentUser: User): Promise<any> {
    // Check if current user has permission to view stats
    if (currentUser.tenantId !== tenantId || currentUser.role !== UserRole.ADMIN) {
      throw new ForbiddenException('Insufficient permissions to view user statistics');
    }

    const totalUsers = await this.userRepository.count({
      where: { tenantId, isActive: true },
    });

    const adminUsers = await this.userRepository.count({
      where: { tenantId, isActive: true, role: UserRole.ADMIN },
    });

    const memberUsers = await this.userRepository.count({
      where: { tenantId, isActive: true, role: UserRole.MEMBER },
    });

    return {
      totalUsers,
      adminUsers,
      memberUsers,
    };
  }
}