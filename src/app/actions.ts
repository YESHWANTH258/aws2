'use server';
import { processCommentWithAI } from '@/lib/ai-service';
import type { RouteCommentInput, RouteCommentOutput } from '@/ai/flows/route-comments';
import { queryMaterials, type QueryMaterialsInput, type QueryMaterialsOutput } from '@/ai/flows/query-materials';
import { getTaskById } from '@/app/tasks/actions';
import connectDB from '@/lib/mongodb';
import { Task as TaskModel } from '@/models/Task';

export async function handleCommentSubmission(input: RouteCommentInput): Promise<RouteCommentOutput> {
  try {
    console.log("Processing comment with AI:", input.comment);
    
    const result = await processCommentWithAI(input.comment);
    
    console.log("AI Response:", result);
    
    // Convert AIResponse to RouteCommentOutput format with resource allocation
    let message = `${result.reasoning} (Confidence: ${Math.round(result.confidence * 100)}%)`;
    
    if (result.resourceAllocation) {
      const resources = result.resourceAllocation;
      let resourceText = '\n\nResource Allocation:';
      
      if (resources.materials.cement) resourceText += `\n• Cement: ${resources.materials.cement}`;
      if (resources.materials.interior) resourceText += `\n• Interior: ${resources.materials.interior}`;
      if (resources.materials.steel) resourceText += `\n• Steel: ${resources.materials.steel}`;
      if (resources.materials.sand) resourceText += `\n• Sand: ${resources.materials.sand}`;
      if (resources.materials.other && resources.materials.other.length > 0) {
        resourceText += `\n• Other: ${resources.materials.other.join(', ')}`;
      }
      
      if (resources.equipment && resources.equipment.length > 0) {
        resourceText += `\n• Equipment: ${resources.equipment.join(', ')}`;
      }
      
      resourceText += `\n• Priority: ${resources.priority.toUpperCase()}`;
      resourceText += `\n• Reason: ${resources.reasoning}`;
      
      message += resourceText;
    }

    return {
      category: mapRouteToCategory(result.routedTo),
      routeTo: result.routedTo !== 'general' ? result.routedTo : undefined,
      message
    };
  } catch (error) {
    console.error("Error processing comment with AI:", error);
    
    // Fallback response in correct format
    return {
      category: 'record',
      message: 'AI processing failed. Using fallback response. Please review manually.'
    };
  }
}

// Helper function to map route categories to comment categories
function mapRouteToCategory(routedTo: string): 'request' | 'notification' | 'safety_hazard' | 'record' {
  switch (routedTo) {
    case 'safety':
      return 'safety_hazard';
    case 'quality':
    case 'schedule':
    case 'materials':
    case 'equipment':
      return 'notification';
    default:
      return 'record';
  }
}

// Server action for querying material allocations
export async function handleMaterialQuery(input: { taskId: string; workerId: string }): Promise<QueryMaterialsOutput> {
  try {
    console.log('Querying materials for:', input);
    
    // Connect to database
    await connectDB();
    
    // Find task by taskId (not MongoDB _id)
    const task = await TaskModel.findOne({ taskId: input.taskId }).lean();
    
    if (!task) {
      throw new Error(`Task with ID ${input.taskId} not found`);
    }
    
    // Check if task has materials
    if (!task.materials || task.materials.length === 0) {
      return {
        summary: `Task ${input.taskId} currently has no materials allocated.`,
        materials: [],
        recommendations: 'No materials have been added to this task yet. Please add material requirements when creating or updating the task.',
      };
    }
    
    // Prepare task data for AI
    const taskData = JSON.stringify({
      taskId: task.taskId,
      title: task.title,
      description: task.description,
      status: task.status,
      materials: task.materials,
    });
    
    // Call AI flow
    const queryInput: QueryMaterialsInput = {
      taskId: input.taskId,
      workerId: input.workerId,
      taskData,
    };
    
    const result = await queryMaterials(queryInput);
    console.log('AI material query result:', result);
    
    return result;
  } catch (error) {
    console.error('Error querying materials:', error);
    throw new Error(`Failed to query materials: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}
