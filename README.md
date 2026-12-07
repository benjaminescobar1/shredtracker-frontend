# ShredTracker Frontend

Benjamin Escobar | SWDV 691 Capstone

## Project Overview

ShredTracker is a full-stack fitness tracking application
that helps users record workouts, track strength progress,
and monitor weight-loss goals.

This repository contains the React user interface, which
communicates with the backend REST API to manage fitness
records and display calculated results.

## Live Application

https://shredtracker-b50aa3b3c1bb.herokuapp.com/

## Technologies

- React
- Vite
- JavaScript
- HTML
- CSS
- Recharts
- REST API
- Heroku
- Git and GitHub

## Implemented Features

### User Authentication

- User registration
- User login and logout
- Persistent login sessions
- Protected application pages
- Logout confirmation

### Dashboard

- Overall workout volume
- Individual exercise filtering
- Previous workout comparisons
- Highest recorded exercise load
- Interactive workout volume charts
- Weight-loss and weight-gain summaries
- Weight history charts
- Weight-loss goal progress
- Quick navigation to workout and weight tracking pages

### Workout Tracking

- Create, edit, and delete workouts
- Record multiple exercises and sets
- Track repetitions and weight
- View workout history
- Display calculated workout volume
- Compare performance with previous workouts
- Identify personal strength records

### Weight Tracking

- Create, edit, and delete weight readings
- Create and update weight-loss goals
- Automatically record starting weight
- Protect starting weight from direct modification
- Display weight-loss and weight-gain calculations
- Display remaining weight toward the target
- Visualize goal completion
- Display chronological weight history charts

### User Experience

- Responsive desktop and mobile layouts
- Consistent application styling
- Interactive charts
- Form validation
- Loading and error messages
- Empty data states
- Automatic progress updates

## Local Development

### Prerequisites

- Node.js 26.x
- npm
- Git
- Running ShredTracker backend

### Installation

Clone the repository:

```bash
git clone https://github.com/benjaminescobar1/shredtracker-frontend.git
cd shredtracker-frontend
npm install
```

Start the development server:

```bash
npm run dev
```

The local frontend is available at:

http://localhost:5173

The frontend connects to the local backend at:

http://localhost:3000

## Production Build

Generate the production build:

```bash
VITE_API_URL="" npm run build
```

The compiled application is generated in the `dist` folder.

The production build is copied into the backend repository's
`public` directory and served by Express on Heroku.

This configuration allows the frontend and backend API to
operate under the same production URL.

## Design Documents

The design folder contains the project personas,
wireframes, storyboard, and HTML style guide.

## Related Repository

Backend:
https://github.com/benjaminescobar1/shredtracker-backend

## Future Enhancements

- Saved workout routines
- Additional fitness analytics
- Frontend bundle optimization

## Project Status

MVP implemented and successfully deployed to Heroku.
Final production testing and project documentation
are in progress.

## Author

Benjamin Escobar

Maryville University