// This file defines what a Message looks like in our database
// Think of it as a blueprint for chat messages

import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from './user.entity'; // Import User entity to create relationship

// @Entity tells TypeORM this is a database table
// The table name will be 'messages' (matches our database table)
@Entity('messages')
export class Message {
  // @PrimaryGeneratedColumn means this is the main ID that auto-increases
  // Every message gets a unique number: 1, 2, 3, etc.
  @PrimaryGeneratedColumn()
  id: number;

  // @Column means this is a regular field in the database
  // This stores the actual message text that users send
  @Column('text')
  content: string;

  // This is the foreign key - it connects each message to a user
  // It stores the ID of the user who sent this message
  @Column()
  user_id: number;

  // @ManyToOne creates the relationship between Message and User
  // Many messages can belong to one user
  // @JoinColumn tells TypeORM which column connects them (user_id)
  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User; // This lets us access user info: message.user.username

  // @CreateDateColumn automatically sets the date when message is created
  // You don't need to set this manually - TypeORM does it for you
  @CreateDateColumn()
  created_at: Date;

  // @UpdateDateColumn automatically updates when message is edited
  // Also handled automatically by TypeORM
  @UpdateDateColumn()
  updated_at: Date;
}

// Summary: This Message entity represents a chat message in our app
// It has: ID, message content, user who sent it, and timestamps
// Each message is connected to a User through the user_id foreign key
// All fields match exactly with our 'messages' table in PostgreSQL