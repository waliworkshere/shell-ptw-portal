export type Role = 'ADMIN' | 'ARTELIA_MANAGER' | 'COMPANY_MANAGER' | 'APPROVER' | 'STATION' | 'ROM' | 'APPLICANT' | 'TRAINEE';

// Display labels only — internal role codes (and routes) are unchanged so the
// rest of the app doesn't need to be rewired, but everywhere a role is shown
// to a person it now reads using the client's terminology.
export const ROLE_LABEL: Record<Role, string> = {
  ADMIN: 'Administrator',
  ARTELIA_MANAGER: 'HSSE & Artelia Manager',
  COMPANY_MANAGER: 'Contractor Manager',
  APPROVER: 'Permit Issuer',
  STATION: 'Fuel Station',
  ROM: 'PM / ROM',
  APPLICANT: 'Permit Holder',
  TRAINEE: 'Trainee',
};

/**
 * Hierarchy (top first): Administrator, then HSSE & Artelia Manager, then PM / ROM,
 * then Contractor Managers, Permit Issuers (and fuel station accounts), Permit Holders, Trainees.
 */
export const ROLE_ORDER: Role[] = ['ADMIN', 'ARTELIA_MANAGER', 'ROM', 'COMPANY_MANAGER', 'APPROVER', 'STATION', 'APPLICANT', 'TRAINEE'];
export const ROLE_TIER: Record<Role, number> = { ADMIN: 0, ARTELIA_MANAGER: 1, ROM: 2, COMPANY_MANAGER: 3, APPROVER: 4, STATION: 4, APPLICANT: 5, TRAINEE: 6 };
export const byRoleTier = (a: { role: Role }, b: { role: Role }) => ROLE_TIER[a.role] - ROLE_TIER[b.role];

/** PM (Project Manager: sites created and assigned to them) or ROM (Regional Operations Manager: Shell's defined sites). */
export type SiteManagerType = 'ROM' | 'PM';
export const SITE_MANAGER_LABEL: Record<SiteManagerType, string> = {
  ROM: 'ROM (Regional Operations Manager)',
  PM: 'PM (Project Manager)',
};

/** How a person's role reads, with PM and ROM told apart. */
export const roleLabelOf = (u: { role: Role; romType?: SiteManagerType }) =>
  u.role === 'ROM' ? SITE_MANAGER_LABEL[u.romType ?? 'ROM'] : ROLE_LABEL[u.role];

export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH';

export const RISK_LABEL: Record<RiskLevel, string> = {
  LOW: 'Low risk',
  MEDIUM: 'Medium risk',
  HIGH: 'High risk',
};

export const RISK_DESCRIPTION: Record<RiskLevel, string> = {
  LOW: 'Work Clearance Form (WCF) only.',
  MEDIUM: 'Work Clearance Form (WCF) + Job Hazard Analysis (JHA/RA).',
  HIGH: 'Work Clearance Form (WCF) + Job Hazard Analysis (JHA/RA), full Permit to Work required.',
};

// Low risk = WCF only. Medium/High = WCF + JHA.
export function jhaRequired(riskLevel: RiskLevel) {
  return riskLevel === 'MEDIUM' || riskLevel === 'HIGH';
}

export type ApplicationStatus =
  | 'DRAFT'
  | 'SUBMITTED'
  | 'UNDER_REVIEW'
  | 'CHANGES_REQUIRED'
  | 'RESUBMITTED'
  | 'APPROVED'
  | 'REJECTED'
  | 'EXPIRED'
  | 'CANCELLED'
  | 'CLOSED';

export const STATUS_LABEL: Record<ApplicationStatus, string> = {
  DRAFT: 'Draft',
  SUBMITTED: 'Submitted',
  UNDER_REVIEW: 'Under review',
  CHANGES_REQUIRED: 'Changes required',
  RESUBMITTED: 'Resubmitted',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
  EXPIRED: 'Expired',
  CANCELLED: 'Cancelled',
  CLOSED: 'Closed',
};

export interface User {
  id: string;
  fullName: string;
  email: string;
  role: Role;
  stationId?: string; // for STATION role
  /** Stations a PM / ROM looks after. */
  stationIds?: string[];
  /** For the PM / ROM role: ROM (Shell's defined sites) or PM (project sites created and assigned to them). Default ROM. */
  romType?: SiteManagerType;
  /** Country Lead: alerted whenever a Near Miss or Potential Incident is reported. Set by an Administrator. */
  countryLead?: boolean;
  // ---- Sign-in (prototype only: stored in the browser, never sent anywhere) ----
  username: string;
  password: string;
  civilId: string;
  civilIdExpiry: string; // YYYY-MM-DD
  phone?: string;
  company?: string;
  jobTitle?: string;
  // Workers migrated from the previous system arrive with their history.
  imported?: boolean;
  importedAt?: string;
  importSource?: string;
  // Face recognition enrolment (prototype: a captured still, kept locally)
  facePhoto?: string;
  faceEnrolledAt?: string;
  passportNo?: string;
  // Competency matrix group (see lib/competency.ts)
  competencyRole?: CompetencyRole;
  // Profile carried over from the member register import
  member?: MemberProfile;
  passportForm?: PassportForm;
  hsseFocal?: HsseFocal; // set only by an Administrator
  /** Annual subscription that unlocks Permit to Work and Journey Management (set by an Administrator). */
  subscription?: Subscription;
  /** Account switched off (e.g. no valid Safety Passport). Set by an Administrator; the person cannot sign in. */
  deactivated?: { at: string; by: string; reason: string };
  /** Driving licence uploaded on the profile; needed before planning a journey. */
  drivingLicence?: DrivingLicence;
}

export interface Subscription {
  plan: 'ANNUAL';
  startsAt: string; // YYYY-MM-DD
  expiresAt: string; // YYYY-MM-DD
  activatedBy: string;
  activatedAt: string;
  orderId?: string;
  reference?: string;
}

export interface DrivingLicence {
  number: string;
  expires: string; // YYYY-MM-DD
  issued?: string;
  classes?: string;
  holderName?: string;
  image?: string; // compressed preview
  ocrText?: string;
  uploadedAt: string;
}

/** A purchase waiting for (or confirmed with) payment: the annual subscription or a paid course. */
export interface Order {
  id: string;
  userId: string;
  userName: string;
  company?: string;
  kind: 'SUBSCRIPTION' | 'COURSE';
  courseId?: string;
  label: string;
  amountUsd: number;
  status: 'PENDING' | 'PAID' | 'CANCELLED';
  requestedAt: string;
  paidAt?: string;
  confirmedBy?: string;
  reference?: string;
  note?: string;
  /** Contractor Manager who paid for this member (company payment). */
  paidById?: string;
}

/* ============================================================
 * Inspections & audits, worker welfare grievances
 * ============================================================ */

export type InspectionKind = 'SITE' | 'ACCOMMODATION' | 'ASSET';
/** OK / Not OK / N/A; the asset condition survey reads them as Good (OK) / Add to MYP (FAIR) / Bad, create WO (NOT_OK) / N/A. */
export type InspectionAnswer = 'OK' | 'FAIR' | 'NOT_OK' | 'NA';

export interface InspectionAction {
  id: string;
  /** Template item the action came from. */
  itemKey: string;
  text: string;
  priority?: 'A' | 'B' | 'C' | 'D';
  dueAt?: string;
  owner?: string;
  done: boolean;
  doneBy?: string;
  doneAt?: string;
  doneNote?: string;
  evidence?: StoredDoc[];
}

/** Site HSSE inspection (Artelia staff, Contractor Managers, HSSE Focals) or worker accommodation audit (Artelia staff). */
export interface Inspection {
  id: string;
  refNo: string;
  kind: InspectionKind;
  inspectorId: string;
  inspectorName: string;
  inspectorRole: Role;
  /** Contractor company inspected: its Contractor Manager and HSSE Focal receive the report. */
  company?: string;
  stationId?: string;
  place: string;
  projectManager?: string;
  siteManager?: string;
  date: string; // YYYY-MM-DD
  /** `year`: the Multi-Year Plan year when an asset is added to the MYP (asset condition survey). */
  answers: Record<string, { v: InspectionAnswer; comment?: string; photos?: StoredDoc[]; year?: string }>;
  summary?: string;
  actions: InspectionAction[];
  createdAt: string;
  timeline: TimelineEntry[];
}

export type GrievanceStatus = 'NEW' | 'IN_REVIEW' | 'RESOLVED';

/** Worker welfare grievance: anyone can raise one; it goes straight to Artelia HSSE. */
export interface Grievance {
  id: string;
  refNo: string;
  reporterId?: string; // empty when anonymous
  reporterName: string;
  reporterCompany?: string;
  reporterPhone?: string;
  anonymous: boolean;
  category: string;
  description: string;
  place?: string;
  stationId?: string;
  photos: StoredDoc[];
  status: GrievanceStatus;
  response?: string;
  respondedBy?: string;
  respondedAt?: string;
  createdAt: string;
  timeline: TimelineEntry[];
}

/** Excavation worksheet (excavations of 1.5 m or deeper): filled by the Permit Holder, approved by the PM and Artelia HSSE. */
export interface ExcavationWorksheet {
  depthM: number;
  required: boolean; // depth > 1.5 m
  fields: Record<string, { value?: string; comment?: string }>;
  drawing?: StoredDoc[];
  submittedAt?: string;
  pmApproval?: Signoff & { decision: 'APPROVED' | 'RETURNED' };
  hsseApproval?: Signoff & { decision: 'APPROVED' | 'RETURNED' };
  completionReview?: string;
}

/** Start Work Check (SWC) or Last Minute Risk Assessment (LMRA) filled in at the work site. */
export interface WorkCheck {
  id: string;
  /** SWC / LMRA, a pre-job checklist (PPE, tools, first aid…), or a day of the site safety logbook. */
  kind: 'SWC' | 'LMRA' | 'CHECKLIST' | 'SITE_LOG';
  checklist?: string; // checklist key (CHECKLIST)
  date?: string; // YYYY-MM-DD (CHECKLIST, SITE_LOG)
  inspectedBy?: string;
  notes?: Record<string, string>; // comment per checklist item
  /** Toolbox talk: topics and the people who attended. */
  tbt?: { topics: string[]; weather?: string; humidex?: string; attendees: { name: string; company?: string; time?: string }[] };
  /** Daily site safety logbook entries. */
  log?: SiteLogEntry[];
  closedAt?: string;
  userId: string;
  userName: string;
  company?: string;
  applicationId?: string; // linked permit (SWC)
  permitNumber?: string;
  /** A Start Work Check is always done under a work permit or a Journey Management Plan. */
  linkKind?: 'PERMIT' | 'JMP';
  journeyId?: string;
  jmpNumber?: string;
  activity?: string; // SWC activity picked from the dropdown
  stationId?: string;
  location?: string;
  answers: Record<string, 'YES' | 'NO' | 'NA'>;
  scannedFrom?: string;
  /** Photo / PDF of the paper form, kept alongside the digital record. */
  paperForm?: StoredDoc;
  hazards?: string;
  controls?: string;
  verifierName?: string;
  /** Start-Work Check, as on the Shell form: each action initialled by the worker(s) and by the Start-Work Verifier. */
  workerInitials?: string;
  verifierInitials?: string;
  verified?: Record<string, boolean>;
  /** Yes / No questions inside actions (requires IHE? confined space? written lift plan?). */
  choices?: Record<string, 'YES' | 'NO'>;
  /** Excavation hold point: will personnel enter the excavation? */
  entersExcavation?: boolean;
  /** Gas readings recorded for "The atmosphere is within allowed limits" (keyed by action). */
  gas?: Record<string, { o2?: string; lel?: string; h2s?: string; other?: string }>;
  verifiedAt?: string;
  /** LMRA header (picture form): site and activity. */
  site?: string;
  outcome: 'SAFE_TO_START' | 'STOPPED';
  photo?: string;
  createdAt: string;
}

export interface SiteLogEntry {
  id: string;
  name: string;
  company?: string;
  userId?: string; // when matched to a Gemsafety account
  passportNo?: string;
  passportValid?: boolean; // checked against Gemsafety at sign-in
  reason?: string; // work performed / reason for visit
  firstAider?: boolean;
  fireWarden?: boolean;
  timeIn: string; // HH:MM
  timeOut?: string;
  /** Sign-outs made by mistake and undone (kept for the record). */
  outUndone?: string[];
  temp?: string;
  cough?: boolean;
  blueZone?: boolean;
  tbt?: boolean;
  swd?: boolean; // start work discussion
  signedAt?: string; // the person acknowledged the site rules
}

export type FocalContract = 'EPCM' | 'FMC';

/** Appointment as a company's HSSE Focal person. */
export interface HsseFocal {
  active: boolean;
  company: string;
  contracts: FocalContract[];
  appointedAt: string;
  appointedBy: string;
  endedAt?: string;
}

export type FocalReportKind = 'MONTHLY_STATS' | 'ENVIRONMENT' | 'TRAINING' | 'ERP_TEST' | 'SITE_INSPECTION' | 'PTW_AUDIT' | 'ASSET_SURVEY' | 'SAFETY_CULTURE';

/** One submission by an HSSE Focal. `data` depends on `kind` (see lib/focal.ts). */
export interface FocalReport {
  id: string;
  userId: string;
  userName: string;
  company: string;
  contract: FocalContract;
  kind: FocalReportKind;
  period: string; // YYYY-MM the report belongs to
  date?: string; // YYYY-MM-DD for inspections / audits
  title?: string;
  data: Record<string, any>;
  status: 'DRAFT' | 'SUBMITTED';
  createdAt: string;
  updatedAt: string;
  submittedAt?: string;
}

export type CompetencyRole = 'SUPERVISOR_MANAGER' | 'FUEL_SYSTEMS' | 'MEP_CEI' | 'DRIVER_OPERATOR' | 'SKILLED_TRADES' | 'HELPER';

/** One certificate from the imported member register. */
export interface MemberCert {
  code: string; // FA, FR, WAH, EXC, CSE, DDC, SCE, SCI, ESR, AGT, RB, WDS
  number?: string;
  issued?: string;
  expires?: string;
}

export interface MemberProfile {
  memberId: string;
  dob?: string;
  nationality?: string;
  bloodGroup?: string;
  examResult?: string;
  examScore?: number | string;
  certificateUrl?: string;
  qrUrl?: string;
  submittedAt?: string;
  certs?: MemberCert[];
}

/** PTW categories a Permit Holder / Issuer card can authorise. */
export type PtwCategory =
  | 'HOT_WORK' | 'CONFINED_SPACE' | 'EXCAVATION' | 'LIFTING' | 'FLAMMABLE_GAS'
  | 'LIVE_ELECTRICAL' | 'DRILLING' | 'WORK_AT_HEIGHT' | 'DEMOLITION' | 'FUEL_LINE' | 'CEI';

export interface PtwCard {
  id: string;
  userId: string;
  kind: 'PH' | 'PI'; // Permit Holder / Permit Issuer
  cardNo: string; // e.g. AO-PTW-26-001/PH
  position: string;
  company: string;
  categories: PtwCategory[];
  validUntil: string; // YYYY-MM-DD
  certifiedBy: string;
  siteInducted: boolean;
  issuedAt: string;
  status: 'ACTIVE' | 'SUSPENDED' | 'REVOKED';
  note?: string;
}

export interface FuelStation {
  id: string;
  name: string;
  code: string;
  location: string;
  status: 'ACTIVE' | 'INACTIVE';
  /** Governorate / region, e.g. Muscat, Al Batinah North. */
  region?: string;
  lat?: number;
  lng?: number;
  /** B2C = Shell retail service station; DODO = dealer-owned, dealer-operated; B2B = customer site supplied by Shell (camps, plants). */
  siteType?: 'B2C' | 'DODO' | 'B2B' | 'PROJECT';
  /** B2B sites: the maintenance vendor named in the Shell B2B site list. */
  vendor?: string;
  vendorCompanyId?: string;
  /** Which Shell list the site came from. */
  source?: string;
}

export type FieldType = 'TEXT' | 'TEXTAREA' | 'DATE';

export interface PermitTypeField {
  key: string;
  label: string;
  fieldType: FieldType;
  required: boolean;
}

export interface PermitTypeDocument {
  key: string;
  label: string;
  required: boolean;
}

export interface PermitType {
  id: string;
  name: string;
  description: string;
  validityDays: number;
  videoRequired: boolean;
  active: boolean;
  fields: PermitTypeField[];
  documents: PermitTypeDocument[];
}

export interface UploadedDocument {
  key: string;
  label: string;
  fileName: string;
  dataUrl?: string; // for on-site camera captures, so it can be previewed/embedded in the PDF
  ocrText?: string; // text read from the document automatically (OCR.space)
}

// A screenshot the Permit Issuer takes during the live video verification call.
// Filed automatically into the shared gallery with a timestamped filename —
// nothing here is typed by hand.
export interface CallScreenshot {
  id: string;
  applicationId: string;
  fileName: string; // e.g. PER-2026-000124_2026-09-09T14-32-05.png
  dataUrl: string;
  at: string;
}

export type CallStatus = 'NOT_STARTED' | 'RINGING' | 'IN_PROGRESS' | 'ENDED';

export interface TimelineEntry {
  id: string;
  label: string;
  actor: string;
  at: string; // ISO date
}

export interface Comment {
  id: string;
  author: string;
  authorRole: Role;
  body: string;
  at: string;
}

export interface Application {
  id: string;
  applicationNumber: string;
  applicantId: string;
  applicantName: string;
  /** Permit Holder's company (stamped by the server) — its Company Manager / HSSE Focal can review low and medium risk permits. */
  applicantCompany?: string;
  stationId: string;
  permitTypeId: string;
  status: ApplicationStatus;
  riskLevel: RiskLevel;
  fieldValues: Record<string, string>;
  documents: UploadedDocument[];
  wcfDocument?: UploadedDocument; // Work Clearance Form — filled by hand on site, uploaded by the Permit Holder
  jhaDocument?: UploadedDocument; // Job Hazard Analysis / Risk Assessment — required for Medium & High risk
  videoRecorded: boolean;
  callStatus: CallStatus;
  callDirection?: 'TO_ISSUER' | 'TO_HOLDER'; // who is being rung while callStatus is RINGING
  callRequestedAt?: string; // when the ringing started
  callRequestedBy?: string; // caller's name
  callRequestedById?: string;
  callAnsweredBy?: string; // who accepted the call
  callScreenshots: CallScreenshot[];
  permitNumber?: string; // assigned when the generated Permit to Work PDF is issued
  permitPdfGeneratedAt?: string;
  submittedAt?: string;
  approvedAt?: string;
  rejectedAt?: string;
  expiresAt?: string;
  closedAt?: string; // Permit Holder closed the permit when the work was done
  closedBy?: string;
  /** Video call booked for later (calls can be made straight away only in working hours). */
  scheduledCall?: { at: string; by: string; byId: string; note?: string; bookedAt: string };
  createdAt: string;
  updatedAt: string;
  timeline: TimelineEntry[];
  comments: Comment[];
  rejectionReason?: string;
  changesRequested?: string;
  /** Details from the Shell Retail Permit to Work form (Appendix 5) and the Work Clearance Form (Appendix 4). */
  ptwForm?: PtwFormDetails;
  /** Photos / PDFs of the paper forms (permit, WCF, JHA, method statement…) uploaded with the request. */
  paperForms?: StoredDoc[];
  /** Station site representative confirms the work may start at the site (WCF "Acknowledgment of work – site representative"). */
  siteAck?: Signoff;
  /** Station site representative confirms the site was left safe at close-out. */
  siteCloseAck?: Signoff;
  /** Permit Issuer closes the permit out after the Permit Holder has closed it. */
  issuerCloseOut?: Signoff;
  /** Excavation worksheet: mandatory for excavations deeper than 1.5 m (PM and Artelia HSSE approve). */
  excavation?: ExcavationWorksheet;
  /** Job Hazard / Risk Assessment filled in the app (AO-HSSE-JHA RA); prints on the client's form. */
  jha?: JhaForm;
}

/** One hazard of a job step, with its control and the F x S = R rating before and after controls. */
export interface JhaHazard {
  hazard: string;
  f?: number;
  s?: number;
  control: string;
  f2?: number;
  s2?: number;
}

export interface JhaStep {
  task: string;
  who: string;
  hazards: JhaHazard[];
}

/** Daily review: site / task specific amendments to the risk assessment. */
export interface JhaAmendment {
  step: string;
  jobStep: string;
  hazard: string;
  control: string;
}

/** Job Hazard / Risk Assessment (Artelia AO-HSSE-JHA RA). */
export interface JhaForm {
  raNumber?: string;
  contractor?: string;
  siteName?: string;
  date?: string; // YYYY-MM-DD
  description?: string;
  equipment: string[];
  ppe: string[]; // keys of JHA_PPE
  additionalPpe?: string;
  activities: string[]; // permit-triggering activities that apply
  steps: JhaStep[];
  amendments?: JhaAmendment[];
}

/** A stored page or PDF (kept on the server in live mode and fetched when opened). */
export interface StoredDoc {
  fileId?: string;
  dataUrl?: string;
  name: string;
  mime: string;
  sizeKb: number;
  label?: string;
}

export interface Signoff {
  by: string;
  byId?: string;
  role?: string;
  at: string;
  note?: string;
}

export interface LotoIsolation {
  equipment: string;
  kind: 'Electrical' | 'Mechanical' | 'Fluid';
  establishedBy: string;
  establishedAt?: string;
  withdrawnBy?: string;
  withdrawnAt?: string;
}

export interface PtwFormDetails {
  workOrderNo?: string;
  workToBeDone?: string;
  siteRepresentative?: string;
  sitePhone?: string;
  holderPhone?: string;
  validFrom?: string; // YYYY-MM-DD
  validTo?: string;
  timeFrom?: string; // HH:MM
  timeTo?: string;
  activities?: string[]; // Shell permit activity ticks
  otherActivity?: string;
  isolations?: LotoIsolation[];
  recommissioning?: string;
  nearestMedical?: string;
  meetingPoint?: string;
  phoneFire?: string;
  phonePolice?: string;
  phoneAmbulance?: string;
  additionalHazards?: string;
  attachments?: string[]; // documents that go with the permit
  startWorkChecks?: string[]; // SWC activities to use
  jhaRef?: string;
  tools?: string;
  ppe?: string;
  fireExtinguisherAt?: string;
  equipmentCertIds?: string[]; // equipment certificates attached to the permit
  scannedFrom?: string; // file name of the paper form it was read from
}

export interface AuditLogEntry {
  id: string;
  action: string;
  actor: string;
  description: string;
  at: string;
}

export interface AppState {
  currentUserId: string | null;
  users: User[];
  stations: FuelStation[];
  permitTypes: PermitType[];
  applications: Application[];
  auditLogs: AuditLogEntry[];
  // System-wide gallery every call screenshot lands in automatically, named
  // with its application + timestamp — mirrors "saved into the gallery".
  screenshotGallery: CallScreenshot[];

  // ---- Training (LMS) ----
  courses: Course[];
  enrollments: Enrollment[];
  registrations: PermitHolderRegistration[];

  // ---- Journey Management ----
  journeys: JourneyPlan[];

  // ---- Payments, HSSE, onboarding ----
  payments: Payment[];
  hsseReports: HsseReport[];
  sosAlerts: SosAlert[];
  faceChecks: FaceCheck[];
  tourDone: string[]; // user ids that finished / dismissed the welcome tour
  companies: Company[]; // approved contractor / vendor list, managed by Admin
  ptwCards: PtwCard[]; // Permit Holder / Issuer authorisation cards
  certUploads: CertUpload[]; // certificates people uploaded for checking
  redemptions: Redemption[]; // reward points spent
  focalReports: FocalReport[]; // HSSE Focal monthly reports, inspections and audits
  orders: Order[]; // subscription and course purchases awaiting / with payment
  workChecks: WorkCheck[]; // Start Work Checks and Last Minute Risk Assessments
  inspections: Inspection[];
  grievances: Grievance[];
}

export interface Company {
  id: string;
  name: string;
  crNumber: string; // Commercial Registration no.
  category: string;
  status: 'APPROVED' | 'SUSPENDED';
  addedAt: string;
  aliases?: string[]; // other spellings merged into this company
}

/* ============================================================
 * TRAINING / LMS
 * ============================================================ */

// Display order everywhere: Shell first, Artelia second, Local third.
export type CourseSource = 'SHELL' | 'ARTELIA' | 'LOCAL';
export const SOURCE_ORDER: CourseSource[] = ['SHELL', 'ARTELIA', 'LOCAL'];
export const SOURCE_LABEL: Record<CourseSource, string> = {
  SHELL: 'Shell modules',
  ARTELIA: 'Artelia modules',
  LOCAL: 'Local modules',
};
export type CourseStatus = 'DRAFT' | 'PUBLISHED';
/** Courses-menu group. Courses without a tier are not listed in the menu (they can still be on the qualification path). */
export type CourseTier = 'FREE' | 'CAT1' | 'CAT2';
export type LessonType = 'READING' | 'VIDEO';

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  answer: number; // index into options
  explanation: string;
}

export interface Lesson {
  id: string;
  title: string;
  type: LessonType;
  durationMins: number;
  body: string[]; // paragraphs
  keyPoints: string[];
  activity?: 'HAZARD_HUNT' | 'FORECOURT_MAP'; // optional interactive exercise before the quiz
  images?: { src: string; caption?: string }[]; // shown under the reading text
  videoUrl?: string; // embeddable video (e.g. Google Drive /preview link)
  resources?: { label: string; url: string }[]; // reference documents
  /** Lesson text in other portal languages (Arabic, Hindi, Urdu, Bengali) — shown and read aloud when that language is picked. */
  i18n?: Partial<Record<'ar' | 'hi' | 'ur' | 'bn', { title?: string; body: string[]; keyPoints?: string[] }>>;
  quiz: QuizQuestion[];
}

export interface Course {
  id: string;
  code: string;
  title: string;
  summary: string;
  category: string;
  level: 'Foundation' | 'Intermediate' | 'Advanced';
  source: CourseSource;
  status: CourseStatus;
  mandatory: boolean; // part of the Permit Holder qualification path
  pathOrder: number; // position on the qualification timeline
  dueDays: number; // must be completed within N days of starting the path
  passMark: number; // % needed on each lesson quiz
  /** Most quiz attempts allowed per lesson (e.g. 3 for the Permit to Work course). Empty = unlimited. */
  maxAttempts?: number;
  validityMonths: number; // certificate validity
  enrollOpens?: string; // optional enrolment window (ISO date)
  enrollCloses?: string;
  price?: number; // OMR, excl. VAT. Undefined / 0 = free.
  tier?: CourseTier; // courses-menu group
  cameraRequired?: boolean; // learner must be on camera during the course
  /** Lessons not ready for learners yet: shown under Coming soon, not on the qualification path. */
  comingSoon?: boolean;
  lessons: Lesson[];
}

export interface LessonProgress {
  contentDone: boolean;
  attempts: number;
  bestScore: number;
  passed: boolean;
  passedAt?: string;
}

export interface Enrollment {
  id: string;
  userId: string;
  courseId: string;
  enrolledAt: string;
  lessons: Record<string, LessonProgress>;
  completedAt?: string;
  certificateNo?: string;
  finalScore?: number;
  imported?: boolean; // certificate carried over from the previous system
  paymentId?: string;
}

export type PaymentMethod = 'CARD' | 'APPLE_PAY';

export interface Payment {
  id: string;
  receiptNo: string;
  userId: string;
  courseId: string;
  description: string;
  amount: number; // OMR excl. VAT
  vat: number;
  total: number;
  method: PaymentMethod;
  cardLast4?: string;
  cardBrand?: string;
  at: string;
}

/* ============================================================
 * HSSE — Near Miss / Potential Incident reporting and SOS
 * ============================================================ */

export type HsseType = 'NEAR_MISS' | 'POTENTIAL_INCIDENT' | 'UNSAFE_ACT' | 'UNSAFE_CONDITION';
export const HSSE_TYPE_LABEL: Record<HsseType, string> = {
  NEAR_MISS: 'Near Miss',
  POTENTIAL_INCIDENT: 'Potential Incident',
  UNSAFE_ACT: 'Unsafe Act',
  UNSAFE_CONDITION: 'Unsafe Condition',
};
export const HSSE_TYPE_SHORT: Record<HsseType, string> = {
  NEAR_MISS: 'NM',
  POTENTIAL_INCIDENT: 'PI',
  UNSAFE_ACT: 'UA',
  UNSAFE_CONDITION: 'UC',
};

export type HsseStatus = 'OPEN' | 'INVESTIGATING' | 'CLOSED';
export type Likelihood = 'A' | 'B' | 'C' | 'D' | 'E';

export interface HsseAction {
  id: string;
  text: string;
  owner: string;
  done: boolean;
  /** Company responsible for the action. Its HSSE Focal is alerted and can mark it done. Defaults to the reporter's company. */
  company?: string;
  doneBy?: string;
  doneAt?: string;
}

export interface GeoPoint {
  lat: number;
  lng: number;
  accuracy?: number;
}

export interface HsseReport {
  id: string;
  refNo: string;
  type: HsseType; // primary type (first selected) — drives the reference prefix
  types: HsseType[]; // everything the reporter ticked
  gps?: GeoPoint; // captured automatically on submit
  stoppedWork?: boolean; // "Stop it": did the reporter stop the job / make it safe?
  title: string;
  description: string;
  stationId?: string;
  location: string;
  occurredAt: string;
  reporterId?: string;
  reporterName: string;
  /** Company of the person who reported it (set by the server) — that company's HSSE Focal is alerted. */
  reporterCompany?: string;
  anonymous: boolean;
  consequence: number; // 0-5 (RAM severity)
  likelihood: Likelihood;
  /** What the system suggested from the report (the reporter does not rate it). */
  ramSuggested?: { consequence: number; likelihood: Likelihood; reasons: string[] };
  /** Set once the company HSSE Focal (or HSSE staff) has confirmed the severity — until then it is the suggestion. */
  ramConfirmed?: { by: string; at: string; note?: string };
  lifeSavingRule?: string;
  /** Hazard category (HAZARD_CATEGORIES); "Others: …" when the reporter described their own. */
  category?: string;
  immediateAction: string;
  photos: string[];
  status: HsseStatus;
  actions: HsseAction[];
  createdAt: string;
  timeline: TimelineEntry[];
  // Reward points — set by an Administrator after reviewing the report.
  points?: number;
  pointsStatus?: 'APPROVED' | 'REJECTED';
  pointsDecidedAt?: string;
  pointsDecidedBy?: string;
  pointsNote?: string;
}

export interface Redemption {
  id: string;
  userId: string;
  userName: string;
  rewardId: string;
  rewardLabel: string;
  cost: number;
  status: 'PENDING' | 'FULFILLED' | 'REJECTED' | 'CANCELLED';
  requestedAt: string;
  decidedAt?: string;
  decidedBy?: string;
  note?: string;
}

/** A certificate someone uploaded themselves; details are read with OCR, then checked by an Administrator. */
export interface CertUpload {
  id: string;
  userId: string;
  userName: string;
  code: string; // FA, FR, WAH, ... or OTHER
  title: string; // what the certificate is for
  number: string;
  issued: string; // YYYY-MM-DD
  expires: string;
  issuer?: string;
  holderName?: string;
  fileName: string;
  image?: string; // compressed preview (images only)
  ocrText?: string;
  status: 'PENDING' | 'VERIFIED' | 'REJECTED';
  submittedAt: string;
  decidedAt?: string;
  decidedBy?: string;
  note?: string;
  /** Set for a third-party equipment certificate (gas detector calibration, lifting gear, power tools…) rather than a person's. */
  equipment?: { type: string; description?: string; serialNo?: string; company?: string };
  file?: StoredDoc;
}

/** Answers to the Safety Passport "Add your details" form, kept on the person's account. */
export interface PassportForm {
  dob?: string;
  residentCardNo?: string;
  designation?: string;
  nationality?: string;
  bloodGroup?: string;
  photo?: string;
  firstAider?: boolean;
  fireRespondent?: boolean;
  otherCerts?: boolean;
  submittedAt?: string;
}

export type SosStatus = 'ACTIVE' | 'ACKNOWLEDGED' | 'RESOLVED';

export interface SosAlert {
  id: string;
  refNo: string;
  userId: string;
  userName: string;
  role: Role;
  phone?: string;
  lat: number;
  lng: number;
  accuracy?: number;
  locationLabel: string;
  kind: string;
  message: string;
  status: SosStatus;
  createdAt: string;
  acknowledgedBy?: string;
  acknowledgedAt?: string;
  resolvedAt?: string;
  timeline: TimelineEntry[];
}

export interface FaceCheck {
  id: string;
  userId: string;
  context: string;
  score: number;
  passed: boolean;
  at: string;
}

export type RegistrationStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface PermitHolderRegistration {
  id: string;
  userId: string;
  fullName: string;
  email: string;
  company: string;
  civilId: string;
  phone: string;
  status: RegistrationStatus;
  submittedAt: string;
  decidedAt?: string;
  decidedBy?: string;
  note?: string;
}

/* ============================================================
 * JOURNEY MANAGEMENT PLAN (JMP)
 * Structured after IOGP Report 365 (Land Transport Safety) and the
 * journey-management practice common to Oman's oil & gas operators.
 * ============================================================ */

export type JourneyStatus =
  | 'DRAFT'
  | 'SUBMITTED'
  | 'APPROVED'
  | 'REJECTED'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'CANCELLED';

export const JOURNEY_STATUS_LABEL: Record<JourneyStatus, string> = {
  DRAFT: 'Draft',
  SUBMITTED: 'Awaiting approval',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
  IN_PROGRESS: 'In progress',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
};

export type RoadType = 'BLACKTOP' | 'MIXED' | 'GRADED';
export type CommsMethod = 'MOBILE' | 'SATELLITE' | 'RADIO';
export type CheckpointType = 'START' | 'REST' | 'CALL_IN' | 'DESTINATION';

export interface JourneyCheckpoint {
  id: string;
  name: string;
  type: CheckpointType;
  plannedAt: string;
  actualAt?: string;
  note?: string;
}

export interface JourneyPlan {
  id: string;
  jmpNumber: string;
  driverId: string;
  driverName: string;
  driverPhone: string;
  licenceNo: string;
  licenceExpiry: string;
  passengers: string[];
  /** Passengers and whether each holds a valid licence and can drive (each adds a 10-hour driving allowance). */
  passengerDetails?: { name: string; canDrive: boolean }[];
  vehicleReg: string;
  vehicleType: string;
  ivmsFitted: boolean;
  origin: string;
  destination: string;
  destinationStationId?: string;
  linkedApplicationId?: string;
  purpose: string;
  /** Work order the journey is made for. */
  workOrderNo?: string;
  distanceKm: number;
  roadType: RoadType;
  routeDescription: string;
  departAt: string;
  arriveBy: string;
  checkpoints: JourneyCheckpoint[];
  hazards: string[];
  riskScore: number;
  riskLevel: RiskLevel;
  nightDriving: boolean;
  controls: string;
  vehicleChecklist: Record<string, boolean>;
  fitness: Record<string, boolean>;
  commsMethod: CommsMethod;
  emergencyContact: string;
  journeyManagerId?: string;
  journeyManagerName?: string;
  status: JourneyStatus;
  decisionNote?: string;
  closeOut?: { incidents: boolean; notes: string };
  createdAt: string;
  submittedAt?: string;
  approvedAt?: string;
  startedAt?: string;
  completedAt?: string;
  timeline: TimelineEntry[];
}
