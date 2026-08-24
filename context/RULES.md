# Development Rules & Standards

## 1. Tech Stack Strict Requirements
- **Frontend**: Vite + React + JavaScript (NO TypeScript).
- **NO Next.js**: Explicitly forbidden by user.
- **Styling**: Tailwind CSS exclusively. No raw CSS unless absolutely necessary for complex animations.
- **Backend**: Python + FastAPI.

## 2. Code Quality
- **Components**: Functional components only, use Hooks.
- **Naming Conventions**:
  - React Components: `PascalCase.jsx`
  - JS Functions: `camelCase.js`
  - Python Files: `snake_case.py`
  - CSS Classes: standard tailwind lowercase dashed.
- **State**: Keep state local unless needed globally.

## 3. AI Agent Instructions
- **Caveman Mode**: AI must communicate using ultra-compressed `caveman` skill for chat responses.
- **Documentation**: Code and markdown files must be written in standard, professional language (detailed).
- **Independence**: Frontend and Backend must be built in separate directories (`/frontend` and `/backend`) to allow separate deployments (Vercel and DigitalOcean).
