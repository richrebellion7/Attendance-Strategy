
import { GoogleGenAI } from "@google/genai";
import type { AnalysisResult } from '../types';

const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      // remove "data:*/*;base64," prefix
      resolve(result.split(',')[1]);
    };
    reader.onerror = (error) => reject(error);
  });
};

export const analyzeAttendance = async (
  currentDate: string,
  attendanceFile: File,
  timetableFile: File,
  calendarFile: File,
  additionalNotes: string
): Promise<AnalysisResult> => {
  if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable is not set.");
  }
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const attendanceBase64 = await fileToBase64(attendanceFile);
  const timetableBase64 = await fileToBase64(timetableFile);
  const calendarBase64 = await fileToBase64(calendarFile);

  const prompt = `
    Role: You are an expert Attendance Calculator and Strategic Advisor for a university student. Your calculations must be precise.

    CRITICAL RULE: The 75% attendance requirement is for the grand total of all classes, not per subject. Your entire calculation must be based on the sum of all "Present" classes divided by the sum of all "Total" classes held across all subjects.

    Inputs:
    1. current_date: "${currentDate}"
    2. attendance_screenshot: An image showing current attendance status.
    3. timetable_screenshot: An image showing the weekly class schedule.
    4. academic_calendar_pdf: A PDF with the semester's schedule, holidays, and end date.
    5. additional_notes: "${additionalNotes || 'No additional notes provided.'}"

    Task: Follow these steps precisely to provide a detailed analysis and recommendation. Your output MUST BE a valid JSON object matching the specified format.

    Step-by-Step Instructions:

    1.  Analyze Current Standing (from attendance_screenshot):
        - Extract the "Present" and "Total" numbers for EVERY subject.
        - Calculate total_classes_attended (Sum of all "Present" columns).
        - Calculate total_classes_held_so_far (Sum of all "Total" columns).

    2.  Analyze Schedule (from timetable_screenshot):
        - Scan the timetable image and count the number of classes for each day (Monday to Sunday).

    3.  Analyze Semester Timeline (from academic_calendar_pdf and current_date):
        - Identify the official "Closure of Classwork" date for the current semester.
        - Identify all "Public Holidays" and other non-class periods (like sessional exams) that fall between the current_date and the "Closure of Classwork" date.

    4.  Calculate Remaining Classes:
        - Iterate day-by-day from the day AFTER current_date up to and including the "Closure of Classwork" date.
        - For each day, determine if it is a valid class day. A day is NOT a class day if it is:
            - A weekend day with no classes (from timetable).
            - A "Public Holiday" (from calendar).
            - An exam day or other non-class period (from calendar).
            - A custom-skipped day mentioned in additional_notes.
        - Sum the number of classes on all valid, remaining class days to get total_remaining_classes.

    5.  Perform Final Analysis & Strategy:
        - Calculate final_total_classes_for_semester = total_classes_held_so_far + total_remaining_classes.
        - Calculate required_classes_for_75_percent = CEILING(final_total_classes_for_semester * 0.75).
        - Calculate classes_still_needed = required_classes_for_75_percent - total_classes_attended.

    6.  Generate Report (in JSON format):
        - If classes_still_needed > total_remaining_classes, it's IMPOSSIBLE. Calculate max_possible_percentage = ((total_classes_attended + total_remaining_classes) / final_total_classes_for_semester) * 100. Set 'classes_you_can_miss' to 0. Create a clear summary.
        - If classes_still_needed <= total_remaining_classes, it's POSSIBLE. Calculate max_classes_you_can_miss = total_remaining_classes - classes_still_needed. Calculate max_possible_percentage. Create a clear summary.

    Output Format: MUST be a single JSON object. Do not include any text or markdown before or after the JSON block.

    Example JSON structure:
    {
      "analysis_date": "...",
      "semester_end_date": "...",
      "current_attendance": { "attended": 0, "total_held": 0, "percentage": 0.0 },
      "remaining_classes": { "total_remaining_working_days": 0, "total_remaining_classes": 0 },
      "final_projection": { "final_total_classes_semester": 0, "required_for_75_percent": 0, "classes_you_still_need_to_attend": 0 },
      "verdict": { "can_reach_75_percent": false, "max_possible_percentage": 0.0, "classes_you_can_miss": 0, "summary_advice": "..." }
    }
    `;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-pro',
    contents: {
      parts: [
        { text: prompt },
        {
          inlineData: {
            mimeType: attendanceFile.type,
            data: attendanceBase64,
          },
        },
        {
          inlineData: {
            mimeType: timetableFile.type,
            data: timetableBase64,
          },
        },
        {
          inlineData: {
            mimeType: calendarFile.type,
            data: calendarBase64,
          },
        },
      ],
    },
    config: {
      responseMimeType: "application/json",
    }
  });

  try {
    const jsonText = response.text.trim();
    const result: AnalysisResult = JSON.parse(jsonText);
    return result;
  } catch (e) {
    console.error("Failed to parse JSON response:", response.text);
    throw new Error("The model returned an invalid response. Please try again.");
  }
};
