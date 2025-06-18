export class CreateUserDto {
    email?: string;
    name: string;
    google_id?: string;
    telegram_id?: string;
    password?: string;
    verified?: boolean; 
}
