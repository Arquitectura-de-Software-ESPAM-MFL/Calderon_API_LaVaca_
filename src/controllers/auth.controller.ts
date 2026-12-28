import { Body, Controller, Param, Patch, Post } from '@nestjs/common';
import { LoginDto } from '../dtos/auth/login.dto.js';
import { RegisterDto } from '../dtos/auth/register.dto.js';
import { ResetPasswordDto } from '../dtos/auth/reset-password.dto.js';
import { UpdateProfileDto } from '../dtos/auth/update-profile.dto.js';
import { AuthService } from '../services/auth.service.js';

@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) {}

    @Post('register')
    register(@Body() registerDto: RegisterDto) {
        return this.authService.register(registerDto);
    }

    @Post('login')
    login(@Body() loginDto: LoginDto) {
        return this.authService.login(loginDto);
    }

    @Post('reset-password')
    resetPassword(@Body() resetPasswordDto: ResetPasswordDto) {
        return this.authService.resetPassword(resetPasswordDto.email);
    }

    @Patch('profile/:id')
    updateProfile(@Param('id') id: string, @Body() updateProfileDto: UpdateProfileDto) {
        return this.authService.updateProfile(id, updateProfileDto);
    }
}
