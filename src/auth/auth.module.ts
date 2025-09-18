// This file organizes all authentication-related components
// Think of it as a package that contains everything needed for login/register

import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { User } from '../user.entity';

@Module({
  imports: [
    // Import User entity so AuthService can work with the users table
    TypeOrmModule.forFeature([User]),
    
    // Configure JWT (JSON Web Tokens) for authentication
    JwtModule.register({
      secret: 'your-secret-key-change-this-in-production', // Secret key to sign tokens
      signOptions: { 
        expiresIn: '24h' // Tokens expire after 24 hours for security
      },
    }),
  ],
  controllers: [AuthController], // The API endpoints (/auth/register, /auth/login)
  providers: [AuthService], // The business logic for authentication
  exports: [AuthService], // Make AuthService available to other modules
})
export class AuthModule {}

// Summary: This AuthModule packages together:
// 1. AuthController - handles API requests
// 2. AuthService - handles authentication logic
// 3. User entity - for database operations
// 4. JWT configuration - for creating and verifying tokens
// Other modules can import this to use authentication features