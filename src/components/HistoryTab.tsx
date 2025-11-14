
"use client";

import { useMemo } from 'react';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where, orderBy, type DocumentData } from 'firebase/firestore';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Loader2, Download, Eye, AlertCircle } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { WithId } from '@/firebase/firestore/use-collection';
import type { Student } from '@/lib/data';

interface UploadHistoryDoc extends DocumentData {
    id: string;
    fileName: string;
    uploadedAt: {
        seconds: number;
        nanoseconds: number;
    };
    userEmail: string;
    students: Student[];
}

interface HistoryTabProps {
  onLoadFromHistory: (students: Student[]) => void;
}

export function HistoryTab({ onLoadFromHistory }: HistoryTabProps) {
    const { user } = useUser();
    const firestore = useFirestore();

    const historyQuery = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        // The orderBy clause was causing an issue without a composite index.
        // We will sort the data on the client side after fetching.
        return query(
            collection(firestore, 'uploads'),
            where('userId', '==', user.uid)
        );
    }, [user, firestore]);

    const { data: history, isLoading, error } = useCollection<UploadHistoryDoc>(historyQuery);

    const sortedHistory = useMemo(() => {
        if (!history) return [];
        return [...history].sort((a, b) => {
            const timeA = a.uploadedAt?.seconds || 0;
            const timeB = b.uploadedAt?.seconds || 0;
            return timeB - timeA; // Sort descending
        });
    }, [history]);

    const handleViewReports = (item: WithId<UploadHistoryDoc>) => {
        onLoadFromHistory(item.students);
    };

    const renderContent = () => {
        if (isLoading) {
            return (
                <div className="flex items-center justify-center p-12">
                    <Loader2 className="mr-2 h-6 w-6 animate-spin" />
                    <span>Loading history...</span>
                </div>
            );
        }

        if (error) {
            return (
                <div className="flex flex-col items-center justify-center p-12 text-destructive">
                    <AlertCircle className="h-8 w-8 mb-2" />
                    <span>Error loading history. Please try again later.</span>
                </div>
            );
        }

        if (!sortedHistory || sortedHistory.length === 0) {
            return <p className="text-center text-muted-foreground p-12">You have no upload history yet.</p>;
        }

        return (
            <div className="border rounded-lg">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>File Name</TableHead>
                            <TableHead>Uploaded</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {sortedHistory.map((item) => (
                            <TableRow key={item.id}>
                                <TableCell className="font-medium">{item.fileName}</TableCell>
                                <TableCell>
                                    {item.uploadedAt
                                        ? `${formatDistanceToNow(new Date(item.uploadedAt.seconds * 1000))} ago`
                                        : 'N/A'
                                    }
                                </TableCell>
                                <TableCell className="text-right space-x-2">
                                    <Button variant="outline" size="sm" onClick={() => handleViewReports(item)}>
                                        <Eye className="mr-2 h-4 w-4" />
                                        View Reports
                                    </Button>
                                    <Button variant="outline" size="sm" disabled>
                                        <Download className="mr-2 h-4 w-4" />
                                        Download File
                                    </Button>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        );
    };

    return (
        <Card className="mt-6">
            <CardHeader>
                <CardTitle>Generation History</CardTitle>
                <CardDescription>
                    Here is a list of your previously generated report cards. You can view or download them again.
                </CardDescription>
            </CardHeader>
            <CardContent>
                {renderContent()}
            </CardContent>
        </Card>
    );
}
