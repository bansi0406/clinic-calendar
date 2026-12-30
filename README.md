# Clinic Booking Calendar

A booking calendar for a multi-specialty clinic, built with React, Express and MongoDB.

## Features
- Day, week and month views
- Drag to reschedule and resize appointments
- Conflict warnings when a doctor is already booked
- Client and server validation from one shared Zod schema
- Doctor filter and today's appointment count
- Component and logic tests with Vitest

## Tech stack
React, React Router, Zustand, FullCalendar, Zod, Express, Mongoose, MongoDB Atlas

## Run locally
1. `npm install`
2. Create a `.env` file containing `MONGO_URI=your_connection_string`
3. `npm run server`
4. In a second terminal, `npm run client`

## Tests
`npm test`

## Project structure
- `client/` React frontend
- `server/` Express API
- `shared/` validation schema used by both

## Live demo
https://clinic-calendar-three.vercel.app