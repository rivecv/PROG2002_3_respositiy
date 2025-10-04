# Charity Events Platform

A modern charity events platform built with Vue.js 3 and Node.js, featuring an iOS-style interface with Dynamic Island functionality, search capabilities, and responsive design.

## Table of Contents

- [Project Overview](#project-overview)
- [Architecture](#architecture)
- [Installation](#installation)
- [Configuration](#configuration)
- [API Documentation](#api-documentation)
- [Frontend Structure](#frontend-structure)
- [Backend Structure](#backend-structure)
- [Key Features](#key-features)
- [Development Workflow](#development-workflow)
- [Deployment](#deployment)

## Project Overview

This platform connects charitable organizations with donors through an intuitive interface that showcases various charity events. The application features a modern iOS-inspired design with a Dynamic Island component, advanced search functionality, and responsive layouts.

## Architecture

The project follows a client-server architecture:

- **Frontend**: Vue.js 3 with Vite, Pinia for state management, Vue Router for navigation
- **Backend**: Node.js with Express.js, MySQL database
- **Communication**: RESTful API with JSON responses
- **Styling**: Tailwind CSS with custom animations and iOS-style components

```
PROG2002_3_client/          # Vue.js frontend application
├── src/
│   ├── components/         # Reusable Vue components
│   ├── view/              # Page components
│   ├── stores/            # Pinia state management
│   ├── config/            # Configuration files
│   ├── utils/             # Utility functions
│   └── router/            # Vue Router configuration
└── public/                # Static assets

PROG2002_3_server/          # Node.js backend application
├── src/
│   ├── application/       # API controllers
│   ├── models/            # Database models
│   ├── config/            # Database configuration
│   └── routes/            # API routes
└── .env                   # Environment variables
```

## Installation

### Prerequisites

- Node.js (v16 or higher)
- MySQL (v5.7 or higher)
- npm or yarn

### Backend Installation

1. Navigate to the server directory:
   ```bash
   cd PROG2002_3_server
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   ```bash
   cp .env.example .env
   ```

4. Configure your database connection in `.env`:
   ```
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=root
   DB_NAME=charityevents_db
   DB_PREFIX=fa_
   PORT=5051
   ```

5. Start the backend server:
   ```bash
   # For development
   npm run dev
   
   # For production
   npm start
   ```

### Frontend Installation

1. Navigate to the client directory:
   ```bash
   cd PROG2002_3_client
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. For production build:
   ```bash
   npm run build
   ```

## Configuration

### Database Setup

1. Create a MySQL database named `charityevents_db`
2. Import the provided SQL schema from `charityevents_db.sql`
3. Ensure the database user has proper permissions

### API Configuration

The frontend API configuration is located in `src/config/api.js`:

```javascript
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5051/api'

export const API_ENDPOINTS = {
  GET_ACTIVITIES: `${API_BASE_URL}/activity/getActivity?include_expired=true`,
  REGISTER_PARTICIPANT: `${API_BASE_URL}/activity/register`,
  SEARCH_ARTICLES: `${API_BASE_URL}/active/article/search`,
}
```

### Environment Variables

Create a `.env` file in the client root directory:

```
VITE_API_BASE_URL=http://localhost:5051/api
```

## API Documentation

### Activity Endpoints

#### Get Activities
- **Endpoint**: `GET /api/activity/getActivity`
- **Parameters**:
  - `include_expired` (boolean): Include expired activities
  - `createtime` (timestamp): Filter by creation time
- **Response**:
  ```json
  {
    "code": 200,
    "msg": "success",
    "data": [
      {
        "id": 1,
        "title": "Charity Event",
        "description": "Event description",
        "tags": ["charity", "fundraising"],
        "target_amount": 10000,
        "reward_havemoney": 5000,
        "expirationtime": "2025-12-31 23:59:59"
      }
    ],
    "meta": {
      "total": 1,
      "page": 1,
      "limit": 10
    }
  }
  ```

#### Register Participant
- **Endpoint**: `POST /api/activity/register`
- **Body**:
  ```json
  {
    "activity_id": 1
  }
  ```
- **Response**:
  ```json
  {
    "code": 200,
    "msg": "success",
    "data": {
      "participant_count": 10,
      "reward_havemoney": 5500
    }
  }
  ```

#### Search Articles
- **Endpoint**: `GET /api/active/article/search`
- **Parameters**:
  - `date` (string): Filter by date (YYYY-MM-DD)
  - `tags` (string): Filter by tags (comma-separated)
  - `address` (string): Filter by location
- **Response**:
  ```json
  {
    "code": 200,
    "msg": "success",
    "data": {
      "list": [...],
      "total": 5,
      "page": 1,
      "limit": 10
    }
  }
  ```

## Frontend Structure

### Components

- **Header.vue**: Main header with Dynamic Island functionality
- **Charitycard.vue**: Card component for displaying charity events
- **SearchResultsModal.vue**: Modal for displaying search results
- **Dock.vue**: iOS-style dock navigation
- **Loading.vue**: Loading screen component

### Views

- **Index.vue**: Main page with charity event cards
- **Explore.vue**: Search and explore page
- **CharityDetail.vue**: Detailed view of a charity event

### State Management

The application uses Pinia for state management:

- **dynamicIsland.js**: Manages Dynamic Island state and animations
- **theme.js**: Manages theme (light/dark mode)

### Routing

Routes are defined in `src/router/index.js`:

```javascript
const routes = [
  { path: '/', redirect: '/loading' },
  { path: '/loading', name: 'Loading', component: () => import('../components/loading.vue') },
  { 
    path: '/index', 
    name: 'Index', 
    component: () => import('../view/Index.vue'),
    children: [
      {
        path: 'charity/:id',
        name: 'CharityDetail',
        component: () => import('../view/CharityDetail.vue'),
        props: route => ({
          id: route.params.id,
          encryptedPosition: route.query.pos || null
        })
      }
    ]
  },
  { path: '/explore', name: 'Explore', component: () => import('../view/Explore.vue') }
]
```

## Backend Structure

### Controllers

- **Activity.js**: Handles activity-related endpoints
- **Article.js**: Handles article search endpoints

### Models

- **Activity.js**: Database model for activities
- **ActiveArticle.js**: Database model for articles

### Database Configuration

Database connection is configured in `src/config/db.js`:

```javascript
const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});
```

## Key Features

### Dynamic Island

The iOS-style Dynamic Island component provides:

- Expandable/collapsible animations
- Search functionality integration
- Theme toggle (light/dark mode)
- User registration notifications

### Search Functionality

Advanced search with filters for:

- Date ranges
- Tags/keywords
- Location
- Real-time results display

### Responsive Design

- Mobile-first approach
- iOS-style animations and transitions
- Dark/light theme support
- Touch-friendly interface

### Charity Event Management

- Event creation and display
- Participant registration
- Fundraising progress tracking
- Expiration date handling

## Development Workflow

### Starting Development

1. Start the backend server:
   ```bash
   cd PROG2002_3_server
   npm run dev
   ```

2. Start the frontend development server:
   ```bash
   cd PROG2002_3_client
   npm run dev
   ```

3. Open your browser and navigate to `http://localhost:5173`

### API Interaction Flow

1. Frontend makes API calls through the configured endpoints in `api.js`
2. Backend processes requests and returns JSON responses
3. Frontend updates state and UI based on API responses
4. Components reactively update to display new data

### Adding New Features

1. **Backend**:
   - Create new controller methods
   - Add routes in `routes/index.js`
   - Update database models if needed

2. **Frontend**:
   - Add new API endpoints in `config/api.js`
   - Create new components or modify existing ones
   - Update state management if needed
   - Add new routes if required

## Deployment

### Production Build

1. Build the frontend:
   ```bash
   cd PROG2002_3_client
   npm run build
   ```

2. Deploy the backend:
   ```bash
   cd PROG2002_3_server
   npm start
   ```

3. Serve the static files from a web server or use the built-in Vite preview:
   ```bash
   cd PROG2002_3_client
   npm run preview
   ```

### Environment Considerations

- Ensure all environment variables are properly set
- Configure your database for production use
- Set up proper CORS policies
- Configure HTTPS for production
- Set up proper logging and monitoring

## Troubleshooting

### Common Issues

1. **Database Connection Errors**:
   - Verify database credentials in `.env`
   - Ensure MySQL server is running
   - Check database permissions

2. **API Connection Issues**:
   - Verify backend server is running on correct port
   - Check CORS configuration
   - Ensure API endpoints are correctly configured

3. **Frontend Build Errors**:
   - Clear node_modules and reinstall dependencies
   - Check for version conflicts
   - Verify all environment variables are set

### Debug Mode

Enable debug mode by setting the following environment variables:

```
DEBUG=app:*
NODE_ENV=development
```

## License

This project is licensed under the MIT License.