// Shared typed models — mirrors the backend DTOs (camelCase JSON) and the
// React service interfaces. Import from here; do NOT redefine in components.

export interface User {
  id: string;
  username: string;
  email: string;
  role: string | string[];
  exp?: number;
  [key: string]: unknown;
}

export interface LoginResponse {
  token: string;
  message?: string;
}

export interface Course {
  id: number;
  title: string;
  description: string;
  thumbnailUrl?: string;
  thumbnail?: string;
  price: number;
  category: string;
  teacherName: string;
  teacherId: string;
  enrollmentCount?: number;
  averageRating?: number;
  status?: string;
  code?: string;
  departmentName?: string;
  department?: DepartmentDto;
  categoryId?: number;
  totalLessons?: number;
  reviewCount?: number;
  startDate?: string;
  endDate?: string;
}

export interface DepartmentDto {
  id: number;
  name: string;
}

export interface Category {
  id: number;
  name: string;
  icon?: string;
  color?: string;
}

export interface PublicStats {
  students: number;
  teachers: number;
  lessons: number;
  courses: number;
}

export interface LessonResponseDto {
  id: number;
  title: string;
  description?: string;
  videoUrl?: string;
  duration?: number;
  orderIndex?: number;
  sectionId?: number;
  isFree?: boolean;
}

export interface SectionDto {
  id: number;
  title: string;
  orderIndex: number;
  lessons: LessonResponseDto[];
}

export interface CourseTeacherDto {
  id: string;
  fullName: string;
  profilePictureUrl?: string;
  isPrimary: boolean;
}

export interface EnrolledStudentDto {
  studentId: string;
  fullName: string;
  email: string;
  profilePictureUrl?: string;
  enrollmentDate: string;
  status: string;
}

export interface CourseDetail extends Course {
  lessons: LessonResponseDto[];
  sections: SectionDto[];
  teachers: CourseTeacherDto[];
  enrolledStudents: EnrolledStudentDto[];
}

export interface EnrolledCourse {
  courseId: number;
  courseTitle: string;
  thumbnailUrl: string;
  enrolledAt: string;
  completionPercentage: number;
  [key: string]: unknown;
}

export interface Exam {
  id: number;
  title: string;
  examType: string;
  totalMarks: number;
  duration: number;
  courseId: number;
  courseTitle?: string;
  description?: string;
  scheduleDate?: string;
  questions?: QuestionResponse[];
}

export interface QuestionOption {
  id: number;
  text: string;
}

export interface Question {
  id: number;
  text: string;
  options: QuestionOption[];
  marks: number;
}

export interface QuestionResponse {
  id: number;
  questionText: string;
  questionType: string;
  marks: number;
  options: string[];
  sortOrder?: number;
}

export interface ExamAttempt {
  attemptId: number;
  examId: number;
  score: number;
  submittedAt: string;
  status: string;
}

export interface ExamHistoryItem {
  attemptId: number;
  examId: number;
  examTitle: string;
  totalMarks: number;
  obtainedMarks: number;
  submittedAt: string;
  status: string;
}

export interface ExamSubmission {
  examId: number;
  startTime: string;
  answers: Record<number, string>;
}

export interface ExamReviewQuestion {
  questionText: string;
  marks: number;
  options?: string[];
  studentAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
  explanation: string;
}

export interface ExamReview {
  examTitle: string;
  submittedAt: string;
  totalScore: number;
  obtainedScore: number;
  questions: ExamReviewQuestion[];
}

export interface ExamResultSummary {
  attemptId: number;
  studentName: string;
  studentEmail: string;
  score: number;
  totalMarks: number;
  submittedAt: string;
}

export interface StudentDashboardData {
  studentInfo: {
    fullName: string;
    email: string;
    studentId: string;
    classLevel?: string;
    board?: string;
    examYear?: string;
    profilePictureUrl?: string;
  };
  examResults: {
    totalAttempts: number;
    averageScore: number;
    recentAttempts: ExamHistoryItem[];
  };
  enrollmentStats: {
    totalEnrolled: number;
    completedCourses: number;
    inProgressCourses: number;
    averageProgress: number;
  };
}

export interface StudentProfile {
  fullName?: string;
  email?: string;
  phoneNumber?: string;
  userIdentifier?: string;
  classLevel?: string;
  board?: string;
  examYear?: string;
  profilePictureUrl?: string;
  bio?: string;
  [key: string]: unknown;
}

export interface TeacherStats {
  totalCourses: number;
  publishedCourses: number;
  totalStudents: number;
  totalRevenue: number;
  averageRating: number;
  totalLessons: number;
}

export interface TeacherDashboardData {
  teacherInfo: {
    fullName: string;
    specialization?: string;
  };
  stats: TeacherStats;
  revenueData: {
    totalRevenue: number;
    monthlyBreakdown: Array<{ month: string; revenue: number }>;
  };
  recentEnrollments: Array<{
    studentName: string;
    courseTitle: string;
    progress: number;
    enrolledAt: string;
  }>;
  courseAnalytics: Array<{
    courseId: number;
    courseTitle: string;
    thumbnailUrl: string;
    enrolledStudents: number;
    revenue: number;
    averageProgress: number;
    createdAt: string;
  }>;
}

export interface TeacherProfile {
  fullName?: string;
  email?: string;
  phoneNumber?: string;
  specialization?: string;
  bio?: string;
  experienceYears?: number;
  profilePictureUrl?: string;
  resumeUrl?: string;
  [key: string]: unknown;
}

export interface PlatformStats {
  totalUsers: number;
  totalStudents: number;
  totalTeachers: number;
  totalAdmins: number;
  activeUsers: number;
  totalCourses: number;
  publishedCourses: number;
  totalEnrollments: number;
  totalExams: number;
  totalExamAttempts: number;
  totalRevenue: number;
}

export interface RecentUser {
  userId: string;
  fullName: string;
  email: string;
  role?: string;
  roles?: string[];
  profilePictureUrl?: string;
  createdAt: string;
  isActive: boolean;
  isSuperAdmin?: boolean;
}

export interface TopCourse {
  courseId: number;
  title: string;
  teacherName: string;
  enrollmentCount: number;
  revenue: number;
  averageRating: number;
  thumbnailUrl?: string;
}

export interface AdminDashboardData {
  platformStats: PlatformStats;
  recentUsers: RecentUser[];
  topCourses: TopCourse[];
  systemHealth: {
    status: string;
    uptimePercentage: number;
  };
}

export interface Order {
  id: number;
  userId?: string;
  studentName?: string;
  studentEmail?: string;
  studentPhone?: string;
  profilePictureUrl?: string;
  courseTitle: string;
  courseThumbnail?: string;
  paymentMethod: string;
  transactionId: string;
  senderNumber?: string;
  totalAmount: number;
  status: string;
  statusReason?: string;
  orderDate: string;
}

export interface RevenueStats {
  totalRevenue?: number;
  totalOrders?: number;
  monthlyRevenue?: number;
  [key: string]: unknown;
}

export interface RevenueChartPoint {
  month?: string;
  label?: string;
  revenue?: number;
  total?: number;
  [key: string]: unknown;
}

export interface CourseRevenueBreakdown {
  courseId?: number;
  courseTitle?: string;
  title?: string;
  revenue?: number;
  totalRevenue?: number;
  enrollmentCount?: number;
  [key: string]: unknown;
}

export interface Certificate {
  id: number;
  courseId: number;
  studentName: string;
  courseTitle: string;
  issuedAt: string;
  certificateUrl: string;
}

export interface CertificateVerifyResult {
  isValid?: boolean;
  valid?: boolean;
  studentName?: string;
  courseTitle?: string;
  issuedAt?: string;
  message?: string;
  [key: string]: unknown;
}

export interface Review {
  id?: number;
  studentName?: string;
  rating: number;
  comment: string;
  createdAt?: string;
  [key: string]: unknown;
}

export interface ReviewSubmitDto {
  courseId: number;
  rating: number;
  comment: string;
}

export interface ForumAnswer {
  id: number;
  content: string;
  userName: string;
  isTeacherAnswer: boolean;
  createdAt: string;
}

export interface ForumQuestion {
  id: number;
  content: string;
  studentName: string;
  profilePictureUrl?: string;
  createdAt: string;
  lessonId?: number;
  answers: ForumAnswer[];
}

export interface ContactMessage {
  id: number;
  name?: string;
  email?: string;
  subject?: string;
  message: string;
  isRead?: boolean;
  createdAt?: string;
  [key: string]: unknown;
}

export interface CreateOrderDto {
  courseId: number;
  senderNumber: string;
  transactionId: string;
  paymentMethod: string;
}

export interface SendOtpResponse {
  message: string;
  userId: string;
  debugOtp?: string;
}
