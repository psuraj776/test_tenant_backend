# Tenant Community Backend

A comprehensive Node.js Express TypeScript backend server for the React Native Tenant Community app, providing authentication, map pins management, real-time chat, and user profile management.

## 🚀 Features

- **Authentication**: JWT-based auth with SMS OTP verification
- **Map Management**: Create, read, update, delete map pins for properties, flatmates, reviews, and sales
- **Real-time Chat**: Socket.io powered messaging system
- **User Profiles**: Complete user management with profile updates
- **Database**: MongoDB with Mongoose ODM
- **Security**: Helmet, CORS, rate limiting, input validation
- **Type Safety**: Full TypeScript implementation

## 🏗️ Architecture

```
src/
├── controllers/     # API endpoint handlers
├── models/         # MongoDB schemas
├── routes/         # Express route definitions
├── services/       # Business logic layer
├── middleware/     # Authentication, validation, error handling
├── sockets/        # Real-time Socket.io handlers
└── types/          # TypeScript type definitions
```

## 📋 Prerequisites

- **Node.js**: >= 18.0.0
- **MongoDB**: Running instance (local or cloud)
- **Twilio Account**: For SMS OTP (optional for development)

## 🛠️ Installation

1. **Clone and install dependencies**:
```bash
cd test_tenant_backend
npm install
```

2. **Environment Setup**:
```bash
cp .env.example .env
# Edit .env with your configuration
```

3. **Required Environment Variables**:
```env
NODE_ENV=development
PORT=3000
MONGODB_URI=mongodb://localhost:27017/tenant-community
JWT_SECRET=your-super-secure-jwt-secret-key-here
TWILIO_ACCOUNT_SID=your-twilio-account-sid
TWILIO_AUTH_TOKEN=your-twilio-auth-token
TWILIO_PHONE_NUMBER=your-twilio-phone-number
```

## 🚀 Development

Start the development server:
```bash
npm run dev
```

Build for production:
```bash
npm run build
npm start
```

## 📚 API Documentation

### Authentication

#### Send OTP
```http
POST /api/auth/send-otp
Content-Type: application/json

{
  "phoneNumber": "+1234567890"
}
```

#### Verify OTP
```http
POST /api/auth/verify-otp
Content-Type: application/json

{
  "phoneNumber": "+1234567890",
  "otp": "123456"
}
```

Response:
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "user_id",
      "phoneNumber": "+1234567890",
      "name": null,
      "email": null,
      "isVerified": true
    },
    "token": "jwt_token_here"
  }
}
```

### Map Pins

All map endpoints require `Authorization: Bearer <token>` header.

#### Get Map Pins
```http
GET /api/maps/pins?lat=12.9716&lng=77.5946&radius=5000
```

#### Create Map Pin
```http
POST /api/maps/pins
Content-Type: application/json

{
  "latitude": 12.9716,
  "longitude": 77.5946,
  "type": "flat",
  "title": "2BHK Apartment",
  "description": "Spacious apartment with amenities",
  "address": "Koramangala, Bangalore"
}
```

### Chat

#### Get Chat Rooms
```http
GET /api/chat/rooms
```

#### Get Messages
```http
GET /api/chat/rooms/{roomId}/messages
```

### Real-time Events (Socket.io)

Connect with authentication:
```javascript
const socket = io('http://localhost:3000', {
  auth: {
    token: 'your_jwt_token'
  }
});
```

#### Chat Events
- `joinRoom(roomId)` - Join a chat room
- `sendMessage(data)` - Send a message
- `messageReceived` - Receive new messages

#### Map Events
- `pinAdded` - New pin created
- `pinUpdated` - Pin updated
- `pinRemoved` - Pin deleted

## 🗄️ Database Models

### User
```typescript
{
  phoneNumber: string;
  isVerified: boolean;
  name?: string;
  email?: string;
  profilePicture?: string;
  createdAt: Date;
  updatedAt: Date;
}
```

### MapPin
```typescript
{
  userId: ObjectId;
  latitude: number;
  longitude: number;
  type: 'flat' | 'flatmate' | 'review' | 'sell';
  title: string;
  description: string;
  address?: string;
  images?: string[];
  contactInfo?: {
    phone?: string;
    email?: string;
  };
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}
```

### ChatMessage
```typescript
{
  roomId: ObjectId;
  senderId: ObjectId;
  content: string;
  messageType: 'text' | 'image' | 'file';
  fileUrl?: string;
  isRead: boolean;
  createdAt: Date;
}
```

## 🔧 Development Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build TypeScript to JavaScript
- `npm start` - Start production server
- `npm test` - Run tests
- `npm run lint` - Run ESLint
- `npm run lint:fix` - Fix ESLint issues

## 🚀 Deployment

1. **Build the project**:
```bash
npm run build
```

2. **Set production environment variables**

3. **Start the server**:
```bash
npm start
```

## 📱 Frontend Integration

Connect your React Native app to this backend:

1. **Update frontend services** to use real API endpoints
2. **Replace mock data** with API calls
3. **Implement Socket.io** for real-time features
4. **Configure authentication** to use JWT tokens

### Example Frontend API Configuration:
```javascript
const API_BASE_URL = 'http://your-server:3000/api';
const SOCKET_URL = 'http://your-server:3000';

// API calls
const authService = {
  sendOTP: (phoneNumber) => 
    fetch(`${API_BASE_URL}/auth/send-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phoneNumber })
    }),
  
  verifyOTP: (phoneNumber, otp) =>
    fetch(`${API_BASE_URL}/auth/verify-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phoneNumber, otp })
    })
};
```

## 🛡️ Security Features

- **JWT Authentication** with secure token generation
- **Rate Limiting** to prevent abuse
- **Input Validation** with express-validator
- **CORS Configuration** for cross-origin requests
- **Helmet** for security headers
- **Bcrypt** for password hashing
- **MongoDB Injection** protection

## 🔍 Monitoring & Logging

- **Health Check Endpoint**: `GET /health`
- **Console Logging** for development
- **Error Handling** middleware
- **Request Validation** and sanitization

## 🤝 Contributing

1. Fork the repository
2. Create feature branch
3. Follow TypeScript and ESLint rules
4. Add tests for new features
5. Submit pull request

## 📄 License

MIT License - see LICENSE file for details

---

## 🆘 Troubleshooting

### Common Issues

1. **MongoDB Connection Failed**:
   - Ensure MongoDB is running
   - Check `MONGODB_URI` in `.env`

2. **SMS Not Sending**:
   - Check Twilio credentials
   - For development, OTP is logged to console

3. **JWT Errors**:
   - Ensure `JWT_SECRET` is set
   - Check token format in requests

4. **Socket.io Connection Issues**:
   - Verify CORS settings
   - Check authentication token

### Development Tips

- Use MongoDB Compass for database visualization
- Test APIs with Postman or similar tools
- Monitor logs for debugging
- Use Socket.io client tools for real-time testing

---

**Ready to power your React Native Tenant Community app! 🏠📱**