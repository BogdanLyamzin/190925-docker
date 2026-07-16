# Instagram Final Project

Full-stack Instagram-like app. The frontend is JavaScript, the backend is TypeScript.

## Stack

- Frontend: React, Vite, Tailwind CSS, Redux Toolkit, Socket.IO client
- Backend: TypeScript, Node.js, Express, MongoDB, Mongoose, Socket.IO
- Database: MongoDB

## Start

```bash
npm install --prefix server
npm install --prefix client
npm run dev:server
npm run dev:client
```

Client: http://localhost:5173  
Server: http://localhost:5000

Copy `server/.env.example` to `server/.env` if you want custom values.
MongoDB should be available at the `MONGO_URI` from `server/.env`.

## Demo Data

After MongoDB is running:

```bash
npm run seed
```

Demo login:

- username: `anna`
- password: `password123`

## Useful Scripts

```bash
npm run dev:server
npm run dev:client
npm run build:server
npm run build:client
npm run build
```

Dependencies are installed separately:

- `server/node_modules`
- `client/node_modules`
