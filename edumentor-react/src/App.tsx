import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

import { AuthProvider } from './hooks/useAuth';
import ProtectedRoute from './components/ProtectedRoute';
import { Navbar, Footer } from './shared';
import StudentLayout from './layouts/StudentLayout';
import Home from './features/public/Home';
import Login from './features/public/Login';
import StudentDashboard from './features/student/StudentDashboard';
import CoursePlayer from './features/student/CoursePlayer';
import ExamList from './features/student/ExamList';
import QuizPlayer from './features/student/QuizPlayer';
import ExamResult from './features/student/ExamResult';
import MyCourses from './features/student/MyCourses';
import OrderHistory from './features/student/OrderHistory';
import StudentProfile from './features/student/StudentProfile';
import TeacherLayout from './layouts/TeacherLayout';
import TeacherDashboard from './features/teacher/TeacherDashboard';
import TeacherCourses from './features/teacher/TeacherCourses';
import CourseManager from './features/teacher/CourseManager';
import CreateCourse from './features/teacher/CreateCourse';
import TeacherStudents from './features/teacher/TeacherStudents';
import TeacherExams from './features/teacher/TeacherExams';
import AdminLayout from './layouts/AdminLayout';
import AdminDashboard from './features/admin/AdminDashboard';
import CourseApprovals from './features/admin/CourseApprovals';
import UserManagement from './features/admin/UserManagement';
import AdminOrders from './features/admin/AdminOrders';
import AdminRevenue from './features/admin/AdminRevenue';
import AdminMessages from './features/admin/AdminMessages';
import Courses from './features/public/Courses';
import Register from './features/public/Register';
import ForgotPassword from './features/public/ForgotPassword';
import CourseDetails from './features/public/CourseDetails';
import Terms from './features/public/Terms';
import Privacy from './features/public/Privacy';
import CertificateVerify from './features/public/CertificateVerify';

function App() {
    return (
        <AuthProvider>
            <Router>
                <div className="min-h-screen bg-transparent pt-16 flex flex-col">
                    <Navbar />
                    <main className="flex-1">
                        <Routes>
                            {/* Public Routes */}
                            <Route path="/" element={<Home />} />
                            <Route path="/courses" element={<Courses />} />
                            <Route path="/courses/:id" element={<CourseDetails />} />
                            <Route path="/register" element={<Register />} />
                            <Route path="/login" element={<Login />} />
                            <Route path="/forgot-password" element={<ForgotPassword />} />
                            <Route path="/terms" element={<Terms />} />
                            <Route path="/privacy" element={<Privacy />} />
                            <Route path="/verify-certificate" element={<CertificateVerify />} />

                            {/* Student Routes */}
                            <Route path="/student" element={
                                <ProtectedRoute role="Student">
                                    <StudentLayout />
                                </ProtectedRoute>
                            }>
                                <Route index element={<Navigate to="dashboard" replace />} />
                                <Route path="dashboard" element={<StudentDashboard />} />
                                <Route path="profile" element={<StudentProfile />} />
                                <Route path="my-courses" element={<MyCourses />} />
                                <Route path="my-orders" element={<OrderHistory />} />
                                <Route path="exams" element={<ExamList />} />
                                <Route path="quiz/:examId" element={<QuizPlayer />} />
                                <Route path="exam-result/:attemptId" element={<ExamResult />} />
                                <Route path="learn/:id" element={<CoursePlayer />} />
                            </Route>

                            {/* Teacher Routes */}
                            <Route path="/teacher" element={
                                <ProtectedRoute role="Teacher">
                                    <TeacherLayout />
                                </ProtectedRoute>
                            }>
                                <Route index element={<Navigate to="dashboard" replace />} />
                                <Route path="dashboard" element={<TeacherDashboard />} />
                                <Route path="courses" element={<TeacherCourses />} />
                                <Route path="manage-course/:id" element={<CourseManager />} />
                                <Route path="create" element={<CreateCourse />} />
                                <Route path="students" element={<TeacherStudents />} />
                                <Route path="students/:courseId" element={<TeacherStudents />} />
                                <Route path="exams" element={<TeacherExams />} />
                                <Route path="exams/:courseId" element={<TeacherExams />} />
                                <Route path="profile" element={<div>Profile Placeholder</div>} />
                            </Route>

                            {/* Admin Routes */}
                            <Route path="/admin" element={
                                <ProtectedRoute role="Admin">
                                    <AdminLayout />
                                </ProtectedRoute>
                            }>
                                <Route index element={<Navigate to="dashboard" replace />} />
                                <Route path="dashboard" element={<AdminDashboard />} />
                                <Route path="approvals" element={<CourseApprovals />} />
                                <Route path="revenue" element={<AdminRevenue />} />
                                <Route path="students" element={<UserManagement />} />
                                <Route path="teachers" element={<UserManagement />} />
                                <Route path="orders" element={<AdminOrders />} />
                                <Route path="messages" element={<AdminMessages />} />
                            </Route>

                            {/* Fallback */}
                            <Route path="*" element={<Navigate to="/" replace />} />
                        </Routes>
                    </main>
                    <Footer />
                    <Toaster position="top-right" />
                </div>
            </Router>
        </AuthProvider>
    );
}

export default App;
