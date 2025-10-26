# AI Material Query Feature

## Overview
Workers can now query their material allocations using AI by providing their Task ID and Worker ID. The AI analyzes the task data and provides a comprehensive breakdown of all materials allocated to that task.

## How It Works

### 1. AI Flow (`src/ai/flows/query-materials.ts`)
- **Input**: `taskId`, `workerId`, and task data (JSON)
- **Process**: AI analyzes the material allocations for the given task
- **Output**: 
  - Human-readable summary
  - Structured material breakdown (name, needed, allocated, remaining, status)
  - AI recommendations based on material status

### 2. Server Action (`src/app/actions.ts`)
The `handleMaterialQuery` function:
1. Connects to MongoDB
2. Finds the task by `taskId` (not MongoDB `_id`)
3. Extracts material data from the task
4. Calls the AI flow with the data
5. Returns formatted results

### 3. UI Component (`src/components/materials/material-query.tsx`)
Features:
- Form with Task ID and Worker ID inputs
- AI-powered query button
- Results display with:
  - AI-generated summary
  - Material breakdown cards showing:
    - Status badges (Complete/Partial/None)
    - Needed vs. Allocated quantities
    - Remaining quantities
    - Visual progress bars
  - AI recommendations for material management
  - Debug information (collapsible)

### 4. Worker Dashboard Integration
- Added "My Materials" navigation item for workers
- Accessible via `#materials` route
- Pre-filled with worker's ID

## Usage Example

### For Workers:
1. Navigate to "My Materials" in the sidebar
2. Enter your Task ID (e.g., `TSK-001`)
3. Worker ID is pre-filled
4. Click "Query Materials"
5. AI analyzes and displays:
   - Summary of material status
   - Detailed breakdown of each material
   - Recommendations if materials are low

### Sample AI Response:
```json
{
  "summary": "Task TSK-001 has 3 materials. Cement is fully allocated, Steel is partially allocated (need 200kg more), and Sand has not been allocated yet.",
  "materials": [
    {
      "name": "Cement",
      "needed": 500,
      "allocated": 500,
      "remaining": 0,
      "unit": "kg",
      "status": "complete"
    },
    {
      "name": "Steel",
      "needed": 1000,
      "allocated": 800,
      "remaining": 200,
      "unit": "kg",
      "status": "partial"
    },
    {
      "name": "Sand",
      "needed": 2000,
      "allocated": 0,
      "remaining": 2000,
      "unit": "kg",
      "status": "none"
    }
  ],
  "recommendations": "Priority should be given to allocating Sand (2000 kg) and completing Steel allocation (200 kg needed). Cement is ready to proceed."
}
```

## Status Indicators

### Complete (Green)
- All needed material has been allocated
- Ready to proceed with work

### Partial (Orange)
- Some material allocated but not enough
- Additional allocation needed

### None (Red)
- No material allocated yet
- Cannot start work

## Benefits

1. **Real-time Information**: Workers can instantly check material availability
2. **AI Insights**: Get intelligent recommendations about material priorities
3. **Visual Progress**: Clear progress bars show allocation status
4. **Proactive Planning**: Workers know what materials are missing before starting

## Technical Details

### Database Query
- Queries tasks by `taskId` field (not MongoDB `_id`)
- Efficient lookup using indexed `taskId` field

### AI Processing
- Uses Genkit AI framework
- Structured output with zod schemas
- Conversational and helpful summaries

### Error Handling
- Handles missing tasks gracefully
- Provides clear error messages
- Falls back to helpful suggestions when no materials exist

## Future Enhancements

Potential improvements:
1. Material request workflow from query interface
2. Historical material allocation tracking
3. Material usage predictions based on task progress
4. Integration with inventory management system
5. Push notifications when materials become available
6. Bulk queries for multiple tasks
