# Relayo Client

The **Relayo Client** is the browser-based frontend for Relayo, a real-time chat application. It is built with React and Vite and provides the interface for registration, authentication, user discovery, direct conversations, and real-time messaging.

> **Initial release:** Phase 1 — one-to-one real-time messaging.

## Contents

- [Responsibilities](#responsibilities)
- [Phase 1 scope](#phase-1-scope)
- [Technology](#technology)
- [Architecture](#architecture)
- [Directory structure](#directory-structure)
- [Folder responsibilities](#folder-responsibilities)
- [Feature module conventions](#feature-module-conventions)
- [Backend integration](#backend-integration)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [Development guidelines](#development-guidelines)
- [Testing and production build](#testing-and-production-build)

## Responsibilities

The client is responsible for:

- Rendering the application interface and navigation.
- Collecting user input and providing client-side validation feedback.
- Managing interface state and shared authentication state.
- Communicating with the backend through REST API requests.
- Maintaining the Socket.IO client connection for real-time communication.
- Displaying users, conversations, and persisted message history.
- Sending messages and displaying incoming messages.
- Providing loading, empty, success, and error states.

The client is not the security authority. The backend must enforce identity, authorization, conversation membership, input validation, and data persistence.

## Phase 1 scope

### Included

- Registration and login interfaces.
- Authentication-aware navigation and protected pages.
- User discovery or selection to start a direct conversation.
- One-to-one conversation list and conversation view.
- Message history display.
- Message composition and sending.
- Real-time incoming message display.
- Basic account/profile information needed by the initial workflow.

### Excluded

Group chats, online/offline presence, typing indicators, delivery/read receipts, reactions, message editing/deletion, voice/video calls, file sharing, and push notifications are reserved for later phases. Do not implement them in Phase 1 unless the project scope is formally changed.

## Technology

| Technology | Responsibility |
|---|---|
| React | Component-based user interface |
| Vite | Development server and production bundling |
| JavaScript / JSX | Frontend implementation |
| React Router, if adopted | Client-side navigation |
| Axios or Fetch | HTTP requests |
| Socket.IO Client | Real-time connection and events |
| CSS | Styling and responsive layouts |

Installed dependencies and versions are defined by this folder's `package.json` and lockfile.

## Architecture

The client follows a **feature-based modular architecture**. Feature-specific code stays together; shared code is placed in shared directories only when multiple features genuinely use it.

```text
Browser
  |
  v
React application
  |
  +-- app (root component, routes, providers)
  |
  +-- features
  |    +-- auth
  |    +-- users
  |    +-- conversations
  |    +-- messages
  |    +-- account
  |
  +-- shared components, hooks, context and utilities
  |
  +-- HTTP client ----------> Express REST API
  |
  +-- Socket.IO client -----> Socket.IO server
```

Core principles:

1. Keep feature-specific UI, hooks, API functions, and validation inside the owning feature.
2. Keep shared components independent of a single feature's business rules.
3. Configure HTTP and Socket.IO clients centrally.
4. Keep components focused on rendering and interaction; move reusable logic into hooks or feature-level functions.
5. Treat backend responses as the source of truth for persisted data.
6. Complete and verify the Phase 1 workflow before expanding scope.

## Directory structure

This is the intended structure. It is an architectural guide, not a claim that every file already exists. Add files as their responsibilities are implemented; do not create empty placeholder folders.

```text
client/
├── public/
│   ├── favicon.svg                 # Browser tab icon
│   └── images/                     # Static assets served as-is
│
├── src/
│   ├── app/
│   │   ├── App.jsx                 # Root application component
│   │   ├── routes.jsx              # Route definitions
│   │   └── providers.jsx           # Composition of global providers
│   │
│   ├── features/
│   │   ├── auth/
│   │   │   ├── api/                # Registration, login and logout requests
│   │   │   ├── components/         # Login and registration components
│   │   │   ├── hooks/              # Authentication feature hooks
│   │   │   ├── pages/              # Login and registration screens
│   │   │   ├── schemas/            # Authentication form schemas
│   │   │   └── index.js            # Deliberate public exports
│   │   │
│   │   ├── users/
│   │   │   ├── api/                # User retrieval and search requests
│   │   │   ├── components/         # User list and user item components
│   │   │   ├── hooks/              # User feature hooks
│   │   │   ├── pages/              # User discovery screens, if needed
│   │   │   └── index.js
│   │   │
│   │   ├── conversations/
│   │   │   ├── api/                # Conversation REST operations
│   │   │   ├── components/         # Conversation list and panels
│   │   │   ├── hooks/              # Conversation-specific hooks
│   │   │   ├── pages/              # Conversation screen
│   │   │   └── index.js
│   │   │
│   │   ├── messages/
│   │   │   ├── api/                # Message history/HTTP operations, if needed
│   │   │   ├── components/         # Message list, item and composer
│   │   │   ├── hooks/              # Message and socket-event hooks
│   │   │   ├── schemas/            # Message input validation
│   │   │   └── index.js
│   │   │
│   │   └── account/
│   │       ├── api/                # Account and profile requests
│   │       ├── components/         # Account-specific components
│   │       ├── hooks/              # Account hooks
│   │       ├── pages/              # Account/profile screen
│   │       └── index.js
│   │
│   ├── components/
│   │   ├── ui/                     # Generic buttons, inputs, dialogs, etc.
│   │   ├── layout/                 # App shell, header, sidebar and page layout
│   │   └── common/                 # Reusable cross-feature components
│   │
│   ├── context/
│   │   └── AuthContext.jsx         # Shared authentication state, if context is used
│   │
│   ├── hooks/
│   │   ├── useDebounce.js          # Generic debounce hook
│   │   └── useClickOutside.js      # Generic outside-click hook
│   │
│   ├── lib/
│   │   ├── axios.js                # Configured HTTP client
│   │   └── socket.js               # Socket.IO client setup and lifecycle helpers
│   │
│   ├── utils/
│   │   ├── formatDate.js           # Shared date formatting
│   │   └── formatError.js          # Shared error formatting
│   │
│   ├── styles/
│   │   ├── index.css               # Global styles and resets
│   │   └── variables.css           # Design tokens and CSS variables
│   │
│   └── main.jsx                    # React entry point
│
├── index.html                      # Vite HTML document
├── package.json                    # Client dependencies and scripts
├── package-lock.json               # Lockfile, if maintained in this folder
├── vite.config.js                  # Vite configuration
├── .env.example                    # Safe environment variable template
└── README.md                       # This document
```

## Folder responsibilities

### `public/`

Contains static files served directly by the web server and copied into the production build. Use it for assets referenced by a stable URL. Assets imported by components can instead live alongside source code.

### `src/app/`

Contains application composition:

- `App.jsx`: root component that composes the application.
- `routes.jsx`: public and protected route definitions, connected to feature pages.
- `providers.jsx`: composition of global providers, such as authentication context.

Do not place complete feature implementations here.

### `src/features/`

This is the main home for business feature code. Each feature owns its relevant pages, components, hooks, API functions, and schemas.

| Feature | Responsibility |
|---|---|
| `auth/` | Registration, login, logout, authentication forms and related requests |
| `users/` | User retrieval, search, and selection for starting a conversation |
| `conversations/` | Direct conversation list, selection, creation flow, and conversation screen |
| `messages/` | Message history display, composer, message input rules, and real-time message handling |
| `account/` | Basic profile and account screens required by the initial release |

Typical subfolders:

- `api/`: feature-specific functions that call backend endpoints.
- `components/`: components used only by that feature.
- `hooks/`: React hooks specific to that feature.
- `pages/`: route-level screens.
- `schemas/`: form or input validation schemas.
- `index.js`: intentional public exports, where useful.

Create only the subfolders a feature needs. A small feature does not need every layer.

### `src/components/`

Contains reusable interface components shared by multiple features.

- `ui/`: low-level controls such as buttons, inputs, avatars, badges, dialogs, and loading indicators.
- `layout/`: structural components such as the application shell, navigation, header, sidebar, and page containers.
- `common/`: cross-feature components that are larger or more application-specific than basic UI primitives.

If a component is used by only one feature, keep it in that feature's `components/` directory.

### `src/context/`

Contains application-wide React context. `AuthContext.jsx` may expose the current authenticated user, authentication status, and authentication actions. Avoid putting all application state into one global context; use local or feature-level state when possible.

### `src/hooks/`

Contains generic hooks that are reusable across unrelated features. For example, `useDebounce` and `useClickOutside`. A hook that only makes sense for messages belongs in `features/messages/hooks/`.

### `src/lib/`

Contains configured external clients and integrations.

- `axios.js`: shared HTTP client, base URL, credentials policy, and common transport behaviour.
- `socket.js`: shared Socket.IO client configuration and connection lifecycle.

Components should not independently configure API base URLs or create duplicate socket clients.

### `src/utils/`

Contains small, generic helpers used by multiple features, such as date formatting or safe error-message formatting. Do not use it as a dumping ground for business logic.

### `src/styles/`

- `index.css`: global resets, base typography, and application-wide styles.
- `variables.css`: shared CSS variables for colours, spacing, typography, and design tokens.

Feature-specific styles may remain beside their components or in feature stylesheets.

### `src/main.jsx`

The frontend entry point. It mounts the React application into the HTML document and imports global styles. Keep business logic out of this file.

### Root configuration files

| File | Responsibility |
|---|---|
| `index.html` | HTML document used by Vite |
| `package.json` | Dependencies, scripts, and package metadata |
| `package-lock.json` | Reproducible npm dependency resolution |
| `vite.config.js` | Vite plugins, aliases, development server, and build settings |
| `.env.example` | Safe template describing required client configuration |
| `README.md` | Frontend-specific setup and architecture guide |

## Feature module conventions

Example of an authentication feature:

```text
features/auth/
├── api/
│   └── authApi.js
├── components/
│   ├── LoginForm.jsx
│   └── RegisterForm.jsx
├── hooks/
│   └── useAuthActions.js
├── pages/
│   ├── LoginPage.jsx
│   └── RegisterPage.jsx
├── schemas/
│   └── authSchema.js
└── index.js
```

This is an example, not a requirement to create all files immediately.

Import boundaries:

- Features may import shared code from `components/`, `hooks/`, `context/`, `lib/`, and `utils/`.
- Avoid importing deep internal files from another feature.
- Expose deliberate public exports when another feature needs functionality.
- Move genuinely cross-feature logic to a shared location.
- Avoid circular dependencies and unnecessary barrel files.

## Backend integration

### REST API

Use the configured HTTP client in `src/lib/axios.js`. Define endpoint functions inside the owning feature's `api/` folder, for example:

```text
features/
├── auth/api/authApi.js
├── users/api/usersApi.js
├── conversations/api/conversationsApi.js
└── messages/api/messagesApi.js
```

Endpoint paths, payloads, response formats, and error contracts must match the backend API documentation. Do not invent endpoint names inside UI components.

### Socket.IO

Configure the Socket.IO client centrally. The intended lifecycle is:

1. The user authenticates through the agreed backend mechanism.
2. The client connects using the approved socket authentication method.
3. The server authenticates the socket and establishes the trusted user identity.
4. The client subscribes to or joins conversations only through server-authorised operations.
5. The client listens for documented real-time events.
6. Event listeners and connections are cleaned up when appropriate, especially on logout.

Event names and payloads must be agreed with the backend and documented. A client-supplied user ID is never proof of identity or conversation membership.

### State and persistence

- Keep temporary UI state local where practical.
- Share authentication state through the selected application-level mechanism.
- Treat backend responses as the source of truth for users, conversations, and messages.
- A successful socket emission alone does not prove that a message was saved.
- Handle reconnects and duplicate events deliberately.

## Getting started

### Prerequisites

- A supported Node.js LTS version.
- npm.
- The Relayo backend running locally or reachable in a development environment.

### Install dependencies

If dependencies are managed from the repository root using npm workspaces:

```bash
npm install
```

Otherwise:

```bash
cd client
npm install
```

### Configure environment

Create a local environment file:

```bash
cp .env.example .env
```

Set the backend URL using the variable name expected by the Vite configuration and client code.

### Start development server

Run the script defined in `client/package.json`, commonly:

```bash
npm run dev
```

Vite prints the local development URL in the terminal. Confirm the actual script and port in the package configuration.

## Environment variables

Vite exposes variables to browser code when they use its public prefix, conventionally `VITE_`.

| Example variable | Purpose |
|---|---|
| `VITE_API_BASE_URL` | Base URL for the REST API |
| `VITE_SOCKET_URL` | Socket.IO server URL, if configured separately |

The actual variable names must match the implementation. These values are visible in the browser bundle. **Never put passwords, database credentials, private keys, or server-side secrets in client environment variables.**

## Development guidelines

1. Review the requirement and backend API/event contract before implementation.
2. Identify the feature module that owns the work.
3. Keep feature-specific code inside that module.
4. Reuse shared components and configured clients.
5. Implement loading, empty, validation, success, and error states.
6. Keep API calls out of large UI components by using feature API functions or hooks.
7. Do not create a socket connection every time a message component mounts.
8. Clean up socket listeners and subscriptions.
9. Do not use client-side checks as a replacement for backend authorization.
10. Update documentation when API integration or user-visible behaviour changes.
11. Do not add later-phase features without an agreed scope change.

## Testing and production build

Recommended frontend test coverage:

- Component rendering and interaction.
- Registration and login form validation.
- Route and authentication-state behaviour.
- API loading, success, and failure states.
- Conversation selection and message display.
- Socket event handling and cleanup.
- End-to-end registration, login, opening a direct conversation, and exchanging messages.

Use mocks for isolated component tests and a dedicated test environment for integration/end-to-end tests.

Create a production build using the script defined in `package.json`, commonly:

```bash
npm run build
```

If configured, preview it with:

```bash
npm run preview
```

The deployed frontend must use the correct production API and Socket.IO URLs. Do not ship local development endpoints or secrets.

## Troubleshooting

| Problem | Checks |
|---|---|
| API cannot be reached | Check API URL, backend status, network access, and CORS |
| Protected page redirects unexpectedly | Check authentication restoration and cookie/token handling |
| Socket connection fails | Check socket URL, server availability, authentication handshake, and allowed origins |
| Messages do not update | Check event names, payload contract, listener registration, and conversation subscription |
| Browser blocks a request | Inspect browser network errors and backend CORS/cookie configuration |
| Environment variable is undefined | Check variable name, Vite prefix, `.env` location, and restart Vite |

For server setup and backend responsibilities, see `../server/README.md`. For overall project scope and architecture, see the repository root `README.md`.

---

**Relayo — Conversations without boundaries.**
