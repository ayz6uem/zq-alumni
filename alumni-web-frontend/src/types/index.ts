export enum Degree {
  BACHELOR = 'BACHELOR',
  MASTER = 'MASTER',
  DOCTORATE = 'DOCTORATE',
}

export enum Industry {
  TECHNOLOGY = 'TECHNOLOGY',
  FINANCE = 'FINANCE',
  EDUCATION = 'EDUCATION',
  MEDICAL = 'MEDICAL',
  GOVERNMENT = 'GOVERNMENT',
  MANUFACTURING = 'MANUFACTURING',
  MEDIA = 'MEDIA',
  OTHER = 'OTHER',
}

export enum AlumniStatus {
  PENDING_REVIEW = 'PENDING_REVIEW',
  VERIFIED = 'VERIFIED',
  INCOMPLETE = 'INCOMPLETE',
}

export enum ActivityType {
  REUNION = 'REUNION',
  NETWORKING = 'NETWORKING',
  LECTURE = 'LECTURE',
  CAREER = 'CAREER',
  CHARITY = 'CHARITY',
  SOCIAL = 'SOCIAL',
}

export enum ActivityStatus {
  DRAFT = 'DRAFT',
  PUBLISHED = 'PUBLISHED',
  ONGOING = 'ONGOING',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export enum RegistrationStatus {
  REGISTERED = 'REGISTERED',
  CHECKED_IN = 'CHECKED_IN',
  CANCELLED = 'CANCELLED',
}

export enum DonationPurpose {
  SCHOLARSHIP = 'SCHOLARSHIP',
  BUILDING = 'BUILDING',
  RESEARCH = 'RESEARCH',
  GENERAL = 'GENERAL',
}

export enum DonationStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
}

export enum NewsCategory {
  SCHOOL_NEWS = 'SCHOOL_NEWS',
  ALUMNI_STORY = 'ALUMNI_STORY',
  INDUSTRY_INSIGHT = 'INDUSTRY_INSIGHT',
}

export interface User {
  id: number;
  username: string;
  password: string;
  role: string;
  createdAt: string;
}

export interface AlumniProfile {
  id: number;
  userId: number;
  name: string;
  gender: string;
  birthday: string;
  enrollmentYear: number;
  graduationYear: number;
  college: string;
  major: string;
  degree: Degree;
  studentId: string;
  email: string;
  phone: string;
  wechat: string;
  linkedin: string;
  currentCompany: string;
  currentPosition: string;
  currentCity: string;
  currentCountry: string;
  industry: Industry;
  avatar: string;
  bio: string;
  status: AlumniStatus;
  createdAt: string;
}

export interface EducationHistory {
  id: number;
  alumniId: number;
  school: string;
  college: string;
  major: string;
  degree: Degree;
  enrollmentYear: number;
  graduationYear: number;
  dissertation: string;
}

export interface CareerHistory {
  id: number;
  alumniId: number;
  company: string;
  position: string;
  industry: Industry;
  startDate: string;
  endDate: string;
  description: string;
  isCurrent: boolean;
}

export interface AlumniClass {
  id: number;
  name: string;
  enrollmentYear: number;
  college: string;
  major: string;
  counselorName: string;
  classMonitorId: number;
  memberCount: number;
}

export interface AlumniActivity {
  id: number;
  title: string;
  description: string;
  type: ActivityType;
  location: string;
  startTime: string;
  endTime: string;
  organizerId: number;
  maxParticipants: number;
  currentParticipants: number;
  status: ActivityStatus;
  coverImage: string;
  createdAt: string;
}

export interface ActivityRegistration {
  id: number;
  activityId: number;
  alumniId: number;
  status: RegistrationStatus;
  registeredAt: string;
}

export interface AlumniDonation {
  id: number;
  alumniId: number;
  projectName: string;
  amount: number;
  purpose: DonationPurpose;
  paymentMethod: string;
  status: DonationStatus;
  donatedAt: string;
}

export interface DonationCertificate {
  id: number;
  donationId: number;
  alumniId: number;
  certificateNo: string;
  projectName: string;
  amount: number;
  issuedAt: string;
}

export interface AlumniMessage {
  id: number;
  senderId: number;
  receiverId: number;
  content: string;
  isRead: boolean;
  createdAt: string;
}

export interface AlumniNews {
  id: number;
  title: string;
  content: string;
  category: NewsCategory;
  authorId: number;
  publishedAt: string;
  viewCount: number;
}

export interface ApiResponse<T = any> {
  code: number;
  message: string;
  data: T;
}

export interface PageResult<T> {
  records: T[];
  total: number;
  current: number;
  size: number;
  pages: number;
}
