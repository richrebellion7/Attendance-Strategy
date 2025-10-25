
export interface AnalysisResult {
  analysis_date: string;
  semester_end_date: string;
  current_attendance: {
    attended: number;
    total_held: number;
    percentage: number;
  };
  remaining_classes: {
    total_remaining_working_days: number;
    total_remaining_classes: number;
  };
  final_projection: {
    final_total_classes_semester: number;
    required_for_75_percent: number;
    classes_you_still_need_to_attend: number;
  };
  verdict: {
    can_reach_75_percent: boolean;
    max_possible_percentage: number;
    classes_you_can_miss: number;
    summary_advice: string;
  };
}
