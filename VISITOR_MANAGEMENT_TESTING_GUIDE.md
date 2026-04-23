# Visitor Management System - Testing Guide

## Overview
The Visitor Management System handles check-ins for different types of visitors with smart routing based on their profile type (members, prospects, guests, etc.).

---

## 🎯 Testing Access Points

### 1. Public Kiosk (Self-Service Check-In)
- **URL**: `/kiosk` or `/kiosk?workspace=<WORKSPACE_UUID>`
- **Who**: Anyone can access (no login required)
- **Purpose**: Visitors check themselves in

### 2. Internal Reception Portal
- **URL**: `/internal/reception`
- **Who**: Staff with `trial` role or higher
- **Purpose**: Reception staff manage visitor check-ins manually

### 3. Admin/Management Views
- **URL**: `/super-admin/dashboard` or `/internal`
- **Who**: Admins and internal staff
- **Purpose**: View analytics, manage settings

---

## 🧪 Test Scenarios

### A. Public Kiosk Tests

#### Test 1: First-Time Visitor Check-In (Standard Flow)
1. Navigate to `/kiosk?workspace=<WORKSPACE_UUID>`
2. Fill out the form:
   - First Name: "John"
   - Last Name: "Doe"
   - Email: "john.doe@example.com"
   - Phone: "+1234567890"
   - Company: "Test Corp"
   - Select Visitor Type: "Business"
   - Purpose of Visit: "Meeting"
3. Click "Check In"
4. **Verify**:
   - Success message appears
   - No validation errors
   - Progress is saved in localStorage (check browser DevTools)

#### Test 2: Express Check-In (Returning Visitor)
1. Check in once as above
2. Return to `/kiosk`
3. Enter the **same email or phone**
4. Click "Express Check-In" button
5. **Verify**:
   - Auto-fills name, company, etc.
   - Skips to final step
   - Previous host name is suggested

#### Test 3: QR Code Check-In
1. Generate a QR code for a visitor (from reception portal)
2. Scan the QR code at kiosk
3. **Verify**:
   - Visitor details auto-populate
   - Check-in completes quickly

#### Test 4: Form Validation
1. Try submitting with empty fields
2. **Verify**: Validation errors appear for required fields
3. Try invalid email format
4. **Verify**: Email validation error
5. Test location validation (ensure location is selected)

#### Test 5: Progress Persistence (XSS Security Test)
1. Start filling the form
2. Refresh the page mid-way
3. **Verify**: Progress is restored
4. **Security Test**: Try injecting `<script>alert('XSS')</script>` in name field
5. **Verify**: Script does NOT execute (input should be sanitized)

---

### B. Reception Portal Tests

#### Test 6: Manual Check-In by Staff
1. Log in as reception staff
2. Navigate to `/internal/reception`
3. Click "New Visitor" or "Check In Visitor"
4. Fill out visitor details
5. **Verify**:
   - Visitor appears in active visitors list
   - Badge is generated
   - Host is notified (if configured)

#### Test 7: Check-Out Visitor
1. Find an active visitor in the list
2. Click "Check Out" button
3. **Verify**:
   - Visitor status changes to "checked out"
   - Visit duration is calculated
   - Visitor disappears from active list

#### Test 8: Visitor Types & Smart Routing
Test each visitor type to verify correct routing:
- **Member**: Should trigger "member_access" flow
- **Prospect**: Should trigger "prospect_visit" flow (sales team notified)
- **Guest**: Should trigger "standard_visitor" flow
- **Interview**: Check if linked to any booking
- **Delivery/Service Provider**: Standard flow

#### Test 9: Badge Generation
1. Check in a visitor
2. **Verify**:
   - Badge number is generated (format: `B-YYYYMMDD-XXXX`)
   - Badge can be printed (if printer configured)
   - Badge displays visitor photo (if uploaded)

---

### C. Security & Workspace Isolation Tests

#### Test 10: Workspace Isolation
1. Create visitors in Workspace A
2. Log in as user from Workspace B
3. **Verify**: Cannot see Workspace A's visitors
4. Try accessing `/kiosk?workspace=<WORKSPACE_A_UUID>` as Workspace B user
5. **Verify**: Can only check in to own workspace

#### Test 11: Role-Based Access Control
1. Log in as `trial` role user
2. **Verify**: Can access `/internal/reception`
3. Log out, create user without role
4. **Verify**: Cannot access reception portal (redirected)

#### Test 12: Authorization Bypass Test
1. Open browser DevTools → Console
2. Try: `localStorage.setItem('user-role', 'admin')`
3. Refresh page
4. **Verify**: Role change does NOT grant admin access (server-side validation)

---

### D. Integration & Edge Cases

#### Test 13: Duplicate Email/Phone Handling
1. Check in visitor with email `test@example.com`
2. Check in another visitor with **same email**
3. **Verify**:
   - System finds existing person profile
   - Creates new visit record (not duplicate profile)
   - Visit history is linked to same person

#### Test 14: Network Error Handling
1. Disconnect internet
2. Try checking in a visitor
3. **Verify**: Error message appears
4. Reconnect and retry
5. **Verify**: Check-in succeeds

#### Test 15: Concurrent Check-Ins
1. Open two kiosk tabs
2. Check in different visitors simultaneously
3. **Verify**: Both check-ins succeed without conflicts

#### Test 16: Long Session Test
1. Start check-in process
2. Leave browser idle for 30+ minutes
3. Complete check-in
4. **Verify**: Session doesn't expire (or handles gracefully)

---

## 📊 Data to Verify

### In Reception Dashboard
- [ ] Today's visitor count
- [ ] Active visitors count
- [ ] Average visit duration
- [ ] Visitor breakdown by type

### In Database (via Supabase Dashboard)
- [ ] `reception_visitors` table: New rows created
- [ ] `unified_person_profiles` table: Profiles created/linked
- [ ] `visitor_integration_logs` table: Integration events logged
- [ ] `access_sessions` table: Session records created

---

## 🐛 Common Issues to Watch For

1. **Validation Errors**:
   - "Please select a valid location" → Check `locationId` is set
   - "Workspace not found" → Check workspace UUID is valid

2. **TypeScript Errors**:
   - Check browser console for TS errors
   - Report any `error TS2353` or similar

3. **RLS Policy Errors**:
   - "new row violates row-level security policy"
   - Check if user has proper workspace access

4. **Performance Issues**:
   - Slow check-ins (> 5 seconds)
   - UI freezing during form submission

---

## 📝 Test Report Template

```markdown
## Test Session: [Date]
**Tester**: [Name]
**Environment**: [Production/Staging]
**Workspace**: [UUID]

### Tests Passed ✅
- Test 1: First-time visitor check-in
- Test 2: Express check-in
- ...

### Tests Failed ❌
- Test X: [Description]
  - **Expected**: [What should happen]
  - **Actual**: [What happened]
  - **Steps to Reproduce**: 
    1. ...
  - **Screenshots**: [Attach if available]

### Bugs Found 🐛
1. **Issue**: [Brief description]
   - **Severity**: Critical/High/Medium/Low
   - **Steps to Reproduce**: ...
   - **Browser**: Chrome/Firefox/Safari
   - **Device**: Desktop/Mobile

### Suggestions 💡
- [Any UX/feature suggestions]
```

---

## 🔧 Testing Tools

### Browser DevTools
- **Console**: Check for errors
- **Network Tab**: Monitor API calls
- **Application → Local Storage**: Check `kiosk_progress` entry

### Supabase Dashboard
- **Table Editor**: View visitor records
- **Logs**: Check for RLS policy violations
- **Authentication**: Verify user sessions

---

## ✅ Final Checklist

- [ ] All public kiosk flows tested
- [ ] All reception portal features tested
- [ ] Security tests completed
- [ ] Edge cases tested
- [ ] Mobile responsive testing done
- [ ] Different browsers tested (Chrome, Firefox, Safari)
- [ ] Test report submitted

---

## 🆘 Need Help?

If you encounter issues:
1. Check browser console for errors
2. Check Supabase logs for backend errors
3. Verify workspace UUID is correct
4. Contact the development team with screenshots and error logs
