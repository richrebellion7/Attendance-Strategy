import React, { useState, useCallback } from 'react';
import { analyzeAttendance } from './services/geminiService';
import { AnalysisResult } from './types';
import FileUpload from './components/FileUpload';
import ResultDisplay from './components/ResultDisplay';
import { UploadIcon, NotesIcon, CalendarIcon } from './components/icons';

const App: React.FC = () => {
  const [currentDate, setCurrentDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [attendanceFile, setAttendanceFile] = useState<File | null>(null);
  const [timetableFile, setTimetableFile] = useState<File | null>(null);
  const [calendarFile, setCalendarFile] = useState<File | null>(null);
  const [additionalNotes, setAdditionalNotes] = useState<string>('');
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (!attendanceFile || !timetableFile || !calendarFile || !currentDate) {
      setError('Please fill in all required fields and upload all three documents.');
      return;
    }
    setError(null);
    setIsLoading(true);
    setAnalysisResult(null);

    try {
      const result = await analyzeAttendance(
        currentDate,
        attendanceFile,
        timetableFile,
        calendarFile,
        additionalNotes
      );
      setAnalysisResult(result);
    } catch (err: any) {
      setError(`An error occurred during analysis: ${err.message}. Please try again.`);
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [currentDate, attendanceFile, timetableFile, calendarFile, additionalNotes]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 flex flex-col items-center p-4 sm:p-6 lg:p-8 transition-colors duration-300">
      <div className="w-full max-w-4xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-teal-400">
            Attendance Advisor
          </h1>
          <p className="mt-2 text-lg text-gray-600 dark:text-gray-300">
            Get a strategic projection of your semester attendance.
          </p>
        </header>

        <main>
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 sm:p-8 border border-gray-200 dark:border-gray-700">
            <form onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <label htmlFor="currentDate" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center">
                    <CalendarIcon /> <span className="ml-2">Current Date</span>
                  </label>
                  <input
                    type="date"
                    id="currentDate"
                    value={currentDate}
                    onChange={(e) => setCurrentDate(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>
                
                <FileUpload
                  id="attendance-file"
                  label="Attendance Screenshot"
                  onFileSelect={setAttendanceFile}
                  accept="image/*"
                />
                <FileUpload
                  id="timetable-file"
                  label="Timetable Screenshot"
                  onFileSelect={setTimetableFile}
                  accept="image/*"
                />
                 <FileUpload
                  id="calendar-file"
                  label="Academic Calendar PDF"
                  onFileSelect={setCalendarFile}
                  accept=".pdf"
                />

                <div className="md:col-span-2">
                  <label htmlFor="additional-notes" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center">
                    <NotesIcon /> <span className="ml-2">Additional Notes (Optional)</span>
                  </label>
                  <textarea
                    id="additional-notes"
                    rows={4}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="e.g., I will be on leave from Oct 28 to Oct 29. Professor cancelled classes next Friday."
                    value={additionalNotes}
                    onChange={(e) => setAdditionalNotes(e.target.value)}
                  />
                </div>
              </div>
              
              <div className="mt-8">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full flex justify-center items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-gray-400 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105"
                >
                  {isLoading ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Analyzing...
                    </>
                  ) : (
                    'Calculate My Attendance Future'
                  )}
                </button>
              </div>
            </form>
          </div>
          
          {error && (
            <div className="mt-6 bg-red-100 dark:bg-red-900/50 border border-red-400 dark:border-red-600 text-red-700 dark:text-red-200 px-4 py-3 rounded-lg" role="alert">
              <strong className="font-bold">Error: </strong>
              <span className="block sm:inline">{error}</span>
            </div>
          )}

          {analysisResult && <ResultDisplay result={analysisResult} />}

        </main>
        <footer className="text-center mt-8 py-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Created by Mohammed Tazeem Wajahat
          </p>
        </footer>
      </div>
    </div>
  );
};

export default App;