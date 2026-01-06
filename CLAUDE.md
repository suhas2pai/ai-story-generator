# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a full-stack AI story generator application with user authentication, character management, text-to-speech functionality, and admin capabilities. The system generates personalized children's stories using OpenAI's GPT API.

## Architecture Overview

### Core Application Flow
- **Frontend**: React 19 SPA with page-based navigation using custom `usePageNavigation` hook
- **Backend**: Express.js API with modular route structure and service layer architecture
- **Database**: SQLite with migration-aware schema updates
- **Authentication**: JWT-based auth with user sessions and admin roles

### Key Architectural Patterns

**Frontend State Management**: Custom hooks pattern instead of Redux/Context for domain-specific state:
- `useAuth` - Authentication state and API calls
- `useStories` - Story library management
- `useCharacters` - Character CRUD operations
- `useTextToSpeech` - Web Speech API integration
- `usePageNavigation` - Single-page app routing

**Backend Service Layer**: 
- Routes handle HTTP concerns (validation, auth, responses)
- Services contain business logic (OpenAI integration, story generation)
- Database layer provides data access with automatic migrations

**Authentication Architecture**:
- JWT tokens with 7-day expiration
- Role-based access control (user/admin)
- Protected routes via middleware
- Frontend auth state managed in AuthProvider context

## Development Commands

### Backend Development
```bash
cd backend
npm install                 # Install dependencies
npm run dev                # Development with nodemon
npm start                  # Production server
```

### Frontend Development
```bash
cd frontend
npm install                # Install dependencies
npm run dev               # Vite dev server (usually port 5174)
npm run build             # Production build
npm run lint              # ESLint
npm run preview           # Preview production build
```

### Full Stack Development
Run both servers simultaneously:
1. Backend: `cd backend && npm run dev` (port 5000)
2. Frontend: `cd frontend && npm run dev` (port 5174)

## Database Schema & Migrations

The database service (`database.js`) automatically handles schema migrations on startup. Current tables:

- **users**: Authentication, admin roles
- **characters**: User-created story characters (user_id FK)
- **stories**: Generated stories (user_id FK, character_id FK)
- **password_reset_tokens**: Admin-generated password reset tokens

Schema changes are applied automatically via column existence checks and ALTER TABLE statements.

## Environment Configuration

### Backend (.env)
```
OPENAI_API_KEY=required_for_story_generation
PORT=5000
FRONTEND_URL=http://localhost:5174
JWT_SECRET=change_in_production
DATABASE_PATH=./database.db
```

### Frontend (.env)
```
VITE_API_URL=http://localhost:5000
```

## Key Features & Implementation

### Text-to-Speech Integration
- Web Speech API implementation in `useTextToSpeech.js`
- Word-by-word highlighting during playback
- Child-friendly voice selection and speed controls
- Real-time visual feedback in `StoryDisplay.jsx`

### User Authentication System
- Email/password registration and login
- JWT token-based sessions
- AuthProvider wrapper for protected routes
- Automatic token refresh and validation

### Admin Dashboard
- Platform statistics (users, stories, characters)
- User management (view details, reset passwords, admin privileges)
- Protected admin routes with role-based access
- Real-time activity monitoring

### Story Generation
- OpenAI GPT integration with age-specific prompts
- Character integration (custom characters in stories)
- Multiple tone options (Whimsical, Educational, Calming, etc.)
- Age-appropriate content filtering (Ages 2-4, 4-7, 8-12)

## API Integration Patterns

### Frontend API Service
The `api.js` service automatically handles:
- JWT token attachment to requests
- Centralized error handling
- Environment-based base URL configuration

### Backend Route Structure
- `authRoutes.js` - Authentication endpoints
- `adminRoutes.js` - Admin management endpoints (protected)
- `storyRoutes.js` - Story generation and library management
- `characterRoutes.js` - Character CRUD operations

All routes that modify user data require authentication middleware.

## Development Notes

### Page Navigation
The app uses a custom page navigation system instead of React Router:
- `usePageNavigation` manages current page state
- Pages: 'options', 'story', 'admin'
- Page data passed via pageData state object

### Component Organization
- **Pages**: Top-level page components (`StoryOptionsPage`, `AdminPage`, etc.)
- **Components**: Reusable UI components with specific functionality
- **Hooks**: Custom hooks for state management and external API integration

### Database Considerations
- SQLite database with automatic migration system
- Foreign key relationships between users, characters, and stories
- User-specific content isolation (users only see their own data)
- Admin users can view all platform data via admin endpoints

### Authentication Flow
1. User registers/logs in via `AuthForm.jsx`
2. JWT token stored in localStorage
3. `AuthProvider` manages auth state across app
4. Protected routes check authentication before rendering
5. API requests automatically include Bearer token

### Text-to-Speech Architecture
- Browser compatibility checking in `useTextToSpeech`
- Word boundary events for highlighting synchronization
- Voice preference detection and selection
- Pitch and rate optimization for children

## Testing Considerations

When testing the application:
- Backend requires OpenAI API key for story generation
- Admin functions require user with `is_admin=1` in database
- Text-to-speech features require modern browser with Web Speech API support
- CORS is configured for frontend development server

## Security Implementation

- Password hashing with bcryptjs (10 salt rounds)
- JWT tokens with expiration
- Admin-only routes protected by role-based middleware
- SQL injection prevention via parameterized queries
- CORS configuration for cross-origin requests