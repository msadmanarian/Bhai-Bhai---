export type Language = "en" | "bn";

export type Dictionary = {
  common: {
    appName: string;
    appNameBangla: string;
    language: string;
    english: string;
    bangla: string;
    signIn: string;
    getStarted: string;
    dashboard: string;
  };
  landing: {
    eyebrow: string;
    title: string;
    titleAccent: string;
    description: string;
    primaryAction: string;
    secondaryAction: string;
    howEyebrow: string;
    howTitle: string;
    steps: Array<{ title: string; description: string }>;
    useCasesTitle: string;
    useCases: Array<{ title: string; description: string }>;
    ctaTitle: string;
    ctaDescription: string;
  };
  auth: {
    loginTitle: string;
    loginDescription: string;
    registerTitle: string;
    registerDescription: string;
    nameLabel: string;
    emailLabel: string;
    passwordLabel: string;
    continueLabel: string;
    registerLabel: string;
    loginPrompt: string;
    registerPrompt: string;
    previewNotice: string;
  };
  dashboard: {
    welcome: string;
    previewNotice: string;
    overview: string;
    activeTasks: string;
    communities: string;
    completed: string;
    activity: string;
    viewAll: string;
    taskList: Array<{ title: string; community: string; status: string }>;
    communityTitle: string;
    communityDescription: string;
    communityAction: string;
  };
  submissions: {
    title: string;
    empty: string;
    writtenLabel: string;
    imageLabel: string;
    submitLabel: string;
    notSubmitted: string;
    submitted: string;
    underReview: string;
    approved: string;
    rejected: string;
    resubmissionRequired: string;
  };
};
