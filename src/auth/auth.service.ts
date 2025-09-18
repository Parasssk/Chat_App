// This file handles user authentication (login and registration)
// Think of it as the security guard for our chat app

import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { User } from '../user.entity';

// @Injectable means this service can be used by other parts of our app
@Injectable()
export class AuthService {
  constructor(
    // This lets us work with the User table in the database
    @InjectRepository(User)
    private userRepository: Repository<User>,
    
    // This helps us create and verify JWT tokens (like digital ID cards)
    private jwtService: JwtService,
  ) {}

  // REGISTER: Create a new user account
  async register(username: string, email: string, password: string) {
    // Step 1: Check if username already exists
    const existingUser = await this.userRepository.findOne({
      where: [{ username }, { email }]
    });
    
    if (existingUser) {
      throw new Error('Username or email already exists');
    }

    // Step 2: Hash (encrypt) the password for security
    // Never store plain passwords in database!
    const saltRounds = 10; // How strong the encryption is
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Step 3: Create new user in database
    const newUser = this.userRepository.create({
      username,
      email,
      password_hash: hashedPassword,
    });

    // Step 4: Save user to database
    const savedUser = await this.userRepository.save(newUser);

    // Step 5: Create a JWT token (like a digital ID card)
    const token = this.jwtService.sign({
      userId: savedUser.id,
      username: savedUser.username,
    });

    // Return user info and token (but not the password!)
    return {
      user: {
        id: savedUser.id,
        username: savedUser.username,
        email: savedUser.email,
      },
      token,
    };
  }

  // LOGIN: Check if user credentials are correct
  async login(username: string, password: string) {
    // Step 1: Find user by username
    const user = await this.userRepository.findOne({
      where: { username }
    });

    if (!user) {
      throw new UnauthorizedException('Invalid username or password');
    }

    // Step 2: Check if password is correct
    // Compare the plain password with the hashed one in database
    const isPasswordValid = await bcrypt.compare(password, user.password_hash);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid username or password');
    }

    // Step 3: Create JWT token for successful login
    const token = this.jwtService.sign({
      userId: user.id,
      username: user.username,
    });

    // Return user info and token (but not the password!)
    return {
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
      },
      token,
    };
  }

  // VALIDATE TOKEN: Check if a JWT token is valid
  async validateToken(token: string) {
    try {
      // Decode the token to get user info
      const decoded = this.jwtService.verify(token);
      
      // Find the user in database to make sure they still exist
      const user = await this.userRepository.findOne({
        where: { id: decoded.userId }
      });

      if (!user) {
        throw new UnauthorizedException('User not found');
      }

      return user;
    } catch (error) {
      throw new UnauthorizedException('Invalid token');
    }
  }
}

// Summary: This AuthService handles:
// 1. REGISTER: Create new user accounts with encrypted passwords
// 2. LOGIN: Verify user credentials and give them a token
// 3. VALIDATE: Check if tokens are valid and find the user
// All passwords are encrypted for security!