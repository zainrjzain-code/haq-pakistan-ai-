import path from "node:path";
import { expect, test } from "@playwright/test";

const ARTIFACT_DIR = process.env.HAQ_SCREENSHOT_DIR || "";

test.describe("HAQ Pakistan AI — End-to-End Browser, RTL/LTR & Failure-Path Verification", () => {
  test("1. Landing page renders brand identity, zero horizontal overflow, and switches seamlessly between English LTR and Urdu RTL", async ({
    page,
  }, testInfo) => {
    await page.goto("/");
    await expect(page.locator("h1")).toContainText("Understand your rights");
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");

    // Verify no horizontal scrollbar overflow across Desktop (1280), Tablet (768), and Mobile (390)
    const overflowLtr = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 2
    );
    expect(overflowLtr).toBe(false);

    if (ARTIFACT_DIR && testInfo.project.name === "desktop-chromium") {
      await page.screenshot({
        path: path.join(ARTIFACT_DIR, "verified-landing-en-ltr.png"),
        fullPage: false,
      });
    }

    // Switch to Urdu RTL (aria-label="اردو")
    await page.getByRole("button", { name: "اردو" }).click();
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.locator("html")).toHaveAttribute("lang", "ur");
    await expect(page.locator("h1")).toContainText("اپنے قانونی حقوق سمجھیں");

    const overflowRtl = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 2
    );
    expect(overflowRtl).toBe(false);

    if (ARTIFACT_DIR && testInfo.project.name === "desktop-chromium") {
      await page.screenshot({
        path: path.join(ARTIFACT_DIR, "verified-landing-ur-rtl.png"),
        fullPage: false,
      });
    } else if (ARTIFACT_DIR && testInfo.project.name === "mobile") {
      await page.screenshot({
        path: path.join(ARTIFACT_DIR, "verified-mobile-ur-rtl.png"),
        fullPage: false,
      });
    }

    // Switch back to English without losing page context
    await page.getByRole("button", { name: "English" }).click();
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
  });

  test("2. Ask Haq AI processes citizen dispute, masks CNIC PII, displays verified statutory citations, and saves case to dashboard", async ({
    page,
  }, testInfo) => {
    await page.goto("/ask");
    const textarea = page.locator("#ask-haq-textarea");
    await textarea.fill(
      "Police station SHO in Lahore is refusing to register my theft FIR. My CNIC is 35202-1234567-1."
    );
    await page.getByRole("button", { name: "Send message" }).click();

    await expect(page.getByText("Verified Official Citations")).toBeVisible({
      timeout: 20_000,
    });
    await expect(page.getByText("Section 154", { exact: true })).toBeVisible();
    await expect(page.getByText(/1 PII masked/)).toBeVisible();

    if (ARTIFACT_DIR && testInfo.project.name === "desktop-chromium") {
      await page.screenshot({
        path: path.join(ARTIFACT_DIR, "verified-ask-haq-citations.png"),
        fullPage: false,
      });
    }

    // Save case & verify on dashboard
    await page.getByRole("button", { name: "Save Case" }).click();
    await expect(page.getByText("saved to My Cases")).toBeVisible();

    await page.goto("/dashboard");
    await expect(
      page.getByText(/Saved Cases & Suggested Next Steps \([1-9]\d*\)/)
    ).toBeVisible();
  });

  test("3. Verified Law Search filters Punjab vs Federal statutes and never shows unapproved staging records", async ({
    page,
  }) => {
    await page.goto("/laws");
    await expect(page.getByText("Section 154", { exact: true })).toBeVisible();
    await expect(page.getByText("Punjab Defamation Act, 2024")).toHaveCount(0);

    await page.locator("#law-jur-filter").selectOption("PK-PB");
    await expect(
      page.getByText(/The Punjab Rented Premises Act, 2009/).first()
    ).toBeVisible();
  });

  test("4. Bilingual Complaint Builder generates Urdu RTL formal legal draft", async ({
    page,
  }) => {
    await page.goto("/complaints");
    await page.locator("#doc-lang").selectOption("ur");
    await page.locator("#app-name").fill("احمد علی");
    await page.locator("#app-addr").fill("ماڈل ٹاؤن لاہور");
    await page.locator("#resp-name").fill("ایس ایچ او متعلقہ تھانہ");
    await page.locator("#subj-line").fill("چوری کی ایف آئی آر کے اندراج کی درخواست");
    await page
      .locator("#user-facts")
      .fill("مورخہ 10 دسمبر کو میری موٹر سائیکل چوری ہوئی اور فرنٹ ڈیسک پر درخواست دی۔");
    await page
      .locator("#user-relief")
      .fill("زیرِ دفعہ 154 ضابطہ فوجداری مقدمہ درج کیا جائے۔");

    await page
      .getByRole("button", { name: "Generate Editable Formal Document" })
      .click();

    const preview = page.locator("#editable-doc-preview");
    await expect(preview).toBeVisible();
    await expect(preview).toHaveAttribute("dir", "rtl");
    await expect(preview).toHaveValue(/درخواست گزار کے فراہم کردہ حقائق/);
  });

  test("5. Failure & Security Cases: Admin RBAC blocks unauthorized publication approval (403) & API rejects invalid chat payload (400)", async ({
    request,
    page,
  }) => {
    const unauthReview = await request.patch("/api/admin/review", {
      data: {
        sectionId: "sec-staging-defamation-review",
        decision: "approved",
        verificationNotes: "Attempted unauthorized publish",
        sourceUrlChecked: "http://punjablaws.gov.pk/",
      },
    });
    expect(unauthReview.status()).toBe(403);

    const badChat = await request.post("/api/chat", {
      data: { message: "x" },
    });
    expect(badChat.status()).toBe(400);

    await page.goto("/emergency");
    await expect(page.getByText("1122").first()).toBeVisible();
    await expect(page.getByText("1099").first()).toBeVisible();
  });
});
