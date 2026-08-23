<<<<<<< SEARCH
=======
# Employee Management System

A full-stack MERN employee management system for administering employees, departments, leave, salaries, and payroll runs. The application provides separate role-aware experiences for administrators and employees, with JWT-based authentication and MongoDB persistence.

## Features

- Secure login with JWT authentication and bcrypt password verification
- Role-based access for administrators and employees
- Administrator dashboard with summary information
- Employee creation, editing, viewing, and listing
- Department management
- Employee leave requests and administration workflows
- Salary creation and salary history views, including bulk salary entry
- Payroll run creation and detail views
- Settings, notifications, and help pages
- Employee profile and self-service dashboard
- File upload serving through the backend `/uploads` path
- End-to-end browser tests using Playwright

## Tech Stack

### Frontend

- React 18
- Vite 6
- React Router DOM
- Axios
- Tailwind CSS, styled-components, and PostCSS
- Recharts for dashboard visualizations
- React Data Table, React Select, React Datepicker, and RC Slider
- Framer Motion for animations
- React Toastify and React Icons
- Playwright for end-to-end testing

### Backend

- Node.js with ES modules
- Express
- MongoDB with Mongoose
- JSON Web Tokens (`jsonwebtoken`)
- bcrypt for password hashing
- Multer for multipart file uploads
- CORS
- Nodemon for local development

## Project Structure

```text
EMS/
├── frontend/
│   ├── public/                     # Static frontend assets
│   ├── src/
│   │   ├── api.js                  # Shared Axios API client
│   │   ├── App.jsx                 # Application routes
│   │   ├── main.jsx                # React entry point
│   │   ├── assets/                 # Images and other imported assets
│   │   ├── components/             # Dashboard and CRUD components
│   │   ├── context/                # Authentication context
│   │   ├── css/                    # Application styles
│   │   ├── pages/                  # Top-level screens
│   │   └── utils/                  # Route guards and helpers
│   ├── tests/                      # Additional Playwright tests
│   ├── package.json
│   ├── vite.config.js
│   └── playwright.config.js
├── server/
│   ├── controllers/                # Request handlers and business logic
│   ├── db/                         # MongoDB connection
│   ├── middleware/                 # Authentication middleware
│   ├── models/                     # Mongoose models
│   ├── routes/                     # Express API route definitions
│   ├── public/uploads/              # Uploaded files served by the API
│   ├── index.js                    # Express server entry point
│   ├── userSeed.js                 # Creates the initial admin user
│   ├── package.json
│   └── .env                        # Local backend configuration; do not commit
└── README.md                      # This documentation
```

## Prerequisites

- Node.js 18 or newer
- npm
- A running MongoDB instance, either local or hosted through MongoDB Atlas
- Git, if cloning the repository

Check your installed versions:

```bash
node --version
npm --version
```

## Environment Variables

Create `server/.env` with the following values:

```dotenv
MONGODB_URL=mongodb://127.0.0.1:27017/employee-management-system
JWT_KEY=replace-with-a-long-random-secret
PORT=5000
```

| Variable | Required | Description |
| --- | --- | --- |
| `MONGODB_URL` | Yes | MongoDB connection string used by Mongoose. |
| `JWT_KEY` | Yes | Secret used to sign and verify login tokens. |
| `PORT` | No | Backend port. Defaults to `5000`. |

For MongoDB Atlas, replace `MONGODB_URL` with the Atlas connection string and make sure the database user and network access rules permit the connection. Use a strong, private value for `JWT_KEY` and do not commit `server/.env`.

The frontend currently uses `http://localhost:5000` directly for API requests, so local development should use the default backend port unless the client source is updated as part of a configuration change.

## Installation

Install dependencies in both applications:

```bash
cd server
npm install

cd ../frontend
npm install
```

## Run Locally

Open two terminals from the repository root.

### 1. Start the backend

```bash
cd server
npm start
```

The backend listens on `http://localhost:5000`. It connects to MongoDB during startup and exits if `MONGODB_URL` is missing or invalid.

### 2. Start the frontend

```bash
cd frontend
npm run dev
```

Open the Vite URL shown in the terminal, normally `http://localhost:5173`.

### 3. Create the initial administrator

After configuring MongoDB, run the seed script once from the `server` directory:

```bash
cd server
node userSeed.js
```

The seed script creates this administrator account:

```text
Email:    admin@gmail.com
Password: admin
Role:     admin
```

Change or remove this development credential before using the application in a shared or production environment. Running the seed script repeatedly may fail if the email already exists.

## Available Scripts

### Frontend

Run these commands from `frontend/`:

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server. |
| `npm run build` | Create a production frontend build. |
| `npm run preview` | Preview the production build locally. |
| `npm run lint` | Run ESLint over the frontend. |

### Backend

Run these commands from `server/`:

| Command | Purpose |
| --- | --- |
| `npm start` | Start the API with Nodemon and load `server/.env`. |
| `node userSeed.js` | Insert the initial administrator account. |

The backend `test` script is currently a placeholder and does not execute automated tests.

## API Route Groups

The Express API is mounted at the following paths:

| Route group | Purpose |
| --- | --- |
| `/api/auth` | Login and authenticated user verification |
| `/api/dashboard` | Dashboard summaries |
| `/api/employee` | Employee management |
| `/api/department` | Department management |
| `/api/leave` | Leave management |
| `/api/salary` | Salary management |
| `/api/payroll-run` | Payroll run management |
| `/api/settings` | Application settings |
| `/uploads` | Static access to uploaded files |

Authenticated requests use the header format `Authorization: Bearer <token>`.

## Testing

The configured Playwright project runs the tests in `frontend/singlish-converter/tests`. Start the frontend and backend first, then run the tests from `frontend/`:

```bash
npx playwright test
```

Run a headed browser session:

```bash
npx playwright test --headed
```

Open the generated HTML report:

```bash
npx playwright show-report
```

Additional Playwright files are present under `frontend/tests` and `frontend/tests - Copy`; those directories are not the active `testDir` in the current Playwright configuration.

## Production Build

Build the frontend with:

```bash
cd frontend
npm run build
```

The generated files are placed in `frontend/dist`. Deploy the frontend and backend according to your hosting provider, configure the backend environment variables in the hosting environment, and update the frontend's hardcoded API URL before deploying outside the local machine.

## Troubleshooting

### MongoDB connection failure

Confirm that MongoDB is running, `server/.env` exists, and `MONGODB_URL` is valid. For Atlas, verify the database credentials and allowed IP addresses.

### Frontend cannot reach the API

Confirm that the backend is running on port `5000` and that the browser can reach `http://localhost:5000`. If the backend uses another port, update the API URLs in the frontend source as well.

### Authentication fails after restarting the server

The token is stored in browser `localStorage` and expires after one day. Log in again after the token expires or clear the stored `token` value when testing.

### Port already in use

Stop the process using port `5000` or configure `PORT` to another value and update the frontend API URL to match.

## Security Notes

- Never commit `server/.env`, JWT secrets, database credentials, or uploaded private files.
- Replace the seeded administrator password before any non-local use.
- Restrict CORS origins before production deployment; the current server configuration allows all origins.
- Use HTTPS and secure secret management in deployed environments.

## License

No project-specific license has been declared yet. Add a license file and update this section before distributing the project.
