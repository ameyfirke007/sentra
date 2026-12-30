# 🛡️ Sentra — Incident Reporting & Response Dashboard

### 🎓 Building Safer Campuses Through Technology

Sentra is a full-stack **MERN (MongoDB, Express.js, React.js, Node.js)** web application designed to improve campus safety, accountability, and communication within educational institutions.

It provides a centralized platform where students and staff can securely report incidents, optionally remain anonymous, upload supporting evidence, and track report progress using unique reference IDs.

Administrators and authorized staff can efficiently review reports, assign responsibilities, manage incidents, and record resolution outcomes through dedicated role-based dashboards.

> 📄 **Document Reference:** `EDU-WB-2026-078-SRS-v1.2`

---

## ✨ Key Features

### 🔐 Authentication & Authorization
- Secure registration and login using JWT authentication.
- Role-Based Access Control (RBAC).
- Three user roles: `Student`, `Staff`, and `Admin`.
- Password hashing using bcryptjs.
- Password reset, logout, and profile management.

### 📝 Incident Reporting
- Structured incident reporting with title and description.
- Categorization and priority selection.
- Incident location and date tracking.
- Optional anonymous reporting to protect reporter identity.

### 🕵️ Anonymous Reporting
- Students can submit incidents without revealing their identity in standard report views.
- Anonymous reports maintain accountability while protecting reporter privacy.
- Reporter information is handled according to access permissions.

### 📎 Evidence Management
- Upload supporting evidence directly to Cloudinary.
- In-memory file handling using Multer.
- Supported formats: PNG, JPG, JPEG, and videos (MP4, MOV, WEBM, MKV, AVI, M4V, 3GP, OGG).
- Maximum file size: 10 MB per file.

### 🔎 Unique Reference Tracking
- Automatically generated reference IDs in the format `SNT-YYYY-XXXXX`.
- Public incident status tracking using reference IDs.
- Status updates: Pending, In Review, and Resolved.

### 📊 Admin & Staff Dashboard
- View and manage reported incidents.
- Filter and categorize reports.
- Assign incidents to responsible staff.
- Update incident status and resolution outcomes.
- View aggregate statistics and incident summaries.

### 🔔 Notifications & Email Alerts
- MongoDB-backed in-app notification center.
- Notifications for submissions, assignments, status changes, and resolutions.
- Optional EmailJS integration for email alerts.

### 📚 Campus Awareness Hub
- Important campus policies.
- Emergency helpline information.
- Safety guidelines and awareness resources.

---

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| 🎨 Frontend | React 19, Vite 8, React Router 7 |
| ⚙️ Backend | Node.js, Express 5 |
| 🗄️ Database | MongoDB, Mongoose 9 |
| 🔑 Authentication | JWT, bcryptjs |
| 📤 File Uploads | Multer, Cloudinary |
| 📧 Email Notifications | EmailJS |
| 🌐 API Communication | Axios, REST API |
| 🚀 Deployment | Vercel |

---

## 🏗️ System Architecture

Sentra follows a client-server architecture with a React frontend communicating with an Express REST API. MongoDB handles persistent data storage, while Cloudinary manages uploaded evidence.

```mermaid
flowchart TD
    U["👥 Students / Staff / Admin"]
    FE["⚛️ React + Vite Frontend"]
    API["🚀 Express REST API"]
    AUTH["🔐 JWT Authentication & RBAC"]
    DB[("🗄️ MongoDB Atlas")]
    CLOUD["☁️ Cloudinary"]
    EMAIL["📧 EmailJS"]

    U --> FE
    FE <-->|"HTTP / Axios"| API
    API --> AUTH
    AUTH --> DB
    API <-->|"Evidence Upload"| CLOUD
    FE --> EMAIL
```

### 🔄 Incident Reporting Workflow

```mermaid
flowchart TD
    A(["👤 User Login"])
    B["📝 Submit Incident Report"]
    C{"Anonymous Report?"}
    D["🔒 Protect Reporter Identity"]
    E["👤 Associate Reporter"]
    F["🆔 Generate Reference ID"]
    G["💾 Store Report in MongoDB"]
    H["🔔 Generate Notification"]
    I["📊 Admin / Staff Review"]
    J["👨‍💼 Assign Responsible Staff"]
    K["🔄 Update Incident Status"]
    L{"Resolved?"}
    M["📝 Record Resolution Outcome"]
    N["🔎 User Tracks Report"]
    O(["✅ Incident Resolved"])

    A --> B --> C
    C -->|Yes| D
    C -->|No| E
    D --> F
    E --> F
    F --> G --> H --> I --> J --> K --> L
    L -->|No| I
    L -->|Yes| M --> O
    H --> N
    K --> N
```

---

## 👥 User Roles & Permissions

| Feature | 👨‍🎓 Student | 👨‍💼 Staff | 🛡️ Admin |
|---|:---:|:---:|:---:|
| Register / Login | ✅ | ✅ | ✅ |
| Submit Incident | ✅ | According to access | According to access |
| Anonymous Reporting | ✅ | According to access | According to access |
| Track Incident | ✅ | ✅ | ✅ |
| View All Incidents | ❌ | ✅ | ✅ |
| Assign Incidents | ❌ | ✅ | ✅ |
| Update Status | ❌ | ✅ | ✅ |
| Record Resolution | ❌ | ✅ | ✅ |
| View Dashboard Statistics | ❌ | ✅ | ✅ |
| Manage Users | ❌ | ❌ | ✅ |

---

## 📁 Project Structure

```text
sentra/
│
├── 📂 backend/
│   ├── 📂 controllers/
│   │   └── Auth, Incident & Notification Logic
│   │
│   ├── 📂 middleware/
│   │   └── JWT Authentication, RBAC & Upload
│   │
│   ├── 📂 models/
│   │   └── User, Incident & Notification
│   │
│   ├── 📂 routes/
│   │   └── Auth, Incident, Notification & Upload
│   │
│   ├── 📄 seed.js
│   ├── 📄 server.js
│   ├── 📄 vercel.json
│   └── 📄 package.json
│
├── 📂 frontend/
│   ├── 📂 public/
│   │
│   ├── 📂 src/
│   │   ├── 📂 components/
│   │   ├── 📂 context/
│   │   ├── 📂 layouts/
│   │   ├── 📂 pages/
│   │   └── 📂 services/
│   │
│   ├── 📄 .env.example
│   ├── 📄 vercel.json
│   └── 📄 package.json
│
└── 📄 README.md
```

---

## ⚙️ Environment Configuration

Before running the application, configure the environment variables.

### 🔧 Backend Configuration

Create a `.env` file inside the `backend/` directory.

```env
PORT=5000

MONGO_URI=your_mongodb_connection_string

JWT_SECRET=your_jwt_secret

# Cloudinary Configuration
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Alternatively, use CLOUDINARY_URL
# CLOUDINARY_URL=cloudinary://api_key:api_secret@cloud_name
```

**Required variables:**
- `MONGO_URI` — MongoDB connection string.
- `JWT_SECRET` — Secret key used for JWT signing.

The server exits on startup if either required variable is missing.

### 🎨 Frontend Configuration

Create a `.env` file inside the `frontend/` directory using `.env.example` as a reference.

```env
VITE_EMAILJS_SERVICE_ID=your_emailjs_service_id
VITE_EMAILJS_TEMPLATE_ID=your_emailjs_template_id
VITE_EMAILJS_PUBLIC_KEY=your_emailjs_public_key
```

> ⚠️ Never commit actual `.env` files, database credentials, API secrets, or JWT secrets to GitHub.

---

## 🚀 Getting Started

Follow these steps to run Sentra locally.

### 📋 Prerequisites

Make sure you have installed:

- [Node.js](https://nodejs.org/) (v18+ recommended)
- [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) or local MongoDB
- [Cloudinary](https://cloudinary.com/) account
- [Git](https://git-scm.com/)

### 1️⃣ Clone the Repository

```bash
git clone <your-repository-url>
cd sentra
```

### 2️⃣ Start the Backend

```bash
cd backend

npm install
```

Configure your `backend/.env` file and then run:

```bash
npm run dev
```

Backend server:

`http://localhost:5000`

Health check:

`GET http://localhost:5000/`

### 3️⃣ Start the Frontend

Open another terminal:

```bash
cd frontend

npm install

npm run dev
```

Frontend application:

`http://localhost:5173`

### 📜 Available Scripts

| Directory | Command | Description |
|---|---|---|
| Backend | `npm run dev` | Start development server using nodemon |
| Backend | `npm start` | Start production server |
| Frontend | `npm run dev` | Start Vite development server |
| Frontend | `npm run build` | Generate production build |
| Frontend | `npm run lint` | Run ESLint |
| Frontend | `npm run preview` | Preview production build |

---

## 🔌 API Documentation

Sentra exposes RESTful APIs for authentication, incident management, notifications, and evidence uploads.

### 🔐 Authentication APIs — `/api/auth`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/register` | Public | Register a new user |
| POST | `/login` | Public | Authenticate user and issue JWT |
| POST | `/logout` | Public | Clear session/cookie |
| POST | `/reset-password` | Public | Reset user password |
| GET | `/me` | Auth | Get authenticated user |
| PUT | `/profile` | Auth | Update user profile |
| POST | `/admin/users` | Admin | Create a user |
| GET | `/admin/users` | Admin | List all users |
| DELETE | `/admin/users/:id` | Admin | Delete a user |

### 📝 Incident APIs — `/api/incidents`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/` | Auth | Submit incident with evidence |
| GET | `/my` | Auth | Get user's submitted incidents |
| GET | `/track/:refId` | Public | Track incident using reference ID |
| GET | `/admin/all` | Admin / Staff | Retrieve all incidents |
| GET | `/admin/stats` | Admin / Staff | Dashboard statistics |
| PATCH | `/admin/:id/status` | Admin / Staff | Update incident status |
| PATCH | `/admin/:id/assign` | Admin / Staff | Assign incident responsibility |
| POST | `/admin/:id/outcome` | Admin / Staff | Record resolution outcome |

### 🔔 Notification APIs — `/api/notifications`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/` | Auth | Retrieve user notifications |
| PATCH | `/:id/read` | Auth | Mark notification as read |
| PATCH | `/read-all` | Auth | Mark all notifications as read |

### 📎 Upload APIs — `/api/upload`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/evidence` | Public / Auth | Upload evidence to Cloudinary |

**Supported formats:** PNG, JPG, JPEG, and videos (MP4, MOV, WEBM, MKV, AVI, M4V, 3GP, OGG)

**Maximum file size:** 10 MB per file.

---

## 🗄️ Database Design

Sentra uses MongoDB with Mongoose schemas to organize application data.

### 👤 User Collection

Stores user authentication and profile information.

| Field | Description |
|---|---|
| `name` | Full name |
| `username` | Unique username |
| `email` | User email |
| `password` | Hashed password |
| `role` | student / staff / admin |
| `lastLogin` | Last login timestamp |

### 📝 Incident Collection

Stores incident reports and their lifecycle information.

| Field | Description |
|---|---|
| `referenceId` | Unique SNT reference ID |
| `title` | Incident title |
| `description` | Incident details |
| `category` | Incident category |
| `priority` | Low / Medium / High / Critical |
| `type` | Incident type |
| `location` | Incident location |
| `incidentDate` | Date of occurrence |
| `status` | Pending / In Review / Resolved |
| `isAnonymous` | Anonymous reporting flag |
| `reporter` | Reporter reference |
| `reporterName` | Reporter display name |
| `assignedTo` | Assigned staff |
| `assignedAdmin` | Assigned administrator |
| `attachments` | Evidence attachments |
| `outcome` | Resolution details |
| `statusHistory` | Status change history |

### 🔔 Notification Collection

Stores notifications associated with application users.

| Field | Description |
|---|---|
| `recipient` | Notification recipient |
| `title` | Notification title |
| `message` | Notification content |
| `referenceId` | Related incident reference |
| `type` | Notification category |
| `isRead` | Read/unread status |

All three collections use timestamps for record creation and updates.

---

## ☁️ Deployment

Sentra uses Vercel for hosting the frontend and backend as separate projects from the same GitHub repository.

### 🌐 Frontend Deployment

1. Import the GitHub repository into Vercel.
2. Set the Root Directory to `frontend`.
3. Select Vite as the framework preset.
4. Configure the build command:

   ```bash
   npm run build
   ```

5. Set the output directory to `dist`.
6. Add the required `VITE_EMAILJS_*` environment variables.
7. Deploy the application.

### ⚙️ Backend Deployment

1. Create another Vercel project using the same GitHub repository.
2. Set the Root Directory to `backend`.
3. Configure the Node.js deployment.
4. Add the required environment variables:
   - `MONGO_URI`
   - `JWT_SECRET`
   - `CLOUDINARY_CLOUD_NAME`
   - `CLOUDINARY_API_KEY`
   - `CLOUDINARY_API_SECRET`
5. Ensure your Express entry point and API routes are configured for Vercel's serverless environment.
6. Configure CORS to allow requests from your deployed frontend domain.
7. Deploy the backend.

### 🔗 Deployment Architecture

```mermaid
flowchart TD
    GH["🐙 GitHub Repository"]
    GH --> V["▲ Vercel"]

    V --> FP["🌐 Frontend Project"]
    V --> BP["⚙️ Backend Project"]

    FP -->|"HTTPS / Axios"| BP

    BP --> DB[("🍃 MongoDB Atlas")]
    BP --> CL["☁️ Cloudinary"]

    FP --> EM["📧 EmailJS"]
```

> 💡 Both deployments can use the same GitHub repository while maintaining separate root directories and environment configurations.

---

## 🔒 Security Considerations

- 🔑 Passwords are stored using bcryptjs hashing.
- 🛡️ JWT authentication protects authorized API routes.
- 👥 RBAC restricts functionality based on user roles.
- 🕵️ Anonymous reporting protects reporter identity in standard views.
- ☁️ Evidence files are stored using Cloudinary.
- 🔐 Sensitive credentials are maintained in environment variables.
- 🌐 CORS controls which frontend origins can communicate with the backend.

**Important implementation note:** The current user model restricts email validation to `@gmail.com` addresses (`backend/models/User.js`).

Anonymous reporting and incident tracking should also be protected against unauthorized identity disclosure and reference-ID enumeration.

---

## 📌 Project Information

| Attribute | Details |
|---|---|
| Project Name | Sentra |
| Project Type | Full-Stack Web Application |
| Domain | Educational Institution Safety |
| Architecture | MERN Stack |
| Database | MongoDB |
| Document Reference | EDU-WB-2026-078-SRS-v1.2 |
| Deployment | Vercel |

### 🎯 Project Objective

To establish a secure, transparent, and accessible incident reporting ecosystem for educational institutions, empowering students and staff to report concerns while enabling administrators to respond effectively.

---

## 📄 License

This project was developed for academic and internal institutional delivery.

---

<div align="center">

### 🛡️ Sentra — Safer Campuses, Stronger Communities.

**Report Responsibly. Respond Effectively. Build Trust.**

</div>
