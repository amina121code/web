# Web_Assigment_03 — Full-Stack E-Commerce Application

A full-stack E-Commerce web application built with **React 19 + Redux Toolkit + Vite** on the frontend and **Node.js + Express 5 + TypeORM + PostgreSQL** on the backend.

This document is structured as both a developer reference and an architectural guide so any developer or AI coding assistant (such as Antigravity) can immediately understand the codebase, conventions, data flow, and commands.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite 8, React Router DOM v7, Redux Toolkit, React Redux |
| **Backend** | Node.js (ES Modules), Express 5, TypeORM (`EntitySchema`), PostgreSQL (`pg`) |
| **Auth & Security** | JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, `cors`, `dotenv` |
| **Dev Tooling** | `nodemon` (backend), ESLint 10 + `eslint-plugin-react-hooks` + `eslint-plugin-react-refresh` (frontend) |

---

## Project Structure

```text
Web_Assigment_03/
├── backend/
│   ├── .env                         # Environment variables (DB, port, JWT)
│   ├── package.json                 # ESM ("type": "module"), Express/TypeORM deps
│   └── src/
│       ├── index.js                 # Express app setup, middleware, DB init & server start
│       ├── config/
│       │   └── AppDataSource.js     # TypeORM DataSource configuration (PostgreSQL)
│       ├── controllers/
│       │   └── authController.js    # register & login handlers
│       ├── entities/
│       │   ├── Category.js          # TypeORM EntitySchema -> "categories" table
│       │   ├── Product.js           # TypeORM EntitySchema -> "products" table
│       │   └── User.js              # TypeORM EntitySchema -> "users" table
│       └── routes/
│           ├── authMiddleware.js    # JWT Bearer verification middleware
│           └── authRoutes.js        # /api/auth/register & /api/auth/login
│
└── frontend/
    ├── package.json                 # ESM ("type": "module"), React/Redux/Vite deps
    ├── vite.config.js               # Vite + @vitejs/plugin-react configuration
    ├── eslint.config.js             # ESLint flat config
    ├── index.html
    └── src/
        ├── main.jsx                 # React root + Redux <Provider store={store}>
        ├── App.jsx                  # BrowserRouter, Navbar, Suspense, lazy routes, PrivateRoute
        ├── App/
        │   └── store/
        │       └── Store.js         # Redux store (auth, counter, cart reducers)
        ├── features/
        │   ├── authSlice/
        │   │   └── authSlice.js     # Auth state + localStorage persistence
        │   ├── CartSlice/
        │   │   └── CartSlice.jsx    # Cart items, quantity updates, totalBill calculation
        │   └── CounterSlice/
        │       └── CounterSlice.jsx # Generic quantity counter (increment, decrement, reset)
        └── components/
            ├── Navbar.jsx           # Conditional nav links & logout
            ├── PrivateRoute.jsx     # Auth guard using <Outlet /> / <Navigate />
            ├── Login.jsx            # Login form -> POST /api/auth/login
            ├── Register.jsx         # Register form -> POST /api/auth/register
            ├── Home.jsx             # Public home page
            ├── About.jsx            # Lazy-loaded public about page (memoized)
            ├── Products.jsx         # Public products page (memoized)
            ├── Dashboard.jsx        # Protected dashboard page (memoized)
            ├── Cart.jsx             # Protected cart page (memoized)
            └── Orders.jsx           # Protected orders page (memoized)
```

---

## Commands & Setup

### Prerequisites
- **Node.js** (v18+ recommended)
- **PostgreSQL** running locally (or accessible via network) with a database matching `DB_DATABASE` (default: `ecommerce_db`).

### 1. Backend Setup & Run
```bash
cd backend
npm install
```
Ensure `backend/.env` is configured (see [Environment Variables](#environment-variables-env) below), then run:
```bash
npm run dev      # Development with nodemon (auto-restart on changes)
# or
npm start        # Production: node src/index.js
```
The backend starts on `http://localhost:5000` (or `process.env.PORT`) **only after** `AppDataSource.initialize()` succeeds.

### 2. Frontend Setup & Run
```bash
cd frontend
npm install
npm run dev      # Starts Vite dev server at http://localhost:5173
```
Other frontend scripts:
```bash
npm run build    # Production build to frontend/dist
npm run lint     # Run ESLint across all JS/JSX files
npm run preview  # Preview production build locally
```

---

## Environment Variables (`.env`)

`backend/.env` is loaded via `dotenv.config()` in both `backend/src/index.js` and `backend/src/config/AppDataSource.js`.

```env
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=your_postgres_password
DB_DATABASE=ecommerce_db

JWT_SECRET=your_jwt_secret_key
JWT_EXPIRES_IN=1d
```

| Variable | Used In | Purpose |
| :--- | :--- | :--- |
| `PORT` | `backend/src/index.js` | Express HTTP port (defaults to `5000`) |
| `DB_HOST` | `backend/src/config/AppDataSource.js` | PostgreSQL host |
| `DB_PORT` | `backend/src/config/AppDataSource.js` | PostgreSQL port (cast with `Number(...)`) |
| `DB_USERNAME` | `backend/src/config/AppDataSource.js` | PostgreSQL user |
| `DB_PASSWORD` | `backend/src/config/AppDataSource.js` | PostgreSQL password |
| `DB_DATABASE` | `backend/src/config/AppDataSource.js` | Target PostgreSQL database name |
| `JWT_SECRET` | `authController.js`, `authMiddleware.js` | Secret key for signing and verifying JWTs |
| `JWT_EXPIRES_IN` | `authController.js` | Token expiration duration (defaults to `'1d'`) |

---

## Database Connection & TypeORM (`AppDataSource`)

### `AppDataSource` (`backend/src/config/AppDataSource.js`)
The project uses **TypeORM in plain JavaScript** with `EntitySchema` (no TypeScript decorators or `reflect-metadata` annotations required on models):

```js
const AppDataSource = new DataSource({
    type: 'postgres',
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    username: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE,
    synchronize: true,
    logging: false,
    entities: [Category, Product, User]
})
```

- **`synchronize: true`**: TypeORM automatically creates/updates database tables (`users`, `categories`, `products`) to match the `EntitySchema` definitions on startup. *(For production, switch to migrations instead of `synchronize: true`.)*
- **Startup Gate**: In `backend/src/index.js`, `AppDataSource.initialize()` must resolve before `app.listen(...)` runs. If PostgreSQL is unreachable or credentials fail, the server logs `Database connection failed:` and does not start.
- **Repository Access**: Controllers obtain repositories on demand via `AppDataSource.getRepository(Entity)` (e.g., `AppDataSource.getRepository(User)`).

### Entities (`backend/src/entities/`)
1. **`User` (`users`)**:
   - `id` (`int`, primary, auto-generated)
   - `username` (`varchar`)
   - `email` (`varchar`, unique)
   - `password` (`varchar`, stored as a `bcryptjs` hash)
2. **`Category` (`categories`)**:
   - `id` (`int`, primary, auto-generated)
   - `name` (`varchar`, unique)
3. **`Product` (`products`)**:
   - `id` (`int`, primary, auto-generated)
   - `name` (`varchar`)
   - `description` (`text`, nullable)
   - `price` (`decimal`, precision `10`, scale `2`)
   - `category` (`many-to-one` relation to `Category`, `inverseSide: 'products'`, `joinColumn: true`, `nullable: false`)

---

## Backend-to-Frontend Connection & Request Flow

### CORS & Base URL
- **Backend**: `backend/src/index.js` configures CORS specifically for the Vite dev server:
  ```js
  app.use(cors({
      origin: 'http://localhost:5173',
      credentials: true
  }))
  app.use(express.json())
  ```
- **Frontend**: `Login.jsx` and `Register.jsx` call the backend directly via `fetch()` at `http://localhost:5000/api/auth/...` with `Content-Type: application/json`.

### Authentication Flow (End-to-End)

```text
[Register.jsx] --POST /api/auth/register--> [authRoutes.js] --> [authController.register]
                                                                       |-- validates fields
                                                                       |-- checks email uniqueness
                                                                       |-- bcrypt.hash(password, 10)
                                                                       |-- saves User to PostgreSQL
                                                                       '-- returns 201 { message }

[Login.jsx]    --POST /api/auth/login-----> [authRoutes.js] --> [authController.login]
                                                                       |-- finds User by email
                                                                       |-- bcrypt.compare(password, hash)
                                                                       |-- jwt.sign({ id, email }, JWT_SECRET)
                                                                       '-- returns 200 { message, token, user }
      |
      v
dispatch(setCredentials(data)) --> [authSlice.js]
      |-- updates Redux state: user, token, isAuthenticated = true
      '-- persists "user" and "token" in localStorage
      |
      v
navigate('/dashboard') --> [PrivateRoute.jsx] checks state.auth.isAuthenticated --> renders <Outlet />
```

### JWT Middleware (`backend/src/routes/authMiddleware.js`)
For protected backend routes, `authMiddleware`:
1. Reads `req.headers.authorization` and checks for the `Bearer <token>` prefix.
2. Verifies the token using `jwt.verify(token, process.env.JWT_SECRET)`.
3. Attaches the decoded `{ id, email }` payload to `req.user` and calls `next()`.
4. Returns `401` if the header is missing or the token is invalid/expired.

---

## Frontend Architecture, Lazy Loading & State Flow

### Entry & Store (`main.jsx` & `Store.js`)
`frontend/src/main.jsx` mounts `<App />` inside Redux `<Provider store={store}>`.
`frontend/src/App/store/Store.js` combines three slices:
- `auth` (`authSlice.js`):
  - Hydrates `initialState` from `localStorage.getItem('user')` and `localStorage.getItem('token')` on page load.
  - `setCredentials(payload)`: stores `user`, `token`, sets `isAuthenticated = true`, and writes to `localStorage`.
  - `logout()`: resets state to `null`/`false` and removes `user` and `token` from `localStorage`.
- `cart` (`CartSlice.jsx`):
  - Manages `cartItems` (with `quantity` per item) and `totalBill`.
  - Actions: `addToCart`, `removeFromCart`, `updateQuantity` (enforces `quantity >= 1`). Every action recalculates `totalBill`.
- `counter` (`CounterSlice.jsx`):
  - Manages `quantity` (initial `1`).
  - Actions: `increment`, `decrement` (minimum `1`), `reset`.

### Routing, Route Guards & Lazy Loading (`App.jsx`)
- **Lazy Loading**: `About` is code-split using React's `lazy()` and wrapped in `<Suspense fallback={<h2>Loading...</h2>}>`:
  ```jsx
  const About = lazy(() => import('./components/About.jsx'))
  ```
- **Memoization**: `About`, `Cart`, `Dashboard`, `Orders`, and `Products` are wrapped with `React.memo` (`export default memo(Component)`) to prevent unnecessary re-renders.
- **Public Routes**: `/`, `/about`, `/products`, `/login`, `/register`.
- **Protected Routes**: `/dashboard`, `/cart`, `/orders` are nested under `<Route element={<PrivateRoute />}>`. `PrivateRoute.jsx` reads `state.auth.isAuthenticated` from Redux and renders `<Outlet />` if authenticated, or `<Navigate to="/login" replace />` otherwise.
- **Fallback Route**: `<Route path="*" element={<Navigate to="/" replace />} />`.

---

## Coding Style & Conventions

When extending this project, follow the established patterns:

1. **ES Modules Everywhere**: Both `backend` and `frontend` use `"type": "module"` (`import` / `export` syntax; include `.js` extensions on relative backend imports).
2. **Plain JavaScript (`.js` / `.jsx`)**: No TypeScript. Backend entities use TypeORM `EntitySchema` objects rather than class decorators.
3. **Arrow Functions & Functional Components**:
   - Backend controllers are exported `async` arrow functions: `export const fnName = async (req, res) => { ... }`.
   - Frontend components are arrow functions (`const Component = () => { ... }`) with `export default`.
4. **Error Handling**:
   - Backend controllers wrap logic in `try / catch`, returning appropriate HTTP status codes (`400`, `401`, `409`, `500`) with `{ message: '...' }`.
   - Frontend `fetch` handlers check `if (!response.ok) throw new Error(data.message)` and store error messages in local `useState('')`.
5. **Adding a New Backend Feature (Pattern)**:
   - Define entity in `backend/src/entities/<Name>.js` using `EntitySchema` and register it in `AppDataSource.js` under `entities: [...]`.
   - Create controller functions in `backend/src/controllers/<name>Controller.js` using `AppDataSource.getRepository(Entity)`.
   - Create router in `backend/src/routes/<name>Routes.js` (apply `authMiddleware` to protected endpoints) and mount it in `backend/src/index.js` before `AppDataSource.initialize()`.
6. **Adding a New Frontend Feature (Pattern)**:
   - Add slice (if global state is needed) in `frontend/src/features/<Name>Slice/` and register its reducer in `frontend/src/App/store/Store.js`.
   - Create component in `frontend/src/components/<Name>.jsx` (optionally wrap with `memo` and import via `lazy()` in `App.jsx`).
   - Add `<Route>` in `frontend/src/App.jsx` (inside `<Route element={<PrivateRoute />}>` if auth-protected).

---

## Current Implementation Status

- **Implemented end-to-end**: User registration, login, JWT generation & verification middleware, Redux auth persistence (`localStorage`), protected routing (`PrivateRoute`), dynamic `Navbar`, and PostgreSQL `User`, `Category`, `Product` schemas.
- **Scaffolded / Ready for expansion**: `Products`, `Cart`, `Orders`, `Dashboard`, `Home`, and `About` components currently render placeholder UI; `CartSlice` and `CounterSlice` are wired in the Redux store; `Category` and `Product` TypeORM entities are ready for CRUD routes and controllers.
