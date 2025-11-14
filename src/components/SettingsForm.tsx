
"use client";

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Save, Upload, Palette } from 'lucide-react';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { Separator } from './ui/separator';

export interface ReportCardSettings {
  schoolName: string;
  sessionYear: string;
  schoolLogo: string; // will store as data URL
  teacherSignature: string; // will store as data URL
  principalSignature: string; // will store as data URL
  theme: 'theme-blue' | 'theme-green' | 'theme-red' | 'theme-purple' | 'theme-orange';
}

interface SettingsFormProps {
  currentSettings: ReportCardSettings;
  onSave: (settings: ReportCardSettings) => void;
}

const themes = [
  { name: 'theme-blue', color: 'bg-blue-500' },
  { name: 'theme-green', color: 'bg-green-500' },
  { name: 'theme-red', color: 'bg-red-500' },
  { name: 'theme-purple', color: 'bg-purple-500' },
  { name: 'theme-orange', color: 'bg-orange-500' },
] as const;

const ImageUpload = ({ label, currentImage, onImageSelect }: { label: string, currentImage: string, onImageSelect: (dataUrl: string) => void }) => {
  const [preview, setPreview] = useState(currentImage);
  const inputId = `file-upload-${label.replace(/\s+/g, '-').toLowerCase()}`;

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const dataUrl = reader.result as string;
        setPreview(dataUrl);
        onImageSelect(dataUrl);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="space-y-2">
      <Label htmlFor={inputId}>{label}</Label>
      <div className="flex items-center gap-4">
        {preview ? (
          <Image src={preview} alt={`${label} preview`} width={80} height={80} className="rounded-lg border object-contain p-1" />
        ) : (
          <div className="w-20 h-20 rounded-lg border bg-muted flex items-center justify-center text-muted-foreground">
            <Upload className="w-6 h-6" />
          </div>
        )}
        <Input id={inputId} type="file" onChange={handleFileChange} accept="image/png, image/jpeg, image/svg+xml" className="hidden" />
        <Button type="button" variant="outline" onClick={() => document.getElementById(inputId)?.click()}>
          <Upload className="mr-2 h-4 w-4" />
          {preview ? 'Change' : 'Upload'}
        </Button>
      </div>
       <p className="text-xs text-muted-foreground">Recommended: PNG with transparent background.</p>
    </div>
  );
};


export function SettingsForm({ currentSettings, onSave }: SettingsFormProps) {
  const { register, handleSubmit, setValue, getValues, watch } = useForm<ReportCardSettings>({
    defaultValues: currentSettings,
  });

  const selectedTheme = watch('theme');

  const onSubmit = (data: ReportCardSettings) => {
    onSave(data);
  };
  
  return (
    <Card className="mt-6">
      <CardHeader>
        <CardTitle>Report Card Settings</CardTitle>
        <CardDescription>Customize the details that appear on the generated report cards. Your settings are saved automatically.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="schoolName">School Name</Label>
                <Input id="schoolName" {...register('schoolName')} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="sessionYear">Session Year</Label>
                <Input id="sessionYear" {...register('sessionYear')} placeholder="e.g. 2024-25"/>
              </div>
            </div>

            <div>
              <Label className="flex items-center gap-2 mb-4"><Palette/> Theme Color</Label>
              <div className="flex gap-3">
                {themes.map(theme => (
                  <button
                    key={theme.name}
                    type="button"
                    className={cn(
                      "h-8 w-8 rounded-full border-2 transition-all",
                      theme.color,
                      selectedTheme === theme.name ? 'border-ring' : 'border-transparent'
                    )}
                    onClick={() => setValue('theme', theme.name)}
                    aria-label={`Select ${theme.name} theme`}
                  />
                ))}
              </div>
            </div>
          </div>
          
          <Separator />

          <div className="space-y-6">
            <ImageUpload 
              label="School Logo"
              currentImage={getValues('schoolLogo')}
              onImageSelect={(dataUrl) => setValue('schoolLogo', dataUrl)}
            />

            <ImageUpload
              label="Class Teacher's Signature"
              currentImage={getValues('teacherSignature')}
              onImageSelect={(dataUrl) => setValue('teacherSignature', dataUrl)}
            />

            <ImageUpload
              label="Principal's Signature"
              currentImage={getValues('principalSignature')}
              onImageSelect={(dataUrl) => setValue('principalSignature', dataUrl)}
            />
          </div>
          
          <Button type="submit" className="w-full sm:w-auto">
            <Save className="mr-2 h-4 w-4" />
            Save Settings
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
