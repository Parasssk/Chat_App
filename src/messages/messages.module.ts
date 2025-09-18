// This file organizes all message-related REST API components
// Think of it as a department that handles all message-related HTTP requests

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MessagesController } from './messages.controller';
import { MessagesService } from './messages.service';
import { Message } from '../message.entity';
import { User } from '../user.entity';

@Module({
  // Import the database entities we need for messages
  imports: [
    TypeOrmModule.forFeature([Message, User]), // This gives us access to Message and User tables
  ],
  
  // List the controllers that handle HTTP requests
  controllers: [
    MessagesController, // Handles /messages routes
  ],
  
  // List the services that contain business logic
  providers: [
    MessagesService, // Contains methods for working with messages
  ],
  
  // Export components that other modules might need
  exports: [
    MessagesService, // Other modules can use our message service if needed
  ],
})
export class MessagesModule {}

// Summary: This module packages everything needed for message REST API:
// - MessagesController: Handles HTTP requests (/messages routes)
// - MessagesService: Contains business logic for messages
// - Message & User entities: For database access
// - Exports MessagesService so other parts of the app can use it