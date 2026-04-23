# 📦 WorkCentral QR Code Deployment Guide

## Executive Summary

This guide provides a complete deployment strategy for the Universal QR Code Feedback System across all 4 WorkCentral hubs. The smart system reduces QR code management from 96 codes to just **6-24 codes** while maintaining full coverage of all services, client types, and feedback stages.

---

## 🎯 QR Code Strategy Overview

### Three Deployment Tiers

**Tier 1: Service-Specific QR Codes (6 codes) - RECOMMENDED**
- Best for: Physical placement at service areas
- Coverage: All locations, all client types, all stages
- Print once, deploy everywhere

**Tier 2: Stage-Specific QR Codes (4 codes)**
- Best for: Email campaigns, SMS follow-ups
- Coverage: All services at specific journey stages

**Tier 3: Universal QR Code (1 code)**
- Best for: Reception desks, general feedback
- Coverage: Everything - location picker → service picker → feedback

---

## 📋 Complete QR Code List

### TIER 1: Service-Specific Codes (Print These First)

| # | QR Code Name | URL | Physical Placement | Client Types Covered |
|---|--------------|-----|-------------------|---------------------|
| 1 | **Coworking-Feedback** | `/feedback?service=workspace_booking&stage=post_service` | Hot desks, coworking areas, exit doors | All (Prospects, Clients, Members, Visitors) |
| 2 | **Meeting-Room-Feedback** | `/feedback?service=meeting_rooms&stage=post_service` | Inside meeting rooms (table tents, walls) | All |
| 3 | **Training-Feedback** | `/feedback?service=training_services&stage=post_service` | Training rooms, workshop areas | All |
| 4 | **Private-Office-Feedback** | `/feedback?service=private_office&stage=post_service` | Private offices, executive suites | Clients, Members |
| 5 | **Shared-Spaces-Feedback** | `/feedback?service=shared_spaces&stage=post_service` | Lounges, cafes, common areas | All |
| 6 | **Virtual-Office-Feedback** | `/feedback?service=virtual_office&stage=post_service` | Email signatures, digital channels | Clients, Members |

### TIER 2: Stage-Specific Codes (For Digital Campaigns)

| # | QR Code Name | URL | Use Case | Automation Triggered |
|---|--------------|-----|----------|---------------------|
| 7 | **Post-Booking-Feedback** | `/feedback?stage=post_booking` | Booking confirmation emails | Booking follow-up automation |
| 8 | **Post-Service-Feedback** | `/feedback?stage=post_service` | After service completion SMS | Service recovery (if low rating) |
| 9 | **Follow-Up-Feedback** | `/feedback?stage=follow_up` | 7-day follow-up campaigns | Retention automation |
| 10 | **Retention-Check** | `/feedback?stage=retention_check` | 30/60/90-day check-ins | Win-back automation |

### TIER 3: Universal Code (Simplest)

| # | QR Code Name | URL | Use Case | Coverage |
|---|--------------|-----|----------|----------|
| 11 | **Universal-Feedback** | `/feedback` | Reception desks, general signage | Everything - user selects location & service |

---

## 🗺️ Physical Deployment Map

### Per Location Setup (4 hubs × 6 service QR codes = 24 total placements)

#### Alaka Estate Hub
```
Reception Area:
  ☐ Universal-Feedback QR (A4 poster on wall)
  ☐ QR code table stand

Coworking Area:
  ☐ Coworking-Feedback QR (desk signs × 5)
  ☐ Exit door poster (A4)

Meeting Rooms (3 rooms):
  ☐ Meeting-Room-Feedback QR (table tents × 3)
  ☐ Wall poster inside each room

Training Room (The Start Up Room):
  ☐ Training-Feedback QR (A3 poster)
  ☐ Table tent on trainer's desk

Common Areas:
  ☐ Shared-Spaces-Feedback QR (lounge area)
  ☐ Cafe/break room poster
```

#### Ogunlana Hub
```
[Same setup as Alaka Estate - copy structure above]
```

#### Ilupeju Hub
```
[Same setup as Alaka Estate - copy structure above]
```

#### Port Harcourt Hub (Glass House)
```
[Same setup as Alaka Estate - copy structure above]
```

**Total Physical Materials Needed:**
- A4 Posters: 48 (12 per location × 4 locations)
- Table Tents: 60 (15 per location × 4 locations)
- Desk Signs: 20 (5 per location × 4 locations)

---

## 👥 Client Type Coverage Matrix

| Service QR Code | Prospect | Current Client | Member | Past Visitor |
|-----------------|----------|----------------|--------|--------------|
| Coworking | ✅ Tour feedback | ✅ Experience | ✅ Regular use | ✅ Win-back |
| Meeting Room | ✅ Trial feedback | ✅ Post-booking | ✅ Member rate | ✅ Re-engage |
| Training | ✅ Inquiry stage | ✅ Event feedback | ✅ Member event | ✅ Retarget |
| Private Office | ❌ N/A | ✅ Trial/booking | ✅ Long-term | ✅ Win-back |
| Shared Spaces | ✅ General visit | ✅ Experience | ✅ Daily use | ✅ Re-engage |
| Virtual Office | ❌ N/A | ✅ Active service | ✅ Package user | ✅ Renewal |

**How Location Picker Works:**
1. User scans QR code (e.g., "Meeting-Room-Feedback")
2. Form opens → **First question: "Which WorkCentral hub are you at?"**
3. User selects: Alaka Estate / Ogunlana / Ilupeju / Port Harcourt
4. System auto-detects if user is logged in:
   - **Logged in** → Persona = Member/Client (from profile)
   - **Anonymous** → Persona detected via questions
5. Feedback submitted with location + service + persona + stage

---

## 📊 Feedback Stage Automation Coverage

### Automatic Triggers by Rating

| Rating | Persona | Stage | Automation Action | Timeline |
|--------|---------|-------|-------------------|----------|
| ⭐ 1-2 | Any | Any | ⚠️ Low Rating Alert → Supervisor email + Service recovery | 5 mins |
| ⭐⭐⭐ 3 | Any | Any | 📧 Thank you email | 1 hour |
| ⭐⭐⭐⭐ 4-5 | Prospect | post_inquiry | 📞 Sales follow-up + Booking incentive | 2 hours |
| ⭐⭐⭐⭐ 4-5 | Client | post_service | 📧 Thank you + Testimonial request | 4 hours |
| ⭐⭐⭐⭐ 4-5 | Member | Any | 🎁 Referral bonus offer + VIP treatment | 1 day |
| ⭐⭐⭐⭐ 4-5 | Visitor | retention_check | 💰 Win-back offer (20% discount) | 2 hours |

**Note:** All automations work regardless of which QR code is scanned because location is captured dynamically!

---

## 🖨️ Printing Specifications

### Material Sizes & Formats

**A4 Wall Posters (21cm × 29.7cm)**
- Layout: QR code (centered, 10cm × 10cm) + Headline + Instructions
- Paper: 200gsm glossy cardstock
- Lamination: Recommended for durability
- Design: WorkCentral brand colors (navy blue + orange)

**Table Tents (A5 folded: 14.8cm × 10.5cm)**
- Layout: Two-sided
  - Front: QR code + "Scan for feedback"
  - Back: QR code + "How was your experience?"
- Material: 300gsm cardstock
- Finish: Matt or glossy

**Desk Signs (10cm × 10cm)**
- Acrylic stand with printed insert
- QR code size: 7cm × 7cm
- Text: "Rate your experience"

### Design Template Checklist
```
☐ WorkCentral logo (top left)
☐ QR code (centered, high contrast)
☐ Headline: "Share Your Feedback"
☐ Subtext: "Scan to rate your experience"
☐ Footer: "Takes 30 seconds • Works on any phone"
☐ Location name (small text, bottom)
```

---

## 📧 Digital Channel Deployment

### Email Signature QR Codes

**Staff Email Signatures (Per Location):**
```html
Location: Alaka Estate Hub
#5, Alhaji Tokan St, Surulere, Lagos
📞 +234 704 330 3377 | 📧 bookings@workcentral.ng

[Universal-Feedback QR Code - 3cm × 3cm]
"Share feedback about your visit"
```

### Automated Email Campaigns

| Email Type | QR Code to Include | Timing | Recipient |
|------------|-------------------|--------|-----------|
| Booking Confirmation | Post-Booking-Feedback | Immediately | All clients |
| Service Completion | Service-specific QR | 2 hours post-checkout | Clients, Members |
| 7-Day Follow-up | Follow-Up-Feedback | 7 days post-service | All clients |
| 30-Day Retention | Retention-Check | 30/60/90 days | Past clients |
| Monthly Newsletter | Universal-Feedback | Monthly | All subscribers |

### SMS Template
```
Hi {name}, thanks for visiting WorkCentral {location}! 
How was your experience? Share quick feedback: 
{shortURL} ⭐ Takes 30 seconds!
```

**Short URL Creation:**
- Use bit.ly or custom domain: `wc.ng/fb-{service}`
- Example: `wc.ng/fb-meeting` → `/feedback?service=meeting_rooms&stage=post_service`

---

## 🚀 Deployment Timeline

### Week 1: Preparation Phase
```
Day 1-2: Design & Print
  ☐ Finalize QR code designs
  ☐ Send to print vendor (48 posters + 60 table tents)
  ☐ Order acrylic desk stands (20 units)

Day 3-4: Staff Training
  ☐ Train reception staff on QR code system
  ☐ Educate on handling low-rating alerts
  ☐ Share feedback dashboard access

Day 5: Soft Launch at Alaka Estate
  ☐ Install all QR codes at Alaka hub
  ☐ Test scan functionality
  ☐ Monitor first 24 hours of feedback
```

### Week 2: Full Rollout
```
Day 1-2: Lagos Hubs
  ☐ Deploy at Ogunlana Hub
  ☐ Deploy at Ilupeju Hub
  ☐ Staff training sessions

Day 3: Port Harcourt Hub
  ☐ Ship materials to PH
  ☐ Deploy at Glass House
  ☐ Virtual training for PH staff

Day 4-5: Digital Integration
  ☐ Add QR codes to email signatures
  ☐ Set up automated email campaigns
  ☐ Configure SMS templates
```

### Week 3-4: Optimization
```
  ☐ Analyze first 100+ feedback submissions
  ☐ Adjust QR code placements based on scan data
  ☐ A/B test poster designs
  ☐ Refine automation rules
```

---

## 📈 Success Metrics & KPIs

### Target Metrics (Month 1)

| Metric | Target | How to Measure |
|--------|--------|----------------|
| QR Code Scans | 500+ | Analytics dashboard |
| Feedback Submission Rate | 25% (125 submissions) | Scans vs completions |
| Average Rating | 4.2+ / 5.0 | Feedback dashboard |
| Response Time (Low Ratings) | <4 hours | Automation logs |
| Location Attribution Accuracy | 95%+ | Check location_id field |

### Per-Location Breakdown

| Hub | Daily Scans Target | Weekly Feedback Target |
|-----|-------------------|------------------------|
| Alaka Estate | 15-20 | 25-30 |
| Ogunlana | 10-15 | 15-20 |
| Ilupeju | 10-15 | 15-20 |
| Port Harcourt | 5-10 | 10-15 |

---

## 🔧 Troubleshooting Guide

### Issue: QR Code Not Scanning

**Causes:**
- Low lighting / reflective surface
- QR code too small (<5cm)
- Camera focus issues

**Solutions:**
- Increase QR code size to minimum 7cm × 7cm
- Use matt finish (not glossy) for better scanning
- Add white border (2cm minimum) around QR code
- Test with multiple phone types before mass printing

### Issue: Location Not Being Captured

**Causes:**
- User skipping location selector
- Location not in database

**Solutions:**
- Make location selector mandatory (cannot skip)
- Verify all 4 hubs exist in `workspace_locations` table
- Check location IDs match exactly:
  - `alaka-estate-surulere`
  - `lagos-ogunlana`
  - `lagos-ilupeju`
  - `portharcourt-gra`

### Issue: Wrong Persona Detection

**Causes:**
- User not logged in (anonymous feedback)
- Profile incomplete

**Solutions:**
- Anonymous users → Persona detected via in-form questions
- Encourage login before feedback (offer incentive)
- Auto-populate contact info for logged-in users

---

## 📱 Marketing Campaign Integration

### Social Media Posts

**Instagram/Facebook Post Template:**
```
📢 We want to hear from you! 

Your feedback helps us serve you better at WorkCentral.

✨ Scan the QR code at any of our hubs:
📍 Alaka Estate, Surulere
📍 Ogunlana Drive, Surulere  
📍 Ilupeju
📍 Port Harcourt (Glass House)

⏱️ Takes just 30 seconds!
🎁 Monthly prize for best feedback: Free day pass!

#WorkCentral #CoworkingLagos #CustomerFeedback
```

### WhatsApp Broadcast Message
```
Hi {name}! 👋

Thanks for choosing WorkCentral. We'd love to hear about your recent visit to our {location} hub.

Your feedback takes 30 seconds and helps us improve:
{shortURL}

Best regards,
WorkCentral Team
```

---

## ✅ Pre-Launch Checklist

### Technical Setup
```
☐ All 4 locations exist in database with correct IDs
☐ Location selector component tested on mobile/desktop
☐ Feedback automation edge function deployed
☐ RESEND_API_KEY configured for email automation
☐ SMS gateway configured (if using SMS)
☐ Dashboard accessible to supervisors
```

### Physical Materials
```
☐ 48 A4 posters printed & laminated
☐ 60 table tents printed (300gsm cardstock)
☐ 20 acrylic desk stands ordered
☐ QR code stickers (backup, 100 units)
☐ Installation kit: tape, stands, frames
```

### Staff Training
```
☐ Reception staff trained (all 4 locations)
☐ Supervisors have dashboard access
☐ Response protocol document shared
☐ Low-rating alert email tested
☐ Staff know how to direct customers to QR codes
```

### Digital Integration
```
☐ Email signature templates updated (all staff)
☐ Automated email campaigns scheduled
☐ SMS templates configured
☐ Social media posts scheduled
☐ Website footer link added
```

---

## 🎯 Quick Start Action Plan

### This Week:
1. **Generate QR codes** → Go to `/internal/feedback-tools`
2. **Select "Generate All Services"** → Downloads 6 service-specific QR codes
3. **Send to print vendor** → A4 posters + table tents
4. **Train pilot team** → Alaka Estate staff first

### Next Week:
1. **Install at Alaka Hub** → Soft launch
2. **Monitor first 50 feedback** → Check location attribution
3. **Adjust placements** → Based on scan heatmap
4. **Roll out to other hubs** → Ogunlana, Ilupeju, PH

### Ongoing:
1. **Weekly review** → Feedback dashboard analytics
2. **Monthly optimization** → Adjust QR placements, update designs
3. **Quarterly refresh** → New campaigns, incentives

---

## 💡 Pro Tips

✅ **DO:**
- Place QR codes at eye level (1.5m height)
- Use high contrast (black QR on white background)
- Test every QR code before mass printing
- Add simple instructions: "Scan → Rate → Done"
- Incentivize feedback (monthly prize draw)

❌ **DON'T:**
- Print QR codes smaller than 5cm × 5cm
- Place on curved or reflective surfaces
- Use dark backgrounds (scanning fails)
- Forget to test on Android AND iOS
- Overcomplicate the ask (keep it simple!)

---

## 📞 Support Contacts

**Technical Issues:**
- System Admin: tech@workcentral.ng
- Dashboard Access: admin@workcentral.ng

**Printing Vendor:**
- [Add local print shop contact]

**Design Updates:**
- Marketing Team: marketing@workcentral.ng

---

**Document Version:** 2.0  
**Last Updated:** January 2025  
**Next Review:** March 2025  
**Document Owner:** Marketing Operations & Customer Experience Team
