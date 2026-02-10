# Store Rating System

This is a full-stack Store Rating System built with **React (Frontend)** and **Express + MySQL (Backend)**. It includes role-based access control, store management, and a 5-star rating system.

## 📋 Prerequisites

Before running this application, ensure you have:
*   **Node.js** (v14 or higher)
*   **MySQL Server** (v5.7 or higher) - Must be running
*   **npm** (comes with Node.js)

## 🔧 Database Setup

1.  **Install MySQL** if you haven't already:
    - Download from [MySQL Official Website](https://dev.mysql.com/downloads/mysql/)
    - Or install via package manager (e.g., `choco install mysql` on Windows)

2.  **Start MySQL Server**:
    - Ensure MySQL service is running on your system
    - Default port: 3306

3.  **Configure Database Credentials**:
    - Open `backend/.env` file
    - Update the following values:
      ```env
      DB_HOST=127.0.0.1
      DB_PORT=3306
      DB_NAME=store_rating_db
      DB_USER=root
      DB_PASSWORD=your_mysql_password
      ```

## 🚀 Quick Start

1.  **Initialize the Application**:
    Open a terminal in the project root and run:
    ```bash
    cd backend
    npm install
    npm run setup
    npm run migrate
    npm run seed
    ```

2.  **Run the App**:
    Double-click **`start-app.bat`** in the root directory to launch both servers.
    -   **Frontend**: http://localhost:3000
    -   **Backend**: http://localhost:5000

## 🔑 Default Credentials

Use these accounts to test different roles:

**System Administrator**
-   Email: `admin@system.com`
-   Password: `Admin@123`
-   *Capabilities: Manage users, stores, view platform stats.*

**Store Owner**
-   Email: `techstore@example.com`
-   Password: `Store@123`
-   *Capabilities: View dashboard with store ratings.*

**Normal User**
-   Email: `john.smith@example.com`
-   Password: `User@123`
-   *Capabilities: Browse stores, submit and modify ratings.*

## 🛠 Tech Stack

-   **Frontend**: React, React Router, Axios, CSS Modules (Custom Design System)
-   **Backend**: Node.js, Express, MySQL (mysql2)
-   **Authentication**: JWT (JSON Web Tokens)
-   **Security**: bcryptjs (Password Hashing), express-validator
