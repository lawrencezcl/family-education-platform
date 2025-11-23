import { create } from 'zustand';

interface Submission {
  _id: string;
  taskId: string;
  studentId: {
    _id: string;
    username: string;
    profile: {
      realName: string;
    };
  };
  content: string;
  attachments: string[];
  status: string;
  score?: number;
  feedback?: string;
  submittedAt?: string;
  gradedAt?: string;
  createdAt: string;
  updatedAt: string;
}

interface SubmissionState {
  submissions: Submission[];
  currentSubmission: Submission | null;
  isLoading: boolean;
  error: string | null;
  totalPages: number;
  currentPage: number;
}

interface SubmissionActions {
  setSubmissions: (submissions: Submission[], totalPages: number, currentPage: number) => void;
  setCurrentSubmission: (submission: Submission | null) => void;
  addSubmission: (submission: Submission) => void;
  updateSubmission: (submissionId: string, updates: Partial<Submission>) => void;
  deleteSubmission: (submissionId: string) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearSubmissions: () => void;
}

const useSubmissionStore = create<SubmissionState & SubmissionActions>((set) => ({
  // 状态
  submissions: [],
  currentSubmission: null,
  isLoading: false,
  error: null,
  totalPages: 0,
  currentPage: 1,

  // 动作
  setSubmissions: (submissions: Submission[], totalPages: number, currentPage: number) => {
    set({ submissions, totalPages, currentPage, isLoading: false, error: null });
  },

  setCurrentSubmission: (submission: Submission | null) => {
    set({ currentSubmission: submission });
  },

  addSubmission: (submission: Submission) => {
    set((state) => ({
      submissions: [submission, ...state.submissions]
    }));
  },

  updateSubmission: (submissionId: string, updates: Partial<Submission>) => {
    set((state) => ({
      submissions: state.submissions.map(submission => 
        submission._id === submissionId ? { ...submission, ...updates } : submission
      ),
      currentSubmission: state.currentSubmission && state.currentSubmission._id === submissionId 
        ? { ...state.currentSubmission, ...updates } 
        : state.currentSubmission
    }));
  },

  deleteSubmission: (submissionId: string) => {
    set((state) => ({
      submissions: state.submissions.filter(submission => submission._id !== submissionId),
      currentSubmission: state.currentSubmission && state.currentSubmission._id === submissionId 
        ? null 
        : state.currentSubmission
    }));
  },

  setLoading: (loading: boolean) => {
    set({ isLoading: loading });
  },

  setError: (error: string | null) => {
    set({ error, isLoading: false });
  },

  clearSubmissions: () => {
    set({ 
      submissions: [], 
      currentSubmission: null, 
      totalPages: 0, 
      currentPage: 1,
      error: null 
    });
  }
}));

export default useSubmissionStore;