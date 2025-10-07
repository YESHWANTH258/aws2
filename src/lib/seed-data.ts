import connectDB from './mongodb';
import { Task } from '@/models/Task';
import { User } from '@/models/User';
import { SitePlan } from '@/models/SitePlan';
import { Material } from '@/models/Material';
import { mockUsers, mockTasks, mockSitePlans, mockMaterials } from './mock-data';

export async function seedDatabase() {
  try {
    await connectDB();
    console.log('Connected to MongoDB');

    // Clear existing data
    await Promise.all([
      Task.deleteMany({}),
      User.deleteMany({}),
      SitePlan.deleteMany({}),
      Material.deleteMany({}),
    ]);
    console.log('Cleared existing data');

    // Seed users
    const users = await User.insertMany(mockUsers);
    console.log(`Seeded ${users.length} users`);

    // Seed materials
    const materials = await Material.insertMany(mockMaterials);
    console.log(`Seeded ${materials.length} materials`);

    // Seed site plans
    const sitePlans = await SitePlan.insertMany(mockSitePlans);
    console.log(`Seeded ${sitePlans.length} site plans`);

    // Seed tasks (convert dates to Date objects)
    const tasksWithDates = mockTasks.map(task => ({
      ...task,
      dueDate: task.dueDate ? new Date(task.dueDate) : undefined,
      completedAt: task.completedAt ? new Date(task.completedAt) : undefined,
    }));
    const tasks = await Task.insertMany(tasksWithDates);
    console.log(`Seeded ${tasks.length} tasks`);

    console.log('Database seeding completed successfully!');
    return {
      users: users.length,
      tasks: tasks.length,
      sitePlans: sitePlans.length,
      materials: materials.length,
    };
  } catch (error) {
    console.error('Error seeding database:', error);
    throw error;
  }
}

// Function to run seeding from command line
if (require.main === module) {
  seedDatabase()
    .then((result) => {
      console.log('Seeding result:', result);
      process.exit(0);
    })
    .catch((error) => {
      console.error('Seeding failed:', error);
      process.exit(1);
    });
}
