export class CreateUserDto {
    email: string;
    name: string;
    password?: string;
    verified?: boolean; 
}
