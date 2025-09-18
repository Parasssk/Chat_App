// This file defines what a User looks like in our database
// Think of it as a blueprint for user data

import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';

// @Entity tells TypeORM this is a database table
// The table name will be 'users' (matches our database table)
@Entity('users')
export class User {
  // @PrimaryGeneratedColumn means this is the main ID that auto-increases
  // Every user gets a unique number: 1, 2, 3, etc.
  @PrimaryGeneratedColumn()
  id: number;

  // @Column means this is a regular field in the database
  // 'unique: true' means no two users can have the same username
  @Column({ unique: true })
  username: string;

  // Email must also be unique - no duplicate emails allowed
  @Column({ unique: true })
  email: string;

  // This stores the encrypted password (never store plain passwords!)
  @Column()
  password_hash: string;

  // @CreateDateColumn automatically sets the date when user is created
  // You don't need to set this manually - TypeORM does it for you
  @CreateDateColumn()
  created_at: Date;

  // @UpdateDateColumn automatically updates when user info changes
  // Also handled automatically by TypeORM
  @UpdateDateColumn()
  updated_at: Date;
}

// Summary: This User entity represents a user in our chat app
// It has: ID, username, email, encrypted password, and timestamps
// All fields match exactly with our 'users' table in PostgreSQL