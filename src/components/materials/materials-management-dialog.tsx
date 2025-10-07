'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Package, Plus, Edit } from 'lucide-react';
import { createMaterial, updateMaterialQuantity } from '@/app/materials/actions';
import { useToast } from '@/hooks/use-toast';
import type { Material } from '@/types';

interface MaterialsManagementDialogProps {
  materials: Material[];
  onMaterialUpdated?: (material: Material) => void;
  onMaterialCreated?: (material: Material) => void;
}

const statusColors: Record<Material['status'], string> = {
  'available': 'bg-green-100 text-green-800 border-green-300',
  'low-stock': 'bg-yellow-100 text-yellow-800 border-yellow-300',
  'out-of-stock': 'bg-red-100 text-red-800 border-red-300',
};

export function MaterialsManagementDialog({ 
  materials, 
  onMaterialUpdated, 
  onMaterialCreated 
}: MaterialsManagementDialogProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingMaterial, setEditingMaterial] = useState<Material | null>(null);
  const { toast } = useToast();

  const [createForm, setCreateForm] = useState({
    name: '',
    quantity: 0,
    unit: '',
    status: 'available' as Material['status'],
  });

  const [editForm, setEditForm] = useState({
    quantity: 0,
  });

  const handleCreateMaterial = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const newMaterial = await createMaterial(createForm);
      
      toast({
        title: "Material Created",
        description: `Material "${newMaterial.name}" has been created successfully.`,
      });

      setCreateForm({ name: '', quantity: 0, unit: '', status: 'available' });
      setShowCreateForm(false);

      if (onMaterialCreated) {
        onMaterialCreated(newMaterial);
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create material. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateQuantity = async (material: Material) => {
    setLoading(true);
    try {
      const updatedMaterial = await updateMaterialQuantity(material.id, editForm.quantity);
      
      toast({
        title: "Material Updated",
        description: `Material "${material.name}" quantity updated to ${editForm.quantity}.`,
      });

      setEditingMaterial(null);
      setEditForm({ quantity: 0 });

      if (onMaterialUpdated && updatedMaterial) {
        onMaterialUpdated(updatedMaterial);
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update material. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <Package className="mr-2 h-4 w-4" />
          Manage Materials
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Materials Management</DialogTitle>
          <DialogDescription>
            Manage construction materials inventory and stock levels.
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-medium">Materials Inventory</h3>
            <Button 
              size="sm" 
              onClick={() => setShowCreateForm(!showCreateForm)}
            >
              <Plus className="mr-2 h-4 w-4" />
              Add Material
            </Button>
          </div>

          {showCreateForm && (
            <form onSubmit={handleCreateMaterial} className="p-4 border rounded-lg space-y-3">
              <h4 className="font-medium">Create New Material</h4>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="name">Material Name</Label>
                  <Input
                    id="name"
                    value={createForm.name}
                    onChange={(e) => setCreateForm({ ...createForm, name: e.target.value })}
                    placeholder="e.g., Cement Bags"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="unit">Unit</Label>
                  <Input
                    id="unit"
                    value={createForm.unit}
                    onChange={(e) => setCreateForm({ ...createForm, unit: e.target.value })}
                    placeholder="e.g., bags, meters"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="quantity">Initial Quantity</Label>
                  <Input
                    id="quantity"
                    type="number"
                    value={createForm.quantity}
                    onChange={(e) => setCreateForm({ ...createForm, quantity: parseInt(e.target.value) || 0 })}
                    min="0"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="status">Status</Label>
                  <Select value={createForm.status} onValueChange={(value) => setCreateForm({ ...createForm, status: value as Material['status'] })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="available">Available</SelectItem>
                      <SelectItem value="low-stock">Low Stock</SelectItem>
                      <SelectItem value="out-of-stock">Out of Stock</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="flex gap-2">
                <Button type="submit" disabled={loading}>
                  {loading ? "Creating..." : "Create Material"}
                </Button>
                <Button type="button" variant="outline" onClick={() => setShowCreateForm(false)}>
                  Cancel
                </Button>
              </div>
            </form>
          )}

          <div className="space-y-3">
            {materials.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">No materials available.</p>
            ) : (
              materials.map((material) => (
                <div key={material.id} className="p-4 border rounded-lg">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h4 className="font-medium">{material.name}</h4>
                      <p className="text-sm text-muted-foreground">
                        Quantity: {material.quantity} {material.unit}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className={statusColors[material.status]}>
                        {material.status.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                      </Badge>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setEditingMaterial(material);
                          setEditForm({ quantity: material.quantity });
                        }}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {editingMaterial && (
          <div className="border-t pt-4">
            <h4 className="font-medium mb-3">Update Quantity for: {editingMaterial.name}</h4>
            <div className="flex gap-3">
              <div className="flex-1">
                <Label htmlFor="editQuantity">New Quantity</Label>
                <Input
                  id="editQuantity"
                  type="number"
                  value={editForm.quantity}
                  onChange={(e) => setEditForm({ quantity: parseInt(e.target.value) || 0 })}
                  min="0"
                />
              </div>
              <div className="flex gap-2">
                <Button 
                  onClick={() => handleUpdateQuantity(editingMaterial)} 
                  disabled={loading}
                >
                  {loading ? "Updating..." : "Update"}
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setEditingMaterial(null);
                    setEditForm({ quantity: 0 });
                  }}
                >
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
