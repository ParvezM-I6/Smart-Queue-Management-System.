# SMART Q – Smart Queue Management System

## 1. About the Project
Smart Q is a web-based queue management system developed to reduce waiting time and manage queues efficiently. It allows students to join a queue, receive a unique token number, and check their queue position.

The administrator can manage the queue by calling the next student, marking students as served, and cancelling waiting tokens.

## 2. Features
- Student registration in the queue
- Automatic token generation
- Queue position display
- Estimated waiting time
- Admin dashboard
- Call Next functionality
- Mark as Served
- Cancel waiting tokens
- MySQL database integration

## 3. Technologies Used

**Frontend:**
- HTML
- CSS
- JavaScript

**Backend:**
- Java
- Spring Boot
- REST API

**Database:**
- MySQL

**Development Tools:**
- Visual Studio Code
- MySQL Workbench
- Gradle

## 4. Project Modules
1. Student Module
2. Admin Module
3. Queue Management Module
4. Database Module

## 5. How to Run the Project

**Step 1:** Start the MySQL server and ensure the `smartq_db` database is configured.

**Step 2:** Open the backend project folder in VS Code and run:

```bash
.\gradlew.bat bootRun
```

**Step 3:** Open the frontend folder and run `index.html` using Live Server.

**Step 4:** Open the website in your browser and start using Smart Q.

## 6. Backend API
- `POST /api/queue/join` – Join the queue
- `GET /api/queue` – View queue details
- `POST /api/queue/call-next` – Call the next student
- `POST /api/queue/serve` – Mark a student as served
- `DELETE /api/queue/{token}` – Cancel a waiting token

## 7. Project Objective
The main objective of Smart Q is to provide an organized and efficient queue management solution using web technologies, Java, Spring Boot, and MySQL.

## 8. Future Enhancements
- SMS notifications
- Online appointment booking
- Multiple service counters
- Real-time notifications

---
**Project Name:** Smart Q – Smart Queue Management System