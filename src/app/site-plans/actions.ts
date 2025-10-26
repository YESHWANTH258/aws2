'use server';
import type { SitePlan } from '@/types';
import connectDB from '@/lib/mongodb';
import { SitePlan as SitePlanModel } from '@/models/SitePlan';
import { revalidatePath } from 'next/cache';

// Helper function to convert MongoDB document to SitePlan type
const convertToSitePlan = (doc: any): SitePlan => {
  return {
    id: doc._id.toString(),
    name: doc.name,
    imageUrl: doc.imageUrl,
    annotations: doc.annotations.map((ann: any) => {
      const { _id, ...rest } = ann;
      return rest;
    }),
  };
};

export async function getSitePlans(): Promise<SitePlan[]> {
  console.log("Server Action: getSitePlans called. Fetching from MongoDB.");
  try {
    await connectDB();
    
    const sitePlans = await SitePlanModel.find()
      .sort({ createdAt: -1 })
      .lean();
    
    return sitePlans.map(convertToSitePlan);
  } catch (error) {
    console.error("Error fetching site plans from MongoDB:", error);
    return [];
  }
}

export async function createSitePlan(sitePlanData: Omit<SitePlan, 'id'>): Promise<SitePlan> {
  console.log("Server Action: createSitePlan called with data:", sitePlanData);
  try {
    await connectDB();
    
    const newSitePlan = new SitePlanModel(sitePlanData);
    const savedSitePlan = await newSitePlan.save();
    
    revalidatePath('/');
    return convertToSitePlan(savedSitePlan);
  } catch (error) {
    console.error("Error creating site plan in MongoDB:", error);
    throw new Error('Failed to create site plan in MongoDB.');
  }
}

export async function updateSitePlanAnnotations(sitePlanId: string, annotations: SitePlan['annotations']): Promise<SitePlan | null> {
  console.log("Server Action: updateSitePlanAnnotations called for site plan:", sitePlanId);
  try {
    await connectDB();
    
    const updatedSitePlan = await SitePlanModel.findByIdAndUpdate(
      sitePlanId,
      { annotations },
      { new: true, runValidators: true }
    );
    
    if (!updatedSitePlan) {
      throw new Error('Site plan not found');
    }
    
    revalidatePath('/');
    return convertToSitePlan(updatedSitePlan);
  } catch (error) {
    console.error("Error updating site plan annotations in MongoDB:", error);
    throw new Error('Failed to update site plan annotations in MongoDB.');
  }
}

export async function getSitePlanById(sitePlanId: string): Promise<SitePlan | null> {
  try {
    await connectDB();
    
    const sitePlan = await SitePlanModel.findById(sitePlanId).lean();
    return sitePlan ? convertToSitePlan(sitePlan) : null;
  } catch (error) {
    console.error("Error fetching site plan by ID from MongoDB:", error);
    return null;
  }
}

export async function deleteSitePlan(sitePlanId: string): Promise<boolean> {
  console.log("Server Action: deleteSitePlan called for site plan:", sitePlanId);
  try {
    await connectDB();
    
    const result = await SitePlanModel.findByIdAndDelete(sitePlanId);
    revalidatePath('/');
    
    return !!result;
  } catch (error) {
    console.error("Error deleting site plan from MongoDB:", error);
    throw new Error('Failed to delete site plan from MongoDB.');
  }
}
