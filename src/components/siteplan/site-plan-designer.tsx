'use client';

import React, { useState, useRef, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { 
  Save, Upload, Download, Plus, Minus, Square, Circle,
  Move, Trash2, Copy, Layers, Grid, Ruler, MapPin
} from 'lucide-react';

interface Zone {
  id: string;
  type: 'rectangle' | 'circle';
  x: number;
  y: number;
  width: number;
  height: number;
  radius?: number;
  label: string;
  color: string;
  description?: string;
}

interface SitePlan {
  id: string;
  name: string;
  projectId: string;
  designedBy: string;
  dimensions: { width: number; height: number };
  zones: Zone[];
  backgroundImage?: string;
  description?: string;
  version: number;
  status: 'draft' | 'review' | 'approved' | 'rejected';
  createdAt: string;
  updatedAt: string;
}

interface SitePlanDesignerProps {
  projectId: string;
  engineerId: string;
  existingPlan?: SitePlan;
  onPlanSaved?: (plan: SitePlan) => void;
  className?: string;
}

const ZONE_COLORS = [
  '#3B82F6', '#EF4444', '#10B981', '#F59E0B', 
  '#8B5CF6', '#EC4899', '#06B6D4', '#84CC16'
];

const ZONE_TYPES = [
  { value: 'foundation', label: 'Foundation', icon: '🏗️' },
  { value: 'ground-floor', label: 'Ground Floor', icon: '🏠' },
  { value: 'upper-floor', label: 'Upper Floor', icon: '🏢' },
  { value: 'roof', label: 'Roof', icon: '🏠' },
  { value: 'parking', label: 'Parking', icon: '🚗' },
  { value: 'garden', label: 'Garden', icon: '🌳' },
  { value: 'utility', label: 'Utility', icon: '⚡' },
  { value: 'storage', label: 'Storage', icon: '📦' },
];

export function SitePlanDesigner({
  projectId,
  engineerId,
  existingPlan,
  onPlanSaved,
  className
}: SitePlanDesignerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const [plan, setPlan] = useState<SitePlan>(() => ({
    id: existingPlan?.id || `plan-${Date.now()}`,
    name: existingPlan?.name || '',
    projectId,
    designedBy: engineerId,
    dimensions: existingPlan?.dimensions || { width: 800, height: 600 },
    zones: existingPlan?.zones || [],
    backgroundImage: existingPlan?.backgroundImage,
    description: existingPlan?.description || '',
    version: existingPlan?.version || 1,
    status: existingPlan?.status || 'draft',
    createdAt: existingPlan?.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }));

  const [selectedTool, setSelectedTool] = useState<'select' | 'rectangle' | 'circle'>('select');
  const [selectedZone, setSelectedZone] = useState<string | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [startPoint, setStartPoint] = useState<{ x: number; y: number } | null>(null);
  const [showGrid, setShowGrid] = useState(true);
  const [zoomLevel, setZoomLevel] = useState(1);

  // Drawing functions
  const drawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw grid
    if (showGrid) {
      ctx.strokeStyle = '#e5e7eb';
      ctx.lineWidth = 1;
      const gridSize = 20 * zoomLevel;
      
      for (let x = 0; x <= canvas.width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }
      
      for (let y = 0; y <= canvas.height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }
    }

    // Draw background image if exists
    if (plan.backgroundImage) {
      const img = new Image();
      img.onload = () => {
        ctx.globalAlpha = 0.5;
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        ctx.globalAlpha = 1.0;
        drawZones();
      };
      img.src = plan.backgroundImage;
    } else {
      drawZones();
    }

    function drawZones() {
      // Draw zones
      plan.zones.forEach(zone => {
        ctx.fillStyle = zone.color + '40';
        ctx.strokeStyle = zone.color;
        ctx.lineWidth = selectedZone === zone.id ? 3 : 2;

        if (zone.type === 'rectangle') {
          ctx.fillRect(zone.x * zoomLevel, zone.y * zoomLevel, zone.width * zoomLevel, zone.height * zoomLevel);
          ctx.strokeRect(zone.x * zoomLevel, zone.y * zoomLevel, zone.width * zoomLevel, zone.height * zoomLevel);
        } else if (zone.type === 'circle') {
          ctx.beginPath();
          ctx.arc((zone.x + zone.width/2) * zoomLevel, (zone.y + zone.height/2) * zoomLevel, (zone.radius || zone.width/2) * zoomLevel, 0, 2 * Math.PI);
          ctx.fill();
          ctx.stroke();
        }

        // Draw label
        ctx.fillStyle = '#1f2937';
        ctx.font = '12px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(
          zone.label, 
          (zone.x + zone.width/2) * zoomLevel, 
          (zone.y + zone.height/2) * zoomLevel
        );
      });
    }
  }, [plan, selectedZone, showGrid, zoomLevel]);

  React.useEffect(() => {
    drawCanvas();
  }, [drawCanvas]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) / zoomLevel;
    const y = (e.clientY - rect.top) / zoomLevel;

    if (selectedTool === 'select') {
      // Select zone
      const clickedZone = plan.zones.find(zone => {
        if (zone.type === 'rectangle') {
          return x >= zone.x && x <= zone.x + zone.width &&
                 y >= zone.y && y <= zone.y + zone.height;
        } else if (zone.type === 'circle') {
          const centerX = zone.x + zone.width/2;
          const centerY = zone.y + zone.height/2;
          const distance = Math.sqrt((x - centerX)**2 + (y - centerY)**2);
          return distance <= (zone.radius || zone.width/2);
        }
        return false;
      });
      
      setSelectedZone(clickedZone?.id || null);
    } else {
      // Start drawing
      if (!isDrawing) {
        setIsDrawing(true);
        setStartPoint({ x, y });
      }
    }
  };

  const handleCanvasMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !startPoint) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) / zoomLevel;
    const y = (e.clientY - rect.top) / zoomLevel;

    // Redraw canvas with preview
    drawCanvas();
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.strokeStyle = '#3b82f6';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);

    if (selectedTool === 'rectangle') {
      const width = x - startPoint.x;
      const height = y - startPoint.y;
      ctx.strokeRect(startPoint.x * zoomLevel, startPoint.y * zoomLevel, width * zoomLevel, height * zoomLevel);
    } else if (selectedTool === 'circle') {
      const radius = Math.sqrt((x - startPoint.x)**2 + (y - startPoint.y)**2);
      ctx.beginPath();
      ctx.arc(startPoint.x * zoomLevel, startPoint.y * zoomLevel, radius * zoomLevel, 0, 2 * Math.PI);
      ctx.stroke();
    }

    ctx.setLineDash([]);
  };

  const handleCanvasMouseUp = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !startPoint) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) / zoomLevel;
    const y = (e.clientY - rect.top) / zoomLevel;

    // Create new zone
    const newZone: Zone = {
      id: `zone-${Date.now()}`,
      type: selectedTool as 'rectangle' | 'circle',
      x: Math.min(startPoint.x, x),
      y: Math.min(startPoint.y, y),
      width: Math.abs(x - startPoint.x),
      height: Math.abs(y - startPoint.y),
      label: `Zone ${plan.zones.length + 1}`,
      color: ZONE_COLORS[plan.zones.length % ZONE_COLORS.length]
    };

    if (selectedTool === 'circle') {
      newZone.radius = Math.sqrt((x - startPoint.x)**2 + (y - startPoint.y)**2);
      newZone.x = startPoint.x - newZone.radius;
      newZone.y = startPoint.y - newZone.radius;
      newZone.width = newZone.radius * 2;
      newZone.height = newZone.radius * 2;
    }

    setPlan(prev => ({
      ...prev,
      zones: [...prev.zones, newZone],
      updatedAt: new Date().toISOString()
    }));

    setIsDrawing(false);
    setStartPoint(null);
    setSelectedTool('select');
  };

  const updateZone = (zoneId: string, updates: Partial<Zone>) => {
    setPlan(prev => ({
      ...prev,
      zones: prev.zones.map(zone => 
        zone.id === zoneId ? { ...zone, ...updates } : zone
      ),
      updatedAt: new Date().toISOString()
    }));
  };

  const deleteZone = (zoneId: string) => {
    setPlan(prev => ({
      ...prev,
      zones: prev.zones.filter(zone => zone.id !== zoneId),
      updatedAt: new Date().toISOString()
    }));
    setSelectedZone(null);
  };

  const handleSavePlan = async () => {
    if (!plan.name.trim()) {
      toast({
        title: "Validation Error",
        description: "Please provide a name for the site plan",
        variant: "destructive"
      });
      return;
    }

    try {
      // Here you would save to your backend
      console.log('Saving site plan:', plan);
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      onPlanSaved?.(plan);
      
      toast({
        title: "Site Plan Saved",
        description: `Site plan "${plan.name}" has been saved successfully`,
        variant: "default"
      });
    } catch (error) {
      toast({
        title: "Save Failed",
        description: "Failed to save site plan. Please try again.",
        variant: "destructive"
      });
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setPlan(prev => ({
          ...prev,
          backgroundImage: event.target?.result as string,
          updatedAt: new Date().toISOString()
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const selectedZoneData = selectedZone ? plan.zones.find(z => z.id === selectedZone) : null;

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Layers className="h-5 w-5" />
            Site Plan Designer
          </CardTitle>
          <CardDescription>
            Design custom site layouts for your construction projects
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="plan-name">Plan Name</Label>
              <Input
                id="plan-name"
                value={plan.name}
                onChange={(e) => setPlan(prev => ({ ...prev, name: e.target.value }))}
                placeholder="e.g., Residential Complex Layout"
              />
            </div>
            <div>
              <Label htmlFor="plan-description">Description</Label>
              <Input
                id="plan-description"
                value={plan.description}
                onChange={(e) => setPlan(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Brief description of the layout"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Tools Panel */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-lg">Tools</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Drawing Tools */}
            <div>
              <Label className="text-sm font-medium">Drawing Tools</Label>
              <div className="grid grid-cols-1 gap-2 mt-2">
                <Button
                  variant={selectedTool === 'select' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedTool('select')}
                >
                  <Move className="h-4 w-4 mr-2" />
                  Select
                </Button>
                <Button
                  variant={selectedTool === 'rectangle' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedTool('rectangle')}
                >
                  <Square className="h-4 w-4 mr-2" />
                  Rectangle
                </Button>
                <Button
                  variant={selectedTool === 'circle' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedTool('circle')}
                >
                  <Circle className="h-4 w-4 mr-2" />
                  Circle
                </Button>
              </div>
            </div>

            {/* View Controls */}
            <div>
              <Label className="text-sm font-medium">View</Label>
              <div className="space-y-2 mt-2">
                <Button
                  variant={showGrid ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setShowGrid(!showGrid)}
                  className="w-full"
                >
                  <Grid className="h-4 w-4 mr-2" />
                  Grid
                </Button>
                <div className="flex items-center space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setZoomLevel(Math.max(0.5, zoomLevel - 0.1))}
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <span className="text-sm">{Math.round(zoomLevel * 100)}%</span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setZoomLevel(Math.min(2, zoomLevel + 0.1))}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>

            {/* Background Image */}
            <div>
              <Label className="text-sm font-medium">Background</Label>
              <div className="space-y-2 mt-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full"
                >
                  <Upload className="h-4 w-4 mr-2" />
                  Upload Image
                </Button>
              </div>
            </div>

            {/* Save Actions */}
            <div className="pt-4 border-t">
              <Button onClick={handleSavePlan} className="w-full">
                <Save className="h-4 w-4 mr-2" />
                Save Plan
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Canvas */}
        <Card className="lg:col-span-2">
          <CardContent className="p-4">
            <div className="border rounded-lg overflow-hidden">
              <canvas
                ref={canvasRef}
                width={plan.dimensions.width}
                height={plan.dimensions.height}
                className="cursor-crosshair"
                onClick={handleCanvasClick}
                onMouseMove={handleCanvasMouseMove}
                onMouseUp={handleCanvasMouseUp}
                style={{
                  width: '100%',
                  height: 'auto',
                  maxHeight: '500px'
                }}
              />
            </div>
          </CardContent>
        </Card>

        {/* Properties Panel */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-lg">Properties</CardTitle>
          </CardHeader>
          <CardContent>
            {selectedZoneData ? (
              <div className="space-y-4">
                <div>
                  <Label htmlFor="zone-label">Zone Label</Label>
                  <Input
                    id="zone-label"
                    value={selectedZoneData.label}
                    onChange={(e) => updateZone(selectedZoneData.id, { label: e.target.value })}
                  />
                </div>
                
                <div>
                  <Label htmlFor="zone-description">Description</Label>
                  <Textarea
                    id="zone-description"
                    value={selectedZoneData.description || ''}
                    onChange={(e) => updateZone(selectedZoneData.id, { description: e.target.value })}
                    rows={3}
                  />
                </div>

                <div>
                  <Label>Color</Label>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {ZONE_COLORS.map(color => (
                      <button
                        key={color}
                        className={`w-8 h-8 rounded-full border-2 ${
                          selectedZoneData.color === color ? 'border-gray-800' : 'border-gray-300'
                        }`}
                        style={{ backgroundColor: color }}
                        onClick={() => updateZone(selectedZoneData.id, { color })}
                      />
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t">
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => deleteZone(selectedZoneData.id)}
                    className="w-full"
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete Zone
                  </Button>
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <MapPin className="h-12 w-12 mx-auto text-gray-400 mb-2" />
                <p className="text-sm text-gray-500">
                  Select a zone to edit its properties
                </p>
              </div>
            )}

            {/* Zone List */}
            <div className="mt-6 pt-4 border-t">
              <Label className="text-sm font-medium">Zones ({plan.zones.length})</Label>
              <div className="space-y-2 mt-2">
                {plan.zones.map(zone => (
                  <div
                    key={zone.id}
                    className={`flex items-center justify-between p-2 rounded border cursor-pointer ${
                      selectedZone === zone.id ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
                    }`}
                    onClick={() => setSelectedZone(zone.id)}
                  >
                    <div className="flex items-center gap-2">
                      <div
                        className="w-4 h-4 rounded"
                        style={{ backgroundColor: zone.color }}
                      />
                      <span className="text-sm">{zone.label}</span>
                    </div>
                    <Badge variant="outline">{zone.type}</Badge>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}