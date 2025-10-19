'use client';

import { useState } from 'react';
import { useFirebase } from '@/firebase';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { Upload, X, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { v4 as uuidv4 } from 'uuid';
import { toast } from 'sonner';

interface ImageUploaderProps {
  onUpload: (url: string) => void;
  onRemove: (url: string) => void;
  images: string[];
}

export function ImageUploader({ onUpload, onRemove, images }: ImageUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const { storage } = useFirebase();

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const file = e.target.files[0];
      setUploading(true);
      try {
        const storageRef = ref(storage, `images/${uuidv4()}-${file.name}`);
        const snapshot = await uploadBytes(storageRef, file);
        const downloadURL = await getDownloadURL(snapshot.ref);
        onUpload(downloadURL);
        toast.success('Image uploaded successfully!');
      } catch (error) {
        console.error('Error uploading image:', error);
        toast.error('Failed to upload image.');
      } finally {
        setUploading(false);
      }
    }
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <label htmlFor="file-upload" className="cursor-pointer">
          <div className="flex items-center justify-center w-full h-32 border-2 border-dashed rounded-lg hover:bg-accent transition-colors">
            {uploading ? (
              <Loader2 className="h-8 w-8 animate-spin" />
            ) : (
              <div className="text-center">
                <Upload className="h-8 w-8 mx-auto" />
                <p className="mt-2 text-sm">Click to upload or drag & drop</p>
              </div>
            )}
          </div>
        </label>
        <input
          id="file-upload"
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
          disabled={uploading}
        />
      </div>
      {images.length > 0 && (
        <div className="grid grid-cols-3 gap-4">
          {images.map(url => (
            <div key={url} className="relative group">
              <img src={url} alt="Uploaded image" className="w-full h-24 object-cover rounded-lg" />
              <Button
                variant="destructive"
                size="icon"
                className="absolute top-1 right-1 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={() => onRemove(url)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
