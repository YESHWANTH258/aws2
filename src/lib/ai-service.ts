// AI Service for Construction Comments
// Supports both Gemini and Groq APIs

export interface AIResponse {
  routedTo: string;
  confidence: number;
  reasoning: string;
  suggestedActions: string[];
  resourceAllocation?: {
    workerId?: string; // Added worker ID
    taskId?: string;   // Added task ID
    materials: {
      cement?: string;
      interior?: string;
      steel?: string;
      bricks?: string;
      sand?: string;
      other?: string[];
    };
    equipment?: string[];
    priority: 'high' | 'medium' | 'low';
    reasoning: string;
    progress?: number; // Added progress tracking
  };
}

export async function processCommentWithAI(
  comment: string, 
  workerId?: string, 
  taskId?: string
): Promise<AIResponse> {
  console.log("🤖 AI Processing started for comment:", comment.substring(0, 50) + "...");
  
  // Try Groq API first (faster and more reliable)
  if (process.env.GROQ_API_KEY) {
    console.log("✅ Groq API key found, using free Groq models");
    try {
      const result = await processWithGroq(comment, workerId, taskId);
      console.log("🎉 Groq AI processing successful!");
      return result;
    } catch (error) {
      console.error("❌ Groq API error:", error);
    }
  } else {
    console.log("⚠️ No Groq API key found");
  }

  // Fallback to Gemini API
  if (process.env.GOOGLE_API_KEY || process.env.GEMINI_API_KEY) {
    try {
      return await processWithGemini(comment, workerId, taskId);
    } catch (error) {
      console.error("Gemini API error:", error);
    }
  }

  // Final fallback - smart mock response
  return generateSmartMockResponse(comment, workerId, taskId);
}

async function processWithGroq(comment: string, workerId?: string, taskId?: string): Promise<AIResponse> {
  const { Groq } = await import('groq-sdk');
  const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY,
  });

  const prompt = `
You are an AI assistant for a construction management system. Analyze the following construction comment and determine:

1. Which category it belongs to: 'safety', 'quality', 'schedule', 'materials', 'equipment', 'general'
2. Confidence level (0-1)
3. Reasoning for your decision
4. Suggested actions
5. Resource allocation recommendations (if applicable)

Comment: "${comment}"
Worker ID: ${workerId || 'Not specified'}
Task ID: ${taskId || 'Not specified'}

For resource allocation, consider:
- Foundation/structural work needs: cement, steel, sand
- Interior work needs: paint, tiles, fixtures, electrical components
- Safety work needs: helmets, harnesses, barriers
- Task type determines material priority

Respond in JSON format:
{
  "routedTo": "category",
  "confidence": 0.8,
  "reasoning": "explanation",
  "suggestedActions": ["action1", "action2"],
  "resourceAllocation": {
    "workerId": "${workerId || 'auto-assign'}",
    "taskId": "${taskId || 'new-task'}",
    "materials": {
      "cement": "quantity if needed",
      "interior": "items if needed",
      "steel": "quantity if needed",
      "other": ["additional materials"]
    },
    "equipment": ["required equipment"],
    "priority": "high|medium|low",
    "reasoning": "why these resources are needed",
    "progress": 0
  }
}
`;

  // Try different free models in order of preference (updated to current available models)
  const freeModels = [
    "llama-3.1-8b-instant",    // Primary free model
    "llama-3.1-70b-versatile", // Alternative free model
    "mixtral-8x7b-32768",      // Another free option
    "gemma2-9b-it"             // Backup option
  ];

  let completion;
  let lastError;

  for (const model of freeModels) {
    try {
      console.log(`Trying Groq model: ${model}`);
      completion = await groq.chat.completions.create({
        messages: [
          {
            role: "user",
            content: prompt,
          },
        ],
        model: model,
        temperature: 0.3,
        max_tokens: 300, // Reduced for faster response
        top_p: 0.9,
      });
      console.log(`Successfully used model: ${model}`);
      break;
    } catch (error) {
      console.log(`Model ${model} failed:`, error);
      lastError = error;
      continue;
    }
  }

  if (!completion) {
    throw lastError || new Error("All Groq models failed");
  }

  const response = completion.choices[0]?.message?.content;
  if (response) {
    try {
      return JSON.parse(response);
    } catch (error) {
      console.error("Failed to parse Groq response:", error);
    }
  }

  throw new Error("Invalid response from Groq API");
}

async function processWithGemini(comment: string, workerId?: string, taskId?: string): Promise<AIResponse> {
  // This would use the existing Gemini flow
  // For now, we'll use the existing routeComment flow and convert the response
  const { routeComment } = await import('@/ai/flows/route-comments');
  const result = await routeComment({ 
    comment, 
    taskId: 'temp-task-id', 
    workerId: workerId || 'temp-worker-id'
  });
  
  // Convert RouteCommentOutput to AIResponse format
  return {
    routedTo: result.routeTo || 'general',
    confidence: 0.8, // Default confidence for Gemini
    reasoning: result.message,
    suggestedActions: ['Process according to category: ' + result.category]
  };
}

function generateSmartMockResponse(comment: string, workerId?: string, taskId?: string): AIResponse {
  const lowerComment = comment.toLowerCase();
  
  // Simple keyword-based routing
  let routedTo = 'general';
  let confidence = 0.6;
  let reasoning = 'Analyzed using keyword matching';
  let suggestedActions = ['Review comment manually', 'Assign to appropriate team member'];
  let resourceAllocation = undefined;

  if (lowerComment.includes('safety') || lowerComment.includes('danger') || lowerComment.includes('hazard')) {
    routedTo = 'safety';
    confidence = 0.8;
    reasoning = 'Comment contains safety-related keywords';
    suggestedActions = ['Immediate safety review required', 'Notify safety officer', 'Stop work if necessary'];
    resourceAllocation = {
      workerId: workerId || 'WRK001',
      taskId: taskId || 'TSK-SAFETY-001',
      materials: { other: ['Safety helmets', 'Safety barriers', 'Warning signs'] },
      equipment: ['Safety harnesses', 'First aid kit'],
      priority: 'high' as const,
      reasoning: 'Safety issues require immediate attention and protective equipment',
      progress: 0
    };
  } else if (lowerComment.includes('quality') || lowerComment.includes('defect') || lowerComment.includes('issue')) {
    routedTo = 'quality';
    confidence = 0.7;
    reasoning = 'Comment contains quality-related keywords';
    suggestedActions = ['Quality inspection needed', 'Document the issue', 'Notify quality control'];
  } else if (lowerComment.includes('delay') || lowerComment.includes('schedule') || lowerComment.includes('time')) {
    routedTo = 'schedule';
    confidence = 0.7;
    reasoning = 'Comment contains schedule-related keywords';
    suggestedActions = ['Update project timeline', 'Notify project manager', 'Assess impact on other tasks'];
  } else if (lowerComment.includes('material') || lowerComment.includes('supply') || lowerComment.includes('delivery')) {
    routedTo = 'materials';
    confidence = 0.7;
    reasoning = 'Comment contains material-related keywords';
    suggestedActions = ['Check inventory levels', 'Contact supplier', 'Update material requirements'];
    
    // Smart resource allocation based on task type keywords
    if (lowerComment.includes('foundation') || lowerComment.includes('concrete') || lowerComment.includes('structural')) {
      resourceAllocation = {
        workerId: workerId || 'WRK002',
        taskId: taskId || 'TSK-FOUNDATION-001',
        materials: { cement: '25-50 bags', steel: '500-1000 kg', sand: '5-10 cubic meters' },
        equipment: ['Concrete mixer', 'Vibrator', 'Level'],
        priority: 'high' as const,
        reasoning: 'Foundation work requires cement, steel reinforcement, and sand',
        progress: 0
      };
    } else if (lowerComment.includes('interior') || lowerComment.includes('painting') || lowerComment.includes('tiles') || lowerComment.includes('electrical')) {
      resourceAllocation = {
        workerId: workerId || 'WRK003',
        taskId: taskId || 'TSK-INTERIOR-001',
        materials: { interior: 'Paint, tiles, electrical fixtures', other: ['Wires', 'Switches', 'Sockets'] },
        equipment: ['Paint brushes', 'Tile cutter', 'Electrical tools'],
        priority: 'medium' as const,
        reasoning: 'Interior work focuses on finishing materials and electrical components',
        progress: 0
      };
    } else {
      resourceAllocation = {
        workerId: workerId || 'WRK001',
        taskId: taskId || 'TSK-GENERAL-001',
        materials: { cement: '10-25 bags', other: ['General construction materials'] },
        equipment: ['Basic tools'],
        priority: 'medium' as const,
        reasoning: 'General construction work - standard material allocation',
        progress: 0
      };
    }
  } else if (lowerComment.includes('equipment') || lowerComment.includes('machine') || lowerComment.includes('tool')) {
    routedTo = 'equipment';
    confidence = 0.7;
    reasoning = 'Comment contains equipment-related keywords';
    suggestedActions = ['Equipment maintenance check', 'Notify equipment manager', 'Schedule repair if needed'];
    resourceAllocation = {
      workerId: workerId || 'WRK004',
      taskId: taskId || 'TSK-EQUIPMENT-001',
      materials: {},
      equipment: ['Maintenance tools', 'Replacement parts'],
      priority: 'medium' as const,
      reasoning: 'Equipment issues require maintenance resources',
      progress: 0
    };
  }

  return {
    routedTo,
    confidence,
    reasoning,
    suggestedActions,
    resourceAllocation
  };
}
