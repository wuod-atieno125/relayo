# Relayo Server

The **Relayo Server** is the backend application for Relayo, a real-time chat platform. It provides the REST API, application rules, authentication and authorization, database access, and real-time communication services consumed by the frontend.

The server uses **Node.js**, **Express**, **PostgreSQL**, **Prisma**, and **Socket.IO**.

> **Initial release:** Phase 1 — authenticated one-to-one messaging.

## Contents

- [Responsibilities](#responsibilities)
- [Phase 1 scope](#phase-1-scope)
- [Technology](#technology)
- [Architecture](#architecture)
- [Directory structure](#directory-structure)
- [Folder responsibilities](#folder-responsibilities)
- [Feature module design](#feature-module-design)
- [HTTP request lifecycle](#http-request-lifecycle)
- [Real-time communication](#real-time-communication)
- [Database and Prisma](#database-and-prisma)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [API and security guidelines](#api-and-security-guidelines)
- [Development workflow](#development-workflow)
- [Testing](#testing)
- [Troubleshooting](#troubleshooting)

## Responsibilities

The server is responsible for:

- Registering and authenticating users.
- Enforcing authentication and authorization.
- Validating and processing client requests.
- Applying conversation and messaging business rules.
- Ensuring users can access only conversations in which they are participants.
- Persisting users, conversations, and messages in PostgreSQL.
- Retrieving conversation and message history.
- Managing authenticated Socket.IO connections.
- Validating real-time events and authorizing message operations.
- Returning consistent API responses and errors.

The backend is the authority for identity, permissions, validation, and persisted application state. It must never rely on the frontend to enforce security-sensitive rules.

## Phase 1 scope

### Included

- User registration and authentication.
- HTTP authentication and authorization middleware.
- User retrieval/discovery required to start a direct conversation.
- Creation and retrieval of one-to-one conversations.
- Conversation membership and access checks.
- Message creation and retrieval.
- Authenticated Socket.IO connections.
- Real-time message delivery to authorised participants.
- Persistent message and conversation storage.
- Input validation, error handling, and automated tests.

### Excluded

Group conversations, online/offline presence, typing indicators, delivery/read receipts, reactions, editing/deletion, voice/video calling, media uploads, and push notifications are reserved for later phases. Do not implement them without an explicit scope decision.

## Technology

| Technology | Responsibility |
|---|---|
| Node.js | Server-side JavaScript runtime |
| Express | HTTP framework and REST API |
| PostgreSQL | Relational data storage |
| Prisma | Data model, migrations, and database queries |
| Socket.IO | Real-time server and event transport |
| Validation library | Request and event payload validation |
| Authentication/password libraries | Credential verification and session/token handling |
| Test tooling | Automated unit and integration tests |

The installed packages and versions are defined in this folder's `package.json` and lockfile.

## Architecture

The backend uses a **feature-based modular architecture**. Each business feature owns its routes, controllers, services, validation, data-access code where useful, and feature-specific tests. Shared infrastructure is kept in dedicated directories.

```text
React Client
    |
    +------ REST / HTTP -----------+
    |                              |
    +------ Socket.IO --------------+
                                   |
                         Node.js HTTP Server
                                   |
                 +-----------------+-----------------+
                 |                                   |
           Express Application                  Socket.IO
                 |                           Auth + event handlers
           Middleware                              |
                 |                                 |
             API Routes                             |
                 |                                 |
          Feature Controllers                      |
                 |                                 |
          Feature Services <-----------------------+
                 |
              Prisma
                 |
             PostgreSQL
```

Principles:

1. Keep business logic inside the owning feature.
2. Keep controllers focused on HTTP concerns.
3. Put application rules in services.
4. Centralise configuration, middleware, error handling, and socket setup.
5. Enforce authorization on every protected resource operation.
6. Persist data before reporting a message as successfully sent.
7. Use database constraints to protect important integrity rules.
8. Structure modules so they can be tested independently where practical.

## Directory structure

This is the intended organisation, not a claim that every file already exists. Add files as their responsibilities are implemented. Do not create empty placeholder modules or unnecessary layers.

```text
server/
├── prisma/
│   ├── schema.prisma               # Database models and Prisma configuration
│   ├── migrations/                 # Version-controlled schema migrations
│   └── seed.js                     # Optional development/test seed entry point
│
├── src/
│   ├── config/
│   │   ├── env.js                  # Environment loading and validation
│   │   ├── database.js             # Prisma client initialization
│   │   ├── cors.js                 # Allowed-origin configuration
│   │   └── socket.js               # Socket.IO options, if separated
│   │
│   ├── middleware/
│   │   ├── authenticate.js         # HTTP authentication
│   │   ├── authorize.js            # Role/permission checks, if required
│   │   ├── validate.js              # Shared request validation middleware
│   │   ├── notFound.js             # Unknown-route handling
│   │   └── errorHandler.js         # Central error handling
│   │
│   ├── modules/
│   │   ├── auth/
│   │   │   ├── auth.routes.js
│   │   │   ├── auth.controller.js
│   │   │   ├── auth.service.js
│   │   │   ├── auth.validation.js
│   │   │   └── auth.test.js
│   │   │
│   │   ├── users/
│   │   │   ├── users.routes.js
│   │   │   ├── users.controller.js
│   │   │   ├── users.service.js
│   │   │   ├── users.validation.js
│   │   │   └── users.test.js
│   │   │
│   │   ├── conversations/
│   │   │   ├── conversations.routes.js
│   │   │   ├── conversations.controller.js
│   │   │   ├── conversations.service.js
│   │   │   ├── conversations.validation.js
│   │   │   └── conversations.test.js
│   │   │
│   │   └── messages/
│   │       ├── messages.routes.js
│   │       ├── messages.controller.js
│   │       ├── messages.service.js
│   │       ├── messages.validation.js
│   │       └── messages.test.js
│   │
│   ├── sockets/
│   │   ├── index.js                # Socket.IO initialization and registration
│   │   ├── socketAuth.js           # Socket authentication middleware
│   │   ├── socketHandlers.js       # Connection lifecycle and handler registration
│   │   └── events/
│   │       └── message.events.js   # Message event handlers
│   │
│   ├── utils/
│   │   ├── ApiError.js             # Consistent application error representation
│   │   ├── asyncHandler.js         # Async route wrapper, if needed
│   │   └── response.js             # Shared response helpers, if adopted
│   │
│   ├── app.js                      # Express app, middleware and route mounting
│   └── server.js                   # HTTP server and Socket.IO startup
│
├── tests/
│   ├── setup/                      # Test database and shared test setup
│   ├── integration/                # API and cross-module integration tests
│   └── helpers/                    # Factories and reusable test helpers
│
├── package.json                    # Server dependencies and scripts
├── package-lock.json               # Lockfile, if maintained in this folder
├── .env.example                    # Safe environment variable template
└── README.md                       # This document
```

Test-file placement is a project convention to settle consistently: focused tests may live beside a feature or in that feature's own `tests/` directory; cross-feature tests belong in the root `tests/` directory.

## Folder responsibilities

### `prisma/` — database assets

- `schema.prisma`: Defines models, fields, relations, indexes, constraints, and Prisma configuration.
- `migrations/`: Stores ordered database schema changes generated and managed through Prisma Migrate.
- `seed.js`: Optional entry point for controlled local development or test data.

Schema changes should be represented by reviewed migrations. Do not rely on undocumented manual production database changes.

### `src/config/` — configuration

- `env.js`: Loads and validates environment variables at startup. Fail fast when required configuration is missing or invalid.
- `database.js`: Creates and exports the Prisma client/database access instance using the project's chosen Prisma setup.
- `cors.js`: Defines permitted frontend origins and credential policy.
- `socket.js`: Holds Socket.IO options if kept separate from socket initialization.

Configuration must come from environment variables or safe defaults, not hardcoded machine-specific values.

### `src/middleware/` — HTTP middleware

- `authenticate.js`: Verifies request credentials and attaches a trusted user identity to the request.
- `authorize.js`: Enforces role- or permission-based access where required.
- `validate.js`: Runs shared validation logic and rejects invalid input before controller/service execution.
- `notFound.js`: Handles unmatched routes.
- `errorHandler.js`: Converts known and unexpected errors into consistent, safe HTTP responses.

Keep middleware reusable. A rule specific to creating a conversation or sending a message belongs in that feature's service.

### `src/modules/` — business features

Each directory represents a business capability and owns the implementation for that capability.

Typical module responsibilities:

| File | Responsibility |
|---|---|
| `*.routes.js` | Declares endpoint paths, methods, middleware, and controller mapping |
| `*.controller.js` | Handles HTTP request/response concerns |
| `*.service.js` | Implements business rules and coordinates data operations |
| `*.validation.js` | Defines request parameter, query, and body schemas |
| `*.test.js` | Verifies feature behaviour, if this test convention is used |

A module does not need every file. Add a repository/data-access layer only when it provides useful separation; do not create layers mechanically.

#### `auth/` — authentication

Owns registration, login, logout, and authentication-specific workflows.

Responsibilities:

- Validate registration and login data.
- Hash passwords with an appropriate password-hashing algorithm.
- Verify credentials.
- Issue, refresh, or invalidate credentials according to the selected session/token design.
- Return safe user information.
- Prevent credentials and sensitive account fields from being returned or logged.

Authentication does not automatically authorize access to every resource.

#### `users/` — user retrieval and discovery

Owns user information required by the initial messaging workflow.

Responsibilities:

- Retrieve permitted basic profile information.
- Search or list users where discovery is supported.
- Validate user identifiers.
- Exclude private account fields from responses.
- Apply user visibility and access rules.

Never expose password hashes, tokens, or private account data through user responses.

#### `conversations/` — direct conversations

Owns direct conversation creation, retrieval, and membership rules.

Responsibilities:

- Create or find a direct conversation between eligible users.
- Retrieve the authenticated user's conversation list.
- Retrieve a conversation by identifier.
- Verify that the requesting user is a participant.
- Return conversation metadata required by the client.

If the product requires only one direct conversation per user pair, enforce duplicate prevention in application logic and suitable database constraints. Phase 1 supports direct conversations only.

#### `messages/` — message operations

Owns message creation, retrieval, and messaging rules.

Responsibilities:

- Validate message content and conversation identifiers.
- Confirm the sender belongs to the target conversation.
- Persist messages.
- Retrieve bounded or paginated message history.
- Return the message representation expected by the client.
- Coordinate with the socket layer for real-time delivery.

Message authorization and persistence belong to the message feature/service, not exclusively in a socket event handler.

### `src/sockets/` — real-time infrastructure

- `index.js`: Creates/configures the Socket.IO server and registers middleware and handlers.
- `socketAuth.js`: Authenticates incoming socket connections using the agreed credential mechanism.
- `socketHandlers.js`: Manages connection/disconnection lifecycle and registers event handlers.
- `events/`: Groups event handlers by domain, such as message events.

The socket layer owns transport and event coordination. It should delegate business operations to feature services instead of duplicating message persistence or conversation membership rules.

### `src/utils/` — shared utilities

- `ApiError.js`: Represents known application errors with appropriate status codes and safe messages.
- `asyncHandler.js`: Wraps asynchronous Express handlers if required by the selected Express/error-handling approach.
- `response.js`: Provides shared response helpers only if the project adopts a consistent response format.

Do not put feature-specific business logic here.

### `src/app.js` — Express application setup

Configures and exports the Express application without starting the network listener.

Typical responsibilities:

- Register security, parsing, and CORS middleware.
- Mount versioned API routes.
- Register not-found handling.
- Register the central error handler.
- Export the configured app for server startup and tests.

Keeping application construction separate from server startup makes the app easier to test.

### `src/server.js` — server startup

Creates the HTTP server, attaches Socket.IO, and starts listening on the configured port. It should also coordinate graceful shutdown, including closing HTTP, socket, and database resources as appropriate.

Do not put feature business logic here.

### `tests/` — cross-feature tests

- `setup/`: Test database lifecycle, environment configuration, and shared setup.
- `integration/`: API and cross-module integration tests.
- `helpers/`: Reusable test factories, fixtures, and authentication helpers.

Keep focused tests close to their feature if that is the team's chosen convention. Use one consistent approach.

## Feature module design

A typical HTTP request should pass through these layers:

```text
HTTP request
    |
    v
Route
    |
    +--> Authentication middleware
    |
    +--> Validation middleware
    |
    v
Controller
    |
    v
Service
    |
    v
Prisma / database
    |
    v
HTTP response
```

Layer boundaries:

**Routes**
- Declare endpoint paths and methods.
- Apply authentication, authorization, and validation middleware.
- Map requests to controllers.
- Do not contain database queries or business rules.

**Controllers**
- Read validated request data and trusted authenticated identity.
- Call the appropriate service.
- Translate results into HTTP responses.
- Avoid complex business logic.

**Services**
- Enforce feature rules and resource permissions.
- Coordinate database operations.
- Use transactions when multiple changes must succeed or fail together.
- Return results or throw known application errors.

**Validation**
- Define acceptable input shapes and constraints.
- Validate route parameters, query strings, and request bodies.
- Reject invalid input before service execution.
- Do not substitute for authorization or database constraints.

**Data access**
Prisma queries may live in services for a small feature. If query logic becomes complex or repeated, introduce a repository/data-access layer inside the owning feature.

## HTTP request lifecycle

1. The client sends a request to a versioned API route.
2. Express applies global middleware.
3. The route applies authentication and required authorization.
4. Validation checks parameters, query values, and request body.
5. The controller invokes the feature service.
6. The service enforces business rules and accesses PostgreSQL through Prisma.
7. The controller returns the appropriate status and response body.
8. Errors are passed to the central error handler.

Every resource access must be checked against the authenticated user's permissions. Never rely only on a resource identifier supplied by the client.

## Real-time communication

Socket.IO provides the real-time transport for Phase 1 messaging.

### Connection and message lifecycle

1. The client connects using the agreed authentication mechanism.
2. Socket middleware validates the credentials.
3. The server associates the socket with a trusted authenticated user identity.
4. Approved event handlers are registered.
5. The client requests an operation, such as sending a message.
6. The server validates the event payload and verifies conversation membership.
7. The message service applies business rules and persists the message.
8. The server emits the persisted message to authorised participants.
9. The client updates its interface from the server event.

### Event contract documentation

For each event, document:

- Event name and direction.
- Required payload fields and types.
- Authentication requirements.
- Authorization rules.
- Success acknowledgement format.
- Error acknowledgement format.
- Whether the event changes persistent data.

Exact event names and payload shapes must be agreed with the frontend and documented in the project's API/realtime documentation.

### Real-time security and reliability

- Never trust a user ID in an event payload as sender identity.
- Derive sender identity from the authenticated socket.
- Verify conversation membership for every protected operation.
- Persist messages before broadcasting success.
- Never broadcast private messages to unauthorised sockets.
- Validate event payloads as carefully as HTTP request bodies.
- Handle reconnects and duplicate submissions deliberately.
- Clean up listeners and resources appropriately.

Presence, typing indicators, delivery receipts, and read receipts are outside Phase 1.

## Database and Prisma

PostgreSQL is the persistent data store. Prisma provides the schema, migration workflow, and query interface.

The initial model is expected to represent at least:

- Users.
- Direct conversations.
- Conversation participants or an equivalent membership relationship.
- Messages.

The final model, field names, relations, indexes, constraints, and deletion behaviour must be defined in `prisma/schema.prisma` and the database design documentation. This README does not prescribe unapproved schema details.

### Migration workflow

1. Update the Prisma schema for the intended change.
2. Review relationship and constraint implications.
3. Generate a migration using the project's development migration command.
4. Inspect the generated SQL.
5. Apply the migration to the local development database.
6. Run relevant tests.
7. Commit the schema and migration together.

Do not edit an already-applied migration to rewrite database history. Create a new migration instead.

### Database safety

- Use separate development and test databases.
- Never run destructive reset commands against production.
- Do not commit database credentials.
- Use controlled seed data for local development.
- Use transactions for operations that must be atomic.
- Enforce important integrity rules at database level where possible.

## Getting started

### Prerequisites

- A supported Node.js LTS version.
- npm.
- PostgreSQL.
- Git.

### Install dependencies

If npm workspaces manage dependencies from the repository root:

```bash
npm install
```

Otherwise:

```bash
cd server
npm install
```

### Configure environment

Create a local environment file from the committed template:

```bash
cp .env.example .env
```

Set the PostgreSQL connection string, authentication configuration, allowed frontend origin, and other variables required by the server's environment validation.

### Prepare the database

Create a local PostgreSQL database and configure the connection URL. Run the Prisma commands defined by the server package scripts.

Common Prisma commands include:

```bash
npx prisma validate
npx prisma generate
npx prisma migrate dev
```

Use commands appropriate to the installed Prisma version and project configuration. Check `package.json` and Prisma configuration first.

### Start the server

Run the development script defined in `server/package.json`, commonly:

```bash
npm run dev
```

Confirm the actual script and configured port in the package configuration.

## Environment variables

The backend may require the following configuration categories. Exact names must match `src/config/env.js`, Prisma configuration, and the package setup.

| Configuration | Purpose |
|---|---|
| Runtime environment | Development, test, or production mode |
| Server port | HTTP server listening port |
| Database URL | PostgreSQL connection information |
| Authentication secret/keys | Credential signing and verification, if applicable |
| Frontend origin | Allowed browser origin for CORS |
| Socket configuration | Socket.IO origin and transport settings, if separate |
| Cookie settings | Secure, same-site, and domain settings if cookie authentication is used |

### Secret management

- Keep `.env` out of version control.
- Commit only `.env.example` with safe placeholders.
- Use strong, unique secrets outside local development.
- Never log passwords, tokens, cookie values, or database credentials.
- Use secure cookie and transport settings in production.
- Rotate exposed credentials immediately.

## API and security guidelines

### API design

- Use a consistent API version prefix, such as `/api/v1`, if adopted.
- Use HTTP methods according to resource operation semantics.
- Validate all user-controlled input.
- Use appropriate HTTP status codes and consistent response structures.
- Return useful but safe error messages.
- Document paths, authentication requirements, payloads, response examples, and error cases.
- Enforce authorization at the resource/service level, not only by hiding frontend controls.
- Bound list and message-history queries with pagination or sensible limits.
- Avoid exposing internal database fields unnecessarily.

The authoritative endpoint list and exact contracts belong in the project's `docs/api/` directory.

### Security

- Hash passwords using a suitable password-hashing algorithm; never store plaintext passwords.
- Authenticate HTTP and socket connections.
- Authorize access to every protected resource.
- Confirm conversation membership before reading or sending messages.
- Validate and constrain request and event payloads.
- Apply appropriate CORS, cookie, and security-header policies.
- Consider rate limiting for authentication and abuse-prone endpoints.
- Avoid leaking stack traces, secrets, or sensitive account data.
- Use HTTPS/WSS in deployed environments.
- Restrict database access and protect credentials.
- Keep dependencies updated and review security advisories.

## Development workflow

Recommended backend feature workflow:

1. Review the requirement and architecture decisions.
2. Identify the owning feature module.
3. Define or update the API/event contract.
4. Add validation rules.
5. Implement service logic and business rules.
6. Update schema and migrations if necessary.
7. Implement controller and route wiring.
8. Add authorization and error handling.
9. Add socket events only when real-time behaviour is required.
10. Write unit and integration tests.
11. Update API and developer documentation.
12. Run validation, tests, and code checks before opening a pull request.

Code organisation rules:

- Keep feature-specific code inside its module.
- Keep controllers focused on HTTP concerns.
- Keep business rules in services.
- Keep shared middleware generic.
- Keep socket transport separate from business logic.
- Use trusted authenticated identity from middleware.
- Avoid circular module dependencies and unnecessary abstractions.
- Do not silently swallow errors.
- Do not introduce later-phase features without an agreed scope change.
- Commit migrations, schema changes, and relevant tests together.

## Testing

### Unit tests

Test focused service rules and utilities, including:

- Registration validation and password handling.
- Conversation creation and duplicate-prevention rules.
- Conversation membership checks.
- Message content validation.
- Message ownership and persistence rules.

### Integration tests

Verify routes, middleware, services, and database behaviour:

- Registration and login.
- Protected endpoint access.
- User discovery restrictions.
- Direct conversation creation and retrieval.
- Attempts by non-participants to access a conversation.
- Message persistence and history retrieval.
- Invalid payloads and expected error responses.

### Real-time tests

Verify:

- Socket authentication and rejection of unauthenticated connections.
- Message event validation.
- Conversation membership enforcement.
- Persistence before successful broadcast.
- Delivery to intended participants only.
- Connection/listener cleanup where relevant.

Use a dedicated test database and controlled fixtures/factories. Tests must not depend on production data or unexpectedly modify a developer's important local records.

## Database workflow

Common Prisma tasks:

| Task | Typical command |
|---|---|
| Validate schema | `npx prisma validate` |
| Generate client | `npx prisma generate` |
| Create/apply development migration | `npx prisma migrate dev` |
| Apply migrations in deployment | `npx prisma migrate deploy` |
| Inspect migration status | `npx prisma migrate status` |
| Open database browser | `npx prisma studio` |

These are standard Prisma commands. Confirm the installed version, project configuration, and package scripts before running them.

Use `migrate dev` for local development and the deployment migration workflow for controlled environments. Do not use schema-push workflows as a replacement for reviewed migrations in a shared or production database.

## Troubleshooting

| Problem | Checks |
|---|---|
| Server does not start | Environment validation, port conflicts, package scripts, Node version |
| Database connection fails | PostgreSQL status, database existence, connection URL |
| Prisma client errors | Schema validation, client generation, migration status |
| Migration fails | Generated SQL, database state, migration history |
| Browser requests are blocked | CORS origins, credentials configuration, cookie policy |
| Authentication fails | Credential verification, secret configuration, expiry, cookie/token transport |
| Socket connection is rejected | Socket authentication, origins, credential handshake |
| Messages are not delivered | Event names, payload validation, membership, persistence, recipient targeting |
| Tests fail unexpectedly | Test environment variables, test database, fixtures, cleanup |

For frontend setup, see `../client/README.md`. For overall project scope and architecture, see the repository root `README.md` and documentation under `docs/`.

---

**Relayo — Conversations without boundaries.**
