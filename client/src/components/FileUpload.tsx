import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useToast } from '@/hooks/use-toast';
import { logger } from '@/lib/logger';

/**
 * File Upload Component for KYC Documents
 * Handles upload to Supabase Storage with validation
 */

interface FileUploadProps {
    userId: string;
    onUploadComplete: (url: string) => void;
    fileType: 'id_document' | 'kra_certificate' | 'signature';
    maxSizeMB?: number;
}

export function FileUpload({ userId, onUploadComplete, fileType, maxSizeMB = 5 }: FileUploadProps) {
    const [uploading, setUploading] = useState(false);
    const [preview, setPreview] = useState<string | null>(null);
    const { toast } = useToast();

    const allowedTypes: Record<string, string[]> = {
        id_document: ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'],
        kra_certificate: ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'],
        signature: ['image/jpeg', 'image/png', 'image/jpg'],
    };

    const validateFile = (file: File): string | null => {
        // Check file type
        if (!allowedTypes[fileType].includes(file.type)) {
            return `Invalid file type. Allowed: ${allowedTypes[fileType].join(', ')}`;
        }

        // Check file size
        const maxSizeBytes = maxSizeMB * 1024 * 1024;
        if (file.size > maxSizeBytes) {
            return `File too large. Maximum size: ${maxSizeMB}MB`;
        }

        return null;
    };

    const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        // Validate file
        const error = validateFile(file);
        if (error) {
            toast({ title: 'Invalid File', description: error, variant: 'destructive' });
            return;
        }

        // Show preview for images
        if (file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setPreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }

        // Upload file
        await uploadFile(file);
    };

    const uploadFile = async (file: File) => {
        setUploading(true);
        try {
            // Generate unique file name
            const fileExt = file.name.split('.').pop();
            const fileName = `${userId}/${fileType}_${Date.now()}.${fileExt}`;

            // Upload to Supabase Storage
            const { data, error } = await supabase.storage
                .from('kyc-documents')
                .upload(fileName, file, {
                    cacheControl: '3600',
                    upsert: false,
                });

            if (error) throw error;

            // Get public URL
            const { data: { publicUrl } } = supabase.storage
                .from('kyc-documents')
                .getPublicUrl(data.path);

            logger.info('File uploaded successfully', { fileName, fileType });

            toast({
                title: 'Upload Successful',
                description: 'Your document has been uploaded.',
            });

            onUploadComplete(publicUrl);
        } catch (error: any) {
            logger.error('File upload failed', error);
            toast({
                title: 'Upload Failed',
                description: error.message,
                variant: 'destructive',
            });
        } finally {
            setUploading(false);
        }
    };

    const getFileTypeLabel = () => {
        switch (fileType) {
            case 'id_document':
                return 'ID Document (Front & Back)';
            case 'kra_certificate':
                return 'KRA PIN Certificate';
            case 'signature':
                return 'Signature';
            default:
                return 'Document';
        }
    };

    return (
        <div className="space-y-4">
            <div>
                <label className="block text-sm font-medium mb-2">
                    {getFileTypeLabel()}
                </label>
                <input
                    type="file"
                    accept={allowedTypes[fileType].join(',')}
                    onChange={handleFileChange}
                    disabled={uploading}
                    className="block w-full text-sm text-slate-500
            file:mr-4 file:py-2 file:px-4
            file:rounded-lg file:border-0
            file:text-sm file:font-semibold
            file:bg-emerald-50 file:text-emerald-700
            hover:file:bg-emerald-100
            disabled:opacity-50 disabled:cursor-not-allowed"
                />
                <p className="mt-1 text-xs text-slate-500">
                    Max size: {maxSizeMB}MB. Formats: JPG, PNG{fileType !== 'signature' && ', PDF'}
                </p>
            </div>

            {preview && (
                <div className="mt-4">
                    <p className="text-sm font-medium mb-2">Preview:</p>
                    <img
                        src={preview}
                        alt="Preview"
                        className="max-w-full h-auto max-h-64 rounded-lg border border-slate-200"
                    />
                </div>
            )}

            {uploading && (
                <div className="flex items-center gap-2 text-sm text-slate-600">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-emerald-600"></div>
                    <span>Uploading...</span>
                </div>
            )}
        </div>
    );
}
