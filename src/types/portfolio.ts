export interface SocialLink {
  name: string;
  url: string;
  icon: string;
  label: string;
}

export interface PersonalInfo {
  name: string;
  role: string;
  tagline: string;
  bio: string;
  location: string;
  availability: 'available' | 'booked' | 'consulting';
  email: string;
  phone?: string;
  resumeUrl?: string;
  linkedin?: string;
  socials: SocialLink[];
}

export interface SkillItem {
  name: string;
  level?: number;
  highlight?: boolean;
}

export interface SkillCategory {
  category: string;
  skills: SkillItem[];
}

export interface DocumentSlot {
  id: string;
  title: string;
  category:
    | 'College ID Card'
    | 'Course Completion Certificate'
    | 'Provisional Certificate'
    | 'Semester Marksheets'
    | 'Marksheet'
    | 'Internship Certificate'
    | 'Award Certificate'
    | 'Skill Certificate';
  /** Internal path under public/documents/ (never exposed as a download link) */
  filePath: string;
  fileType: 'pdf' | 'image';
  /** Set to true once the genuine file is placed at filePath */
  uploaded: boolean;
  description?: string;
  /** Optional download permission for public CMS documents (never enabled on view-only academic records) */
  allowDownload?: boolean;
}

export interface ViewableDocumentGroup {
  id: string;
  groupLabel: string;
  title: string;
  subtitle?: string | null;
  documents: DocumentSlot[];
}

export interface ProjectAward {
  title: string;
  context: string;
  note: string;
  certificateDoc: DocumentSlot;
}

export interface AcademicAchievement {
  id: string;
  title: string;
  associatedProject: string;
  associatedProjectAnchor?: string;
  description: string;
  scopeNote: string;
  certificateDoc: DocumentSlot;
}

export interface ProjectItem {
  id: string;
  title: string;
  slug: string;
  tagline: string;
  description: string;
  tags: string[];
  role: string;
  year: string;
  featured: boolean;
  category?: string;
  status?: string;
  outcome?: string;
  academicContext?: string;
  award?: ProjectAward;
  metrics?: { label: string; value: string }[];
  liveUrl?: string;
  image?: string;
}

export interface ViswashibaProject {
  id: string;
  number: string;
  title: string;
  subtitle?: string;
  domain: string;
  statusLabel: 'Implementation Ongoing' | 'R&D Proposal' | 'Research Concept';
  researchFoundation?: string;
  problemStatement: string;
  proposedSolution: string;
  keyPointsHeading: string;
  keyPoints: string[];
  proposedTechStack: string[];
  futureOrDirection?: string;
  constraintNote: string;
}

export interface ViswashibaLabsData {
  ventureName: string;
  founderName: string;
  sloganLine: string;
  mission: string;
  vision: string;
  ventureStatus: string;
  projects: ViswashibaProject[];
}

export interface TechnicalInsight {
  id: string;
  title: string;
  description: string;
  category: string;
  author: string;
  relatedSection?: string;
  relatedLabel?: string;
  isTopicInProgress: boolean;
  featured?: boolean;
  tags?: string[];
  keyTakeaways?: string[];
}

export interface ExperienceItem {
  id: string;
  company: string;
  role: string;
  period: string;
  location: string;
  summary: string;
  highlights: string[];
  techStack: string[];
  certificateDoc?: DocumentSlot;
  relatedProjectAnchor?: string;
}

export type EducationQualificationId =
  | 'me'
  | 'btech'
  | 'diploma'
  | 'class-12'
  | 'class-10';

export interface EducationQualification {
  id: EducationQualificationId;
  order: number;
  level: string;
  degree: string;
  institution: string | null;
  boardOrUniversity: string | null;
  period: string | null;
  passingYear: string | null;
  grade: string | null;
  status: 'Completed' | 'Pursuing';
  highlight?: string;
  documents: DocumentSlot[];
}

export interface AboutDetails {
  editorialHeading: string;
  storyParagraphs: string[];
  training?: { title: string; issuer: string; period: string }[];
  locationDetails: string;
  currentFocus: string;
  outsideTheCode: string[];
}

export interface PortfolioData {
  personal: PersonalInfo;
  about?: AboutDetails;
  education: EducationQualification[];
  academicAchievements?: AcademicAchievement[];
  skillCategories: SkillCategory[];
  projects: ProjectItem[];
  experience: ExperienceItem[];
  viswashibaLabs?: ViswashibaLabsData;
  technicalInsights: TechnicalInsight[];
  metadata: {
    version: string;
    lastUpdated: string;
    engine: string;
  };
}
