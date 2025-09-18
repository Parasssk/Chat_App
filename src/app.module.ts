import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { User } from './user.entity'; // Import our User entity
import { Message } from './message.entity'; // Import our Message entity
import { AuthModule } from './auth/auth.module'; // Import our Authentication module
import { ChatModule } from './chat/chat.module';
import { MessagesModule } from './messages/messages.module';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: 'localhost',
      port: 5432,
      username: 'postgres',
      password: 'mahadev12', // Updated to match your PostgreSQL password
      database: 'chatapp',
      entities: [User, Message], // Tell TypeORM about both entities
      synchronize: true, // Auto-create tables (only for development!)
      logging: true, // Enable logging for debugging
    }),
    AuthModule, // Add authentication module to our app
    ChatModule, // Add real-time chat functionality
    MessagesModule, // Add REST API endpoints for messages
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
