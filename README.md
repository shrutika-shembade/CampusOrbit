# 🎓 CampusOrbit – Smart College Campus Management Platform

A modern college campus management platform designed to simplify communication and campus activities for students and administrators.

CampusOrbit provides a centralized platform to manage student information, announcements, events, registrations and placement opportunities.

## ✨ Key Features

### 👨‍🎓 Student Module
- Student registration and login
- Student dashboard
- View and update profile information
- Explore campus announcements
- View upcoming events
- Register for events
- Explore placement and career opportunities

### 🛡️ Admin Module
- Admin authentication
- Admin dashboard
- Student management
- Manage campus announcements
- Manage events and registrations
- Manage placement opportunities

### 🔐 Security
- Role-based access control
- Protected frontend routes
- Password encryption using BCrypt

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, HTML, CSS, JavaScript |
| UI Development | Bootstrap |
| Backend | Java, Spring Boot |
| Backend Security | Spring Security |
| Database | MySQL |
| ORM | Spring Data JPA, Hibernate |
| API Communication | Axios, REST APIs |
| Build Tool | Maven |
| Frontend Tool | Vite |
| IDE | Visual Studio Code |

## 🏗️ Project Structure

```text
CampusOrbit/
│
├── campusorbit-frontend/
│   ├── public/
│   └── src/
│       ├── assets/
│       ├── components/
│       ├── context/
│       ├── pages/
│       │   ├── admin/
│       │   ├── auth/
│       │   └── student/
│       └── services/
│
├── campusorbit-backend/
│   └── src/
│       ├── main/
│       │   ├── java/
│       │   │   └── com/campusorbit/
│       │   │       └── campusorbit_backend/
│       │   │           ├── config/
│       │   │           ├── controller/
│       │   │           ├── dto/
│       │   │           ├── entity/
│       │   │           ├── repository/
│       │   │           └── service/
│       │   └── resources/
│       └── test/
│
└── .gitignore
```

## ⚙️ Installation & Setup

### Prerequisites

Make sure you have installed:

- Java JDK 24
- Node.js and npm
- MySQL 8
- Git
- Visual Studio Code

### 1. Clone the Repository

```bash
git clone https://github.com/shrutika-shembade/CampusOrbit.git
```

```bash
cd CampusOrbit
```

### 2. Setup MySQL Database

Open MySQL Workbench and execute:

```sql
CREATE DATABASE campusorbit;
```

Configure your local database credentials in the backend configuration.

Keep your database password and other sensitive configuration values outside GitHub.

### 3. Run the Backend

Open a terminal:

```bash
cd campusorbit-backend
```

Configure the required environment variables, including:

- `DB_PASSWORD`
- `CAMPUSORBIT_ADMIN_PASSWORD` (for initial admin account creation)

Then run:

```bash
.\mvnw.cmd spring-boot:run
```

Backend URL:

`http://localhost:8080`

### 4. Run the Frontend

Open another terminal from the project root:

```bash
cd campusorbit-frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Frontend URL:

`http://localhost:5173`

## 👥 User Roles

CampusOrbit supports the following roles:

- **ADMIN** – Manages the platform.
- **PRINCIPAL** – Principal-level access.
- **HOD** – Department-level access.
- **STUDENT** – Accesses student features and campus information.

## 🎯 Project Objective

The main objective of CampusOrbit is to create a centralized digital campus environment where students and administrators can access important college-related services efficiently.

## 👩‍💻 Developed By

**Shrutika Shembade**

BE – Information Technology

GitHub: [@shrutika-shembade](https://github.com/shrutika-shembade)

---

⭐ If you find this project interesting, consider giving it a star!

## 📸 Project Screenshots

### Application Preview

![Page 1](Screenshots/Page1.png)

![Page 2](Screenshots/Page2.png)

![Page 3](Screenshots/Page3.png)

![Page 4](Screenshots/Page4.png)

![Page 5](Screenshots/Page5.png)

![Page 6](Screenshots/Page6.png)

![Page 7](Screenshots/Page7.png)

![Page 8](Screenshots/Page8.png)
