/**
 * Workcentral Prompt Spine — Single Source of Truth for all governed copy.
 * Every user-facing string that's high-churn, trust-critical, or gate-related
 * MUST be sourced from this file.
 */

export const workcentralPromptSpine = {
  serviceSSOT: {
    bookingConfirmed: "Your booking has been confirmed. You'll receive a confirmation email shortly.",
    bookingCancelled: "Your booking has been cancelled successfully.",
    paymentReceived: "Payment received. Your invoice is ready.",
    masterServiceDiscovery: "Explore our full range of workspace solutions — from meeting rooms to virtual offices to business setup services.",
    serviceVisibility: "All available services are shown based on your plan and location. Upgrade to unlock premium options.",
  },

  featureDisclosure: {
    progressiveRollout: {
      title: "This capability is being rolled out",
      bodyA: "We're building this feature with the same care we put into everything at Workcentral. It will be available soon as part of your plan.",
      bodyB: "This module is actively being developed. Request early access to be among the first to use it.",
    },
    earlyAccess: {
      title: "Early Access Available",
      body: "This feature is available for early access. Contact our team to activate it for your organization.",
    },
    enhancementNotice: {
      title: "Enhancement in Progress",
      body: "We're actively enhancing this capability. Your current workflow is unaffected — improvements will be applied automatically.",
    },
    formatPending: {
      title: "Format Support Expanding",
      body: "Additional export formats are being validated for accuracy. CSV is fully supported today.",
    },
    securityRollout: {
      title: "Security Enhancement",
      body: "This security feature is being hardened for enterprise readiness. Your account remains protected by our existing security infrastructure.",
    },
    analyticsRollout: {
      title: "Analytics Enhancement",
      body: "We're building comprehensive analytics powered by your real data. Insights will appear here automatically as they become available.",
    },
    mobileRollout: {
      title: "Mobile Experience",
      body: "The mobile companion experience is being optimized. Access all features through the web app today.",
    },
  },

  portalEntitlements: {
    exploreMore: "Explore more capabilities available on your plan.",
    noAccess: "This feature is not included in your current plan.",
    contactAdmin: "Contact your company administrator to request access.",
    currentPlanIncludes: "Your current plan includes: {features}. Explore what's available to maximize your workspace.",
    lockedUpgrade: "This capability requires an upgraded plan. Unlock {features} and more by upgrading today.",
  },

  emptyStates: {
    bookings: {
      title: "No bookings yet",
      body: "Your bookings sync in real-time across all devices. Book a meeting room, training room, private office, or coworking space to get started.",
      trust: "All bookings are confirmed instantly and synced in real-time.",
    },
    past: {
      title: "No past bookings",
      body: "Your booking history will appear here once you complete your first reservation.",
    },
    generic: {
      title: "Nothing here yet",
      body: "Content will appear here as your organization grows.",
    },
    activity: {
      title: "Activity Log",
      body: "Your complete activity history is available. Recent actions are shown on your dashboard.",
    },
  },

  success: {
    saved: "Changes saved successfully.",
    created: "Created successfully.",
    deleted: "Deleted successfully.",
    updated: "Updated successfully.",
    exported: "Export completed successfully.",
    copied: "Copied to clipboard.",
  },

  errors: {
    actionFailed: "Failed to {action}. Please try again.",
    unexpected: "Something went wrong. Please try again or contact support.",
    loadFailed: "Failed to load {resource}. Please refresh the page.",
    saveFailed: "Failed to save changes. Please try again.",
    validationRequired: "Please fill in all required fields.",
    networkError: "Connection issue. Please check your network and try again.",
    permissionDenied: "You don't have permission to perform this action.",
  },

  upgrade: {
    planLimitReached: "You've reached the limit of your current plan.",
    unlockMoreCapabilities: "Upgrade now to activate: {features}",
    currentPlan: "Current plan: {plan}",
    upgradePrompt: "Unlock powerful features to grow your business. Upgrade your plan to access {features}.",
  },

  adminImpact: {
    liveOrgDataWarning: "You're viewing live organizational data. Changes here affect your entire team in real-time.",
    destructiveAction: "This action cannot be undone. Please confirm you want to proceed.",
  },

  staffOps: {
    editComingSoon: "Staff profile editing is being rolled out. Contact your administrator for changes.",
    deactivateComingSoon: "Staff deactivation workflows are being finalized. Contact HR for immediate needs.",
  },

  systemTrust: {
    realtime: "All data syncs in real-time across your organization.",
    security: "Enterprise-grade encryption protects your data at rest and in transit.",
    uptime: "99.9% uptime guarantee backed by our SLA.",
    ai: "Insights enhanced by intelligent automation — designed to augment your decisions, not replace them.",
  },

  productionSignals: {
    liveMode: "Production",
    monitoring: "Systems monitored 24/7",
    enterpriseControls: "Enterprise-grade security active",
  },

  crossSell: {
    exploreGrowthTools: "Explore additional tools designed to support your growth.",
  },

  marketingCrossSell: {
    bookSpace: "Need a workspace? Explore our meeting rooms, offices, and coworking spaces.",
    virtualOffice: "Go professional with a virtual office address — plans start affordable.",
    businessSetup: "Setting up a business in Nigeria? We handle CAC registration, tax, and compliance.",
  },

  moduleDisclosure: {
    crm: {
      analytics: "CRM Analytics",
      reports: "CRM Reports",
    },
    supplyChain: "Supply Chain Management",
    socialListening: "Competitor Monitoring",
    ecommerceAnalytics: "E-commerce Analytics",
    financialReports: "Financial Reports",
    predictiveBudgeting: "Predictive Budgeting",
    templateAnalytics: "Template Analytics",
    calendarView: "Content Calendar",
    socialAnalytics: "Social Media Analytics",
    socialMarketing: "Social Media Marketing",
    documentEditor: "Document Editor",
    aiAssistant: "AI Workspace Assistant",
    recruitmentJobs: "Job Management",
  },

  common: {
    success: {
      saved: "Changes saved successfully.",
      processed: "Request processed successfully.",
    },
    error: {
      actionFailed: "Failed to {action}. Please try again.",
      tryAgain: "Something went wrong. Please try again or contact support.",
    },
    upgrade: {
      unlockAdvanced: "Unlock advanced capabilities to accelerate your growth.",
    },
    plan: {
      limitReached: "You've reached the limit of your current plan. Upgrade to continue.",
    },
  },
} as const;

export type PromptSpineKey = string;
