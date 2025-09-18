// This file creates the API endpoints for authentication
// Think of it as the front desk that handles login and registration requests

import { Controller, Post, Body, HttpException, HttpStatus } from '@nestjs/common';
import { AuthService } from './auth.service';

// DTOs (Data Transfer Objects) - these define what data we expect
// Think of them as forms that users need to fill out correctly

class RegisterDto {
  username: string;
  email: string;
  password: string;
}

class LoginDto {
  username: string;
  password: string;
}

// @Controller creates API endpoints starting with /auth
// So our endpoints will be: /auth/register and /auth/login
@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  // POST /auth/register - Create a new user account
  // Users send: username, email, password
  // We return: user info and JWT token
  @Post('register')
  async register(@Body() registerDto: RegisterDto) {
    try {
      // Extract data from the request
      const { username, email, password } = registerDto;

      // Basic validation - make sure all fields are provided
      if (!username || !email || !password) {
        throw new HttpException(
          'Username, email, and password are required',
          HttpStatus.BAD_REQUEST
        );
      }

      // Check password length (minimum 6 characters)
      if (password.length < 6) {
        throw new HttpException(
          'Password must be at least 6 characters long',
          HttpStatus.BAD_REQUEST
        );
      }

      // Call our AuthService to create the user
      const result = await this.authService.register(username, email, password);

      return {
        success: true,
        message: 'User registered successfully',
        data: result,
      };
    } catch (error) {
      // If something goes wrong, return a proper error message
      throw new HttpException(
        error.message || 'Registration failed',
        HttpStatus.BAD_REQUEST
      );
    }
  }

  // POST /auth/login - Log in an existing user
  // Users send: username, password
  // We return: user info and JWT token
  @Post('login')
  async login(@Body() loginDto: LoginDto) {
    try {
      // Extract data from the request
      const { username, password } = loginDto;

      // Basic validation - make sure both fields are provided
      if (!username || !password) {
        throw new HttpException(
          'Username and password are required',
          HttpStatus.BAD_REQUEST
        );
      }

      // Call our AuthService to verify the user
      const result = await this.authService.login(username, password);

      return {
        success: true,
        message: 'Login successful',
        data: result,
      };
    } catch (error) {
      // If login fails, return unauthorized error
      throw new HttpException(
        error.message || 'Login failed',
        HttpStatus.UNAUTHORIZED
      );
    }
  }
}

// Summary: This AuthController creates two API endpoints:
// 1. POST /auth/register - Create new user accounts
// 2. POST /auth/login - Log in existing users
// Both endpoints validate input and return proper responses
// Users get JWT tokens when they register or login successfully