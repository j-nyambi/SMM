
import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Label } from './ui/label';
import { Checkbox } from './ui/checkbox';
import { Calendar } from './ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { Platform, User } from '../types';
import { Calendar as CalendarIcon, Upload, X, Sparkles, Image as ImageIcon, Link, Instagram, Facebook, Twitter, Linkedin } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Timestamp } from 'firebase/firestore';

interface PostCreationDialogProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: PostFormData) => void;
  users: User[];
  editData?: PostFormData & { id: string };
}

export interface PostFormData {
  content: string;
  platforms: Platform[];
  scheduledDate?: Date;
  eventName: string;
  assignedApprovers: string[];
  images: string[];
  hashtags: string[];
}

const platformOptions: { value: Platform; label: string; icon: React.ReactNode }[] = [
  { value: 'instagram', label: 'Instagram', icon: <Instagram className="h-5 w-5" /> },
  { value: 'facebook', label: 'Facebook', icon: <Facebook className="h-5 w-5" /> },
  { value: 'twitter', label: 'Twitter', icon: <Twitter className="h-5 w-5" /> },
  { value: 'linkedin', label: 'LinkedIn', icon: <Linkedin className="h-5 w-5" /> },
];

const suggestedHashtags = [
  'Events', 'Conference', 'Networking', 'Workshop', 'Learning',
  'Community', 'Innovation', 'Technology', 'Business', 'Professional'
];

export function PostCreationDialog({ open, onClose, onSubmit, users, editData }: PostCreationDialogProps) {
  const [content, setContent] = useState('');
  const [platforms, setPlatforms] = useState<Platform[]>([]);
  const [isScheduling, setIsScheduling] = useState(false);
  const [scheduledDate, setScheduledDate] = useState<Date | undefined>();
  const [eventName, setEventName] = useState('');
  const [assignedApprovers, setAssignedApprovers] = useState<string[]>([]);
  const [hashtags, setHashtags] = useState<string[]>([]);
  const [hashtagInput, setHashtagInput] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [imageUrl, setImageUrl] = useState('');
  const [time, setTime] = useState('12:00');
  const [isAutoTagging, setIsAutoTagging] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);

  useEffect(() => {
    if (editData) {
      setContent(editData.content);
      setPlatforms(editData.platforms);
      const schedule = editData.scheduledDate ? ((editData.scheduledDate as unknown) as Timestamp).toDate() : undefined
      setIsScheduling(!!editData.scheduledDate);
      setScheduledDate(schedule);
      setEventName(editData.eventName || '');
      setAssignedApprovers(editData.assignedApprovers);
      setImages(editData.images);
      setHashtags(editData.hashtags);
      setTime(schedule ? format(schedule, 'HH:mm') : '12:00');
    } else {
      // Reset form when there's no edit data (e.g., for new post)
      setContent('');
      setPlatforms([]);
      setIsScheduling(false);
      setScheduledDate(undefined);
      setEventName('');
      setAssignedApprovers([]);
      setImages([]);
      setHashtags([]);
      setTime('12:00');
    }
  }, [editData, open]);

  const handleAutoTag = async () => {
    if (!content && images.length === 0) {
      toast.error('Please provide some content or an image for the AI to work with.');
      return;
    }
    setIsAutoTagging(true);
    try {
      const aiResponse = await fetch('/api/flows/autoTagContentFlow', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          input: {
            fileDataUri: images[0] || '',
            fileType: 'image',
          },
        }),
      });

      if (!aiResponse.ok) {
        const errorBody = await aiResponse.text();
        throw new Error(`Request failed: ${aiResponse.statusText}. Body: ${errorBody}`);
      }

      const result = await aiResponse.json();

      if (result && result.output) {
        if (result.output.description) {
           setContent(prev => `${prev ? prev + '\n\n' : ''}${result.output.description}`);
        }
        if (result.output.tags && result.output.tags.length > 0) {
          setHashtags(prev => [...new Set([...prev, ...result.output.tags])]);
        }
        toast.success('AI suggestions have been applied!');
      } else {
        toast.error('AI did not return any suggestions.');
      }

    } catch (error: any) {
      console.error('Error auto-tagging content:', error);
      toast.error(`Failed to get AI suggestions: ${error.message}`);
    } finally {
      setIsAutoTagging(false);
    }
  };

  const approvers = users.filter(u => u.role === 'approver');

  const handlePlatformToggle = (platform: Platform) => {
    setPlatforms(prev =>
      prev.includes(platform)
        ? prev.filter(p => p !== platform)
        : [...prev, platform]
    );
  };

  const handleApproverToggle = (approverId: string) => {
    setAssignedApprovers(prev =>
      prev.includes(approverId)
        ? prev.filter(id => id !== approverId)
        : [...prev, approverId]
    );
  };

  const handleAddHashtag = (tag: string) => {
    const cleanTag = tag.replace('#', '').trim();
    if (cleanTag && !hashtags.includes(cleanTag)) {
      setHashtags([...hashtags, cleanTag]);
    }
    setHashtagInput('');
  };

  const handleRemoveHashtag = (tag: string) => {
    setHashtags(hashtags.filter(t => t !== tag));
  };

  const compressImage = (file: File, maxSizeKB: number = 200): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;

          // Resize image if too large
          const maxDimension = 800;
          if (width > maxDimension || height > maxDimension) {
            if (width > height) {
              height = (height / width) * maxDimension;
              width = maxDimension;
            } else {
              width = (width / height) * maxDimension;
              height = maxDimension;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, width, height);

          // Start with high quality and reduce until size is acceptable
          let quality = 0.8;
          let compressedDataUrl = canvas.toDataURL('image/jpeg', quality);

          // Reduce quality until size is under maxSizeKB
          while (compressedDataUrl.length > maxSizeKB * 1024 && quality > 0.1) {
            quality -= 0.1;
            compressedDataUrl = canvas.toDataURL('image/jpeg', quality);
          }

          resolve(compressedDataUrl);
        };
        img.onerror = reject;
        img.src = e.target?.result as string;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    setIsUploadingImage(true);
    try {
      const compressPromises = Array.from(files).map(file => compressImage(file));
      const compressedImages = await Promise.all(compressPromises);
      setImages(prev => [...prev, ...compressedImages]);
      toast.success(`${compressedImages.length} image(s) uploaded successfully!`);
    } catch (err) {
      console.error("Error uploading files:", err);
      toast.error("There was an error uploading images.");
    } finally {
      setIsUploadingImage(false);
    }
  };

  const handleAddImageUrl = () => {
    if (imageUrl.trim()) {
        try {
            // Basic URL validation
            new URL(imageUrl);
            setImages(prev => [...prev, imageUrl]);
            setImageUrl('');
            toast.success('Image added from URL.');
        } catch (error) {
            toast.error('Please enter a valid image URL.');
        }
    }
  };
  
  const handleRemoveImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };


  const handleSubmit = async () => {
    if (isScheduling && !scheduledDate) {
      toast.error('Please select a date when scheduling a post.');
      return;
    }

    const postData: Omit<PostFormData, 'scheduledDate'> & { scheduledDate?: Date } = {
      content,
      platforms,
      eventName,
      assignedApprovers,
      images,
      hashtags,
    };

    if (isScheduling && scheduledDate) {
      const [hours, minutes] = time.split(':').map(Number);
      const finalDate = new Date(scheduledDate);
      finalDate.setHours(hours, minutes);
      postData.scheduledDate = finalDate;
    }

    await onSubmit(postData as PostFormData);
    onClose();
  };

  const isValid = content.trim() || images.length > 0;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="w-1/2 h-[90vh] overflow-y-auto !max-w-full">
        <DialogHeader>
          <DialogTitle>{editData ? 'Edit Post' : 'Create New Post'}</DialogTitle>
          <DialogDescription>
            {editData ? 'Update the details for your social media post.' : 'Create engaging social media content for your events.'}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <Label>Post Content</Label>
              <Button
                size="sm"
                variant="outline"
                onClick={handleAutoTag}
                disabled={isAutoTagging || (!content.trim() && images.length === 0)}
              >
                <Sparkles className="h-4 w-4 mr-2" />
                {isAutoTagging ? 'Generating...' : 'AI Suggestions'}
              </Button>
            </div>
            <Textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write your post content here... or add an image and click AI Suggestions."
              className="min-h-[150px]"
            />
            <p className="text-xs text-muted-foreground">
              {content.length} characters
            </p>
          </div>

          <div className="space-y-2">
            <Label>Platforms</Label>
            <div className="grid grid-cols-2 gap-3">
              {platformOptions.map(platform => (
                <div
                  key={platform.value}
                  className={`flex items-center gap-3 p-3 border rounded-lg cursor-pointer transition-colors ${
                    platforms.includes(platform.value)
                      ? 'border-primary bg-primary/5'
                      : 'border-border hover:border-primary/50'
                  }`}
                  onClick={() => handlePlatformToggle(platform.value)}
                >
                  <Checkbox
                    checked={platforms.includes(platform.value)}
                    onCheckedChange={() => handlePlatformToggle(platform.value)}
                  />
                  <span className="text-primary">{platform.icon}</span>
                  <span>{platform.label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2 border-t pt-4">
            <div className="flex items-center gap-2">
              <Checkbox
                id="schedule-checkbox"
                checked={isScheduling}
                onCheckedChange={() => setIsScheduling(prev => !prev)}
              />
              <Label htmlFor="schedule-checkbox" className="font-bold">Schedule a release</Label>
            </div>

            {isScheduling && (
              <div className="grid grid-cols-2 gap-4 pt-2">
                <div className="space-y-2">
                  <Label>Date</Label>
                  <Popover open={isCalendarOpen} onOpenChange={setIsCalendarOpen} modal={true}>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className="w-full justify-start">
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {scheduledDate ? format(scheduledDate, 'PPP') : 'Pick a date'}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={scheduledDate}
                        onSelect={(date) => {
                          if (date) {
                            setScheduledDate(date);
                            setIsCalendarOpen(false);
                          }
                        }}
                        disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>

                <div className="space-y-2">
                  <Label>Time</Label>
                  <Input
                    type="time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                  />
                </div>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <Label>Event Name</Label>
            <Input
              value={eventName}
              onChange={(e) => setEventName(e.target.value)}
              placeholder="e.g., Tech Summit 2025"
            />
          </div>

          <div className="space-y-2">
            <Label>Assign Approvers</Label>
            <p className="text-sm text-muted-foreground">Assign approvers here. The post must be moved to 'Ready for Approval' in the Kanban board to be submitted.</p>
            <div className="space-y-2 border p-3 rounded-md max-h-40 overflow-y-auto">
              {approvers.map(approver => (
                <div key={approver.id} className="flex items-center gap-2">
                  <Checkbox
                    id={`approver-${approver.id}`}
                    checked={assignedApprovers.includes(approver.id)}
                    onCheckedChange={() => handleApproverToggle(approver.id)}
                  />
                  <Label htmlFor={`approver-${approver.id}`} className="text-sm font-normal">
                    {approver.name} ({approver.email})
                  </Label>
                </div>
              ))}
              {approvers.length === 0 && (
                <p className="text-xs text-muted-foreground text-center">No approvers available. You can add users with the 'approver' role in User Management.</p>
              )}
            </div>
          </div>
          
          <div className="space-y-4">
            <Label>Images</Label>
            {images.length > 0 && (
              <div className="grid grid-cols-3 gap-4">
                  {images.map((img, idx) => (
                    <div key={idx} className="relative group">
                      <ImageWithFallback 
                        src={img}
                        alt={`upload preview ${idx}`}
                        className="w-full h-32 object-cover rounded-md border"
                      />
                       <Button
                        variant="destructive"
                        size="icon"
                        className="absolute top-1 right-1 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={() => handleRemoveImage(idx)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
              </div>
            )}
             <Tabs defaultValue="upload" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="upload">
                  <Upload className="h-4 w-4 mr-2" /> Upload File
                </TabsTrigger>
                <TabsTrigger value="url">
                  <Link className="h-4 w-4 mr-2" /> From URL
                </TabsTrigger>
              </TabsList>
              <TabsContent value="upload">
                <Label
                  htmlFor="image-upload"
                  className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer hover:bg-accent mt-2"
                >
                  <div className="flex flex-col items-center justify-center pt-5 pb-6">
                    {isUploadingImage ? (
                      <>
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mb-2"></div>
                        <p className="text-sm text-muted-foreground">Uploading...</p>
                      </>
                    ) : (
                      <>
                        <Upload className="w-8 h-8 mb-2 text-muted-foreground" />
                        <p className="mb-2 text-sm text-center text-muted-foreground">
                          <span className="font-semibold">Click to upload</span>
                        </p>
                      </>
                    )}
                  </div>
                  <Input id="image-upload" type="file" multiple accept="image/*" className="hidden" onChange={handleImageUpload} disabled={isUploadingImage} />
                </Label>
              </TabsContent>
              <TabsContent value="url">
                <div className="flex gap-2 mt-2">
                  <Input
                    type="text"
                    placeholder="https://example.com/image.png"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                  />
                  <Button type="button" onClick={handleAddImageUrl}>Add Image</Button>
                </div>
              </TabsContent>
            </Tabs>
          </div>


          <div className="space-y-2">
            <Label>Hashtags</Label>
            <div className="flex gap-2">
              <Input
                value={hashtagInput}
                onChange={(e) => setHashtagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddHashtag(hashtagInput);
                  }
                }}
                placeholder="Add hashtag and press Enter"
              />
              <Button
                type="button"
                variant="outline"
                onClick={() => handleAddHashtag(hashtagInput)}
              >
                Add
              </Button>
            </div>
            
            {hashtags.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {hashtags.map(tag => (
                  <div
                    key={tag}
                    className="text-sm flex items-center gap-1"
                  >
                    <span className="text-pink-600 dark:text-pink-400">#{tag}</span>
                    <button
                      onClick={() => handleRemoveHashtag(tag)}
                      className="hover:text-destructive"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-2">
              <p className="text-xs text-muted-foreground mb-2">Suggested:</p>
              <div className="flex flex-wrap gap-2">
                {suggestedHashtags
                  .filter(tag => !hashtags.includes(tag))
                  .map(tag => (
                    <button
                      key={tag}
                      onClick={() => handleAddHashtag(tag)}
                      className="text-xs px-2 py-1 border rounded-md hover:bg-accent transition-colors"
                    >
                      #{tag}
                    </button>
                  ))}
              </div>
            </div>
          </div>
        </div>

        <div className="flex gap-3 justify-end">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={!isValid}>
            {editData ? 'Update Post' : 'Save as Idea'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
