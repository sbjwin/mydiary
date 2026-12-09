import type { NavigationProp } from '@react-navigation/native';

export type MainTabParamList = {
  Home: undefined;
  WeeklyPlan: undefined;
  Calendar: undefined;
  StudentList: undefined;
  Settings: undefined;
};

export type ClassRecordParams =
  | {
      studentId?: string;
      recordId?: string;
      selectedDate?: string;
      initialDate?: string;
      initialTime?: string;
      initialCourse?: string;
    }
  | undefined;

export type StudentDetailParams =
  | {
      studentId?: string;
    }
  | undefined;

export type RootStackParamList = {
  MainTabs: undefined;
  StudentDetail: StudentDetailParams;
  ClassRecord: ClassRecordParams;
  Help: undefined;
};

export type AppNavigationProp = NavigationProp<RootStackParamList & MainTabParamList>;
