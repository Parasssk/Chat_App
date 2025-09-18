// This file handles real-time messaging using WebSockets
// Think of it as a telephone operator connecting people for instant chat

import {
  WebSocketGateway,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Socket } from 'socket.io';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Message } from '../message.entity';
import { User } from '../user.entity';

// @WebSocketGateway creates a WebSocket server
// Think of it as opening a phone line for instant communication
@WebSocketGateway({
  cors: {
    origin: '*', // Allow connections from any website (for development)
  },
})
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  constructor(
    // This lets us save messages to the database
    @InjectRepository(Message)
    private messageRepository: Repository<Message>,
    
    // This lets us find user information
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  // This runs when someone connects to our chat
  // Like when someone picks up the phone
  handleConnection(client: Socket) {
    console.log(`New user connected: ${client.id}`);
    
    // Send a welcome message to the new user
    client.emit('welcome', {
      message: 'Welcome to the chat! You are now connected.',
      timestamp: new Date(),
    });
  }

  // This runs when someone disconnects from our chat
  // Like when someone hangs up the phone
  handleDisconnect(client: Socket) {
    console.log(`User disconnected: ${client.id}`);
  }

  // This handles when someone sends a message
  // @SubscribeMessage('sendMessage') means we listen for 'sendMessage' events
  @SubscribeMessage('sendMessage')
  async handleMessage(
    @MessageBody() data: any, // The message data sent by the user
    @ConnectedSocket() client: Socket, // The user who sent the message
  ) {
    try {
      // Step 1: Get the message data from the user
      const { content, userId } = data;

      // Step 2: Basic validation - make sure we have the required data
      if (!content || !userId) {
        // Send error back to the user who sent the message
        client.emit('error', {
          message: 'Message content and user ID are required',
        });
        return;
      }

      // Step 3: Find the user in the database
      const user = await this.userRepository.findOne({
        where: { id: userId }
      });

      if (!user) {
        // Send error if user doesn't exist
        client.emit('error', {
          message: 'User not found',
        });
        return;
      }

      // Step 4: Create a new message in the database
      const newMessage = this.messageRepository.create({
        content: content,
        user_id: userId,
      });

      // Step 5: Save the message to the database
      const savedMessage = await this.messageRepository.save(newMessage);

      // Step 6: Prepare the message to send to all users
      const messageToSend = {
        id: savedMessage.id,
        content: savedMessage.content,
        username: user.username, // Include the sender's username
        userId: user.id,
        timestamp: savedMessage.created_at,
      };

      // Step 7: Send the message to ALL connected users (broadcast)
      // This is like announcing the message to everyone in the chat room
      client.broadcast.emit('newMessage', messageToSend);
      
      // Step 8: Also send it back to the sender (so they see their own message)
      client.emit('newMessage', messageToSend);

      console.log(`Message sent by ${user.username}: ${content}`);

    } catch (error) {
      console.error('Error handling message:', error);
      
      // Send error message back to the user
      client.emit('error', {
        message: 'Failed to send message. Please try again.',
      });
    }
  }

  // This handles when someone wants to join a specific chat room
  // For now, we'll keep it simple with just one global chat room
  @SubscribeMessage('joinRoom')
  async handleJoinRoom(
    @MessageBody() data: any,
    @ConnectedSocket() client: Socket,
  ) {
    const { userId } = data;

    // Step 1: Find the user
    const user = await this.userRepository.findOne({
      where: { id: userId }
    });

    if (!user) {
      client.emit('error', { message: 'User not found' });
      return;
    }

    // Step 2: Join the global chat room
    client.join('global-chat');

    // Step 3: Announce to everyone that this user joined
    client.broadcast.to('global-chat').emit('userJoined', {
      message: `${user.username} joined the chat`,
      username: user.username,
      timestamp: new Date(),
    });

    console.log(`${user.username} joined the global chat`);
  }
}

// Summary: This ChatGateway handles real-time messaging:
// 1. CONNECT: When users connect to the chat
// 2. DISCONNECT: When users leave the chat
// 3. SEND MESSAGE: When users send messages (saves to database and broadcasts)
// 4. JOIN ROOM: When users join the chat room
// All messages are instantly sent to all connected users!