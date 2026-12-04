import React, { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';
import { SemesterItem } from '../types';

interface SemesterContextType {
  selectedSemester: string;
  setSelectedSemester: (sem: string) => void;
  availableSemesters: SemesterItem[];
  currentSemester: string;
  academicYear: string;
  semesterName: string;
  isLoading: boolean;
}

const SemesterContext = createContext<SemesterContextType | undefined>(undefined);

export const SemesterProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [selectedSemester, setSelectedSemester] = useState<string>('all');
  const [availableSemesters, setAvailableSemesters] = useState<SemesterItem[]>([]);
  const [currentSemester, setCurrentSemester] = useState<string>('2026-2027-HK1');
  const [academicYear, setAcademicYear] = useState<string>('AY 2026 - 2027');
  const [semesterName, setSemesterName] = useState<string>('Semester 1');
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    api.get('/courses/semesters')
      .then((res) => {
        if (res.data) {
          const list: SemesterItem[] = res.data.available_semesters || [];
          setAvailableSemesters(list);
          const curr = res.data.current_semester || '2026-2027-HK1';
          setCurrentSemester(curr);
          setSelectedSemester(curr); // Default selection to the active semester
          setAcademicYear(res.data.academic_year || 'AY 2026 - 2027');
          setSemesterName(res.data.semester_name || 'Semester 1');
        }
      })
      .catch((err) => console.error('Failed to load semester info:', err))
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <SemesterContext.Provider
      value={{
        selectedSemester,
        setSelectedSemester,
        availableSemesters,
        currentSemester,
        academicYear,
        semesterName,
        isLoading,
      }}
    >
      {children}
    </SemesterContext.Provider>
  );
};

export const useSemester = (): SemesterContextType => {
  const context = useContext(SemesterContext);
  if (!context) {
    throw new Error('useSemester must be used within a SemesterProvider');
  }
  return context;
};
