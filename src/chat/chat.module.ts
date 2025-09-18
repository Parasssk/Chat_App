// This file organizes all chat-related components
// Think of it as a folder that contains everything needed for chat functionality

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ChatGateway } from './chat.gateway';
import { Message } from '../message.entity';
import { User } from '../user.entity';

@Module({
  // Import the database entities we need for chat
  imports: [
    TypeOrmModule.forFeature([Message, User]), // This gives us access to Message and User tables
  ],
  
  // List all the services and gateways this module provides
  providers: [
    ChatGateway, // Our WebSocket gateway for real-time messaging
  ],
  
  // Export components that other modules might need
  exports: [
    ChatGateway, // Other modules can use our chat gateway if needed
  ],
})
export class ChatModule {}

// Summary: This module packages everything needed for chat:
// - ChatGateway: Handles real-time messaging
// - Message & User entities: For database access
// - Exports ChatGateway so other parts of the app can use it