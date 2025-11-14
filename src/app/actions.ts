
'use server';

import { type Student } from '@/lib/data';
import * as XLSX from 'xlsx';

// Helper to find a key in an object regardless of case and spacing
const findKey = (obj: {[key: string]: any}, keyToFind: string): string | undefined => {
    const standardizedKey = keyToFind.toLowerCase().replace(/\s/g, '');
    for (const key in obj) {
        if (Object.prototype.hasOwnProperty.call(obj, key)) {
            const standardizedObjKey = key.toLowerCase().replace(/\s/g, '');
            if (standardizedObjKey === standardizedKey) {
                return key;
            }
        }
    }
    return undefined;
};


export async function generateReportsAction(fileBase64: string): Promise<Student[]> {
  try {
    const buffer = Buffer.from(fileBase64, 'base64');
    const workbook = XLSX.read(buffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    // Use sheet_to_json with defval to handle empty cells gracefully
    const jsonData: any[] = XLSX.utils.sheet_to_json(worksheet, { defval: null });

    if (jsonData.length === 0) {
      return [];
    }

    let studentCounter = 1;
    const students: Student[] = jsonData.map((row: any, index: number) => {
      // Find keys for fixed student details (case-insensitively)
      const nameKey = findKey(row, 'name');
      const fatherNameKey = findKey(row, 'fatherName');
      const classKey = findKey(row, 'class');
      const rollNoKey = findKey(row, 'rollNo');
      const idKey = findKey(row, 'id');
      
      const studentName = nameKey ? String(row[nameKey] || '').trim() : '';
      
      // Skip row if it's empty or doesn't have a student name
      if (Object.values(row).every(val => val === null) || !studentName) {
        return null;
      }
      
      const fixedDetailKeys = [nameKey, fatherNameKey, classKey, rollNoKey, idKey]
          .filter(Boolean).map(k => k!.toLowerCase().replace(/\s/g, ''));

      // Define a list of summary keys to ignore when identifying subjects
      const summaryKeysToIgnore = ['totalmarks', 'totalobtained', 'percentage', 'grade', 'status', 'remark'];
          
      const subjectKeys: string[] = [];
      
      for (const key in row) {
          if (Object.prototype.hasOwnProperty.call(row, key)) {
              const lowerKey = key.toLowerCase().replace(/\s/g, '');
              // If it's not a fixed detail column, not a max marks column, and not a summary column, it's a subject
              if (!fixedDetailKeys.includes(lowerKey) && !lowerKey.endsWith('_maxmarks') && !summaryKeysToIgnore.includes(lowerKey)) {
                  // Also ensure the value is a number to treat it as a subject mark
                  if (!isNaN(parseFloat(row[key]))) {
                    subjectKeys.push(key);
                  }
              }
          }
      }
      
      const subjects = subjectKeys.map(subjectName => {
        const marks = Math.max(0, Math.min(parseInt(row[subjectName], 10) || 0, 100));
        return { name: subjectName, marks, maxMarks: 100 };
      });

      if (subjects.length === 0) {
        // Don't create a student if no subjects were found
        return null;
      }

      const totalObtained = subjects.reduce((acc, s) => acc + s.marks, 0);
      const totalMarks = subjects.length * 100;
      const percentage = totalMarks > 0 ? (totalObtained / totalMarks) * 100 : 0;
      const roundedPercentage = parseFloat(percentage.toFixed(2));

      let grade: Student['grade'];
      let remark: Student['remark'];

      if (roundedPercentage >= 90) {
        grade = 'A+';
        remark = 'Excellent performance';
      } else if (roundedPercentage >= 80) {
        grade = 'A';
        remark = 'Excellent performance';
      } else if (roundedPercentage >= 70) {
        grade = 'B+';
        remark = 'Good performance';
      } else if (roundedPercentage >= 60) {
        grade = 'B';
        remark = 'Good performance';
      } else if (roundedPercentage >= 50) {
        grade = 'C';
        remark = 'Needs improvement';
      } else if (roundedPercentage >= 40) {
        grade = 'D';
        remark = 'Needs improvement';
      } else {
        grade = 'F';
        remark = 'Work harder';
      }

      const fileRollNo = rollNoKey ? String(row[rollNoKey] || '').trim() : '';
      const rollNo = fileRollNo || String(studentCounter++);
      const id = idKey ? String(row[idKey] || '') : '';

      return {
        id: id || rollNo || `student-${index + 1}`,
        name: studentName,
        fatherName: fatherNameKey ? String(row[fatherNameKey] || '') : '',
        class: classKey ? String(row[classKey] || '') : '',
        rollNo: rollNo,
        subjects,
        totalMarks: totalObtained,
        totalMaxMarks: totalMarks,
        percentage: roundedPercentage,
        grade,
        status: roundedPercentage >= 40 ? 'Pass' : 'Fail',
        remark
      };
    }).filter((student): student is Student => student !== null);

    return students;

  } catch (error: any) {
    console.error("Error processing excel file:", error);
    // Be more specific about the error if possible
    if (error.message.includes('format')) {
        throw new Error("Failed to process the Excel file. Please ensure it's a valid .xlsx or .xls file.");
    }
    throw new Error("An unexpected error occurred while processing the file. Check the file format and data integrity.");
  }
}
