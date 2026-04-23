import React, { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Checkbox } from '@/components/ui/checkbox';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Upload, Trash2, Edit, Eye, Image as ImageIcon, AlertTriangle, CheckSquare, Square, Clock, User, MapPin, Building2 } from 'lucide-react';
import { toast } from 'sonner';
import { OfficeSuiteImage } from './OfficeSuiteImageGallery';
import { format } from 'date-fns';

interface ImageUploadFormData {
  office_suite_id?: string;
  workspace_location_id?: string;
  title: string;
  description: string;
  alt_text: string;
  image_type: string;
  display_order: number;
  is_featured: boolean;
}

interface OfficeSuiteImageManagerProps {
  officeSuiteId?: string;
  workspaceLocationId?: string;
  onImageAdded?: () => void;
}

/** Validate that a string is a plausible UUID v4 */
const isValidUUID = (val: string | undefined | null): val is string =>
  typeof val === 'string' &&
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(val);

// ── Signed URL cache with TTL tracking ──
const signedUrlCache = new Map<string, { url: string; expiresAt: number }>();
const SIGNED_URL_TTL_SECONDS = 3600; // 1 hour
const SIGNED_URL_REFRESH_BUFFER_MS = 5 * 60 * 1000; // refresh when < 5 mins remain

// ── Retry cap for broken images (prevents infinite onError loops) ──
const imageRetryCount = new Map<string, number>();
const MAX_IMAGE_RETRIES = 2;

// ── Debug: interval instance counter (dev-mode observable) ──
let _activeIntervalCount = 0;
if (typeof window !== 'undefined') {
  (window as any).__imageGalleryActiveIntervals = () => _activeIntervalCount;
}

async function getSignedUrl(storagePath: string): Promise<string> {
  const cached = signedUrlCache.get(storagePath);
  const now = Date.now();
  if (cached && cached.expiresAt > now + SIGNED_URL_REFRESH_BUFFER_MS) {
    return cached.url;
  }

  const { data, error } = await supabase.storage
    .from('office-suite-images')
    .createSignedUrl(storagePath, SIGNED_URL_TTL_SECONDS);

  if (error || !data?.signedUrl) {
    console.error('Failed to get signed URL:', error);
    const { data: pub } = supabase.storage
      .from('office-suite-images')
      .getPublicUrl(storagePath);
    return pub.publicUrl;
  }

  signedUrlCache.set(storagePath, {
    url: data.signedUrl,
    expiresAt: now + SIGNED_URL_TTL_SECONDS * 1000,
  });

  return data.signedUrl;
}

// ── Rate limiting: track uploads per minute ──
const uploadTimestamps: number[] = [];
const MAX_UPLOADS_PER_MINUTE = 10;
const MAX_IMAGES_PER_SUITE = 10;
const MAX_FILE_SIZE_MB = 20;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

function isUploadRateLimited(): boolean {
  const now = Date.now();
  // Remove timestamps older than 1 minute
  while (uploadTimestamps.length > 0 && uploadTimestamps[0] < now - 60_000) {
    uploadTimestamps.shift();
  }
  return uploadTimestamps.length >= MAX_UPLOADS_PER_MINUTE;
}

function recordUpload() {
  uploadTimestamps.push(Date.now());
}

export const OfficeSuiteImageManager: React.FC<OfficeSuiteImageManagerProps> = ({
  officeSuiteId,
  workspaceLocationId,
  onImageAdded
}) => {
  const { user } = useAuth();
  const [images, setImages] = useState<(OfficeSuiteImage & { signedUrl?: string })[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [editingImage, setEditingImage] = useState<OfficeSuiteImage | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [bulkDeleting, setBulkDeleting] = useState(false);
  const refreshIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const [formData, setFormData] = useState<ImageUploadFormData>({
    office_suite_id: officeSuiteId,
    workspace_location_id: workspaceLocationId,
    title: '',
    description: '',
    alt_text: '',
    image_type: 'gallery',
    display_order: 0,
    is_featured: false
  });

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);

  const hasValidTarget = isValidUUID(officeSuiteId) || isValidUUID(workspaceLocationId);

  // ── Signed URL background refresh (stable ref — no dependency on `images`) ──
  const imagesRef = useRef(images);
  imagesRef.current = images;

  const refreshExpiringSoonUrls = useCallback(async () => {
    const currentImages = imagesRef.current;
    const now = Date.now();
    const needsRefresh = currentImages.filter(
      (img) =>
        img.storage_path &&
        signedUrlCache.has(img.storage_path) &&
        (signedUrlCache.get(img.storage_path)!.expiresAt - now) < SIGNED_URL_REFRESH_BUFFER_MS
    );

    if (needsRefresh.length === 0) return;

    const updated = await Promise.all(
      currentImages.map(async (img) => {
        if (needsRefresh.some((r) => r.id === img.id) && img.storage_path) {
          signedUrlCache.delete(img.storage_path);
          const newUrl = await getSignedUrl(img.storage_path);
          return { ...img, signedUrl: newUrl };
        }
        return img;
      })
    );
    setImages(updated);
  }, []); // stable — reads images via ref

  useEffect(() => {
    // Single interval per mount — no leak on target switching
    refreshIntervalRef.current = setInterval(refreshExpiringSoonUrls, 2 * 60 * 1000);
    _activeIntervalCount++;
    console.debug(`[ImageGallery] Interval started. Active: ${_activeIntervalCount}`);
    return () => {
      if (refreshIntervalRef.current) {
        clearInterval(refreshIntervalRef.current);
        _activeIntervalCount--;
        console.debug(`[ImageGallery] Interval cleared. Active: ${_activeIntervalCount}`);
      }
    };
  }, []); // empty deps = one interval per component mount

  useEffect(() => {
    loadImages();
    setSelectedIds(new Set());
  }, [officeSuiteId, workspaceLocationId]);

  const loadImages = async () => {
    if (!hasValidTarget) {
      setImages([]);
      return;
    }

    try {
      setLoading(true);

      let query = supabase
        .from('office_suite_images')
        .select('*')
        .order('display_order', { ascending: true })
        .order('created_at', { ascending: true });

      if (officeSuiteId) {
        query = query.eq('office_suite_id', officeSuiteId);
      }

      if (workspaceLocationId) {
        query = query.eq('workspace_location_id', workspaceLocationId);
      }

      const { data, error } = await query;

      if (error) {
        console.error('Error loading images:', error);
        toast.error('Failed to load images');
        return;
      }

      const rawImages = (data as OfficeSuiteImage[]) || [];

      const withSignedUrls = await Promise.all(
        rawImages.map(async (img) => {
          const signedUrl = img.storage_path && img.storage_path.length > 0
            ? await getSignedUrl(img.storage_path)
            : img.image_url;
          return { ...img, signedUrl };
        })
      );

      setImages(withSignedUrls);
    } catch (error) {
      console.error('Error loading images:', error);
      toast.error('Failed to load images');
    } finally {
      setLoading(false);
    }
  };

  const ALLOWED_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp'];

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    setFileError(null);
    if (file) {
      console.debug('[ImageGallery] File selected:', file.name, 'type:', file.type, 'size:', file.size);
      if (file.size > MAX_FILE_SIZE_BYTES) {
        const msg = `File size must be less than ${MAX_FILE_SIZE_MB}MB. Your file is ${(file.size / 1024 / 1024).toFixed(1)}MB.`;
        setFileError(msg);
        toast.error(msg);
        event.target.value = '';
        setSelectedFile(null);
        return;
      }
      const fileExt = file.name.split('.').pop()?.toLowerCase();
      const mimeOk = ALLOWED_MIME_TYPES.includes(file.type) ||
        ((!file.type || file.type === 'application/octet-stream') &&
          ALLOWED_EXTENSIONS.includes(fileExt || ''));
      if (!mimeOk) {
        const msg = `Only JPEG, PNG, and WebP images are allowed. Got: ${file.type || 'unknown type'}`;
        setFileError(msg);
        toast.error(msg);
        event.target.value = '';
        setSelectedFile(null);
        return;
      }
      setSelectedFile(file);
    }
  };

  const uploadImage = async () => {
    if (!selectedFile || !user) return;

    if (!hasValidTarget) {
      toast.error('Select a valid Location or Office Suite before uploading.');
      return;
    }

    const targetId = officeSuiteId || workspaceLocationId;
    if (!isValidUUID(targetId)) {
      toast.error('Invalid target ID. Please re-select a location or suite.');
      return;
    }

    // Per-suite/location image cap
    if (images.length >= MAX_IMAGES_PER_SUITE) {
      toast.error(`Maximum ${MAX_IMAGES_PER_SUITE} images allowed per suite/location.`);
      return;
    }

    // Rate limit check
    if (isUploadRateLimited()) {
      toast.error(`Upload rate limit reached (${MAX_UPLOADS_PER_MINUTE}/min). Please wait.`);
      return;
    }

    // Re-validate file constraints
    if (selectedFile.size > MAX_FILE_SIZE_BYTES) {
      toast.error(`File size must be less than ${MAX_FILE_SIZE_MB}MB`);
      return;
    }
    const reFileExt = selectedFile.name.split('.').pop()?.toLowerCase();
    const reMimeOk = ALLOWED_MIME_TYPES.includes(selectedFile.type) ||
      ((!selectedFile.type || selectedFile.type === 'application/octet-stream') &&
        ALLOWED_EXTENSIONS.includes(reFileExt || ''));
    if (!reMimeOk) {
      toast.error('Only JPEG, PNG, and WebP images are allowed');
      return;
    }

    try {
      setUploading(true);

      const fileExt = selectedFile.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;

      const folderPrefix = officeSuiteId ? `suites/${officeSuiteId}` : `locations/${workspaceLocationId}`;
      const filePath = `${folderPrefix}/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('office-suite-images')
        .upload(filePath, selectedFile);

      if (uploadError) {
        console.error('Upload error:', uploadError);
        toast.error('Failed to upload image');
        return;
      }

      recordUpload();

      const signedUrl = await getSignedUrl(filePath);

      const imageData: Record<string, unknown> = {
        title: formData.title,
        description: formData.description,
        alt_text: formData.alt_text,
        image_type: formData.image_type,
        display_order: formData.display_order,
        is_featured: formData.is_featured,
        image_url: signedUrl,
        storage_path: filePath,
        uploaded_by: user.id,
        file_size_bytes: selectedFile.size,
        mime_type: selectedFile.type,
      };

      if (isValidUUID(officeSuiteId)) {
        imageData.office_suite_id = officeSuiteId;
        imageData.workspace_location_id = null;
      } else if (isValidUUID(workspaceLocationId)) {
        imageData.workspace_location_id = workspaceLocationId;
        imageData.office_suite_id = null;
      }

      const { error: dbError } = await supabase
        .from('office_suite_images')
        .insert(imageData as any);

      if (dbError) {
        console.error('Database error:', dbError);
        await supabase.storage
          .from('office-suite-images')
          .remove([filePath]);
        toast.error('Failed to save image metadata');
        return;
      }

      toast.success('Image uploaded successfully!');
      setUploadDialogOpen(false);
      resetForm();
      loadImages();
      onImageAdded?.();
    } catch (error) {
      console.error('Error uploading image:', error);
      toast.error('Failed to upload image');
    } finally {
      setUploading(false);
    }
  };

  const deleteImage = async (image: OfficeSuiteImage) => {
    if (!confirm('Are you sure you want to delete this image?')) return;

    try {
      const { error: storageError } = await supabase.storage
        .from('office-suite-images')
        .remove([image.storage_path]);

      if (storageError) {
        console.error('Storage deletion error:', storageError);
      }

      const { error: dbError } = await supabase
        .from('office_suite_images')
        .delete()
        .eq('id', image.id);

      if (dbError) {
        console.error('Database deletion error:', dbError);
        toast.error('Failed to delete image');
        return;
      }

      signedUrlCache.delete(image.storage_path);
      toast.success('Image deleted successfully');
      loadImages();
    } catch (error) {
      console.error('Error deleting image:', error);
      toast.error('Failed to delete image');
    }
  };

  // ── Bulk delete ──
  const bulkDeleteImages = async () => {
    if (selectedIds.size === 0) return;
    if (!confirm(`Delete ${selectedIds.size} selected image(s)? This cannot be undone.`)) return;

    setBulkDeleting(true);
    try {
      const toDelete = images.filter((img) => selectedIds.has(img.id));
      const storagePaths = toDelete.map((img) => img.storage_path).filter(Boolean);

      if (storagePaths.length > 0) {
        const { error: storageError } = await supabase.storage
          .from('office-suite-images')
          .remove(storagePaths);
        if (storageError) console.error('Bulk storage deletion error:', storageError);
      }

      const { error: dbError } = await supabase
        .from('office_suite_images')
        .delete()
        .in('id', Array.from(selectedIds));

      if (dbError) {
        console.error('Bulk DB deletion error:', dbError);
        toast.error('Failed to delete some images');
        return;
      }

      storagePaths.forEach((p) => signedUrlCache.delete(p));
      toast.success(`${selectedIds.size} image(s) deleted`);
      setSelectedIds(new Set());
      loadImages();
    } catch (error) {
      console.error('Bulk delete error:', error);
      toast.error('Bulk delete failed');
    } finally {
      setBulkDeleting(false);
    }
  };

  const toggleSelection = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === images.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(images.map((img) => img.id)));
    }
  };

  const updateImage = async (image: OfficeSuiteImage, updates: Partial<OfficeSuiteImage>) => {
    try {
      const { error } = await supabase
        .from('office_suite_images')
        .update(updates)
        .eq('id', image.id);

      if (error) {
        console.error('Update error:', error);
        toast.error('Failed to update image');
        return;
      }

      toast.success('Image updated successfully');
      loadImages();
      setEditingImage(null);
    } catch (error) {
      console.error('Error updating image:', error);
      toast.error('Failed to update image');
    }
  };

  const toggleImageStatus = async (image: OfficeSuiteImage) => {
    await updateImage(image, { is_active: !image.is_active });
  };

  const resetForm = () => {
    setFormData({
      office_suite_id: officeSuiteId,
      workspace_location_id: workspaceLocationId,
      title: '',
      description: '',
      alt_text: '',
      image_type: 'gallery',
      display_order: 0,
      is_featured: false
    });
    setSelectedFile(null);
    setEditingImage(null);
  };

  const openEditDialog = (image: OfficeSuiteImage) => {
    setEditingImage(image);
    setFormData({
      office_suite_id: image.office_suite_id,
      workspace_location_id: image.workspace_location_id,
      title: image.title || '',
      description: image.description || '',
      alt_text: image.alt_text || '',
      image_type: image.image_type,
      display_order: image.display_order,
      is_featured: image.is_featured
    });
    setUploadDialogOpen(true);
  };

  // Handle image load error (expired signed URL) → refresh with retry cap
  const handleImageError = useCallback(async (image: OfficeSuiteImage & { signedUrl?: string }) => {
    if (!image.storage_path) return;

    const retries = imageRetryCount.get(image.id) ?? 0;
    if (retries >= MAX_IMAGE_RETRIES) {
      console.warn(`[ImageGallery] Max retries (${MAX_IMAGE_RETRIES}) reached for image ${image.id}. Stopping.`);
      return;
    }
    imageRetryCount.set(image.id, retries + 1);
    console.debug(`[ImageGallery] Retry ${retries + 1}/${MAX_IMAGE_RETRIES} for image ${image.id}`);

    signedUrlCache.delete(image.storage_path);
    const freshUrl = await getSignedUrl(image.storage_path);
    setImages((prev) =>
      prev.map((img) => (img.id === image.id ? { ...img, signedUrl: freshUrl } : img))
    );
  }, []);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between flex-wrap gap-2">
          <CardTitle className="flex items-center gap-2">
            <ImageIcon className="h-5 w-5" />
            Image Gallery Manager
          </CardTitle>
          <div className="flex items-center gap-2">
            {/* Bulk actions */}
            {images.length > 0 && hasValidTarget && (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={toggleSelectAll}
                  className="text-xs"
                >
                  {selectedIds.size === images.length ? (
                    <><CheckSquare className="h-3.5 w-3.5 mr-1" /> Deselect All</>
                  ) : (
                    <><Square className="h-3.5 w-3.5 mr-1" /> Select All</>
                  )}
                </Button>
                {selectedIds.size > 0 && (
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={bulkDeleteImages}
                    disabled={bulkDeleting}
                    className="text-xs"
                  >
                    <Trash2 className="h-3.5 w-3.5 mr-1" />
                    Delete {selectedIds.size}
                  </Button>
                )}
              </>
            )}

            {hasValidTarget ? (
              <Dialog open={uploadDialogOpen} onOpenChange={setUploadDialogOpen}>
                <DialogTrigger asChild>
                  <Button onClick={resetForm}>
                    <Upload className="h-4 w-4 mr-2" />
                    Upload Image
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>
                      {editingImage ? 'Edit Image' : 'Upload New Image'}
                    </DialogTitle>
                  </DialogHeader>

                  <div className="space-y-4">
                    {!editingImage && (
                      <div>
                        <Label htmlFor="image-file">Select Image</Label>
                        <Input
                          id="image-file"
                          type="file"
                          accept={`${ALLOWED_MIME_TYPES.join(',')},.jpg,.jpeg,.png,.webp`}
                          onChange={handleFileSelect}
                        />
                        <p className="text-xs text-muted-foreground mt-1">
                          Max {MAX_FILE_SIZE_MB}MB · JPEG, PNG, WebP only · {images.length}/{MAX_IMAGES_PER_SUITE} images
                        </p>
                        {fileError && (
                          <p className="text-sm text-destructive mt-1">{fileError}</p>
                        )}
                        {selectedFile && (
                          <p className="text-sm text-muted-foreground mt-1">
                            Selected: {selectedFile.name} ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
                          </p>
                        )}
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="title">Title</Label>
                        <Input
                          id="title"
                          value={formData.title}
                          onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                          placeholder="Image title"
                        />
                      </div>
                      <div>
                        <Label htmlFor="image-type">Image Type</Label>
                        <Select
                          value={formData.image_type}
                          onValueChange={(value: any) => setFormData(prev => ({ ...prev, image_type: value }))}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="gallery">Gallery</SelectItem>
                            <SelectItem value="hero">Hero</SelectItem>
                            <SelectItem value="thumbnail">Thumbnail</SelectItem>
                            <SelectItem value="amenity">Amenity</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="description">Description</Label>
                      <Textarea
                        id="description"
                        value={formData.description}
                        onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                        placeholder="Image description"
                        rows={3}
                      />
                    </div>

                    <div>
                      <Label htmlFor="alt-text">Alt Text</Label>
                      <Input
                        id="alt-text"
                        value={formData.alt_text}
                        onChange={(e) => setFormData(prev => ({ ...prev, alt_text: e.target.value }))}
                        placeholder="Alternative text for accessibility"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="display-order">Display Order</Label>
                        <Input
                          id="display-order"
                          type="number"
                          value={formData.display_order}
                          onChange={(e) => setFormData(prev => ({ ...prev, display_order: parseInt(e.target.value) || 0 }))}
                          placeholder="0"
                        />
                      </div>
                      <div className="flex items-center space-x-2 mt-6">
                        <Checkbox
                          id="is-featured"
                          checked={formData.is_featured}
                          onCheckedChange={(checked) => setFormData(prev => ({ ...prev, is_featured: !!checked }))}
                        />
                        <Label htmlFor="is-featured">Featured Image</Label>
                      </div>
                    </div>

                    <div className="flex justify-end space-x-2">
                      <Button variant="outline" onClick={() => setUploadDialogOpen(false)}>
                        Cancel
                      </Button>
                      <Button
                        onClick={editingImage ? () => updateImage(editingImage, formData) : uploadImage}
                        disabled={uploading || (!editingImage && !selectedFile)}
                      >
                        {uploading ? 'Processing...' : editingImage ? 'Update' : 'Upload'}
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            ) : (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <AlertTriangle className="h-4 w-4" />
                Select a valid target to upload
              </div>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent>
        {!hasValidTarget ? (
          <div className="text-center py-8 text-muted-foreground">
            <AlertTriangle className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No valid location or suite selected</p>
            <p className="text-sm">Select a location or office suite to view and manage images</p>
          </div>
        ) : loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="aspect-video bg-muted rounded-lg animate-pulse" />
            ))}
          </div>
        ) : images.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <ImageIcon className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No images yet for this {officeSuiteId ? 'office suite' : 'location'}</p>
            <p className="text-sm">Upload your first image to get started</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {images.map((image) => (
              <Card
                key={image.id}
                className={`overflow-hidden transition-shadow ${selectedIds.has(image.id) ? 'ring-2 ring-primary shadow-lg' : ''}`}
              >
                <div className="relative aspect-video">
                  {/* Selection checkbox overlay */}
                  <div
                    className="absolute top-2 left-2 z-10 cursor-pointer"
                    onClick={(e) => { e.stopPropagation(); toggleSelection(image.id); }}
                  >
                    <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
                      selectedIds.has(image.id)
                        ? 'bg-primary border-primary text-primary-foreground'
                        : 'bg-background/80 border-muted-foreground/40 hover:border-primary'
                    }`}>
                      {selectedIds.has(image.id) && <CheckSquare className="h-3.5 w-3.5" />}
                    </div>
                  </div>

                  <img
                    src={image.signedUrl || image.image_url}
                    alt={image.alt_text || image.title || 'Office suite image'}
                    className="w-full h-full object-cover"
                    onError={() => handleImageError(image)}
                  />
                  {!image.is_active && (
                    <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                      <Badge variant="destructive">Inactive</Badge>
                    </div>
                  )}
                  {image.is_featured && (
                    <Badge className="absolute top-2 right-10 text-xs">Featured</Badge>
                  )}
                  <Badge variant="secondary" className="absolute top-2 right-2 text-xs">
                    {image.image_type}
                  </Badge>
                </div>
                <CardContent className="p-3">
                  <div className="space-y-2">
                    <p className="font-medium text-sm truncate">
                      {image.title || 'Untitled'}
                    </p>

                    {/* ── Audit metadata ── */}
                    <div className="space-y-1 text-xs text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Clock className="h-3 w-3 flex-shrink-0" />
                        <span>Uploaded {format(new Date(image.created_at), 'MMM d, yyyy · HH:mm')}</span>
                      </div>
                      {image.updated_at && image.updated_at !== image.created_at && (
                        <div className="flex items-center gap-1">
                          <Edit className="h-3 w-3 flex-shrink-0" />
                          <span>Modified {format(new Date(image.updated_at), 'MMM d, yyyy · HH:mm')}</span>
                        </div>
                      )}
                      {image.uploaded_by && (
                        <div className="flex items-center gap-1">
                          <User className="h-3 w-3 flex-shrink-0" />
                          <span className="truncate">{image.uploaded_by.slice(0, 8)}…</span>
                        </div>
                      )}
                      <div className="flex items-center gap-1">
                        {image.office_suite_id ? (
                          <><Building2 className="h-3 w-3 flex-shrink-0" /><span>Suite</span></>
                        ) : (
                          <><MapPin className="h-3 w-3 flex-shrink-0" /><span>Location</span></>
                        )}
                        {image.file_size_bytes && (
                          <span className="ml-auto">{(image.file_size_bytes / 1024).toFixed(0)} KB</span>
                        )}
                      </div>
                    </div>

                    <div className="flex justify-between items-center pt-1 border-t border-border">
                      <span className="text-xs text-muted-foreground">
                        Order: {image.display_order}
                      </span>
                      <div className="flex space-x-1">
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => toggleImageStatus(image)}
                              >
                                <Eye className="h-3 w-3" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>{image.is_active ? 'Deactivate' : 'Activate'}</TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => openEditDialog(image)}
                        >
                          <Edit className="h-3 w-3" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => deleteImage(image)}
                          className="text-destructive hover:text-destructive"
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
