# Vantura API Server

This is the backend service for Vantura, handling authentication, trip management, and real-time statistics.

## 🛠️ Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure `.env`:
   - `DATABASE_URL`: PostgreSQL connection string.
   - `FIREBASE_PROJECT_ID`: Your Firebase project ID.
   - `PORT`: Server port (default: 3001).

3. Database Initialization:
   ```bash
   npx prisma db push
   ```

4. Run development server:
   ```bash
   npm run dev
   ```

## 📍 API Endpoints

### 📊 Stats
- `GET /api/stats`: Returns real-time platform statistics.

### 🗺️ Locations
- `GET /api/location/search?q=query`: Proxy for location search (Nominatim).

### ✈️ Trips
- `GET /api/trips`: List user trips.
- `POST /api/trips`: Create a new trip.

### 🌟 Favorites
- `GET /api/favorites`: List user favorite destinations.
- `POST /api/favorites`: Add a destination to favorites.
