# Aambo Backend API

Backend REST API for the Aambo family tree mobile application.

## Quick Start

### Prerequisites
- Node.js ≥ 18 (v20.12.2 recommended)
- MongoDB (local or Atlas)
- Optional: Firebase project for authentication

### Installation

```bash
# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Edit .env with your configuration
nano .env
```

### Development

```bash
# Start MongoDB (if local)
mongod

# Seed database with sample data
npm run seed

# Start development server
npm run dev
```

Server will start on http://localhost:3000

### Testing Without Firebase

For development testing, you can use the bypass token:

```bash
Authorization: Bearer dev-token
```

## API Endpoints

### Health Check
```
GET /health
```

### Authentication
```
POST /api/auth/verify-otp
Body: { "idToken": "firebase-token", "firstName": "...", "lastName": "...", "surname": "..." }
```

### Users
```
GET /api/users/:id          # Get user profile
PUT /api/users/:id          # Update user profile
```

### Family Tree
```
GET  /api/family/tree/:treeId    # Get family tree
POST /api/family/tree            # Create new tree
POST /api/family/member          # Add family member
```

### Directory
```
GET /api/directory/surnames             # List all surnames
GET /api/directory/surname/:surname     # Get people by surname
```

### Dashboard
```
GET /api/dashboard          # Get dashboard tiles
```

## Environment Variables

See `.env.example` for all required environment variables:

- `MONGODB_URI`: MongoDB connection string
- `NODE_ENV`: development | production
- `PORT`: Server port (default: 3000)
- `FIREBASE_*`: Firebase Admin SDK credentials (optional for dev)
- `CORS_ORIGIN`: Allowed origins

## Database Schema

### Users
- Firebase authentication integration
- Profile information
- Link to family members

### Family Members
- Name, photo, gender, relationships
- Parent/spouse/children references
- Family tree association

### Family Trees
- Tree ownership and metadata
- Member collections

## Production Deployment

### Using Railway

1. Create Railway account
2. Connect GitHub repo
3. Add environment variables
4. Deploy automatically

### Using Render

1. Create Render account
2. New Web Service from repo
3. Configure environment
4. Deploy

## Testing

```bash
# Example: Get surnames
curl -H "Authorization: Bearer dev-token" \
  http://localhost:3000/api/directory/surnames

# Example: Get family tree
curl -H "Authorization: Bearer dev-token" \
  http://localhost:3000/api/family/tree/TREE_ID
```

## Project Structure

```
src/
├── config/         # Database & Firebase setup
├── models/         # Mongoose schemas
├── controllers/    # Route handlers
├── routes/         # Express routes
├── middleware/     # Auth & error handling
├── services/       # Business logic
├── utils/          # Utilities & seed data
└── server.ts       # Main entry point
```

## License

MIT
