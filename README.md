# ShredTracker Frontend

Benjamin Escobar | SWDV 691 Capstone | Maryville University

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

## Application Architecture

The frontend uses a component-based React architecture.

Application pages provide dedicated interfaces for
authentication, dashboard summaries, workout tracking,
and weight tracking.

Reusable components display workout history, exercise
volume charts, and weight history charts.

A centralized API service manages communication with
the backend REST API and includes session credentials
with requests.

The frontend does not communicate directly with the
MySQL database.

## Implemented Features

### User Authentication

- User registration
- User login and logout
- Persistent login sessions
- Protected application pages
- Logout confirmation
- Authentication error messages

### Dashboard

- Overall workout volume
- Individual exercise filtering
- Previous workout comparisons
- Absolute and percentage performance changes
- Highest recorded exercise load
- Interactive workout volume charts
- Weight-loss and weight-gain summaries
- Weight loss history charts
- Weight-loss goal progress
- Quick navigation to workout and weight tracking pages

### Workout Tracking

- Create, edit, and delete workouts
- Dedicated workout logging and history views
- Record multiple exercises and sets
- Add and remove exercises dynamically
- Add and remove individual workout sets
- Track repetitions and weight
- Support for quarter-pound weight increments
- Workout date and optional notes
- Preserve unfinished workout entries when switching views
- Automatically display workout history after saving
- Display calculated workout volume
- Compare individual exercises with previous sessions
- Display overall workout volume comparisons
- Identify personal strength records
- Display first-session performance baselines

### Workout History

- Compact workout summary cards
- Expandable workout details
- Exercise and set counts
- Total workout volume
- Exercise-based filtering
- Date range filtering
- Search and clear filter controls
- Chronological workout history
- Client-side pagination
- Direct workout editing and deletion
- Workout deletion confirmation
- Individual exercise performance comparisons
- Personal record indicators

### Weight Tracking

- Create, edit, and delete weight readings
- Create and update weight-loss goals
- Automatically record starting weight
- Protect starting weight from direct modification
- Display weight-loss and weight-gain calculations
- Display remaining weight toward the target
- Visualize goal completion
- Display chronological weight loss history charts
- Automatically update progress after changes

### User Experience

- Responsive desktop and mobile layouts
- Consistent application styling
- Light gray page backgrounds
- Dark charcoal content cards
- Consistent blue action buttons
- Interactive charts
- Form validation
- Loading and error messages
- Retry controls
- Empty data states
- Confirmation dialogs
- Automatic progress updates
- Accessible form labels and focus indicators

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

## Testing and Validation

Manual functional and responsive testing was performed
throughout development.

Testing covered:

- User registration and authentication
- Session persistence
- Application navigation
- Workout creation, editing, and deletion
- Multiple exercises and workout sets
- Quarter-pound weight validation
- Workout volume calculations
- Previous exercise comparisons
- Personal record detection
- Workout history filtering
- Workout history pagination
- Weight reading management
- Weight-loss goal calculations
- Starting weight protection
- Chart and dashboard updates
- Loading and error states
- Desktop and mobile layouts

All 12 final local application regression checks passed.

The backend also passed all 10 final API validation
test groups, including authentication, input validation,
and cross-user workout access protection.

## Design Documents

The design folder contains the project personas,
wireframes, storyboard, and HTML style guide.

The final interface incorporates the original MVP
requirements and subsequent design improvements.

## Project Management

GitHub Issues and GitHub Projects were used to manage
development tasks, sprint planning, acceptance criteria,
and project progress.

Git was used for source control throughout development.

## Related Repository

Backend:
https://github.com/benjaminescobar1/shredtracker-backend

## Future Enhancements

- Saved workout routines
- Additional fitness analytics
- Light and dark theme selection
- Frontend bundle optimization
- Server-side workout history pagination
- Automated regression testing
