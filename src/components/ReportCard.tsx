
import type { Student } from '@/lib/data';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Separator } from '@/components/ui/separator';
import { SchoolLogo } from './Logo';
import type { ReportCardSettings } from './SettingsForm';
import Image from 'next/image';

interface ReportCardProps {
  student: Student;
  settings: ReportCardSettings;
}

export function ReportCard({ student, settings }: ReportCardProps) {
  return (
    <div className="bg-white text-black p-4 sm:p-8 rounded-lg max-w-3xl mx-auto print:shadow-none print:border-none print:p-0">
      <header className="flex items-center justify-between pb-4 border-b-2 border-gray-200">
        <div className="flex items-center gap-4">
          <SchoolLogo size={80} logoUrl={settings.schoolLogo} />
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-primary font-headline">{settings.schoolName}</h1>
            <p className="text-xs sm:text-sm text-gray-600">Knowledge is Power</p>
          </div>
        </div>
        <div className="text-right">
          <h2 className="text-sm sm:text-lg font-semibold text-primary/90">SESSION: {settings.sessionYear}</h2>
          <h3 className="text-base sm:text-xl font-bold text-gray-800">STUDENT REPORT CARD</h3>
        </div>
      </header>

      <section className="my-6 p-4 bg-primary/10 rounded-lg border border-primary/20">
        <h4 className="text-lg font-semibold mb-4 text-primary">Student Information</h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2 text-sm">
          <div className="flex justify-between border-b py-1"><span className="font-semibold text-gray-600">Student's Name:</span> <span className="font-medium text-gray-800">{student.name}</span></div>
          <div className="flex justify-between border-b py-1"><span className="font-semibold text-gray-600">Class:</span> <span className="font-medium text-gray-800">{student.class}</span></div>
          <div className="flex justify-between border-b py-1"><span className="font-semibold text-gray-600">Father's Name:</span> <span className="font-medium text-gray-800">{student.fatherName}</span></div>
          <div className="flex justify-between border-b py-1"><span className="font-semibold text-gray-600">Roll No:</span> <span className="font-medium text-gray-800">{student.rollNo}</span></div>
        </div>
      </section>

      <section className="mb-6">
        <Table>
          <TableHeader>
            <TableRow className="bg-primary/20 hover:bg-primary/20">
              <TableHead className="w-1/2 text-primary/90 font-bold">SUBJECT</TableHead>
              <TableHead className="text-center text-primary/90 font-bold">MAX MARKS</TableHead>
              <TableHead className="text-center text-primary/90 font-bold">MARKS OBTAINED</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {student.subjects.map((subject, index) => (
              <TableRow key={index} className="[&_td]:py-2">
                <TableCell className="font-medium text-gray-700">{subject.name}</TableCell>
                <TableCell className="text-center text-gray-700">{subject.maxMarks}</TableCell>
                <TableCell className="text-center font-semibold text-gray-800">{subject.marks}</TableCell>
              </TableRow>
            ))}
             <TableRow className="font-bold bg-primary/10 hover:bg-primary/10">
                <TableCell>TOTAL</TableCell>
                <TableCell className="text-center">{student.totalMaxMarks}</TableCell>
                <TableCell className="text-center">{student.totalMarks}</TableCell>
              </TableRow>
          </TableBody>
        </Table>
      </section>

      <section className="grid grid-cols-3 gap-2 sm:gap-4 mt-8">
        <div className="p-3 sm:p-4 bg-gray-100 rounded-lg text-center">
            <p className="text-xs sm:text-sm font-semibold text-gray-600">Total Marks</p>
            <p className="text-lg sm:text-2xl font-bold text-gray-800">{student.totalMarks} / {student.totalMaxMarks}</p>
        </div>
        <div className="p-3 sm:p-4 bg-gray-100 rounded-lg text-center">
            <p className="text-xs sm:text-sm font-semibold text-gray-600">Percentage</p>
            <p className="text-lg sm:text-2xl font-bold text-gray-800">{student.percentage}%</p>
        </div>
        <div className="p-3 sm:p-4 bg-gray-100 rounded-lg text-center">
            <p className="text-xs sm:text-sm font-semibold text-gray-600">Grade</p>
            <p className="text-lg sm:text-2xl font-bold text-gray-800">{student.grade}</p>
        </div>
      </section>
      
      <div className={`mt-6 p-2 text-center rounded-md font-semibold sm:text-lg ${student.status === 'Pass' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
        RESULT: {student.status.toUpperCase()}
      </div>

       <div className="mt-6 p-3 bg-blue-50 rounded-lg text-center">
          <p className="font-semibold text-blue-800">REMARK: <span className="font-normal">{student.remark}</span></p>
       </div>

      <footer className="mt-16 pt-8 flex justify-between text-sm text-gray-600">
        <div className="text-center w-1/3">
          <div className="w-full h-10 flex items-center justify-center">
            {settings.teacherSignature && <Image src={settings.teacherSignature} alt="Teacher's Signature" width={100} height={40} style={{ objectFit: 'contain' }} />}
          </div>
          <Separator className="bg-gray-400" />
          <p className="mt-2 font-semibold">Class Teacher's Signature</p>
        </div>
        <div className="text-center w-1/3">
          <div className="w-full h-10 flex items-center justify-center">
            {settings.principalSignature && <Image src={settings.principalSignature} alt="Principal's Signature" width={100} height={40} style={{ objectFit: 'contain' }} />}
          </div>
          <Separator className="bg-gray-400" />
          <p className="mt-2 font-semibold">Principal's Signature</p>
        </div>
      </footer>

      <style jsx global>{`
        @media print {
          body {
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          .print\\:shadow-none { box-shadow: none !important; }
          .print\\:border-none { border: none !important; }
          .print\\:p-0 { padding: 0 !important; }
        }
      `}</style>
    </div>
  );
}
