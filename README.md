# Relayo

**Conversations without boundaries.**

Relayo is a real-time chat application built to make direct
communication simple, responsive, and reliable. The project is being
developed in phases, beginning with a focused one-to-one messaging
experience and leaving room for the platform to grow.

> **Project status:** In development\
> **Initial release:** Phase 1 --- one-to-one real-time messaging

------------------------------------------------------------------------

## Table of Contents

-   [Project Overview](#project-overview)
-   [Project Goals](#project-goals)
-   [Phase 1 Scope](#phase-1-scope)
-   [Future Scope](#future-scope)
-   [Technology Stack](#technology-stack)
-   [System Architecture](#system-architecture)
-   [Repository Structure](#repository-structure)
-   [Application Modules](#application-modules)
-   [Getting Started](#getting-started)
-   [Environment Configuration](#environment-configuration)
-   [Development Guidelines](#development-guidelines)
-   [Testing Strategy](#testing-strategy)
-   [Documentation](#documentation)
-   [Git and Collaboration Workflow](#git-and-collaboration-workflow)
-   [Contributing](#contributing)
-   [License](#license)

------------------------------------------------------------------------

## Project Overview

Relayo is a web-based real-time communication application. It allows
registered users to communicate through private, one-to-one
conversations, with messages delivered in real time.

The application uses a React frontend, a Node.js and Express backend,
PostgreSQL for persistent data, Prisma as the ORM, and Socket.IO for
real-time communication.

Relayo is intentionally being built incrementally. The first release
prioritises a dependable core messaging workflow before additional
social and communication features are introduced.

## Project Goals

-   Deliver a straightforward and responsive one-to-one messaging
    experience.
-   Provide real-time message exchange between authenticated users.
-   Keep user, conversation, and message data persistently stored.
-   Separate application responsibilities through a feature-based
    modular architecture.
-   Maintain clear boundaries between the frontend, backend, database,
    and real-time communication layer.
-   Build a maintainable foundation that can support future
    functionality without prematurely expanding the first release.

## Phase 1 Scope

Phase 1 is deliberately limited to the essential one-to-one chat
workflow.

### Included

-   User registration and authentication.
-   Authenticated access to the application.
-   User discovery or selection for starting a direct conversation.
-   Creation and retrieval of one-to-one conversations.
-   Sending and receiving messages in real time.
-   Loading conversation history from persistent storage.
-   Basic account and profile information needed by the messaging
    workflow.
-   Appropriate validation and error handling.

### Excluded from Phase 1

The following features are reserved for later phases and are not part of
the initial release:

-   Group conversations and group administration.
-   Online/offline presence indicators.
-   Typing indicators.
-   Message delivery and read receipts.
-   Message reactions, editing, and deletion.
-   Voice and video calls.
-   File and media sharing.
-   Push notifications and other advanced messaging features.

These exclusions keep the initial implementation focused. They are not
commitments to deliver every feature in a particular future release;
their priority and design will be assessed as the project evolves.

## Future Scope

After the initial release is implemented, tested, and deployed, Relayo
may be extended with capabilities such as:

-   Group conversations.
-   Online/offline presence.
-   Typing indicators.
-   Message delivery and read receipts.
-   Richer message interactions.
-   Media and file sharing.
-   Notifications.
-   Additional account and privacy controls.

Future features should be introduced through planned phases, with
requirements and architecture reviewed before implementation.

## Technology Stack

  Layer               Technology       Responsibility
  ------------------- ---------------- ----------------------------------------------
  Frontend            React            User interface and client-side application
  Frontend tooling    Vite             Development server and production build
  Backend runtime     Node.js          Server-side JavaScript runtime
  Backend framework   Express          HTTP API and request handling
  Database            PostgreSQL       Persistent relational data storage
  ORM                 Prisma           Database schema, migrations, and data access
  Real-time layer     Socket.IO        Bidirectional real-time communication
  API style           REST             Standard client-server operations
  Version control     Git and GitHub   Source control and collaboration

The exact package versions and environment-specific configuration should
be maintained in the relevant package manifests and environment files.

## System Architecture

Relayo follows a client-server architecture with a dedicated real-time
communication layer.

``` text
                 ┌─────────────────────────┐
                 │       User / Browser    │
                 └────────────┬────────────┘
                              │
                              ▼
                 ┌─────────────────────────┐
                 │     React Frontend      │
                 │       (Vite)            │
                 └────────────┬────────────┘
                              │
                   HTTP / REST│   Socket.IO
                              │
               ┌──────────────┴──────────────┐
               ▼                             ▼
    ┌──────────────────────┐     ┌──────────────────────┐
    │   Express REST API   │     │  Socket.IO Server    │
    │ Authentication,     │     │ Authenticated real-  │
    │ users, conversations│     │ time events          │
    │ and messages        │     │                      │
    └──────────┬───────────┘     └──────────┬───────────┘
               │                            │
               └──────────────┬─────────────┘
                              ▼
                 ┌─────────────────────────┐
                 │     Prisma ORM          │
                 └────────────┬────────────┘
                              ▼
                 ┌─────────────────────────┐
                 │      PostgreSQL         │
                 │ Persistent application  │
                 │ data                    │
                 └─────────────────────────┘
```

### Architectural responsibilities

-   **React client:** Renders the interface, manages client-side state,
    and communicates with the backend.
-   **Express API:** Handles HTTP requests, authentication and
    authorization checks, validation, and application operations.
-   **Socket.IO:** Manages authenticated real-time connections and
    message events. It complements the REST API rather than replacing
    it.
-   **Prisma:** Provides the application's structured database access
    and migration workflow.
-   **PostgreSQL:** Stores durable application data, including users,
    conversations, and messages.

The backend is organised by feature. Each feature owns its related
application logic, while shared infrastructure remains in dedicated
shared directories.

## Repository Structure

Relayo uses a **feature-based modular architecture**. Code is grouped
according to the responsibility it serves, rather than placing all files
of the same technical type into large, unrelated global folders.

The repository is organised as follows:

``` text
relayo/
│
├── client/                         # React frontend application
│   ├── public/                     # Static assets served as-is
│   ├── src/
│   │   ├── app/
│   │   │   ├── App.jsx             # Root application component
│   │   │   ├── routes.jsx          # Application route definitions
│   │   │   └── providers.jsx       # Global context and providers
│   │   │
│   │   ├── features/
│   │   │   ├── auth/               # Registration, login, authentication UI and logic
│   │   │   ├── users/              # User discovery and user-related functionality
│   │   │   ├── conversations/      # Direct conversation interface and logic
│   │   │   ├── messages/            # Message composition, display and message operations
│   │   │   └── account/            # User account and profile functionality
│   │   │
│   │   ├── components/
│   │   │   ├── ui/                 # Reusable low-level UI components
│   │   │   ├── layout/             # Application layout components
│   │   │   └── common/             # Shared components used across features
│   │   │
│   │   ├── hooks/
│   │   │   ├── useDebounce.js      # Reusable debounce hook
│   │   │   └── useClickOutside.js  # Reusable outside-click hook
│   │   │
│   │   ├── lib/
│   │   │   ├── axios.js            # Configured HTTP client
│   │   │   └── socket.js           # Socket.IO client configuration
│   │   │
│   │   ├── context/
│   │   │   └── AuthContext.jsx     # Shared authentication state
│   │   │
│   │   ├── utils/
│   │   │   ├── formatDate.js       # Shared date formatting helpers
│   │   │   └── formatError.js      # Shared error formatting helpers
│   │   │
│   │   ├── styles/
│   │   │   ├── index.css           # Global styles
│   │   │   └── variables.css       # Design tokens and CSS variables
│   │   │
│   │   └── main.jsx                # Frontend entry point
│   │
│   ├── index.html                  # Vite HTML entry
│   ├── package.json                # Frontend dependencies and scripts
│   ├── vite.config.js              # Vite configuration
│   └── .env.example                # Frontend environment variable template
│
├── server/                         # Node.js / Express backend
│   ├── prisma/
│   │   └── schema.prisma           # Database schema and Prisma configuration
│   │
│   ├── src/
│   │   ├── config/                 # Environment and infrastructure configuration
│   │   ├── middleware/             # Authentication, authorization and request middleware
│   │   │
│   │   ├── modules/
│   │   │   ├── auth/               # Authentication feature
│   │   │   ├── users/              # User feature
│   │   │   ├── conversations/      # Conversation feature
│   │   │   └── messages/           # Message feature
│   │   │
│   │   ├── sockets/                # Socket.IO setup, authentication and event handlers
│   │   ├── utils/                  # Backend-wide utility functions
│   │   ├── app.js                  # Express app configuration and middleware mounting
│   │   └── server.js               # HTTP server and Socket.IO startup
│   │
│   └── tests/                      # Backend automated tests
│
├── docs/                           # Project documentation
│   ├── requirements/               # Project proposal, scope and requirements
│   ├── architecture/               # Architecture and design documentation
│   ├── development/                # Developer and implementation guides
│   └── api/                        # API documentation
│
├── .github/                        # GitHub collaboration and automation configuration
│
├── .gitignore                      # Files and directories excluded from Git
├── package.json                    # Root scripts and workspace configuration
├── package-lock.json               # Root dependency lockfile
├── README.md                       # Public repository overview and guide
└── LICENSE                         # Project license
```

### How the modular structure works

**Frontend feature modules**

Each directory under `client/src/features/` owns the interface and
client-side behaviour for that feature. As a feature grows, its pages,
components, hooks, API functions, and validation schemas should be kept
inside that feature instead of being scattered across unrelated
directories.

The `components/`, `hooks/`, `lib/`, `context/`, `utils/`, and `styles/`
directories are for genuinely shared frontend concerns.

**Backend feature modules**

Each directory under `server/src/modules/` represents a backend business
feature. A module should keep its related routes, controllers, services,
validation, repositories where needed, and feature-specific tests
together.

-   **Routes:** Define the HTTP endpoints for the feature.
-   **Controllers:** Handle request and response concerns.
-   **Services:** Implement application and business logic.
-   **Validation:** Define and enforce input rules.
-   **Repositories:** Encapsulate data-access logic when that separation
    is useful.
-   **Tests:** Verify the feature's behaviour.

Not every module needs every file. Add a file when the feature requires
that responsibility; avoid creating empty or unnecessary layers.

**Shared backend infrastructure**

-   `config/` contains configuration shared across backend features.
-   `middleware/` contains reusable request-processing middleware.
-   `sockets/` owns Socket.IO connection handling and real-time event
    infrastructure.
-   `utils/` contains backend-wide helpers.
-   `prisma/` is the central location for the database schema and
    Prisma-managed database assets.
-   `app.js` configures the Express application; `server.js` starts the
    HTTP server and real-time layer.

**Documentation**

Documentation is grouped by purpose so that requirements, architecture
decisions, developer instructions, and API references remain easy to
locate and maintain.

## Getting Started

### Prerequisites

Install the following before setting up the project:

-   Node.js (use a currently supported LTS release).
-   npm.
-   PostgreSQL.
-   Git.

### 1. Clone the repository

``` bash
git clone <repository-url>
cd relayo
```

Replace `<repository-url>` with the actual GitHub repository URL.

### 2. Install dependencies

Install the root dependencies and the dependencies for the client and
server according to the workspace configuration in the repository's
package manifests.

``` bash
npm install
```

If the project is not configured to install both applications from the
root, install dependencies separately in `client/` and `server/` using
their respective package manifests.

### 3. Configure environment variables

Create local environment files using the committed example files as
templates. Do not commit real secrets or local credentials.

At minimum, the backend will need configuration for its database
connection and authentication secrets. The frontend will need the
configured backend API URL and any client-side settings required by the
implementation.

See the environment configuration section below and the relevant
`.env.example` files for the variables actually defined by the project.

### 4. Configure the database

Create a PostgreSQL database for local development, configure the
backend database connection, and apply the Prisma migrations.

Use the Prisma commands and scripts defined by the server package
configuration. Do not use production credentials or production data for
local development.

### 5. Run the applications

Use the development scripts defined in the root, client, and server
package manifests. The frontend and backend may run as separate
development processes.

> **Setup note:** Exact script names, environment variable names, ports,
> and migration commands should be documented here once the repository's
> package manifests and environment templates are finalised. Do not
> assume a command exists until it is defined in the project.

## Environment Configuration

Environment variables are used to keep machine-specific configuration
and secrets outside source code.

Typical configuration categories include:

  Application   Configuration purpose
  ------------- ------------------------------------------------
  Server        Runtime environment and server port
  Server        PostgreSQL connection string
  Server        Authentication and token secrets
  Server        Frontend origin / CORS configuration
  Client        Backend API base URL
  Client        Socket.IO server URL, if configured separately

The actual variable names must match the project's environment
validation and configuration files.

-   Keep `.env` files local and out of version control.
-   Commit `.env.example` files containing variable names and safe
    placeholder values only.
-   Never commit passwords, private keys, tokens, or production
    connection strings.
-   Rotate any secret that is accidentally exposed.

## Development Guidelines

To keep the codebase consistent as it grows:

1.  **Respect feature ownership.** Place feature-specific code inside
    its corresponding module.
2.  **Keep shared code genuinely shared.** Do not move feature-specific
    logic into global utility directories.
3.  **Separate responsibilities.** Keep HTTP request handling, business
    logic, validation, and data access appropriately separated.
4.  **Keep real-time logic organised.** Socket connection management and
    event handling belong in the backend socket layer; message business
    rules should remain in the relevant feature module.
5.  **Validate external input.** Validate request payloads and enforce
    authentication and authorization on protected operations.
6.  **Persist durable data.** Store messages and conversation data in
    PostgreSQL rather than relying on client or socket memory.
7.  **Handle failures deliberately.** Provide consistent error handling
    and avoid leaking internal details or secrets.
8.  **Test feature behaviour.** Add or update tests when changing a
    feature.
9.  **Document meaningful changes.** Keep API references and
    architecture documentation aligned with implementation.
10. **Avoid premature scope expansion.** Complete and verify the Phase 1
    workflow before introducing later-phase features.

## Testing Strategy

Testing should be introduced alongside implementation, not postponed
until the end.

The project should cover:

-   **Unit tests:** Validate focused functions and business rules.
-   **Integration tests:** Verify interactions between routes, services,
    persistence, and other backend components.
-   **API tests:** Verify endpoint behaviour, validation,
    authentication, authorization, and error responses.
-   **Real-time tests:** Verify authenticated socket connections and
    message event behaviour.
-   **Frontend tests:** Verify important components, user interactions,
    and feature workflows.
-   **End-to-end tests:** Verify the complete user journey when the
    application is ready for that level of testing.

Tests should use a dedicated test configuration and database. They must
not modify production data.

## Documentation

The `docs/` directory is the source of truth for detailed project
documentation.

  -----------------------------------------------------------------------
  Directory                           Contents
  ----------------------------------- -----------------------------------
  `docs/requirements/`                Proposal, problem statement,
                                      objectives, scope, and software
                                      requirements

  `docs/architecture/`                System architecture, component
                                      responsibilities, and design
                                      decisions

  `docs/development/`                 Folder structure, coding
                                      conventions, setup instructions,
                                      and implementation guidance

  `docs/api/`                         API endpoints, request and response
                                      formats, authentication
                                      requirements, and error behaviour
  -----------------------------------------------------------------------

Update relevant documentation when a change affects requirements,
architecture, developer workflows, or API behaviour.

## Git and Collaboration Workflow

Relayo is maintained using Git and GitHub.

Recommended collaboration practices:

-   Keep the shared integration branch stable.
-   Create a dedicated branch for each feature, fix, or documentation
    task.
-   Use descriptive branch names, such as `feature/authentication` or
    `docs/readme`.
-   Make focused commits with clear messages.
-   Pull or rebase from the integration branch before opening a pull
    request, following the team's agreed workflow.
-   Open pull requests for review and integration.
-   Resolve review feedback and verify tests before merging.
-   Do not commit generated dependencies, local environment files, build
    output, or secrets.

Branch protection, required reviews, and automated checks should be
configured through `.github/` and the repository settings as the team
workflow matures.

## Contributing

Contributions should follow the agreed project scope and architecture.

Before submitting a change:

1.  Check the existing requirements and implementation documentation.
2.  Confirm which feature module owns the change.
3.  Keep the change focused and consistent with existing conventions.
4.  Add or update relevant tests.
5.  Update documentation when necessary.
6.  Open a pull request with a clear description of the change and how
    it was verified.

Do not introduce a Phase 2 or later feature into the Phase 1 release
without an explicit scope decision.

## License

The project license will be defined in the root `LICENSE` file. Until
that file is added and populated, no specific open-source license should
be assumed.
