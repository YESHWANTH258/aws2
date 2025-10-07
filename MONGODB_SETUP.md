# MongoDB Setup Guide

This project has been migrated from Firebase Firestore to MongoDB. Follow these steps to set up and run the project.

## Prerequisites

1. **MongoDB Installation**
   - Install MongoDB locally: https://www.mongodb.com/try/download/community
   - Or use MongoDB Atlas (cloud): https://www.mongodb.com/atlas

2. **Node.js and npm** (already installed)

## Setup Steps

### 1. Environment Configuration

Create a `.env.local` file in the project root with the following content:

```env
# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017/construction-connect

# For MongoDB Atlas (cloud), use:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/construction-connect

# Google AI API Key (for Genkit AI features)
GOOGLE_API_KEY=your_google_api_key_here
```

### 2. Start MongoDB

**Local MongoDB:**
```bash
# Start MongoDB service (Windows)
net start MongoDB

# Or start MongoDB daemon (Linux/Mac)
sudo systemctl start mongod
```

**MongoDB Atlas:**
- No local setup needed, just use the connection string from your Atlas cluster

### 3. Install Dependencies

```bash
npm install
```

### 4. Seed the Database

```bash
npm run seed
```

This will populate your MongoDB database with sample data (users, tasks, site plans, materials).

### 5. Start the Development Server

```bash
npm run dev
```

The application will be available at http://localhost:9002

## Database Schema

The following collections are created:

- **tasks**: Construction tasks with status tracking
- **users**: System users (engineers, contractors, workers)
- **siteplans**: Blueprint annotations and site plans
- **materials**: Inventory management

## API Endpoints

The following server actions are available:

### Tasks
- `getTasks()`: Fetch all tasks
- `createTask(taskData)`: Create a new task
- `updateTaskStatus(taskId, status)`: Update task status
- `getTaskById(taskId)`: Get specific task
- `deleteTask(taskId)`: Delete a task

### Users
- `getUsers()`: Fetch all users
- `createUser(userData)`: Create a new user
- `getUserById(userId)`: Get specific user
- `getUsersByRole(role)`: Get users by role

### Materials
- `getMaterials()`: Fetch all materials
- `createMaterial(materialData)`: Create new material
- `updateMaterialQuantity(materialId, quantity)`: Update material quantity
- `getMaterialsByStatus(status)`: Get materials by status

### Site Plans
- `getSitePlans()`: Fetch all site plans
- `createSitePlan(sitePlanData)`: Create new site plan
- `updateSitePlanAnnotations(sitePlanId, annotations)`: Update annotations
- `getSitePlanById(sitePlanId)`: Get specific site plan

## Troubleshooting

1. **Connection Issues**: Ensure MongoDB is running and the connection string is correct
2. **Permission Errors**: Check MongoDB user permissions
3. **Port Conflicts**: Default MongoDB port is 27017, ensure it's not in use

## Migration Notes

- Firebase Firestore dependencies have been replaced with MongoDB/Mongoose
- All server actions now use MongoDB instead of Firestore
- Data models use Mongoose schemas with proper validation
- Timestamps are automatically handled by Mongoose
