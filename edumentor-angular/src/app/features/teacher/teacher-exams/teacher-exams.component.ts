import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CourseService } from '../../../core/services/course.service';
import { ExamService } from '../../../core/services/exam.service';
import { ToastService } from '../../../core/toast.service';
import { errorMessage, formatDate } from '../../../core/utils';
import { Course, Exam, ExamResultSummary, QuestionResponse } from '../../../core/models';
import { IconComponent } from '../../../shared/icon/icon.component';

interface QuestionForm {
  questionText: string;
  questionType: 'MCQ' | 'Written';
  marks: number;
  options: string[];
  correctAnswer: string;
  sortOrder: number;
}

function blankQuestion(sortOrder: number): QuestionForm {
  return { questionText: '', questionType: 'MCQ', marks: 5, options: ['', '', '', ''], correctAnswer: '', sortOrder };
}

const EXAM_TYPES = ['ClassTest', 'Weekly', 'Monthly', 'FullMock'];

@Component({
  selector: 'app-teacher-exams',
  standalone: true,
  imports: [FormsModule, RouterLink, IconComponent],
  templateUrl: './teacher-exams.component.html',
})
export class TeacherExamsComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly courseService = inject(CourseService);
  private readonly examService = inject(ExamService);
  private readonly toast = inject(ToastService);

  readonly courseId = signal<number | null>(null);
  readonly courses = signal<Course[]>([]);
  readonly exams = signal<Exam[]>([]);
  readonly submissions = signal<ExamResultSummary[]>([]);
  readonly loading = signal(true);
  readonly loadingSubmissions = signal(false);

  readonly fmtDate = formatDate;
  readonly examTypes = EXAM_TYPES;
  readonly optionLabels = ['A', 'B', 'C', 'D'];

  showForm = false;
  editingExam: Exam | null = null;
  resultsExamId: number | null = null;
  results = signal<ExamResultSummary[]>([]);

  // Create / edit form (ExamCreateDto fields)
  formTitle = '';
  formDescription = '';
  formExamType = 'ClassTest';
  formDuration = 30;
  formScheduleDate = '';
  questions: QuestionForm[] = [];

  ngOnInit(): void {
    const param = this.route.snapshot.paramMap.get('courseId');
    const id = param ? Number(param) : null;
    this.courseId.set(Number.isNaN(id) ? null : id);
    if (this.courseId() !== null) {
      this.loadExams();
      this.loadSubmissions();
    } else {
      this.loadCourses();
    }
  }

  // ---------- Pick-a-course view ----------
  loadCourses(): void {
    this.loading.set(true);
    this.courseService.getMyCourses().subscribe({
      next: (data) => {
        this.courses.set(data ?? []);
        this.loading.set(false);
      },
      error: (err: unknown) => {
        this.toast.showError(errorMessage(err) || 'Failed to load your courses');
        this.loading.set(false);
      },
    });
  }

  // ---------- Exams for a course ----------
  loadExams(): void {
    const id = this.courseId();
    if (id === null) return;
    this.loading.set(true);
    this.examService.getExamsByCourse(id).subscribe({
      next: (data) => {
        this.exams.set(data ?? []);
        this.loading.set(false);
      },
      error: (err: unknown) => {
        this.toast.showError(errorMessage(err) || 'Failed to load exams');
        this.loading.set(false);
      },
    });
  }

  loadSubmissions(): void {
    const id = this.courseId();
    if (id === null) return;
    this.loadingSubmissions.set(true);
    this.examService.getCourseSubmissions(id).subscribe({
      next: (data) => {
        this.submissions.set(data ?? []);
        this.loadingSubmissions.set(false);
      },
      error: () => this.loadingSubmissions.set(false),
    });
  }

  viewExamResults(exam: Exam): void {
    if (this.resultsExamId === exam.id) {
      this.resultsExamId = null;
      return;
    }
    this.resultsExamId = exam.id;
    this.examService.getExamResults(exam.id).subscribe({
      next: (data) => this.results.set(data ?? []),
      error: (err: unknown) => this.toast.showError(errorMessage(err) || 'Failed to load results'),
    });
  }

  // ---------- Create / edit ----------
  handleCreateNew(): void {
    this.editingExam = null;
    this.formTitle = '';
    this.formDescription = '';
    this.formExamType = 'ClassTest';
    this.formDuration = 30;
    this.formScheduleDate = '';
    this.questions = [blankQuestion(1)];
    this.showForm = true;
  }

  handleEdit(exam: Exam): void {
    this.editingExam = exam;
    this.formTitle = exam.title;
    this.formDescription = exam.description ?? '';
    this.formExamType = exam.examType;
    this.formDuration = exam.duration;
    this.formScheduleDate = exam.scheduleDate ? exam.scheduleDate.slice(0, 16) : '';
    const qs: QuestionResponse[] = exam.questions ?? [];
    // Backend QuestionResponseDto carries no correctAnswer, so editing an exam
    // cannot prefill it; the teacher must re-select it.
    this.questions =
      qs.length > 0
        ? qs.map((q, i) => ({
            questionText: q.questionText,
            questionType: (q.questionType === 'Written' ? 'Written' : 'MCQ') as 'MCQ' | 'Written',
            marks: q.marks,
            options: q.options?.length ? [...q.options] : ['', '', '', ''],
            correctAnswer: '',
            sortOrder: q.sortOrder ?? i + 1,
          }))
        : [blankQuestion(1)];
    this.showForm = true;
  }

  addQuestion(): void {
    this.questions = [...this.questions, blankQuestion(this.questions.length + 1)];
  }

  removeQuestion(index: number): void {
    this.questions = this.questions.filter((_, i) => i !== index);
  }

  addOption(qIndex: number): void {
    const q = this.questions[qIndex];
    if (q.options.length >= 6) return;
    q.options = [...q.options, ''];
  }

  removeOption(qIndex: number, oIndex: number): void {
    const q = this.questions[qIndex];
    if (q.options.length <= 2) return;
    q.options = q.options.filter((_, i) => i !== oIndex);
    if (q.correctAnswer && !q.options.includes(q.correctAnswer)) q.correctAnswer = '';
  }

  onQuestionTypeChange(q: QuestionForm): void {
    if (q.questionType === 'Written') {
      q.options = [];
      q.correctAnswer = '';
    } else if (q.options.length === 0) {
      q.options = ['', '', '', ''];
    }
  }

  totalMarks(): number {
    return this.questions.reduce((sum, q) => sum + Number(q.marks || 0), 0);
  }

  handleSave(): void {
    const courseId = this.courseId();
    if (!this.formTitle.trim()) {
      this.toast.showError('Exam title is required');
      return;
    }
    if (courseId === null) return;
    const payload = {
      courseId,
      title: this.formTitle.trim(),
      description: this.formDescription.trim(),
      examType: this.formExamType,
      totalMarks: this.totalMarks(),
      duration: Number(this.formDuration),
      scheduleDate: this.formScheduleDate ? new Date(this.formScheduleDate).toISOString() : null,
      questions: this.questions.map((q, i) => ({
        questionText: q.questionText,
        questionType: q.questionType,
        marks: Number(q.marks),
        options: q.questionType === 'MCQ' ? q.options.filter((o) => o.trim() !== '') : [],
        correctAnswer: q.questionType === 'MCQ' ? q.correctAnswer : '',
        sortOrder: i + 1,
      })),
    };
    if (this.editingExam) {
      this.examService.updateExam(this.editingExam.id, payload).subscribe({
        next: () => {
          this.toast.showSuccess('Exam updated!');
          this.showForm = false;
          this.loadExams();
        },
        error: (err: unknown) => this.toast.showError(errorMessage(err) || 'Failed to save exam'),
      });
    } else {
      this.examService.createExam(payload).subscribe({
        next: () => {
          this.toast.showSuccess('Exam created!');
          this.showForm = false;
          this.loadExams();
        },
        error: (err: unknown) => this.toast.showError(errorMessage(err) || 'Failed to save exam'),
      });
    }
  }
}
