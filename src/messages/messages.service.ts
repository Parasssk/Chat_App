// This file handles all the business logic for messages
// Think of it as a helper that knows how to work with messages in the database

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Message } from '../message.entity';
import { User } from '../user.entity';

@Injectable()
export class MessagesService {
  constructor(
    // This gives us access to the Message table in the database
    @InjectRepository(Message)
    private messageRepository: Repository<Message>,
    
    // This gives us access to the User table in the database
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  // This method sends a new message
  // Like writing a letter and putting it in the mailbox
  async sendMessage(content: string, userId: number) {
    try {
      // Step 1: Check if the user exists
      const user = await this.userRepository.findOne({
        where: { id: userId }
      });

      if (!user) {
        throw new Error('User not found');
      }

      // Step 2: Create a new message
      const newMessage = this.messageRepository.create({
        content: content,
        user_id: userId,
      });

      // Step 3: Save the message to the database
      const savedMessage = await this.messageRepository.save(newMessage);

      // Step 4: Return the message with user information
      return {
        id: savedMessage.id,
        content: savedMessage.content,
        username: user.username,
        userId: user.id,
        timestamp: savedMessage.created_at,
      };

    } catch (error) {
      console.error('Error sending message:', error);
      throw new Error('Failed to send message');
    }
  }

  // This method gets all messages (chat history)
  // Like reading all the letters in the mailbox
  async getAllMessages() {
    try {
      // Step 1: Get all messages from the database
      // We also get the user information for each message
      const messages = await this.messageRepository
        .createQueryBuilder('message') // Start building a database query
        .leftJoinAndSelect('message.user', 'user') // Join with user table to get username
        .orderBy('message.created_at', 'ASC') // Sort by oldest first
        .getMany(); // Get all results

      // Step 2: Format the messages for easy use
      const formattedMessages = messages.map(message => ({
        id: message.id,
        content: message.content,
        username: message.user ? message.user.username : 'Unknown User',
        userId: message.user_id,
        timestamp: message.created_at,
      }));

      return formattedMessages;

    } catch (error) {
      console.error('Error getting messages:', error);
      throw new Error('Failed to get messages');
    }
  }

  // This method gets messages for a specific user
  // Like finding all letters from one person
  async getMessagesByUser(userId: number) {
    try {
      // Step 1: Check if the user exists
      const user = await this.userRepository.findOne({
        where: { id: userId }
      });

      if (!user) {
        throw new Error('User not found');
      }

      // Step 2: Get all messages from this user
      const messages = await this.messageRepository.find({
        where: { user_id: userId },
        order: { created_at: 'ASC' }, // Sort by oldest first
      });

      // Step 3: Format the messages
      const formattedMessages = messages.map(message => ({
        id: message.id,
        content: message.content,
        username: user.username,
        userId: user.id,
        timestamp: message.created_at,
      }));

      return formattedMessages;

    } catch (error) {
      console.error('Error getting user messages:', error);
      throw new Error('Failed to get user messages');
    }
  }

  // This method gets the latest messages (like the most recent 50)
  // Like reading only the newest letters
  async getRecentMessages(limit: number = 50) {
    try {
      // Step 1: Get the most recent messages
      const messages = await this.messageRepository
        .createQueryBuilder('message')
        .leftJoinAndSelect('message.user', 'user') // Join with user table
        .orderBy('message.created_at', 'DESC') // Sort by newest first
        .limit(limit) // Only get the specified number of messages
        .getMany();

      // Step 2: Reverse the order so oldest comes first
      // (We got newest first from database, but want to display oldest first)
      const formattedMessages = messages
        .reverse()
        .map(message => ({
          id: message.id,
          content: message.content,
          username: message.user ? message.user.username : 'Unknown User',
          userId: message.user_id,
          timestamp: message.created_at,
        }));

      return formattedMessages;

    } catch (error) {
      console.error('Error getting recent messages:', error);
      throw new Error('Failed to get recent messages');
    }
  }
}

// Summary: This MessagesService provides methods to:
// 1. SEND MESSAGE: Create and save new messages
// 2. GET ALL MESSAGES: Retrieve complete chat history
// 3. GET USER MESSAGES: Get messages from a specific user
// 4. GET RECENT MESSAGES: Get the latest messages (with limit)
// All methods include error handling and return formatted data!