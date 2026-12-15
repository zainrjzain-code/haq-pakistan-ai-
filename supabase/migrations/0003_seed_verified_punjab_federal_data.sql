-- ==============================================================================
-- HAQ PAKISTAN AI — MIGRATION 0003: INITIAL VERIFIED OFFICIAL SOURCES & CATEGORIES
-- Run in Supabase SQL Editor after 0001 and 0002.
-- ==============================================================================

INSERT INTO public.legal_sources (name_en, name_ur, domain, official_url, jurisdiction_code, source_type, is_active)
VALUES
  ('The Pakistan Code — Ministry of Law and Justice', 'پاکستان کوڈ — وزارتِ قانون و انصاف', 'pakistancode.gov.pk', 'https://www.pakistancode.gov.pk/', 'PK-FED', 'federal_code', true),
  ('Punjab Laws Online — Govt. of the Punjab', 'پنجاب لاز آن لائن — حکومتِ پنجاب', 'punjablaws.gov.pk', 'http://punjablaws.gov.pk/', 'PK-PB', 'provincial_code', true),
  ('National Assembly of Pakistan', 'قومی اسمبلی پاکستان', 'na.gov.pk', 'https://na.gov.pk/', 'PK-FED', 'parliament', true),
  ('Office of the Ombudsman Punjab', 'دفتر محتسب پنجاب', 'ombudsmanpunjab.gov.pk', 'https://ombudsmanpunjab.gov.pk/', 'PK-PB', 'ombudsman', true),
  ('Ministry of Human Rights Pakistan', 'وزارتِ انسانی حقوق پاکستان', 'mohr.gov.pk', 'https://mohr.gov.pk/', 'PK-FED', 'ministry', true),
  ('National Commission for Human Rights (NCHR)', 'قومی کمیشن برائے انسانی حقوق', 'nchr.gov.pk', 'https://nchr.gov.pk/', 'PK-FED', 'commission', true),
  ('Government of the Punjab Official Portal', 'حکومتِ پنجاب آفیشل پورٹل', 'punjab.gov.pk', 'https://punjab.gov.pk/', 'PK-PB', 'government_portal', true)
ON CONFLICT DO NOTHING;

INSERT INTO public.categories (slug, title_en, title_ur, title_roman_ur, description_en, description_ur, description_roman_ur, icon_name, sort_order, is_emergency, publication_status)
VALUES
  ('police-and-fundamental-rights', 'Police Misconduct, FIR & Arrest Safeguards', 'پولیس رویہ، ایف آئی آر اور گرفتاری کے قانونی تحفظات', 'Police Rawaiya, FIR aur Giraftari ke Qanooni Tahaffuzat', 'Constitutional and CrPC rights regarding FIR registration and 24-hour magistrate production.', 'ایف آئی آر کے اندراج اور غیر قانونی حراست کے خلاف قانونی حقوق۔', 'FIR indiraj aur ghair qanooni hirasat ke khilaf huqooq.', 'ShieldAlert', 1, true, 'approved'),
  ('tenancy-and-housing', 'Tenants, Landlords & Housing (Punjab)', 'کرایہ داری، مکان مالک اور رہائشی تنازعات (پنجاب)', 'Kirayadari, Makan Malik aur Rehaishi Tanazaat (Punjab)', 'Punjab Rented Premises Act 2009 protections and Rent Tribunal procedures.', 'پنجاب میں کرایہ نامہ، بے دخلی اور رینٹ ٹربیونل کا طریقہ کار۔', 'Punjab mein kiraya nama aur Rent Tribunal ka tareeqa.', 'Home', 2, false, 'approved'),
  ('consumer-protection', 'Consumer Rights & Defective Goods/Services', 'صارفین کے حقوق اور ناقص اشیاء و خدمات', 'Sarifeen ke Huqooq aur Naqis Ashya o Khidmaat', 'Fee-free claims in Punjab District Consumer Courts under the 2005 Act.', 'ناقص اشیاء اور پنجاب کنزیومر کورٹ میں مفت دعویٰ۔', 'Naqis ashya aur Punjab Consumer Court mein muft daawa.', 'ShoppingBag', 3, false, 'approved'),
  ('women-workplace-and-family', 'Women Rights, Workplace Harassment & Family Safety', 'خواتین کے حقوق، دفتر میں ہراسانی اور خاندانی تحفظ', 'Khawateen ke Huqooq, Daftar mein Harasani aur Khandani Tahaffuz', 'Confidential Ombudsperson complaints and 24/7 toll-free women helplines.', 'دفتر میں ہراسانی کی شکایت اور خواتین ہیلپ لائنز۔', 'Daftar mein harasani ki shikayat aur women helplines.', 'HeartHandshake', 4, true, 'approved'),
  ('employment-and-wages', 'Employment, Unpaid Salary & Labour Rights', 'ملازمت، رکی ہوئی تنخواہ اور مزدور قوانین', 'Mulazmat, Ruki Hui Tankhwah aur Mazdoor Qawaneen', 'Payment of Wages Act Section 15 remedies in Punjab.', 'تنخواہ کی عدم ادائیگی اور لیبر ڈیپارٹمنٹ میں قانونی کارروائی۔', 'Tankhwah na milna aur Labour Department mein karwai.', 'Briefcase', 5, false, 'approved'),
  ('government-services-and-corruption', 'Government Delays, Utilities, RTI & Anti-Corruption', 'سرکاری محکموں میں تاخیر، بجلی/نادرا، معلومات تک رسائی اور رشوت', 'Sarkari Mehkmon mein Takheer, Bijli/NADRA, RTI aur Rishwat', 'Free Provincial (1050) and Federal (1055) Ombudsman complaints and RTI requests.', 'صوبائی و وفاقی محتسب اور آر ٹی آئی شکایات۔', 'Subai o Wafaqi Mohtasib aur RTI shikayat.', 'Landmark', 6, false, 'approved'),
  ('cyber-harassment-and-fraud', 'Cyber Harassment, Online Blackmail & Digital Fraud', 'سائبر ہراسانی، آن لائن بلیک میلنگ اور ڈیجیٹل فراڈ', 'Cyber Harasani, Online Blackmailing aur Digital Fraud', 'PECA 2016 protections against online blackmail and cyber stalking.', 'پیکا 2016ء کے تحت آن لائن بلیک میلنگ کے خلاف کارروائی۔', 'PECA 2016 ke teht online blackmailing ke khilaf karwai.', 'Lock', 7, true, 'approved')
ON CONFLICT (slug) DO NOTHING;
