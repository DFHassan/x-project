import { AuthService } from './auth.service';
import { LoginDto, RegisterDto } from './dto';
export declare class AuthController {
    private authService;
    constructor(authService: AuthService);
    login(req: any, loginDto: LoginDto): Promise<{
        access_token: string;
        user: {
            id: string;
            email: string;
            firstName: string;
            lastName: string;
            role: import("../entities").UserRole;
            tenant: {
                id: string;
                name: string;
                subdomain: string;
            };
        };
    }>;
    register(registerDto: RegisterDto): Promise<{
        access_token: string;
        user: {
            id: string;
            email: string;
            firstName: string;
            lastName: string;
            role: import("../entities").UserRole;
            tenant: {
                id: string;
                name: string;
                subdomain: string;
            };
        };
    }>;
    createTenant(body: {
        tenant: {
            name: string;
            subdomain: string;
        };
        admin: RegisterDto;
    }): Promise<{
        access_token: string;
        user: {
            id: string;
            email: string;
            firstName: string;
            lastName: string;
            role: import("../entities").UserRole;
            tenant: {
                id: string;
                name: string;
                subdomain: string;
            };
        };
    }>;
    getProfile(req: any): Promise<{
        user: {
            id: any;
            email: any;
            firstName: any;
            lastName: any;
            role: any;
            tenant: {
                id: any;
                name: any;
                subdomain: any;
            };
        };
    }>;
    logout(): Promise<{
        message: string;
    }>;
}
