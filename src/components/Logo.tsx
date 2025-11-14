
import Image from 'next/image';
import type { ImagePlaceholder } from '@/lib/placeholder-images';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export function SchoolLogo({ size = 100, logoUrl }: { size?: number, logoUrl?: string }) {
  const defaultLogoImage = PlaceHolderImages.find(img => img.id === 'school-logo');

  if (logoUrl) {
    return (
      <Image
        src={logoUrl}
        alt="School Logo"
        width={size}
        height={size}
        className="rounded-full object-contain"
        priority
      />
    );
  }

  if (!defaultLogoImage) {
    return (
        <div 
            className="rounded-full bg-muted flex items-center justify-center" 
            style={{ width: size, height: size }}
            aria-label="School Logo Placeholder"
        >
           <svg xmlns="http://www.w3.org/2000/svg" width={size*0.6} height={size*0.6} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-muted-foreground"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg>
        </div>
    );
  }

  return (
    <Image
      src={defaultLogoImage.imageUrl}
      alt={defaultLogoImage.description}
      width={size}
      height={size}
      className="rounded-full"
      data-ai-hint={defaultLogoImage.imageHint}
      priority
    />
  );
}
