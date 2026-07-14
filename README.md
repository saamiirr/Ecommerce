# Ecommerce API

A production-ready eCommerce backend built with **NestJS**, **TypeScript**, and **MongoDB**.

## Features

- JWT Authentication & Authorization
- Role-based Access Control (RBAC)
- Product, Category & Brand Management
- Shopping Cart & Wishlist
- Order Management
- Stripe Payment Integration
- Coupons & Discounts
- Reviews & Ratings
- Cloud File Uploads
- WebSocket Notifications
- Swagger API Documentation

## Tech Stack

- NestJS
- TypeScript
- MongoDB & Mongoose
- JWT Authentication
- Socket.IO
- Stripe
- Swagger

## Installation

```bash
npm install
```

## Environment Variables

Create one of the following environment files in the project root:

### Development

```text
.env.development
```

### Production

```text
.env.production
```

Configure all the required environment variables before starting the application.

## Running the Application

### Development

```bash
npm run start:dev
```

### Production

```bash
npm run build
npm run start:prod
```

## API Documentation

After starting the application, open the Swagger documentation in your browser (if enabled).

## License

This project is licensed under the MIT License.
