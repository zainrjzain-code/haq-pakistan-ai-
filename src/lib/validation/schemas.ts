import { z } from "zod";

export const AppLanguageSchema = z.enum(["en", "ur", "roman_ur"]);

export const JurisdictionSchema = z.enum([
  "PK-FED",
  "PK-PB",
  "PK-ICT",
  "PK-SD",
  "PK-KP",
  "PK-BA",
]);

export const AskHaqRequestSchema = z.object({
  message: z
    .string()
    .trim()
    .min(3, "Please describe your issue in at least a few words.")
    .max(4000, "Message must be under 4,000 characters."),
  language: AppLanguageSchema.default("en"),
  province: z
    .enum(["PK-PB", "PK-ICT", "PK-SD", "PK-KP", "PK-BA", "UNKNOWN"])
    .default("PK-PB"),
  district: z.string().trim().max(80).optional(),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().max(4000),
      })
    )
    .max(12)
    .default([]),
});

export const ComplaintGenerateSchema = z.object({
  templateType: z.enum([
    "formal_complaint",
    "application",
    "followup_letter",
    "departmental_complaint",
    "consumer_complaint",
    "employment_complaint",
  ]),
  language: z.enum(["en", "ur"]),
  authorityName: z.string().trim().min(2).max(160),
  authorityAddress: z.string().trim().min(2).max(240),
  applicantName: z.string().trim().min(2).max(120),
  applicantFatherOrSpouse: z.string().trim().max(120).optional().default(""),
  applicantCnic: z
    .string()
    .trim()
    .regex(/^(\d{5}-\d{7}-\d|\d{13})?$/, "Enter valid CNIC format (e.g. 35202-1234567-1) or leave blank")
    .optional()
    .default(""),
  applicantPhone: z.string().trim().max(30).optional().default(""),
  applicantAddress: z.string().trim().min(3).max(300),
  district: z.string().trim().min(2).max(80),
  incidentDate: z.string().trim().min(4).max(40),
  respondentName: z.string().trim().min(2).max(160),
  subjectLine: z.string().trim().min(5).max(220),
  userProvidedFacts: z.string().trim().min(15).max(4000),
  reliefRequested: z.string().trim().min(5).max(1200),
  priorReferenceNumber: z.string().trim().max(100).optional().default(""),
  citedStatutes: z.array(z.string().max(180)).max(6).default([]),
});

export const FeedbackSubmissionSchema = z.object({
  targetType: z.enum([
    "law_section",
    "authority",
    "ai_message",
    "procedure",
    "general",
  ]),
  targetId: z.string().trim().max(120).optional().default(""),
  issueType: z.enum([
    "outdated_law",
    "wrong_contact",
    "incorrect_citation",
    "translation_issue",
    "ux_bug",
  ]),
  details: z
    .string()
    .trim()
    .min(10, "Please provide at least 10 characters explaining the issue.")
    .max(3000),
});

export const SaveCaseSchema = z.object({
  title: z.string().trim().min(3).max(160),
  categorySlug: z.string().trim().min(2).max(80),
  jurisdictionCode: JurisdictionSchema.default("PK-PB"),
  district: z.string().trim().min(2).max(80).default("Lahore"),
  factsSummaryUser: z.string().trim().min(5).max(3000),
  primaryAuthoritySlug: z.string().trim().max(100).optional(),
  actionSteps: z.array(z.string().trim().min(2).max(300)).max(12).default([]),
});

export const AdminReviewDecisionSchema = z.object({
  sectionId: z.string().trim().min(2).max(120),
  decision: z.enum(["approved", "changes_requested", "archived"]),
  verificationNotes: z.string().trim().min(5).max(1000),
  sourceUrlChecked: z.string().url("Must be a valid official source URL."),
});
