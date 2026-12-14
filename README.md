# StoreHub Backend

A production-style e-commerce REST API built with Node.js, Express and MongoDB.

## Tech Stack

- Node.js, Express
- MongoDB, Mongoose
- JWT (httpOnly cookies), bcryptjs
- Helmet, CORS, Morgan
- Cloudinary (Image Storage)
- Razorpay (Payment Gateway)
- Multer (Image Upload Middleware)

## Features

- [x] User registration and login
- [x] JWT authentication with httpOnly cookies
- [x] Role-based authorization (customer, admin)
- [x] Category management (admin)
- [x] Product management (admin)
- [x] Search, filter, sort, pagination
- [x] Centralized error handling
- [x] Shopping cart
- [x] Order management
- [x] Product image uploads using Cloudinary
- [x] Razorpay payment order creation and verification

## Project Structure

```text
src/
  config/        database, environment, Cloudinary, Razorpay
  controllers/   request logic
  middleware/    auth, roles, errors, image upload
  models/        Mongoose schemas
  routes/        API routes
  utils/         helpers
  app.js
  server.js
```

## Getting Started

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd storehub-backend
```

### 2. Install dependencies

```bash
npm install
```

### 3. Create a `.env` file

See `.env.example` for the required environment variables.

```env
PORT=4000

MONGODB_URL=your_mongodb_connection_string

JWT_SECRET=your_secret
JWT_EXPIRES_IN=1d

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
```

**Important:** Never commit your `.env` file or expose your API secrets.

### 4. Run the server

```bash
npm run dev
```

## API Endpoints

| Method | URL | Access |
|---|---|---|
| GET | `/api/health` | Public |
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| POST | `/api/auth/logout` | Public |
| GET | `/api/auth/me` | Logged in |
| GET | `/api/categories` | Public |
| POST, PUT, DELETE | `/api/categories` | Admin |
| GET | `/api/products` | Public |
| POST, PUT, DELETE | `/api/products` | Admin |
| POST | `/api/products/:id/images` | Admin |
| POST | `/api/payments/create` | Logged in |
| POST | `/api/payments/verify` | Logged in |

## Product Query Examples

```text
/api/products?search=iphone
/api/products?minPrice=1000&maxPrice=50000
/api/products?sort=-price
/api/products?page=2&limit=10
```

## Payment Integration

StoreHub uses Razorpay Standard Checkout for online payments.

- Create Razorpay payment orders on the backend.
- Process payments using Razorpay Checkout.
- Verify payment signatures on the backend.
- Update order payment status after successful verification.
- Use Razorpay Test Mode for development.

## Image Upload

StoreHub uses Multer and Cloudinary for product image uploads.

- Admin-only image upload.
- Image validation by file type and size.
- Images uploaded directly to Cloudinary.
- Only image URLs are stored in MongoDB.

## Roadmap

- [ ] Email notifications
- [ ] Docker
- [ ] Automated tests
- [ ] Production deployment

## License

MIT
