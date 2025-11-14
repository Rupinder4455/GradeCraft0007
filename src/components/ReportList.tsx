
"use client";

import type { Student } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Eye, FileArchive, PlusCircle, CheckCircle, Loader2, Share2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from '@/components/ui/dialog';
import { ReportCard } from './ReportCard';
import { ShareDialog } from './ShareDialog';
import { useToast } from '@/hooks/use-toast';
import { useState } from 'react';
import ReactDOMServer from 'react-dom/server';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import type { ReportCardSettings } from './SettingsForm';

interface ReportListProps {
  students: Student[];
  onGenerateNew: () => void;
  settings: ReportCardSettings;
}

export function ReportList({ students, onGenerateNew, settings }: ReportListProps) {
  const { toast } = useToast();
  const [isDownloading, setIsDownloading] = useState(false);
  
  const handleDownloadAll = async () => {
    setIsDownloading(true);
    toast({
      title: "Preparing Download",
      description: "Generating report cards and creating a zip file...",
    });

    try {
      const zip = new JSZip();
      
      const reportCardHTML = (student: Student) => `
        <!DOCTYPE html>
        <html lang="en">
          <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Report Card - ${student.name}</title>
            <script src="https://cdn.tailwindcss.com"></script>
            <link rel="preconnect" href="https://fonts.googleapis.com" />
            <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
            <link href="https://fonts.googleapis.com/css2?family=PT+Sans:ital,wght@0,400;0,700;1,400;1,700&display=swap" rel="stylesheet" />
            <style>
              body { font-family: 'PT Sans', sans-serif; }
              @media print {
                body {
                  -webkit-print-color-adjust: exact;
                  print-color-adjust: exact;
                }
              }
            </style>
          </head>
          <body>
            ${ReactDOMServer.renderToStaticMarkup(<ReportCard student={student} settings={settings} />)}
          </body>
        </html>
      `;

      students.forEach(student => {
        const htmlContent = reportCardHTML(student);
        zip.file(`report-card-${student.rollNo}-${student.name.replace(/ /g, '_')}.html`, htmlContent);
      });

      const zipBlob = await zip.generateAsync({ type: 'blob' });
      saveAs(zipBlob, 'report-cards.zip');

      toast({
        title: "Download Ready",
        description: "Your zip file has been downloaded.",
      });

    } catch (error) {
      console.error("Failed to generate zip", error);
      toast({
        variant: "destructive",
        title: "Download Failed",
        description: "Could not generate the zip file. Please try again.",
      });
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <Card className="shadow-lg animate-in fade-in-50 mt-6">
      <CardHeader>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
                <CardTitle className="flex items-center gap-2 text-green-600">
                    <CheckCircle className="h-6 w-6" />
                    Reports Generated
                </CardTitle>
                <CardDescription>
                    {students.length} report cards are ready. You can preview, share, or download them below.
                </CardDescription>
            </div>
            <div className="flex w-full sm:w-auto gap-2">
                <Button variant="outline" className="w-1/2 sm:w-auto" onClick={handleDownloadAll} disabled={isDownloading}>
                    {isDownloading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <FileArchive className="mr-2 h-4 w-4" />}
                    Download All
                </Button>
                <Button onClick={onGenerateNew} className="w-1/2 sm:w-auto">
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Generate New
                </Button>
            </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="border rounded-lg">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[100px]">Roll No.</TableHead>
                <TableHead>Student Name</TableHead>
                <TableHead>Percentage</TableHead>
                <TableHead>Grade</TableHead>
                <TableHead>Remark</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {students.map((student) => (
                <TableRow key={student.id}>
                  <TableCell>{student.rollNo}</TableCell>
                  <TableCell className="font-medium">{student.name}</TableCell>
                  <TableCell>{student.percentage}%</TableCell>
                  <TableCell>
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                      student.grade.startsWith('A') || student.grade.startsWith('B') ? 'bg-green-100 text-green-800' : 
                      student.grade === 'C' || student.grade === 'D' ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {student.grade}
                    </span>
                  </TableCell>
                  <TableCell>{student.remark}</TableCell>
                  <TableCell className="text-right space-x-1">
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button variant="ghost" size="icon" aria-label={`Preview ${student.name}'s report`}>
                          <Eye className="h-4 w-4" />
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-[90vw] sm:max-w-4xl max-h-[90vh] overflow-y-auto">
                        <DialogHeader>
                          <DialogTitle>Report Card Preview</DialogTitle>
                          <DialogDescription>{student.name} - {student.class} - Roll No: {student.rollNo}</DialogDescription>
                        </DialogHeader>
                        <ReportCard student={student} settings={settings} />
                      </DialogContent>
                    </Dialog>
                    <ShareDialog student={student} settings={settings}/>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
