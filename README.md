cd ....# Real-Time Chat Application

A full-stack real-time messaging application built with **React, Node.js, Express, PostgreSQL, Prisma ORM, and Socket.IO**.

The project aims to provide a secure and responsive platform for users to communicate through private, one-to-one conversations. It is being developed incrementally, starting with essential messaging functionality and expanding into advanced communication features in future releases.

> **Development Status:** In Development  
> **Current Release:** Phase 1 — One-to-One Real-Time Messaging

---

## Overview

The Real-Time Chat Application is designed to enable users to register, authenticate, discover other users, create private conversations, and exchange messages instantly.

The application combines RESTful APIs for standard operations with Socket.IO for real-time communication, while PostgreSQL provides persistent data storage.

Development follows a modular, full-stack approach, where each feature is implemented, integrated, and tested before moving to the next.

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React, Vite, JavaScript |
| Styling | Tailwind CSS |
| Routing | React Router |
| HTTP Client | Axios |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| ORM | Prisma |
| Real-Time Communication | Socket.IO |
| Authentication | JWT, HTTP-only Cookies |
| Validation | Zod |
| Email Services | Nodemailer |
| Version Control | Git and GitHub |
| Testing | Vitest, React Testing Library, Node.js Test Runner, Supertest |

## Features and Scope

### Phase 1 — Initial Release

The first release focuses on building a functional one-to-one messaging application.

- [ ] User registration
- [ ] Email verification using OTP
- [ ] Secure user authentication
- [ ] User profile management
- [ ] User discovery and search
- [ ] Private one-to-one conversations
- [ ] Real-time message sending and receiving
- [ ] Persistent message history
- [ ] Basic account management
- [ ] Account deletion

### Future Development

The following features are reserved for subsequent development phases.

**Enhanced Messaging**
- Group conversations
- Message delivery and read receipts
- Typing indicators
- Message editing and reactions
- Message pinning

**User Presence and Notifications**
- Online/offline status
- Last-seen information
- Real-time notifications
- Browser push notifications
- Unread message counts

**Media Sharing**
- Image and document sharing
- Audio messages
- Video sharing
- Media previews

**Advanced Communication**
- Voice calls
- Video calls
- Screen sharing
- Call history

**Advanced Security and Scalability**
- End-to-end encryption
- Multi-factor authentication
- Multi-device synchronization
- Redis integration
- Distributed real-time infrastructure
- Advanced monitoring and performance optimization

---

## System Architecture

The application follows a modular, layered architecture.

```text
                  CLIENT
              React Application
                     |
          +----------+----------+
          |                     |
       REST API              Socket.IO
          |                     |
          +----------+----------+
                     |
                  SERVER
               Node.js / Express
                     |
          +----------+----------+
          |          |          |
        Routes    Services   Middleware
          |          |          |
          +----------+----------+
                     |
                  Prisma ORM
                     |
                 PostgreSQL
```

**REST API:** Handles registration, authentication, profiles, user discovery, conversations, and message history.

**Socket.IO:** Handles authenticated real-time communication and message delivery.

**PostgreSQL:** Stores users, verification records, conversations, and messages.

## Project Structure

```text
real-time-chat-app/
│
├── client/                 # React frontend
│   ├── public/
│   └── src/
│       ├── app/
│       ├── components/
│       ├── features/
│       ├── hooks/
│       ├── context/
│       ├── lib/
│       ├── utils/
│       └── styles/
│
├── server/                 # Node.js backend
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── migrations/
│   │
│   └── src/
│       ├── config/
│       ├── modules/
│       ├── middleware/
│       ├── sockets/
│       ├── services/
│       ├── utils/
│       ├── app.js
│       └── server.js
│
├── docs/                   # Project documentation
│
├── README.md
└── .gitignore
```

The structure may evolve as development progresses.

---

## Getting Started

### Prerequisites

Ensure the following are installed:

- [Node.js](https://nodejs.org/)
- [npm](https://www.npmjs.com/)
- [PostgreSQL](https://www.postgresql.org/)
- [Git](https://git-scm.com/)

### 1. Clone the Repository

```bash
git clone <repository-url>
cd real-time-chat-app
```

### 2. Install Dependencies

Frontend:

```bash
cd client
npm install
```

Backend:

```bash
cd ../server
npm install
```

### 3. Configure Environment Variables

Create environment files from the supplied examples.

Frontend:

```bash
cd client
cp .env.example .env
```

Backend:

```bash
cd ../server
cp .env.example .env
```

Configure the required values.

**Frontend `.env`:**

```env
VITE_API_URL=http://localhost:5000/api/v1
VITE_SOCKET_URL=http://localhost:5000
```

**Backend `.env`:**

```env
PORT=5000
NODE_ENV=development

DATABASE_URL="postgresql://postgres:password@localhost:5432/realtime_chat_db"

CLIENT_URL=http://localhost:5173

JWT_SECRET=your_secure_secret
JWT_EXPIRES_IN=1d

EMAIL_HOST=
EMAIL_PORT=
EMAIL_USER=
EMAIL_PASS=
EMAIL_FROM=

OTP_EXPIRY_MINUTES=10
```

Never commit environment files or expose sensitive credentials.

### 4. Set Up the Database

Create the PostgreSQL database:

```sql
CREATE DATABASE realtime_chat_db;
```

From the `server` directory, run:

```bash
npx prisma migrate dev
npx prisma generate
```

### 5. Start the Application

Start the backend:

```bash
cd server
npm run dev
```

In a separate terminal, start the frontend:

```bash
cd client
npm run dev
```

Open the application at:

```text
http://localhost:5173
```

> These commands assume the corresponding scripts have been configured in each `package.json`.

---

## Development Roadmap

| Phase | Development Area | Status |
|---|---|---|
| 1 | Registration and Email Verification | Planned |
| 2 | Authentication | Planned |
| 3 | User Profile | Planned |
| 4 | User Discovery | Planned |
| 5 | One-to-One Conversations | Planned |
| 6 | Real-Time Messaging | Planned |
| 7 | Message Management | Planned |
| 8 | Account Management | Planned |
| 9 | Integration and Testing | Planned |
| 10 | Deployment | Planned |

Progress will be updated as modules are completed and verified.

## Development Principles

The project follows these principles:

- **Modularity:** Features are organized into independent modules.
- **Scalability:** Architecture supports future functionality.
- **Security:** Authentication, authorization, and validation are considered throughout development.
- **Maintainability:** Code is organized for readability and future improvements.
- **Testing:** Features are tested before integration.
- **Documentation:** Technical documentation evolves alongside implementation.

## Documentation

Formal project documentation is maintained in the `docs/` directory.

Documents include:

- Project Proposal
- Software Requirements Specification (SRS)
- System Architecture
- Component Architecture
- Database Design
- Implementation Document

## Contributing

Contributions and suggestions are welcome.

For development contributions:

1. Fork the repository or create a feature branch.
2. Follow the established project structure.
3. Keep changes focused and modular.
4. Test changes before submitting.
5. Update relevant documentation.
6. Submit a pull request for review.

## License

A license has not yet been selected. All rights are reserved until a license is formally added to the repository.

---

**Project:** Real-Time Chat Application  
**Project Owner:** Haningtone Omondi  
**Primary Focus:** Full-Stack Web Development and Real-Time Communication

*Building a reliable messaging foundation, one module at a time.*
