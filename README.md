# TrekTribe Platform

A MERN-based platform that connects outdoor enthusiasts with events such as hikes, marathons, bike rides, and mountain climbs. Features AI-powered natural language search, role-based access control, corporate event management, and community impact tracking.

## Project Structure

```
trektribe/
├── backend/          # Node.js + Express + MongoDB
│   ├── src/
│   │   ├── config/       # Database, environment config
│   │   ├── models/       # Mongoose models
│   │   ├── controllers/  # Business logic
│   │   ├── services/     # Reusable functions
│   │   ├── routes/       # API endpoints
│   │   ├── middlewares/  # Auth, validation
│   │   ├── utils/        # Helper functions
│   │   └── app.js        # Express app
│   └── server.js         # Entry point
│
└── frontend/         # React + Vite + Tailwind
    ├── src/
    │   ├── components/   # Reusable UI components
    │   ├── layouts/      # Layout components
    │   ├── pages/        # Page components
    │   ├── hooks/        # Custom hooks
    │   ├── context/      # Global state
    │   ├── services/     # API services
    │   └── utils/        # Helper functions
    └── index.html
```

## Tech Stack

### Backend
- Node.js + Express.js
- MongoDB + Mongoose
- JWT Authentication
- bcrypt for password hashing
- Express middleware (helmet, cors, compression, rate-limit)

### Frontend
- React 18 + Vite
- Tailwind CSS
- React Query for server state
- React Router for navigation
- Axios for HTTP requests

## Getting Started

### Prerequisites
- Node.js (v18 or higher)
- MongoDB (local or MongoDB Atlas)
- npm or yarn

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file from example:
```bash
cp .env.example .env
```

4. Update `.env` with your configuration:
```
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

5. Start development server:
```bash
npm run dev
```

Backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file from example:
```bash
cp .env.example .env
```

4. Start development server:
```bash
npm run dev
```

Frontend will run on `http://localhost:5173`

## Features

- **User Authentication**: Register, login with JWT tokens
- **Role-Based Access**: Visitor, User, Corporate, Admin roles
- **Event Discovery**: Browse and filter outdoor events
- **AI-Powered Search**: Natural language event search
- **Event Management**: Create and manage events (corporate users)
- **Personalization**: Saved events and recommendations
- **Admin Console**: User and event moderation
- **Corporate Portal**: Event analytics and management

## API Endpoints

- `/api/auth` - Authentication routes
- `/api/events` - Event CRUD operations
- `/api/users` - User profile and preferences
- `/api/admin` - Admin moderation
- `/api/corporate` - Corporate event management
- `/api/ai` - AI search functionality

## Development

### Running Tests

Backend:
```bash
cd backend
npm test
```

Frontend:
```bash
cd frontend
npm test
```

## License

ISC
