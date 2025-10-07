'use server';
import { processCommentWithAI } from '@/lib/ai-service';
import type { RouteCommentInput, RouteCommentOutput } from '@/ai/flows/route-comments';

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
