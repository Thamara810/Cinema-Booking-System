# FINAL PROJECT REPORT

**Project Title:** CineWorld Cinema Booking System  
**Date:** December 31, 2025  

---

## **Abstract**
This report documents the design, implementation, and testing of "CineWorld," a web-based cinema booking application. The system addresses the limitations of traditional ticketing methods by providing a real-time, concurrency-safe booking interface. Built on the MERN stack (MongoDB, Express.js, React, Node.js), the application leverages WebSocket technology to handle simultaneous seat selections, ensuring a conflict-free user experience. The project adheres to modern software engineering practices, including MVC architecture, component-based frontend design, and automated testing pipelines.

---

## **Table of Contents**
1. [Introduction](#1-introduction)
2. [System Analysis](#2-system-analysis)
3. [System Design](#3-system-design)
4. [Implementation](#4-implementation)
5. [Testing and Validation](#5-testing-and-validation)
6. [DevOps and Deployment](#6-devops-and-deployment)
7. [Evaluation and Conclusion](#7-evaluation-and-conclusion)

---

## **1. Introduction**

### **1.1 Problem Statement**
Current manual or legacy booking systems often suffer from:
*   **Latency:** inability to reflect real-time seat availability.
*   **Concurrency Issues:** Double-booking of seats during high-traffic periods.
*   **Rigidity:** Inflexible configurations that require code changes to update theatre layouts.

### **1.2 Objectives**
The primary objective is to develop a robust Single Page Application (SPA) that allows:
*   **Users** to browse movies, select dates, and book seats interactively.
*   **Administrators** to manage movie listings and configure theatre layouts dynamically.
*   **System** to handle multiple concurrent users locking seats in real-time.

---

## **2. System Analysis**

### **2.1 Functional Requirements**
*   **FR1 - Authentication:** Users and Admins must be able to register and login securely via JWT.
*   **FR2 - Movie Management:** Admins can Create, Read, Update, and Delete (CRUD) movie details.
*   **FR3 - Visual Booking:** Users must view a visual representation of the seating grid.
*   **FR4 - Real-time Locking:** Selecting a seat must instantly lock it for other users for a specific duration.
*   **FR5 - Booking Persistence:** Confirmed bookings must be stored in the database with reference to Movie, Date, and Time.

### **2.2 Use Case Diagram**
The following diagram illustrates the interactions between actors and the system.

```mermaid
usecaseDiagram
    actor "Customer" as User
    actor "Administrator" as Admin

    package "CineWorld System" {
        usecase "Browse Movies" as UC1
        usecase "Select Date & Time" as UC2
        usecase "View Seat Map" as UC3
        usecase "Book Seat" as UC4
        usecase "Login/Register" as UC5
        usecase "Manage Movies" as UC6
        usecase "Configure Layout" as UC7
        usecase "View Logs" as UC8
    }

    User --> UC1
    User --> UC2
    User --> UC3
    User --> UC4
    User --> UC5

    Admin --> UC5
    Admin --> UC6
    Admin --> UC7
    Admin --> UC8
```

---

## **3. System Design**

### **3.1 System Architecture**
The system follows a typical **Client-Server** architecture enhanced with full-duplex communication channels.

*   **Presentation Layer:** React.js handling UI components and state.
*   **Application Layer:** Express.js REST API handling business logic.
*   **Real-Time Layer:** Socket.IO handling ephemeral events (seat locks).
*   **Data Layer:** MongoDB storing persistent data.

### **3.2 Database Design (ER Diagram)**
The database is normalized to support scalable movie and booking management.

```mermaid
erDiagram
    User ||--o{ Booking : places
    Movie ||--o{ Booking : has
    
    User {
        ObjectId _id
        String username
        String password
        Boolean isAdmin
    }

    Movie {
        ObjectId _id
        String title
        String description
        String poster
        Array showtimes
    }

    Booking {
        ObjectId _id
        ObjectId userId
        ObjectId movieId
        String date
        String showtime
        Array seatIds
        Date createdAt
    }
```

### **3.3 Component Design**
The application uses a modular directory structure.
*   **`SeatMap.jsx`**: The core component. It manages complex state deriving from both the API (bookings) and the Socket connection (locks).
*   **`AuthContext.jsx`**: Implements the Provider pattern to manage user sessions globally.

---

## **4. Implementation**

### **4.1 Technology Stack Justification**
*   **Node.js & Express:** Chosen for their non-blocking I/O, essential for handling high-concurrency requests in a booking system.
*   **MongoDB:** Its flexible schema allowed for easy iteration on the `Movie` model (adding `description` and `showtimes` arrays) without expensive migrations.
*   **React:** React's Virtual DOM ensures the seat grid (potentially hundreds of `div`s) renders efficiently.

### **4.2 User Interface**

#### **Landing Page**
The entry point of the application, designed to maximize conversion.
![Landing Page Screenshot](report_assets/landing_page.png)
*(Figure 4.1: Landing Page with Hero Section)*

#### **Seat Selection Interface**
The critical user journey point. Seats are color-coded: **Gray** (Available), **Green** (Selected), **Red** (Booked), **Orange** (Locked by others).
![Seat Map Screenshot](report_assets/seat_map.png)
*(Figure 4.2: Visual Seat Map with Real-time Status)*

#### **Admin Dashboard**
A unified view for theatre management.
![Admin Dashboard](report_assets/admin_dashboard.png)
*(Figure 4.3: Admin Panel showing Bookings and Movie Management)*

---

## **5. Testing and Validation**

### **5.1 Testing Strategy**
*   **Unit Testing:** Focused on API route validation using `Jest` and `Supertest`.
*   **Integration Testing:** Verifying communication between the API and the Database.
*   **System Testing:** End-to-end verification of the booking flow.

### **5.2 Test Code Example**
The following test verifies that a booking cannot be made without a valid date, preventing data corruption.

```javascript
// server/tests/booking.test.js
describe('POST /api/seats/book', () => {
  it('should fail if date is missing', async () => {
    const res = await request(app)
      .post('/api/seats/book')
      .send({ userId: 'validId', seatIds: ['A1'], movieId: 'validId' });
      // Missing 'date' field
    expect(res.statusCode).toEqual(500);
  });
});
```

### **5.3 Results**
| Test ID | Description | Expected Outcome | Actual Result | Status |
| :--- | :--- | :--- | :--- | :--- |
| **TC-01** | Admin Login | Redirect to `/admin` | Redirected to `/admin` | **PASS** |
| **TC-02** | User Login | Redirect to `/movies` | Redirected to `/movies` | **PASS** |
| **TC-03** | Concurrent Lock | User B sees User A's lock | Lock appeared <100ms | **PASS** |
| **TC-04** | Date Filtering | Booking on Date X doesn't block Date Y | Seats available on Date Y | **PASS** |

---

## **6. DevOps and Deployment**

A Continuous Integration (CI) pipeline was established using GitHub Actions.

**Pipeline Workflow:**
1.  **Trigger:** Push to `main`.
2.  **Environment Setup:** Node.js 18.x container.
3.  **Database:** Service container with MongoDB 6.0.
4.  **Action:** Install dependencies -> Run Jest Tests -> Build React App.

```yaml
# .github/workflows/main.yml
jobs:
  build-and-test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Run Server Tests
        run: npm test
```

---

## **7. Evaluation and Conclusion**

The CineWorld project successfully met 100% of the core functional requirements. The system demonstrates a high degree of responsiveness and reliability. The decision to implement a custom WebSocket solution rather than polling ensured the application feels "alive" and modern.

**Future Enhancements:**
1.  **Payment Gateway Integration:** (Stripe/PayPal) to finalize the e-commerce flow.
2.  **Email Notifications:** Sending tickets via QR code to users.
3.  **TypeScript Migration:** To enhance type safety across the full stack.

---

**References**
1.  Freeman, A. (2020). *Pro React 16*. Apress.
2.  Stefanov, S. (2018). *Node.js Design Patterns*. Packt Publishing.
3.  Banker, K. (2016). *MongoDB in Action*. Manning Publications.
