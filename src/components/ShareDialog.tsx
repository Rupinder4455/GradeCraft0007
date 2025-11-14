
"use client";

import { useState, useRef } from 'react';
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Share2 } from 'lucide-react';
import type { Student } from '@/lib/data';
import { useToast } from '@/hooks/use-toast';
import { ReportCard } from './ReportCard';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import type { ReportCardSettings } from './SettingsForm';


const WhatsAppIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg aria-hidden="true" fill="currentColor" viewBox="0 0 448 512" {...props}>
      <path d="M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480l117.7-30.9c32.4 17.7 68.9 27 106.1 27h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zm-157 .2c57.1 0 109.7 21.8 149.4 61.2 39.9 39.3 62.1 92.5 62.1 149.2 0 121.2-97.9 219-219.1 219h-.1c-34.9 0-68.6-9.3-99.4-26l-7.1-4.2-74.3 19.6 19.9-72.3-4.5-7.4c-18.5-30.6-28.2-66.2-28.2-102.9 0-121.1 98.4-219 219.1-219zm87.3 145.4c-3.1-1.5-18.4-9.1-21.3-10.2-2.9-1.1-5-1.5-7.1 1.5-2.1 3-8 10.2-9.8 12.3-1.8 2.1-3.6 2.3-6.6 0.8-3.1-1.5-13-4.8-24.7-15.2-9.1-8.1-15.3-18.1-17.1-21.2-1.8-3.1-0.2-4.8 1.3-6.3 1.4-1.4 3.1-3.6 4.7-5.4 1.5-1.8 2.1-3.1 3.1-5.2 1-2.1 0.5-3.9-0.2-5.4-0.8-1.5-7.1-17.1-9.8-23.5-2.6-6.4-5.3-5.5-7.3-5.5-1.8 0-3.9 0-5.9 0-2.1 0-5.3 0.8-8.1 3.9-2.8 3.1-10.8 10.5-10.8 25.5 0 15 11.1 29.5 12.6 31.6 1.5 2.1 21.5 32.8 52.1 45.9 7.5 3.2 13.3 5.1 17.9 6.5 7.9 2.5 15.2 2.1 21 1.3 6.4-0.8 18.4-7.5 21-14.5 2.6-7 2.6-13 1.8-14.5-0.8-1.5-3-2.3-6.1-3.8z" />
    </svg>
);

interface ShareDialogProps {
    student: Student;
    settings: ReportCardSettings;
}

export function ShareDialog({ student, settings }: ShareDialogProps) {
  const [open, setOpen] = useState(false);
  const [phone, setPhone] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const { toast } = useToast();
  const reportCardRef = useRef<HTMLDivElement>(null);

  const generatePdf = async (): Promise<File | null> => {
    if (!reportCardRef.current) return null;
    
    // Temporarily make the report card visible for capturing
    const clonedNode = reportCardRef.current.cloneNode(true) as HTMLDivElement;
    document.body.appendChild(clonedNode);
    clonedNode.style.display = 'block';
    clonedNode.style.position = 'absolute';
    clonedNode.style.left = '-9999px';
    clonedNode.style.width = '800px';

    const canvas = await html2canvas(clonedNode, { scale: 2 });
    document.body.removeChild(clonedNode);

    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'px',
      format: [canvas.width, canvas.height]
    });
    pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height);
    
    const pdfBlob = pdf.blob;
    const pdfFile = new File([pdfBlob], `report-card-${student.rollNo}.pdf`, { type: 'application/pdf' });
    return pdfFile;
  };

  const uploadFile = async (file: File): Promise<string | null> => {
    // This is a mock upload function. In a real app, you'd upload to a service
    // like Firebase Storage and get a public URL.
    // For this demo, we'll simulate an upload and return a placeholder URL.
    toast({
      title: 'Uploading PDF',
      description: 'Preparing the report card for sharing...',
    });
    await new Promise(resolve => setTimeout(resolve, 2000));
    // creating a temporary local URL for the blob
    const url = URL.createObjectURL(file);
    toast({
      title: 'Upload Complete',
      description: 'Your report card is ready to be shared.',
    });
    return url;
  };

  const handleShare = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsGenerating(true);

    try {
      const pdfFile = await generatePdf();
      if (!pdfFile) {
        throw new Error("Failed to generate PDF.");
      }
      
      const fileUrl = await uploadFile(pdfFile);

      if (!fileUrl) {
        throw new Error("Failed to upload file.");
      }
      
      const message = `Check out the report card for ${student.name}: ${fileUrl}`;
      const encodedText = encodeURIComponent(message);
      const whatsappUrl = `https://wa.me/${phone.replace(/\D/g, '')}?text=${encodedText}`;

      window.open(whatsappUrl, '_blank');
      
      toast({
          title: "Redirecting to WhatsApp",
          description: "Your message is ready to be sent.",
      });

      setOpen(false);
      setPhone('');

    } catch (error) {
      console.error(error);
      toast({
        variant: 'destructive',
        title: 'Sharing Failed',
        description: 'Could not share the report card. Please try again.',
      });
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <>
      {/* This is the hidden report card that we'll use for PDF generation */}
      <div ref={reportCardRef} style={{ display: 'none' }}>
        <ReportCard student={student} settings={settings}/>
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button variant="ghost" size="icon" aria-label={`Share ${student.name}'s report via WhatsApp`}>
            <Share2 className="h-4 w-4" />
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-[425px]">
          <form onSubmit={handleShare}>
            <DialogHeader>
              <DialogTitle>Share Report Card via WhatsApp</DialogTitle>
              <DialogDescription>
                Enter a phone number to share a PDF of {student.name}'s report card.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="phone" className="text-right">
                  Phone
                </Label>
                <Input
                  id="phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="col-span-3"
                  placeholder="e.g. 919876543210"
                  required
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="submit" disabled={!phone || isGenerating} className="w-full">
                {isGenerating ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Generating PDF...
                  </>
                ) : (
                  <>
                    <WhatsAppIcon className="mr-2 h-4 w-4" />
                    Share via WhatsApp
                  </>
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
