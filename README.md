# Todo App

Express + Prisma (MySQL) API with password login and Google login.

## Setup

```bash
npm install
cp .env.example .env      # then fill in DATABASE_URL
npx prisma migrate deploy # create or update the tables
npx prisma generate
npm run dev
```

## Routes

| Route | Login needed |
| --- | --- |
| `POST /users/sign-up`, `POST /users/login`, `POST /users/logout` | no |
| `GET /auth/google` | no |
| `GET /users/refresh-token` | refresh token |
| `GET /users/@me`, `GET/PUT/DELETE /users/:userId` (your own user only) | yes |
| `GET /users` | `super_admin` |
| `GET/POST /todos`, `GET/PATCH/DELETE /todos/:todoId` (your own todos only) | yes |
| `POST /todos/assign-category` | yes |
| `GET/POST /categories`, `GET/PUT/DELETE /categories/:categoryId` | yes |

Login sets the `accessToken` and `refreshToken` cookies. Clients without cookies can send
the same values in the `token` and `refreshToken` headers.

# Prisma

to apply schema on the database:

```bash
npx prisma db push
```

To generate types of the prisma schema:

```bash
npx prisma generate
```

To view the database:

```
npx prisma studio
```
