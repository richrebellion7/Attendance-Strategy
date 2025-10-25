
import React from 'react';
import type { AnalysisResult } from '../types';

interface ResultDisplayProps {
  result: AnalysisResult;
}

const StatCard: React.FC<{ title: string; value: string | number; unit?: string; className?: string }> = ({ title, value, unit, className = '' }) => (
  <div className={`bg-gray-100 dark:bg-gray-700/50 p-4 rounded-lg text-center ${className}`}>
    <p className="text-sm text-gray-500 dark:text-gray-400">{title}</p>
    <p className="text-2xl font-bold text-gray-900 dark:text-white">
      {value}
      {unit && <span className="text-lg font-medium ml-1">{unit}</span>}
    </p>
  </div>
);

const ResultDisplay: React.FC<ResultDisplayProps> = ({ result }) => {
  const { current_attendance, remaining_classes, final_projection, verdict, analysis_date, semester_end_date } = result;

  const isPossible = verdict.can_reach_75_percent;
  const verdictBgColor = isPossible ? 'bg-green-100 dark:bg-green-900/50' : 'bg-red-100 dark:bg-red-900/50';
  const verdictBorderColor = isPossible ? 'border-green-400 dark:border-green-600' : 'border-red-400 dark:border-red-600';
  const verdictTextColor = isPossible ? 'text-green-800 dark:text-green-200' : 'text-red-800 dark:text-red-200';

  return (
    <div className="mt-8 animate-fade-in">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 sm:p-8 border border-gray-200 dark:border-gray-700">
        <h2 className="text-2xl font-bold mb-1 text-gray-900 dark:text-white">Your Attendance Projection</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
          Analysis based on data as of {new Date(analysis_date).toLocaleDateString()} for semester ending {new Date(semester_end_date).toLocaleDateString()}.
        </p>

        <div className={`p-5 rounded-lg border ${verdictBorderColor} ${verdictBgColor} mb-6`}>
            <h3 className="text-xl font-semibold mb-2 flex items-center">
              {isPossible ? (
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              )}
              Verdict: {isPossible ? "It's Possible!" : "It's Impossible"}
            </h3>
            <p className={`text-sm ${verdictTextColor}`}>{verdict.summary_advice}</p>
        </div>

        <div className="space-y-6">
          <div>
            <h4 className="font-semibold mb-3 text-lg">Current Standing</h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <StatCard title="Attended" value={current_attendance.attended} unit="classes" />
              <StatCard title="Total Held" value={current_attendance.total_held} unit="classes" />
              <StatCard title="Percentage" value={current_attendance.percentage.toFixed(2)} unit="%" className="col-span-2 sm:col-span-1" />
            </div>
          </div>
          <div>
            <h4 className="font-semibold mb-3 text-lg">The Road Ahead</h4>
             <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <StatCard title="Remaining Classes" value={remaining_classes.total_remaining_classes} />
              <StatCard title="Classes to Attend" value={final_projection.classes_you_still_need_to_attend < 0 ? 0 : final_projection.classes_you_still_need_to_attend} />
              <StatCard title="Classes You Can Miss" value={verdict.classes_you_can_miss < 0 ? 0 : verdict.classes_you_can_miss} />
            </div>
          </div>
          <div>
            <h4 className="font-semibold mb-3 text-lg">Final Projection</h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <StatCard title="Total Classes" value={final_projection.final_total_classes_semester} unit="in semester"/>
              <StatCard title="Required for 75%" value={final_projection.required_for_75_percent} unit="classes" />
              <StatCard title="Max Possible" value={verdict.max_possible_percentage.toFixed(2)} unit="%" />
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default ResultDisplay;
