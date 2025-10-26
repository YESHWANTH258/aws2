# Migration Guide: TaskId and WorkerId Implementation

## Overview
This guide covers the new fields added to the Task and User models to support manual IDs and material tracking.

## Changes Made

### 1. Task Model Updates
- **New Field: `taskId`** (required, unique)
  - Manual unique identifier for each task (e.g., TSK-001, TSK-002)
  - Used by AI systems to efficiently reference tasks
  
- **New Field: `materials`** (array of MaterialAllocation objects)
  - Each material has:
    - `materialName`: Name of the material
    - `needed`: Total quantity needed
    - `allocated`: Quantity currently allocated
    - `unit`: Unit of measurement (e.g., kg, m³, units)

### 2. User Model Updates
- **New Field: `workerId`** (optional, unique)
  - Manual identifier for workers and engineers (e.g., WRK-001, ENG-001)
  - Used by AI systems to efficiently reference personnel

### 3. UI Updates
- **Create Task Form**: Now includes:
  - Task ID input field (required)
  - Material tracking section with ability to add multiple materials
  - Each material shows: name, needed quantity, allocated quantity, and unit
  
- **Task Cards**: Now display:
  - Task ID at the top
  - Material progress bars showing allocated vs. needed
  - Color-coded indicators (orange for incomplete, green for complete)
  - Remaining quantity needed for each material

### 4. AI Comment System
- Already configured to use `taskId` and `workerId` fields
- No changes needed - system will automatically benefit from the new fields

## Migration Steps for Existing Data

If you have existing tasks in your MongoDB database, you need to migrate them:

### Option 1: Manual Migration via MongoDB Shell
```javascript
// Connect to your database
use construction_db

// Add taskId to existing tasks (example)
db.tasks.find().forEach(function(task, index) {
  db.tasks.updateOne(
    { _id: task._id },
    { 
      $set: { 
        taskId: "TSK-" + String(index + 1).padStart(3, '0'),
        materials: []
      } 
    }
  );
});

// Add workerId to existing users (example)
db.users.find({ role: "worker" }).forEach(function(user, index) {
  db.users.updateOne(
    { _id: user._id },
    { $set: { workerId: "WRK-" + String(index + 1).padStart(3, '0') } }
  );
});

db.users.find({ role: "engineer" }).forEach(function(user, index) {
  db.users.updateOne(
    { _id: user._id },
    { $set: { workerId: "ENG-" + String(index + 1).padStart(3, '0') } }
  );
});
```

### Option 2: Create Migration Script
Create a new file `src/lib/migrate-data.ts`:

```typescript
import connectDB from '@/lib/mongodb';
import { Task as TaskModel } from '@/models/Task';
import { User as UserModel } from '@/models/User';

export async function migrateExistingData() {
  await connectDB();
  
  // Migrate tasks
  const tasks = await TaskModel.find({ taskId: { $exists: false } });
  for (let i = 0; i < tasks.length; i++) {
    const task = tasks[i];
    task.taskId = `TSK-${String(i + 1).padStart(3, '0')}`;
    task.materials = [];
    await task.save();
  }
  
  // Migrate workers
  const workers = await UserModel.find({ role: 'worker', workerId: { $exists: false } });
  for (let i = 0; i < workers.length; i++) {
    const worker = workers[i];
    worker.workerId = `WRK-${String(i + 1).padStart(3, '0')}`;
    await worker.save();
  }
  
  // Migrate engineers
  const engineers = await UserModel.find({ role: 'engineer', workerId: { $exists: false } });
  for (let i = 0; i < engineers.length; i++) {
    const engineer = engineers[i];
    engineer.workerId = `ENG-${String(i + 1).padStart(3, '0')}`;
    await engineer.save();
  }
  
  console.log('Migration completed successfully!');
}
```

Then run it once:
```bash
npx tsx src/lib/migrate-data.ts
```

### Option 3: Fresh Start
If you don't have important data yet, you can:
1. Drop the existing collections
2. Use the seed script to populate with new data structure

```bash
npm run seed
```

## Testing

After migration, verify:
1. All tasks have unique `taskId` values
2. All workers/engineers have unique `workerId` values
3. New tasks can be created with materials
4. Task cards display material progress correctly
5. AI comment system accepts taskId and workerId

## Notes
- The `taskId` field is **required** for all new tasks
- The `workerId` field is **optional** (for backward compatibility)
- Material allocations can be updated after task creation
- Progress bars automatically calculate completion percentage
