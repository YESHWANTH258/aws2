'use client';

import React, { useState, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Upload, X, Camera, FileImage, AlertCircle, CheckCircle } from 'lucide-react';
import type { PhotoUploadResult, PhotoUploadOptions } from '@/lib/photo-upload';

interface PhotoUploadProps {
  taskId: string;
  workerId: string;
  category?: 'progress' | 'completion' | 'issue' | 'safety';
  onUploadComplete?: (results: PhotoUploadResult[]) => void;
  maxPhotos?: number;
  className?: string;
}

export function PhotoUpload({
  taskId,
  workerId,
  category = 'progress',
  onUploadComplete,
  maxPhotos = 5,
  className
}: PhotoUploadProps) {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadedPhotos, setUploadedPhotos] = useState<PhotoUploadResult[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    
    if (files.length + selectedFiles.length > maxPhotos) {
      toast({
        title: "Too Many Files",
        description: `Maximum ${maxPhotos} photos allowed`,
        variant: "destructive"
      });
      return;
    }

    // Validate file types and sizes
    const validFiles = files.filter(file => {
      if (!file.type.startsWith('image/')) {
        toast({
          title: "Invalid File Type",
          description: `${file.name} is not an image file`,
          variant: "destructive"
        });
        return false;
      }
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        toast({
          title: "File Too Large",
          description: `${file.name} is larger than 5MB`,
          variant: "destructive"
        });
        return false;
      }
      return true;
    });

    setSelectedFiles(prev => [...prev, ...validFiles]);
  };

  const removeFile = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const uploadPhotos = async () => {
    if (selectedFiles.length === 0) {
      toast({
        title: "No Files Selected",
        description: "Please select photos to upload",
        variant: "destructive"
      });
      return;
    }

    setUploading(true);
    setUploadProgress(0);

    try {
      const options: PhotoUploadOptions = {
        taskId,
        workerId,
        category
      };

      // Upload photos one by one to show progress
      const results: PhotoUploadResult[] = [];
      for (let i = 0; i < selectedFiles.length; i++) {
        const file = selectedFiles[i];
        
        // Dynamic import for client-side usage
        const { uploadTaskPhoto } = await import('@/lib/photo-upload');
        const result = await uploadTaskPhoto(file, options);
        results.push(result);
        
        setUploadProgress(((i + 1) / selectedFiles.length) * 100);
        
        if (result.success) {
          toast({
            title: "Photo Uploaded",
            description: `${file.name} uploaded successfully`,
            variant: "default"
          });
        } else {
          toast({
            title: "Upload Failed",
            description: result.error || `Failed to upload ${file.name}`,
            variant: "destructive"
          });
        }
      }

      setUploadedPhotos(prev => [...prev, ...results]);
      setSelectedFiles([]);
      onUploadComplete?.(results);

      const successCount = results.filter(r => r.success).length;
      if (successCount > 0) {
        toast({
          title: "Upload Complete",
          description: `${successCount} of ${results.length} photos uploaded successfully`,
          variant: "default"
        });
      }

    } catch (error) {
      console.error('Upload error:', error);
      toast({
        title: "Upload Error",
        description: "Failed to upload photos. Please try again.",
        variant: "destructive"
      });
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getCategoryColor = (cat: string) => {
    switch (cat) {
      case 'completion': return 'bg-green-500';
      case 'issue': return 'bg-red-500';
      case 'safety': return 'bg-yellow-500';
      default: return 'bg-blue-500';
    }
  };

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Camera className="h-5 w-5" />
          Upload Task Photos
        </CardTitle>
        <CardDescription>
          Upload photos to document task progress. Maximum {maxPhotos} photos allowed.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Category Badge */}
        <div className="flex items-center gap-2">
          <Label>Category:</Label>
          <Badge className={getCategoryColor(category)}>
            {category.charAt(0).toUpperCase() + category.slice(1)}
          </Badge>
        </div>

        {/* File Input */}
        <div className="space-y-2">
          <Label htmlFor="photo-upload">Select Photos</Label>
          <div className="flex items-center gap-2">
            <Input
              ref={fileInputRef}
              id="photo-upload"
              type="file"
              accept="image/*"
              multiple
              onChange={handleFileSelect}
              disabled={uploading}
              className="flex-1"
            />
            <Button
              variant="outline"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
            >
              <FileImage className="h-4 w-4 mr-1" />
              Browse
            </Button>
          </div>
        </div>

        {/* Selected Files */}
        {selectedFiles.length > 0 && (
          <div className="space-y-2">
            <Label>Selected Photos ({selectedFiles.length}/{maxPhotos})</Label>
            <div className="space-y-2 max-h-40 overflow-y-auto">
              {selectedFiles.map((file, index) => (
                <div key={index} className="flex items-center justify-between p-2 bg-muted rounded">
                  <div className="flex items-center gap-2">
                    <FileImage className="h-4 w-4" />
                    <span className="text-sm font-medium">{file.name}</span>
                    <span className="text-xs text-muted-foreground">
                      ({formatFileSize(file.size)})
                    </span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeFile(index)}
                    disabled={uploading}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Upload Progress */}
        {uploading && (
          <div className="space-y-2">
            <Label>Uploading Photos...</Label>
            <Progress value={uploadProgress} className="w-full" />
            <p className="text-sm text-muted-foreground">
              {Math.round(uploadProgress)}% complete
            </p>
          </div>
        )}

        {/* Upload Button */}
        <Button
          onClick={uploadPhotos}
          disabled={selectedFiles.length === 0 || uploading}
          className="w-full"
        >
          {uploading ? (
            <>
              <Upload className="h-4 w-4 mr-2 animate-pulse" />
              Uploading...
            </>
          ) : (
            <>
              <Upload className="h-4 w-4 mr-2" />
              Upload {selectedFiles.length} Photo{selectedFiles.length !== 1 ? 's' : ''}
            </>
          )}
        </Button>

        {/* Uploaded Photos Summary */}
        {uploadedPhotos.length > 0 && (
          <div className="space-y-2">
            <Label>Recently Uploaded</Label>
            <div className="space-y-1">
              {uploadedPhotos.slice(-3).map((result, index) => (
                <div key={index} className="flex items-center gap-2 text-sm">
                  {result.success ? (
                    <>
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <span>Photo uploaded successfully</span>
                    </>
                  ) : (
                    <>
                      <AlertCircle className="h-4 w-4 text-red-500" />
                      <span>Upload failed: {result.error}</span>
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}