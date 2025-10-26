# Site Plan Management & Enhanced Task Assignment

## Overview
Contractors can now manage site plans in a centralized library and assign tasks with site plan selection and material allocation all in one place.

## Features Implemented

### 1. Site Plan Management Library

#### Location
**Contractor Dashboard → Site Plans**

#### Features
- **View All Site Plans**: Grid layout showing all stored site plans
- **Site Plan Cards**: Each card displays:
  - Plan thumbnail/preview
  - Plan name
  - Number of zones
  - View and Delete actions
  
- **View Details**: Click "View" to see:
  - Full-size site plan image
  - All zones with labels and IDs
  - Associated task IDs
  - Zone status

- **Delete Plans**: Remove outdated or incorrect site plans with confirmation dialog

#### Database
- Site plans are stored in MongoDB
- Includes name, imageUrl, and annotations
- Each annotation has zoneId, taskId, label, coordinates, and status

### 2. Enhanced Task Assignment

#### New Fields Added

**Task ID**
- Optional manual input field
- Auto-generated if left empty
- Format: TSK-XXXXXX
- Displayed prominently after task creation

**Site Plan Selection**
- Dropdown menu populated with all available site plans
- Select the relevant site plan for the task
- Helps workers identify where to work

**Site Plan Zone**
- Text input for specific zone within the selected site plan
- E.g., "Zone-A", "Floor-2-East"

**Material Allocation**
- Add multiple materials to the task
- For each material:
  - **Material Name**: e.g., Cement, Steel, Sand
  - **Needed**: Quantity required
  - **Allocated**: Quantity currently allocated
  - **Unit**: kg, m³, bags, etc.
- Materials can be added/removed before task creation
- Displayed with progress tracking in task cards

### 3. Task Assignment Workflow

#### Step-by-Step Process:
1. **Enter Task ID** (optional) or let system generate one
2. **Set Due Date**
3. **Enter Task Title**
4. **Write Task Description**
5. **Assign to Workers/Engineers** (select multiple)
6. **Select Priority** (High/Medium/Low)
7. **Choose Site Plan** from dropdown
8. **Specify Site Plan Zone**
9. **Set Estimated Hours**
10. **Add Material Allocations**:
    - Enter material name, needed qty, allocated qty, unit
    - Click "Add Material" to add to list
    - Remove any material if needed
11. **Click "Assign Task"**

#### After Assignment:
- Unique Task ID shown
- Toast notification with details
- Task appears in recent assignments
- All data saved to MongoDB

### 4. Material Tracking

Materials added during task assignment are tracked throughout the task lifecycle:

**In Task Cards:**
- Material section shows each material
- Progress bars indicate allocation percentage
- Color coding:
  - 🟢 Green: Fully allocated
  - 🟠 Orange: Partially allocated
  - 🔴 Red: Not allocated
- "Still needed" quantity displayed

**For Workers:**
- Workers can query materials by Task ID
- AI analyzes and provides recommendations
- Real-time status updates

## Technical Implementation

### Database Models
- **SitePlan**: name, imageUrl, annotations[]
- **Task**: Extended with taskId, sitePlanZone, materials[]
- **MaterialAllocation**: materialName, needed, allocated, unit

### Server Actions
- `getSitePlans()`: Fetch all site plans
- `createSitePlan()`: Create new site plan
- `deleteSitePlan()`: Remove site plan
- `updateSitePlanAnnotations()`: Update zones

### Components
- `SitePlanManagement`: Main library view
- `TaskAssignment`: Enhanced form with new fields
- `MaterialQuery`: AI-powered material lookup (worker section)

## Usage Examples

### Example 1: Assign Foundation Task
```
Task ID: TSK-001
Title: Pour Foundation - Section A
Description: Pour concrete foundation for building section A
Assigned To: [John Martinez, Lisa Thompson]
Priority: High
Site Plan: "Main Building Floor Plan"
Zone: "Section-A-Foundation"
Estimated Hours: 16
Materials:
  - Cement: 5000 kg needed, 3000 kg allocated
  - Steel Rebar: 1000 kg needed, 1000 kg allocated
  - Sand: 10000 kg needed, 7000 kg allocated
```

### Example 2: Electrical Installation
```
Task ID: TSK-002
Title: Install Electrical Wiring - Floor 2
Description: Complete electrical wiring for second floor
Assigned To: [David Wilson]
Priority: Medium
Site Plan: "Electrical Layout - Floor 2"
Zone: "Floor-2-East-Wing"
Estimated Hours: 24
Materials:
  - Copper Wire: 500 m needed, 500 m allocated
  - Junction Boxes: 20 units needed, 15 units allocated
  - Conduit Pipe: 200 m needed, 0 m allocated
```

## Benefits

### For Contractors:
- ✅ Centralized site plan management
- ✅ Complete task setup in one form
- ✅ Material allocation during assignment
- ✅ Better resource planning
- ✅ All data saved persistently

### For Workers:
- ✅ Clear site plan reference
- ✅ Know exact materials allocated
- ✅ Can query material status anytime
- ✅ Visual progress tracking

### For Engineers:
- ✅ View all site plans
- ✅ Track material usage per task
- ✅ Monitor resource allocation
- ✅ Better project oversight

## Future Enhancements

Potential improvements:
1. Site plan upload/creation interface
2. Interactive zone editing
3. Material auto-allocation from inventory
4. Material request workflow
5. Site plan versioning
6. Zone-based task filtering
7. Material cost tracking
8. Bulk task-site plan association
