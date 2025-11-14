
export interface Subject {
  name: string;
  marks: number;
  maxMarks: number;
}

export interface Student {
  id: string;
  name: string;
  fatherName: string;
  class: string;
  rollNo: string;
  subjects: Subject[];
  totalMarks: number; // This is total obtained marks
  totalMaxMarks: number; // This is the overall maximum marks
  percentage: number;
  grade: 'A+' | 'A' | 'B+' | 'B' | 'C' | 'D' | 'F';
  status: 'Pass' | 'Fail';
  remark: 'Excellent performance' | 'Good performance' | 'Needs improvement' | 'Work harder';
}
