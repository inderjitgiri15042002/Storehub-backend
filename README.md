# StoreHub Backend

A production-style e-commerce REST API built with Node.js, Express and MongoDB.

## Tech Stack
- Node.js, Express
- MongoDB, Mongoose
- JWT (httpOnly cookies), bcryptjs
- Helmet, CORS, Morgan

## Features
- [x] User registration and login
- [x] JWT authentication with httpOnly cookies
- [x] Role-based authorization (customer, admin)
- [x] Category management (admin)
- [x] Product management (admin)
- [x] Search, filter, sort, pagination
- [x] Centralized error handling
- [ ] Shopping cart (in progress)
- [ ] Orders
- [ ] Payments
- [ ] Image upload

## Project Structure
```
src/
  config/        database and environment setup
  controllers/   request logic
  middleware/    auth, roles, errors
  models/        Mongoose schemas
  routes/        API routes
  utils/         helpers
  app.js
  server.js
```

## Getting Started

1. Clone the repo
```
git clone <your-repo-url>
cd storehub-backend
```

2. Install dependencies
```
npm install
```

3. Create a `.env` file (see `.env.example`)
```
PORT=4000
MONGODB_URL=your_mongodb_connection_string
JWT_SECRET=your_secret
JWT_EXPIRES_IN=1d
```

4. Run the server
```
npm run dev
```

## API Endpoints

| Method | URL | Access |
|---|---|---|
| GET | /api/health | Public |
| POST | /api/auth/register | Public |
| POST | /api/auth/login | Public |
| POST | /api/auth/logout | Public |
| GET | /api/auth/me | Logged in |
| GET | /api/categories | Public |
| POST, PUT, DELETE | /api/categories | Admin |
| GET | /api/products | Public |
| POST, PUT, DELETE | /api/products | Admin |

### Product query examples
```
/api/products?search=iphone
/api/products?minPrice=1000&maxPrice=50000
/api/products?sort=-price
/api/products?page=2&limit=10
```

## Roadmap
Cart, orders, Stripe payments, image uploads, email notifications, Docker, tests.

## License
MIT
