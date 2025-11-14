
"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import type { Student } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FileUp, Loader2, RefreshCw, LogOut, History } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { ReportList } from '@/components/ReportList';
import { generateReportsAction } from './actions';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Terminal, Settings, FileText } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SettingsForm, type ReportCardSettings } from '@/components/SettingsForm';
import { HistoryTab } from '@/components/HistoryTab';
import { cn } from '@/lib/utils';
import { useUser, useAuth, useFirestore } from '@/firebase';
import { signOut } from 'firebase/auth';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

type Status = 'idle' | 'uploading' | 'success' | 'error';
type ActiveTab = 'generator' | 'settings' | 'history';

const SESSION_STORAGE_KEY = 'reportCardData';
const SETTINGS_STORAGE_KEY = 'reportCardSettings';

export default function Home() {
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const firestore = useFirestore();
  const router = useRouter();
  const [students, setStudents] = useState<Student[]>([]);
  const [status, setStatus] = useState<Status>('idle');
  const [progress, setProgress] = useState(0);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [settings, setSettings] = useState<ReportCardSettings>({
    schoolName: 'Prestige World School',
    schoolLogo: '',
    teacherSignature: '',
    principalSignature: '',
    sessionYear: '2023-24',
    theme: 'theme-blue',
  });
  const [activeTab, setActiveTab] = useState<ActiveTab>('generator');
  const { toast } = useToast();

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [user, isUserLoading, router]);

  useEffect(() => {
    if (!user) return;
    try {
      const savedData = sessionStorage.getItem(SESSION_STORAGE_KEY);
      if (savedData) {
        const savedStudents = JSON.parse(savedData);
        if (savedStudents && savedStudents.length > 0) {
          setStudents(savedStudents);
          setStatus('success');
        }
      }

      const savedSettings = localStorage.getItem(SETTINGS_STORAGE_KEY);
      if (savedSettings) {
        const loadedSettings = JSON.parse(savedSettings);
        setSettings(prevSettings => ({...prevSettings, ...loadedSettings}));
      }
    } catch (error) {
      console.error("Could not load data from storage", error);
      sessionStorage.removeItem(SESSION_STORAGE_KEY);
      localStorage.removeItem(SETTINGS_STORAGE_KEY);
    }
  }, [user]);

  const handleSettingsSave = (newSettings: ReportCardSettings) => {
    setSettings(newSettings);
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(newSettings));
      toast({
        title: "Settings Saved",
        description: "Your report card settings have been updated.",
      });
    } catch (error) {
      console.error("Could not save settings to local storage", error);
      toast({
        variant: "destructive",
        title: "Save Failed",
        description: "Could not save your settings.",
      });
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
    } else {
      setSelectedFile(null);
    }
  };

  const saveHistory = async (fileName: string, generatedStudents: Student[]) => {
    if (!user || !firestore) return;
    try {
      await addDoc(collection(firestore, 'uploads'), {
        userId: user.uid,
        userEmail: user.email,
        fileName: fileName,
        uploadedAt: serverTimestamp(),
        students: generatedStudents,
      });
    } catch (error) {
      console.error("Error saving to history:", error);
    }
  };

  const handleGenerateReports = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedFile) {
      toast({
        variant: "destructive",
        title: "No file selected",
        description: "Please select an Excel file to generate reports.",
      });
      return;
    }

    setStatus('uploading');
    setProgress(0);

    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 95) {
          clearInterval(progressInterval);
          return prev;
        }
        return prev + 5 * Math.random();
      });
    }, 100);
    
    try {
        const reader = new FileReader();
        reader.readAsDataURL(selectedFile);
        const currentFile = selectedFile;
        reader.onload = async () => {
          const base64 = (reader.result as string).split(',')[1];
          const result = await generateReportsAction(base64);
          
          clearInterval(progressInterval);
          setProgress(100);
          
          if (result.length > 0) {
            await saveHistory(currentFile.name, result);
          }

          setTimeout(() => {
              setStudents(result);
              setStatus('success');
              try {
                sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(result));
              } catch (error) {
                console.error("Could not save data to session storage", error);
              }
          }, 500);
        };
        reader.onerror = (error) => {
          throw new Error("Failed to read the file.");
        }

    } catch (error: any) {
        console.error(error);
        setStatus('error');
        clearInterval(progressInterval);
        toast({
          variant: "destructive",
          title: "Generation Failed",
          description: error.message || "An unexpected error occurred while generating reports."
        });
    }
  };

  const handleGenerateNew = () => {
    setStatus('idle');
    setStudents([]);
    setProgress(0);
    setSelectedFile(null);
    try {
      sessionStorage.removeItem(SESSION_STORAGE_KEY);
    } catch (error) {
      console.error("Could not remove data from session storage", error);
    }
  };

  const handleLoadFromHistory = (historyStudents: Student[]) => {
    setStudents(historyStudents);
    setStatus('success');
    setActiveTab('generator');
    try {
      sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(historyStudents));
      toast({
        title: 'History Loaded',
        description: 'Previously generated reports have been loaded.',
      });
    } catch (error) {
      console.error('Could not save history data to session storage', error);
    }
  };


  const handleSignOut = async () => {
    if (!auth) return;
    await signOut(auth);
    router.push('/login');
  };

  if (isUserLoading || !user) {
    return (
        <div className="flex min-h-screen items-center justify-center">
            <Loader2 className="h-12 w-12 animate-spin" />
        </div>
    );
  }

  return (
    <main className={cn("flex min-h-screen w-full flex-col items-center justify-center p-4 sm:p-8", settings.theme)}>
      <div className="absolute top-4 right-4">
        <Button onClick={handleSignOut} variant="outline" size="sm">
          <LogOut className="mr-2 h-4 w-4" />
          Sign Out
        </Button>
      </div>
      <div className="w-full max-w-4xl space-y-8">
        <header className="text-center">
          <h1 className="text-4xl font-bold font-headline text-primary">Report Card Generator Pro</h1>
          <p className="mt-2 text-lg text-muted-foreground">Automate student report cards with a single click.</p>
        </header>

        <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as ActiveTab)} className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="generator"><FileText className="mr-2 h-4 w-4" /> Generator</TabsTrigger>
            <TabsTrigger value="settings"><Settings className="mr-2 h-4 w-4" /> Settings</TabsTrigger>
            <TabsTrigger value="history"><History className="mr-2 h-4 w-4" /> History</TabsTrigger>
          </TabsList>
          
          <TabsContent value="generator">
            {status !== 'success' && (
              <Card className="w-full shadow-lg mt-6">
                <CardHeader>
                  <CardTitle>Upload Student Data</CardTitle>
                  <CardDescription>Upload an Excel file (.xlsx) with student marks to get started.</CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleGenerateReports} className="space-y-6">
                    <div className="flex justify-center items-center w-full">
                        <label htmlFor="file-upload" className="flex flex-col items-center justify-center w-full h-64 border-2 border-border border-dashed rounded-lg cursor-pointer bg-card hover:bg-secondary transition-colors">
                            <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                <FileUp className="w-10 h-10 mb-4 text-muted-foreground" />
                                <p className="mb-2 text-sm text-muted-foreground"><span className="font-semibold text-primary">Click to upload</span> or drag and drop</p>
                                <p className="text-xs text-muted-foreground">XLSX file (e.g., class10_marks.xlsx)</p>
                            </div>
                            <input id="file-upload" type="file" className="hidden" onChange={handleFileChange} accept=".xlsx,.xls" />
                        </label>
                    </div>
                    {selectedFile && <p className="text-center text-sm text-muted-foreground">Selected file: <span className="font-medium text-foreground">{selectedFile.name}</span></p>}
                    
                    {status === 'uploading' && (
                      <div className="space-y-2 pt-4">
                        <Progress value={progress} className="w-full" />
                        <p className="text-sm text-center text-muted-foreground animate-pulse">Analyzing data and generating reports...</p>
                      </div>
                    )}
                    
                    <Button type="submit" className="w-full bg-accent text-accent-foreground hover:bg-accent/90" size="lg" disabled={status === 'uploading' || !selectedFile}>
                      {status === 'uploading' ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                      Generate Report Cards
                    </Button>
                  </form>
                </CardContent>
              </Card>
            )}

            {status === 'success' && (
              <ReportList students={students} onGenerateNew={handleGenerateNew} settings={settings} />
            )}
            
            {status === 'error' && (
                <Alert variant="destructive" className="w-full mt-6">
                  <Terminal className="h-4 w-4" />
                  <AlertTitle>Error Generating Reports</AlertTitle>
                  <AlertDescription>
                    Something went wrong. Please check the file format or try again later.
                    <Button onClick={handleGenerateNew} variant="outline" className="mt-4 w-full sm:w-auto sm:ml-4">
                      <RefreshCw className="mr-2 h-4 w-4" />
                      Try Again
                    </Button>
                  </AlertDescription>
                </Alert>
            )}
          </TabsContent>

          <TabsContent value="settings">
            <SettingsForm currentSettings={settings} onSave={handleSettingsSave} />
          </TabsContent>
          
          <TabsContent value="history">
            <HistoryTab onLoadFromHistory={handleLoadFromHistory} />
          </TabsContent>
        </Tabs>
      </div>
    </main>
  );
}
