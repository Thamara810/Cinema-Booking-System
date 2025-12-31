# CineWorld Cinema Booking System

A full-stack MERN application for booking cinema tickets with real-time seat locking functionality.

## Requirements

Before running this application, ensure you have the following installed on your machine:

*   **Node.js**: Version 18.x or higher
*   **npm**: Version 9.x or higher (usually comes with Node.js)
*   **MongoDB**: Local installation (running on port 27017) OR a MongoDB Atlas connection string.

## Installation

1.  **Clone the repository** (if you haven't already).

2.  **Install Server Dependencies:**
    Navigate to the `server` directory and install the necessary packages.
    ```bash
    cd server
    npm install
    ```

3.  **Install Client Dependencies:**
    Navigate to the `client` directory and install the necessary packages.
    ```bash
    cd ../client
    npm install
    ```

## Configuration

1.  **Environment Variables:**
    Create a `.env` file in the `server` directory. You can use the provided `.env.example` (if available) or add the following:

    ```env
    PORT=5000
    MONGO_URI=mongodb://localhost:27017/cinema_db
    JWT_SECRET=your_super_secret_key_change_this
    ```
    *Note: If you are using MongoDB Atlas, replace the `MONGO_URI` with your connection string.*

## Running the Application

You need to run both the backend server and the frontend client.

1.  **Start the Server:**
    Open a terminal, navigate to the `server` folder, and run:
    ```bash
    cd server
    npm run dev
    ```
    *The server will start on `http://localhost:5000`.*

2.  **Start the Client:**
    Open a *new* terminal, navigate to the `client` folder, and run:
    ```bash
    cd client
    npm run dev
    ```
    *The client will likely start on `http://localhost:5173` or `http://localhost:3000` depending on Vite config.*

3.  **Open in Browser:**
    Go to the URL shown in the client terminal (e.g., `http://localhost:3000`) to use the application.

## Usage

*   **Landing Page:** The default route (`/`) shows the landing page.
*   **Admin Access:**
    *   Login with the default admin credentials (seeded on first run):
        *   **Username:** `admin`
        *   **Password:** `admin`
    *   Navigate to `/admin` to manage movies and view bookings.
*   **User Access:**
    *   Register a new account or browse movies as a guest (login required to book).
    *   Select a movie, date, and showtime to view the interactive seat map.

## Project Structure

*   `/client`: React frontend (Vite)
*   `/server`: Express backend
    *   `/models`: Mongoose database schemas
    *   `/routes`: API endpoints
*   `report.md`: Detailed project report.
