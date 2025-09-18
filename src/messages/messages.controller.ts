// This file handles HTTP requests related to messages
// Think of it as a waiter taking orders and serving food in a restaurant

import { Controller, Get, Post, Body, Query, HttpException, HttpStatus } from '@nestjs/common';
import { MessagesService } from './messages.service';

// Simple data structures to validate incoming requests
// These are like forms that users must fill out correctly

// For sending a new message
class SendMessageDto {
  content: string;    // The message text
  userId: number;     // Who is sending the message
}

@Controller('messages') // This creates routes starting with /messages
export class MessagesController {
  constructor(
    private messagesService: MessagesService, // Our helper service
  ) {}

  // POST /messages - Send a new message
  // Like submitting a form to send a message
  @Post()
  async sendMessage(@Body() sendMessageDto: SendMessageDto) {
    try {
      // Step 1: Get the data from the request
      const { content, userId } = sendMessageDto;

      // Step 2: Basic validation - make sure we have required data
      if (!content || !userId) {
        throw new HttpException(
          'Message content and user ID are required',
          HttpStatus.BAD_REQUEST, // 400 error
        );
      }

      // Step 3: Check if message is not empty (after removing spaces)
      if (content.trim().length === 0) {
        throw new HttpException(
          'Message cannot be empty',
          HttpStatus.BAD_REQUEST,
        );
      }

      // Step 4: Use our service to send the message
      const result = await this.messagesService.sendMessage(content, userId);

      // Step 5: Return success response
      return {
        success: true,
        message: 'Message sent successfully',
        data: result,
      };

    } catch (error) {
      console.error('Error in sendMessage controller:', error);
      
      // If it's already an HttpException, just throw it
      if (error instanceof HttpException) {
        throw error;
      }

      // Otherwise, throw a generic server error
      throw new HttpException(
        'Failed to send message',
        HttpStatus.INTERNAL_SERVER_ERROR, // 500 error
      );
    }
  }

  // GET /messages - Get all messages (chat history)
  // Like asking to see all previous conversations
  @Get()
  async getAllMessages() {
    try {
      // Step 1: Use our service to get all messages
      const messages = await this.messagesService.getAllMessages();

      // Step 2: Return success response
      return {
        success: true,
        message: 'Messages retrieved successfully',
        data: messages,
        count: messages.length, // How many messages we found
      };

    } catch (error) {
      console.error('Error in getAllMessages controller:', error);
      
      throw new HttpException(
        'Failed to get messages',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  // GET /messages/recent - Get recent messages with optional limit
  // Like asking to see only the last 20 messages
  // Usage: GET /messages/recent?limit=20
  @Get('recent')
  async getRecentMessages(@Query('limit') limit?: string) {
    try {
      // Step 1: Convert limit to number (default to 50 if not provided)
      const messageLimit = limit ? parseInt(limit, 10) : 50;

      // Step 2: Validate the limit
      if (messageLimit < 1 || messageLimit > 100) {
        throw new HttpException(
          'Limit must be between 1 and 100',
          HttpStatus.BAD_REQUEST,
        );
      }

      // Step 3: Use our service to get recent messages
      const messages = await this.messagesService.getRecentMessages(messageLimit);

      // Step 4: Return success response
      return {
        success: true,
        message: `Last ${messages.length} messages retrieved successfully`,
        data: messages,
        count: messages.length,
      };

    } catch (error) {
      console.error('Error in getRecentMessages controller:', error);
      
      if (error instanceof HttpException) {
        throw error;
      }

      throw new HttpException(
        'Failed to get recent messages',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  // GET /messages/user/:userId - Get messages from a specific user
  // Like asking to see all messages from one person
  // Usage: GET /messages/user/123
  @Get('user/:userId')
  async getMessagesByUser(@Query('userId') userId: string) {
    try {
      // Step 1: Convert userId to number
      const userIdNumber = parseInt(userId, 10);

      // Step 2: Validate the userId
      if (isNaN(userIdNumber) || userIdNumber < 1) {
        throw new HttpException(
          'Invalid user ID',
          HttpStatus.BAD_REQUEST,
        );
      }

      // Step 3: Use our service to get user messages
      const messages = await this.messagesService.getMessagesByUser(userIdNumber);

      // Step 4: Return success response
      return {
        success: true,
        message: `Messages from user ${userIdNumber} retrieved successfully`,
        data: messages,
        count: messages.length,
      };

    } catch (error) {
      console.error('Error in getMessagesByUser controller:', error);
      
      if (error instanceof HttpException) {
        throw error;
      }

      throw new HttpException(
        'Failed to get user messages',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}

// Summary: This MessagesController provides HTTP endpoints:
// 1. POST /messages - Send a new message
// 2. GET /messages - Get all messages (complete chat history)
// 3. GET /messages/recent?limit=20 - Get recent messages with limit
// 4. GET /messages/user/123 - Get messages from specific user
// All endpoints include validation, error handling, and consistent response format!