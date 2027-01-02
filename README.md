# Todo App

Express + Prisma (MySQL) todo app with plain HTML pages, password login and Google login.

## Setup

```bash
npm install
cp .env.example .env      # then fill in DATABASE_URL
npx prisma migrate deploy # create or update the tables
npx prisma generate
npm run dev
```

## Production

```bash
npm ci --include=dev # the build needs the development packages
npm run build        # compiles to dist
npm run migrate      # creates or updates the tables
npm start
```

Set these on the host, or in `.env`:

- `DATABASE_URL`, `JWT_SECRET` and `SESSION_SECRET`. It will not start without them. Make a secret
  with `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`.
- `TRUST_PROXY_HOPS`, usually `1`. See `.env.example`.
- `PORT`, if the host does not set it.

`npm start` uses `NODE_ENV=production`, where the login cookies only work over HTTPS (browsers
make an exception for `localhost`). Run it from the project folder and keep `src/pages` there,
because the pages are read from it.

## Tests

```bash
npm test
npm run typecheck
```

The tests use a separate database, which is created if needed and emptied on every run. Its name is
the one in `DATABASE_URL` plus `_test`. Set `TEST_DATABASE_URL` to use another one; its name must
also end with `_test`.

## Pages

`/` (home), `/sign-up`, `/login`, `/my-todos` and `/account`. The files are in `src/pages`, with their CSS and
browser JavaScript in `src/pages/assets`. There is no build step.

## API routes

| Route | Login needed |
| --- | --- |
| `POST /users/sign-up`, `POST /users/login`, `POST /users/logout` | no |
| `GET /auth/google` | no |
| `GET /users/refresh-token` | refresh token |
| `GET /users/@me`, `GET/PUT/DELETE /users/:userId` (your own user only) | yes |
| `GET /users` | `super_admin` |
| `GET/POST /todos`, `GET/PATCH/DELETE /todos/:todoId` (your own todos only) | yes |
| `POST /todos/assign-category`, `DELETE /todos/:todoId/categories/:categoryId` | yes |
| `GET/POST /categories`, `GET/PUT/DELETE /categories/:categoryId` (your own categories only) | yes |

Changing the password with `PUT /users/:userId` also needs `currentPassword`, and logs out every other device.

After 20 failed logins from one address, or 10 wrong current passwords for one account, further
attempts get a `429` until 15 minutes after the first one. Behind a proxy, set `TRUST_PROXY_HOPS`
(see `.env.example`) so that visitors are counted separately.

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
