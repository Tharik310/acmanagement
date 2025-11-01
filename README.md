# AC Hall Management System

A comprehensive system for managing AC hall tables, suppliers, and billing.

## Features

- Employee dashboard for checking in/out customers
- Admin settings for managing tables and suppliers
- Automatic billing calculation based on duration and capacity
- Billing history tracking

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. Run the development server:
   ```bash
   npm run dev
   ```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

## Usage

### Employee Dashboard
- Access the dashboard directly at http://localhost:3000
- Check in customers by entering table number, number of people, supplier, and check-in time
- View occupied tables and select one for checkout
- Generate bills by checking out customers

### Admin Settings
- Access the admin login at http://localhost:3000/login
- Use credentials: username: `admin`, password: `admin123`
- Manage tables and suppliers in the settings panel

## Data Management

All data is currently stored in the browser's localStorage for demonstration purposes. In a production environment, this would be connected to a database.