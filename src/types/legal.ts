export type AppLanguage = "en" | "ur" | "roman_ur";

export type JurisdictionCode =
  | "PK-FED"
  | "PK-PB"
  | "PK-ICT"
  | "PK-SD"
  | "PK-KP"
  | "PK-BA";

export type PublicationStatus =
  | "draft"
  | "pending_review"
  | "approved"
  | "archived";

export type EpistemicTier =
  | "verified"
  | "general"
  | "uncertain"
  | "clarification";

export type UserRole =
  | "citizen"
  | "legal_reviewer"
  | "admin"
  | "super_admin";

export interface TrilingualText {
  en: string;
  ur: string;
  roman_ur: string;
}

export interface RightsCategory {
  id: string;
  slug: string;
  title: TrilingualText;
  description: TrilingualText;
  iconName: string;
  sortOrder: number;
  isEmergency: boolean;
  publicationStatus: PublicationStatus;
  subcategories: {
    id: string;
    slug: string;
    title: TrilingualText;
    clarificationQuestions: TrilingualText[];
  }[];
}

export interface LegalSourceRecord {
  id: string;
  nameEn: string;
  nameUr: string;
  domain: string;
  officialUrl: string;
  jurisdictionCode: JurisdictionCode;
  sourceType:
    | "federal_code"
    | "provincial_code"
    | "parliament"
    | "ombudsman"
    | "ministry"
    | "commission"
    | "government_portal";
  lastCheckedAt: string;
}

export interface VerifiedLawSection {
  id: string;
  lawId: string;
  lawSlug: string;
  lawTitleEn: string;
  lawTitleUr: string;
  shortTitle: string;
  actNumber: string;
  enactedYear: number;
  sectionNumber: string;
  sectionType: "section" | "article" | "rule" | "schedule" | "clause";
  headingEn: string;
  headingUr: string;
  verbatimExcerptEn: string;
  plainSummary: TrilingualText;
  practicalRights: TrilingualText[];
  jurisdictionCode: JurisdictionCode;
  categorySlug: string;
  officialSourceUrl: string;
  effectiveDate: string;
  amendmentHistory: string;
  lastVerifiedAt: string;
  reviewerName: string;
  publicationStatus: PublicationStatus;
  keywords: string[];
}

export interface AuthorityContactRecord {
  id: string;
  officeTitleEn: string;
  officeTitleUr: string;
  district: string;
  addressEn: string;
  addressUr: string;
  helplineNumber?: string;
  phoneLandline?: string;
  officialEmail?: string;
  operatingHours: string;
  isTollFree: boolean;
  lastVerifiedAt: string;
}

export interface ComplaintProcedureRecord {
  id: string;
  slug: string;
  authorityId: string;
  categorySlug: string;
  title: TrilingualText;
  prerequisites: TrilingualText[];
  steps: TrilingualText[];
  requiredDocuments: TrilingualText[];
  statutoryTimelineDays: number | null;
  feeSummary: {
    isFree: boolean;
    amountPkr: number | null;
    note: TrilingualText;
    officialSourceUrl: string;
  };
  escalationAuthoritySlug?: string;
  officialSourceUrl: string;
  lastVerifiedAt: string;
}

export interface AuthorityRecord {
  id: string;
  slug: string;
  nameEn: string;
  nameUr: string;
  authorityType:
    | "ombudsman"
    | "police"
    | "court"
    | "commission"
    | "department"
    | "regulator"
    | "helpline";
  jurisdictionCode: JurisdictionCode;
  provinceCode: JurisdictionCode;
  district: string;
  mandateSummary: TrilingualText;
  officialPortalUrl: string;
  onlineComplaintUrl?: string;
  isEmergency: boolean;
  contacts: AuthorityContactRecord[];
  lastVerifiedAt: string;
  publicationStatus: PublicationStatus;
}

export interface SituationGuide {
  id: string;
  slug: string;
  categorySlug: string;
  jurisdictionCode: JurisdictionCode;
  title: TrilingualText;
  whenApplies: TrilingualText;
  clarificationChecklist: TrilingualText[];
  immediateDoList: TrilingualText[];
  avoidList: TrilingualText[];
  sectionIds: string[];
  primaryAuthoritySlug: string;
  escalationAuthoritySlug?: string;
  recommendedTemplateType: ComplaintTemplateType;
}

export type ComplaintTemplateType =
  | "formal_complaint"
  | "application"
  | "followup_letter"
  | "departmental_complaint"
  | "consumer_complaint"
  | "employment_complaint";

export interface CitedLawReference {
  sectionId: string;
  lawTitle: string;
  sectionNumber: string;
  jurisdictionCode: JurisdictionCode;
  officialSourceUrl: string;
  plainSummary: string;
  lastVerifiedAt: string;
}

export interface StructuredLegalGuidance {
  stage:
    | "clarification_needed"
    | "grounded_resolution"
    | "out_of_phase1_jurisdiction"
    | "unverified_limitation";
  epistemicTier: EpistemicTier;
  detectedJurisdiction: JurisdictionCode | "UNKNOWN";
  categorySlug?: string;
  problemSummary: string;
  clarificationQuestions: string[];
  verifiedLawExplanation: string;
  citizenRights: string[];
  actionPlanSteps: string[];
  recommendedAuthority?: {
    slug: string;
    name: string;
    helpline?: string;
    portalUrl: string;
  };
  recommendedComplaintTemplate?: ComplaintTemplateType;
  escalationPath: string;
  unverifiedLimitationsNotice?: string;
  citations: CitedLawReference[];
  disclaimer: string;
  providerUsed: string;
  quotaFallbackUsed: boolean;
}

export interface CitizenCaseRecord {
  id: string;
  userId: string;
  title: string;
  categorySlug: string;
  jurisdictionCode: JurisdictionCode;
  district: string;
  status:
    | "intake"
    | "action_planned"
    | "complaint_drafted"
    | "submitted"
    | "escalated"
    | "resolved";
  factsSummaryUser: string;
  primaryAuthoritySlug?: string;
  actions: {
    id: string;
    stepOrder: number;
    title: string;
    isCompleted: boolean;
  }[];
  createdAt: string;
  updatedAt: string;
}
