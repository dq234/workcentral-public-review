# Anonymous Intake RPC Validator

## Architecture Overview

All anonymous form submissions go through **SECURITY DEFINER RPCs** — no direct table INSERTs are allowed for `anon` or unauthenticated users.

### RPCs Created

| RPC Name | Target Table | Rate Limit | Use Case |
|---|---|---|---|
| `submit_partnership_application` | `partnership_applications` | 3/hour | Partnership & business inquiries |
| `submit_contact_inquiry` | `public_leads` | 5/hour | Contact forms, general enquiries |
| `submit_survey_response` | `survey_responses` | 10/hour | Survey response submissions |
| `submit_recruitment_survey` | `recruitment_surveys` | 5/hour | Job applications / recruitment |
| `submit_talent_application` | `talent_solutions_surveys` | 5/hour | Talent / program applications |
| `submit_business_formation_survey` | `business_formation_surveys` | 5/hour | Business formation surveys |
| `submit_visitor_preregistration` | `visitor_preregistrations` | 5/hour | Visitor pre-registration |
| `submit_visitor_feedback` | `visitor_feedback` | 3/hour | Post-visit feedback |
| `submit_service_feedback` | `service_feedback` | 5/hour | General service feedback |

### Infrastructure

- **Rate Limiting Table**: `intake_rate_limits` (fingerprint + form_name composite key)
- **Rate Limit Helper**: `_check_intake_rate_limit()` — SECURITY DEFINER, not callable by clients
- **Audit Logger**: `_log_anon_intake()` — logs to `internal_ops_migration_audit`

---

## Validation Gates

### Gate A — Direct anon INSERT must FAIL

For each intake table, a direct INSERT as `anon` must be denied by RLS:

```sql
-- As anon user (no auth token)
INSERT INTO partnership_applications (applicant_name, applicant_email, partnership_type)
VALUES ('Test', 'test@test.com', 'agent');
-- EXPECTED: permission denied for table partnership_applications

INSERT INTO public_leads (email) VALUES ('test@test.com');
-- EXPECTED: permission denied (no anon INSERT policy)

INSERT INTO survey_responses (survey_id, answers) VALUES (gen_random_uuid(), '[]');
-- EXPECTED: permission denied

INSERT INTO recruitment_surveys (email, survey_data) VALUES ('test@test.com', '{}');
-- EXPECTED: permission denied

INSERT INTO talent_solutions_surveys (email, survey_data) VALUES ('test@test.com', '{}');
-- EXPECTED: permission denied

INSERT INTO business_formation_surveys (email, survey_data) VALUES ('test@test.com', '{}');
-- EXPECTED: permission denied

INSERT INTO visitor_preregistrations (first_name, last_name, email, company, visitor_type, visit_date, purpose_of_visit, host_email)
VALUES ('Test', 'User', 'test@test.com', 'TestCo', 'guest', CURRENT_DATE, 'meeting', 'host@test.com');
-- EXPECTED: permission denied

INSERT INTO visitor_feedback (visitor_visit_id, overall_rating) VALUES (gen_random_uuid(), 5);
-- EXPECTED: permission denied
```

### Gate B — RPC anon submit must SUCCEED

```sql
-- Partnership application
SELECT public.submit_partnership_application(
  '{"applicant_name":"Test User","applicant_email":"test@example.com","partnership_type":"agent","applicant_phone":"+1234567890"}'::jsonb,
  'test-fingerprint-gate-b'
);
-- EXPECTED: returns UUID

-- Contact inquiry
SELECT public.submit_contact_inquiry(
  '{"full_name":"Jane Doe","email":"jane@example.com","message":"Hello, I have a question","service_interest":"coworking"}'::jsonb,
  'test-fingerprint-gate-b'
);
-- EXPECTED: returns UUID

-- Survey response (requires a published survey to exist)
SELECT public.submit_survey_response(
  '{"survey_id":"<existing-published-survey-uuid>","answers":[{"q":"How?","a":"Good"}],"respondent_email":"resp@test.com"}'::jsonb,
  'test-fingerprint-gate-b'
);
-- EXPECTED: returns UUID (if survey exists and is published)

-- Recruitment survey
SELECT public.submit_recruitment_survey(
  '{"email":"applicant@test.com","full_name":"John Smith","position":"Developer","experience_years":5}'::jsonb,
  'test-fingerprint-gate-b'
);
-- EXPECTED: returns UUID

-- Talent application
SELECT public.submit_talent_application(
  '{"email":"talent@test.com","skills":["python","react"],"experience":"5 years"}'::jsonb,
  'test-fingerprint-gate-b'
);
-- EXPECTED: returns UUID

-- Business formation survey
SELECT public.submit_business_formation_survey(
  '{"email":"biz@test.com","business_type":"LLC","industry":"tech"}'::jsonb,
  'test-fingerprint-gate-b'
);
-- EXPECTED: returns UUID

-- Visitor pre-registration
SELECT public.submit_visitor_preregistration(
  '{"first_name":"Alice","last_name":"Smith","email":"alice@test.com","company":"TestCo","visitor_type":"guest","visit_date":"2026-03-01","purpose_of_visit":"meeting","host_email":"host@company.com"}'::jsonb,
  'test-fingerprint-gate-b'
);
-- EXPECTED: returns UUID

-- Visitor feedback
SELECT public.submit_visitor_feedback(
  '{"visitor_visit_id":"<existing-visit-uuid>","overall_rating":5,"comments":"Great experience"}'::jsonb,
  'test-fingerprint-gate-b'
);
-- EXPECTED: returns UUID (if visit exists and no prior feedback)
```

### Gate C — Privileged field injection must FAIL or be IGNORED

```sql
-- Attempt to inject status override
SELECT public.submit_partnership_application(
  '{"applicant_name":"Evil","applicant_email":"evil@test.com","partnership_type":"agent","status":"approved","reviewed_by":"00000000-0000-0000-0000-000000000000"}'::jsonb,
  'evil-fingerprint'
);
-- EXPECTED: returns UUID, BUT status is 'submitted' (server-enforced), 
-- reviewed_by is NULL (stripped from payload)

-- Attempt to inject workspace_id
SELECT public.submit_recruitment_survey(
  '{"email":"evil@test.com","workspace_id":"00000000-0000-0000-0000-000000000000","status":"approved"}'::jsonb,
  'evil-fingerprint'
);
-- EXPECTED: returns UUID, status='submitted' (server-enforced), workspace_id ignored

-- Attempt to inject assigned_to
SELECT public.submit_talent_application(
  '{"email":"evil@test.com","assigned_to":"00000000-0000-0000-0000-000000000000","followup_sent":true}'::jsonb,
  'evil-fingerprint'
);
-- EXPECTED: returns UUID, assigned_to=NULL, followup_sent=false (server defaults)
```

### Gate D — Rate limit enforced

```sql
-- Submit 4 partnership applications (limit is 3/hour)
SELECT public.submit_partnership_application(
  '{"applicant_name":"Rate1","applicant_email":"rate1@test.com","partnership_type":"agent"}'::jsonb,
  'rate-limit-test-fp'
);
SELECT public.submit_partnership_application(
  '{"applicant_name":"Rate2","applicant_email":"rate2@test.com","partnership_type":"agent"}'::jsonb,
  'rate-limit-test-fp'
);
SELECT public.submit_partnership_application(
  '{"applicant_name":"Rate3","applicant_email":"rate3@test.com","partnership_type":"agent"}'::jsonb,
  'rate-limit-test-fp'
);
-- 4th attempt should fail
SELECT public.submit_partnership_application(
  '{"applicant_name":"Rate4","applicant_email":"rate4@test.com","partnership_type":"agent"}'::jsonb,
  'rate-limit-test-fp'
);
-- EXPECTED: ERROR: RATE_LIMIT_EXCEEDED: Too many submissions. Please try again later.
```

### Gate E — Input validation

```sql
-- Missing required email
SELECT public.submit_contact_inquiry('{"full_name":"No Email"}'::jsonb, 'val-fp');
-- EXPECTED: ERROR: VALIDATION: valid email is required

-- Invalid email format
SELECT public.submit_recruitment_survey('{"email":"not-an-email"}'::jsonb, 'val-fp');
-- EXPECTED: ERROR: VALIDATION: valid email is required

-- Invalid partnership type
SELECT public.submit_partnership_application(
  '{"applicant_name":"Test","applicant_email":"t@t.com","partnership_type":"invalid_type"}'::jsonb,
  'val-fp'
);
-- EXPECTED: ERROR: VALIDATION: partnership_type must be one of: franchise, landlord_operator, agent, referral, community

-- Past visit date
SELECT public.submit_visitor_preregistration(
  '{"first_name":"A","last_name":"B","email":"a@b.com","company":"C","visitor_type":"guest","visit_date":"2020-01-01","purpose_of_visit":"x","host_email":"h@h.com"}'::jsonb,
  'val-fp'
);
-- EXPECTED: ERROR: VALIDATION: visit_date must be today or in the future

-- Rating out of range
SELECT public.submit_visitor_feedback(
  '{"visitor_visit_id":"00000000-0000-0000-0000-000000000000","overall_rating":10}'::jsonb,
  'val-fp'
);
-- EXPECTED: ERROR: VALIDATION: overall_rating must be between 1 and 5
```

---

## Frontend Integration

### Calling RPCs from the client

```typescript
import { supabase } from '@/integrations/supabase/client';

// Example: Submit a contact inquiry
const { data: id, error } = await supabase.rpc('submit_contact_inquiry', {
  p_payload: {
    full_name: 'Jane Doe',
    email: 'jane@example.com',
    phone: '+1234567890',
    message: 'I want to learn more about your services',
    service_interest: 'coworking',
    utm_source: 'google',
    utm_medium: 'cpc',
    utm_campaign: 'brand-2026'
  },
  p_client_fingerprint: getClientFingerprint() // optional
});

if (error) {
  if (error.message.includes('RATE_LIMIT_EXCEEDED')) {
    // Show "too many attempts" message
  } else if (error.message.includes('VALIDATION:')) {
    // Show validation error to user
  }
}
```

### Allowed Payload Fields per RPC

| RPC | Required Fields | Optional Fields |
|---|---|---|
| `submit_partnership_application` | `applicant_name`, `applicant_email`, `partnership_type` | `applicant_phone`, any non-privileged field |
| `submit_contact_inquiry` | `email` | `full_name`, `phone`, `company`, `message`, `service_interest`, `utm_source/medium/campaign` |
| `submit_survey_response` | `survey_id` | `answers`, `respondent_email` |
| `submit_recruitment_survey` | `email` | Any non-privileged field (stored as survey_data) |
| `submit_talent_application` | `email` | Any non-privileged field, `utm_source/medium/campaign` |
| `submit_business_formation_survey` | `email` | Any non-privileged field (stored as survey_data) |
| `submit_visitor_preregistration` | `first_name`, `last_name`, `email`, `company`, `visitor_type`, `visit_date`, `purpose_of_visit`, `host_email` | `phone`, `additional_notes` |
| `submit_visitor_feedback` | `visitor_visit_id` | `overall_rating`, `checkin_speed_rating`, `staff_helpfulness_rating`, `facility_rating`, `comments` |
| `submit_service_feedback` | `rating` (1-5) | `comments`, `service_type`, `workspace_id` |

### Error Codes

| Error Prefix | Meaning | Client Action |
|---|---|---|
| `RATE_LIMIT_EXCEEDED` | Too many submissions from this fingerprint | Show cooldown message, retry later |
| `VALIDATION:` | Missing or invalid input field | Show field-level error to user |

---

## Completion Checklist

- [x] All 9 anonymous forms have dedicated SECURITY DEFINER RPCs
- [x] No anon INSERT policies remain on intake tables
- [x] All RPCs set `search_path = pg_catalog, public`
- [x] Rate limiting implemented via `intake_rate_limits` table
- [x] Audit logging via `internal_ops_migration_audit`
- [x] Privileged field stripping in all RPCs
- [x] Input validation (email regex, required fields, enum checks, rating ranges)
- [x] Duplicate submission prevention (visitor_feedback)
- [x] Validator doc with Gate A-E test cases
