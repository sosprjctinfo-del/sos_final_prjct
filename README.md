# Mobile Based Emergency Alert System

A web-based SOS emergency alert system that demonstrates emergency call and SMS notification functionality with GPS location tracking.

## Features

- Emergency SOS trigger system
- Contact configuration
- GPS location tracking simulation
- Real-time status monitoring
- Android 8-14 compatible architecture overview
- Permission management display
- System architecture visualization

## Project Setup

### Prerequisites

- Node.js & npm installed - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)

### Installation

Follow these steps to get started:

```sh
# Step 1: Clone the repository
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the project directory
cd sos-quick-call

# Step 3: Install dependencies
npm install

# Step 4: Start the development server
npm run dev
```

The application will be available at `http://localhost:8080`

## Available Scripts

- `npm run dev` - Start the development server with hot module replacement
- `npm run build` - Build the project for production
- `npm run build:dev` - Build with development mode enabled
- `npm run lint` - Run ESLint to check code quality
- `npm run preview` - Preview the production build locally
- `npm run test` - Run tests with Vitest
- `npm run test:watch` - Run tests in watch mode

## Technologies Used

This project is built with:

- **Vite** - Fast build tool and dev server
- **TypeScript** - Type-safe JavaScript
- **React** - UI library
- **shadcn-ui** - Beautiful component library
- **Tailwind CSS** - Utility-first CSS framework
- **Framer Motion** - Animation library
- **React Hook Form** - Form management
- **Zod** - Schema validation

## Project Structure

```
src/
├── components/       # Reusable React components
│   ├── ui/          # shadcn-ui components
│   └── ...          # Feature components
├── pages/           # Page components
├── hooks/           # Custom React hooks
├── lib/             # Utility functions
├── App.tsx          # Main app component
└── main.tsx         # Entry point
```

## Building for Production

```sh
npm run build
```

This generates an optimized production build in the `dist` folder.

## License

This project is open source and available under the MIT License.
