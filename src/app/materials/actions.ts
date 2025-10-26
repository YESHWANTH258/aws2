'use server';
import type { Material } from '@/types';
import connectDB from '@/lib/mongodb';
import { Material as MaterialModel } from '@/models/Material';
import { revalidatePath } from 'next/cache';
import mongoose from 'mongoose';

// Helper function to convert MongoDB document to Material type
const convertToMaterial = (doc: any): Material => {
  return {
    id: doc._id.toString(),
    name: doc.name,
    quantity: doc.quantity,
    unit: doc.unit,
    status: doc.status,
  };
};

export async function getMaterials(): Promise<Material[]> {
  console.log("Server Action: getMaterials called. Fetching from MongoDB.");
  try {
    await connectDB();
    
    const materials = await MaterialModel.find()
      .sort({ name: 1 })
      .lean();
    
    return materials.map(convertToMaterial);
  } catch (error) {
    console.error("Error fetching materials from MongoDB:", error);
    return [];
  }
}

export async function createMaterial(materialData: Omit<Material, 'id'>): Promise<Material> {
  console.log("Server Action: createMaterial called with data:", materialData);
  try {
    await connectDB();
    
    const newMaterial = new MaterialModel(materialData);
    const savedMaterial = await newMaterial.save();
    
    revalidatePath('/');
    return convertToMaterial(savedMaterial);
  } catch (error) {
    console.error("Error creating material in MongoDB:", error);
    throw new Error('Failed to create material in MongoDB.');
  }
}

export async function updateMaterialQuantity(materialId: string, quantity: number): Promise<Material | null> {
  console.log("Server Action: updateMaterialQuantity called for material:", materialId, "to quantity:", quantity);
  try {
    await connectDB();
    
    // Determine status based on quantity
    let status: Material['status'] = 'available';
    if (quantity === 0) {
      status = 'out-of-stock';
    } else if (quantity < 10) { // Assuming 10 is the low stock threshold
      status = 'low-stock';
    }
    
    // Check if materialId is a valid MongoDB ObjectId
    let query: any;
    
    if (mongoose.Types.ObjectId.isValid(materialId)) {
      // If valid ObjectId, search by _id
      query = { _id: materialId };
    } else {
      // Otherwise, search by name
      query = { name: materialId };
    }
    
    const updatedMaterial = await MaterialModel.findOneAndUpdate(
      query,
      { quantity, status },
      { new: true, runValidators: true }
    );
    
    if (!updatedMaterial) {
      throw new Error('Material not found');
    }
    
    revalidatePath('/');
    return convertToMaterial(updatedMaterial);
  } catch (error) {
    console.error("Error updating material quantity in MongoDB:", error);
    throw new Error(`Failed to update material quantity: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export async function getMaterialById(materialId: string): Promise<Material | null> {
  try {
    await connectDB();
    
    const material = await MaterialModel.findById(materialId).lean();
    return material ? convertToMaterial(material) : null;
  } catch (error) {
    console.error("Error fetching material by ID from MongoDB:", error);
    return null;
  }
}

export async function getMaterialsByStatus(status: Material['status']): Promise<Material[]> {
  try {
    await connectDB();
    
    const materials = await MaterialModel.find({ status })
      .sort({ name: 1 })
      .lean();
    
    return materials.map(convertToMaterial);
  } catch (error) {
    console.error("Error fetching materials by status from MongoDB:", error);
    return [];
  }
}
