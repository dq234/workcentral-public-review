/**
 * Role Prompt Matrix — SSOT for role-aware, module-aware, state-aware prompts.
 * All prompt strings that are generic/shared MUST reference the Prompt Spine via copy() at resolve time.
 * Only role/module/state-specific copy lives here.
 */

export type PromptTone = 'neutral' | 'trust' | 'governance' | 'upsell' | 'warning';

export interface PromptCta {
  label: string;
  href: string;
  kind?: 'primary' | 'secondary';
}

export interface PromptSpec {
  title?: string;
  body: string;
  tone?: PromptTone;
  ctas?: PromptCta[];
  badges?: string[];
}

// --------------- UX Roles ---------------
export const UX_ROLES = [
  'client_user',
  'client_admin',
  'prospect_user',
  'internal_ops',
  'finance_team',
  'support_team',
  'sales_team',
  'super_admin',
  'security_view',
] as const;
export type UxRole = (typeof UX_ROLES)[number];

// --------------- States ---------------
export const PROMPT_STATES = [
  'empty',
  'live',
  'locked',
  'trial',
  'limit_reached',
  'success',
  'error',
  'pending',
  'impersonation',
  'maintenance',
] as const;
export type PromptState = (typeof PROMPT_STATES)[number];

// --------------- Modules ---------------
export const PROMPT_MODULES = [
  'system',
  'dashboard',
  'bookings',
  'billing',
  'reports',
  'admin_users',
  'tickets',
  'ai_widgets',
] as const;
export type PromptModule = (typeof PROMPT_MODULES)[number];

// --------------- Matrix ---------------
// Partial — only entries that differ from fallback need to exist.
// The resolver walks: (role,module,state) → (role,module,'live') → (role,'system',state) → ('client_user','system',state) → spine generic

type MatrixEntry = Partial<Record<PromptState, PromptSpec>>;
type ModuleMap = Partial<Record<PromptModule, MatrixEntry>>;
type RoleMatrix = Partial<Record<UxRole, ModuleMap>>;

export const rolePromptMatrix: RoleMatrix = {
  // ── System-wide overrides ──
  client_user: {
    system: {
      impersonation: {
        title: 'Impersonation Active',
        body: 'You are viewing this account on behalf of the user. Actions taken will be attributed to the original user.',
        tone: 'warning',
        badges: ['IMPERSONATION'],
      },
      maintenance: {
        title: 'Scheduled Maintenance',
        body: 'We are performing scheduled maintenance to improve your experience. Some features may be temporarily unavailable.',
        tone: 'neutral',
        badges: ['MAINTENANCE'],
      },
      live: {
        body: 'spine:productionSignals.monitoring',
        tone: 'trust',
        badges: ['LIVE'],
      },
    },
    dashboard: {
      empty: {
        title: 'Welcome to WorkCentral',
        body: 'Your dashboard will come alive as you book spaces, manage services, and grow your business with us.',
        tone: 'trust',
        ctas: [
          { label: 'Book a Space', href: '/book', kind: 'primary' },
          { label: 'Explore Services', href: '/services', kind: 'secondary' },
        ],
      },
      live: {
        body: 'spine:systemTrust.realtime',
        tone: 'trust',
      },
    },
    bookings: {
      empty: {
        title: 'spine:emptyStates.bookings.title',
        body: 'spine:emptyStates.bookings.body',
        tone: 'trust',
        ctas: [
          { label: 'Book a Meeting Room', href: '/book?service=meeting-rooms', kind: 'primary' },
          { label: 'Browse All Spaces', href: '/book', kind: 'secondary' },
        ],
        badges: [],
      },
      live: {
        body: 'spine:emptyStates.bookings.trust',
        tone: 'trust',
      },
      error: {
        title: 'Unable to Load Bookings',
        body: 'spine:errors.loadFailed',
        tone: 'neutral',
      },
    },
    billing: {
      trial: {
        title: 'You\'re on a Free Trial',
        body: 'Explore WorkCentral\'s full capabilities. Upgrade anytime to unlock premium features for your business.',
        tone: 'upsell',
        ctas: [
          { label: 'View Plans', href: '/app/subscription', kind: 'primary' },
        ],
        badges: ['TRIAL'],
      },
      locked: {
        title: 'spine:upgrade.planLimitReached',
        body: 'spine:upgrade.upgradePrompt',
        tone: 'upsell',
        ctas: [
          { label: 'Upgrade Now', href: '/app/subscription', kind: 'primary' },
        ],
        badges: ['LOCKED'],
      },
      limit_reached: {
        title: 'spine:upgrade.planLimitReached',
        body: 'spine:upgrade.unlockMoreCapabilities',
        tone: 'upsell',
        ctas: [
          { label: 'Manage Plan', href: '/app/subscription', kind: 'primary' },
        ],
        badges: ['LIMIT'],
      },
      live: {
        body: 'Your billing is up to date.',
        tone: 'trust',
      },
    },
    reports: {
      empty: {
        title: 'No Reports Yet',
        body: 'Reports will be generated as your activity grows. Book spaces and use services to start building insights.',
        tone: 'neutral',
      },
      maintenance: {
        title: 'Reports Temporarily Unavailable',
        body: 'We\'re upgrading our reporting engine. Your data is safe and reports will return shortly.',
        tone: 'neutral',
        badges: ['MAINTENANCE'],
      },
      live: {
        body: 'Your reports are up to date and reflect real-time activity.',
        tone: 'trust',
      },
    },
    tickets: {
      pending: {
        body: 'Your support request has been received. Our team typically responds within 2 business hours.',
        tone: 'trust',
      },
      success: {
        body: 'spine:success.saved',
        tone: 'trust',
      },
      empty: {
        title: 'No Support Tickets',
        body: 'Need help? Our team is here for you. Create a ticket and we\'ll respond promptly.',
        tone: 'neutral',
        ctas: [
          { label: 'Create Ticket', href: '/app/support', kind: 'primary' },
        ],
      },
    },
    ai_widgets: {
      live: {
        body: 'Insights enhanced by intelligent automation.',
        tone: 'trust',
        badges: ['AI-POWERED'],
      },
      empty: {
        body: 'AI insights will appear here as your workspace activity grows.',
        tone: 'neutral',
      },
    },
  },

  // ── Client Admin overrides ──
  client_admin: {
    system: {
      impersonation: {
        title: 'Admin Impersonation Active',
        body: 'You are impersonating a user account. All actions are logged for audit compliance.',
        tone: 'warning',
        badges: ['IMPERSONATION', 'AUDIT'],
      },
    },
    admin_users: {
      pending: {
        body: 'User changes are being processed. Updates will reflect across the organization in real-time.',
        tone: 'governance',
      },
      success: {
        body: 'spine:success.updated',
        tone: 'trust',
      },
      error: {
        body: 'spine:errors.actionFailed',
        tone: 'warning',
      },
      live: {
        body: 'spine:adminImpact.liveOrgDataWarning',
        tone: 'governance',
        badges: ['LIVE DATA'],
      },
    },
    dashboard: {
      live: {
        body: 'spine:adminImpact.liveOrgDataWarning',
        tone: 'governance',
      },
    },
  },

  // ── Prospect (unauthenticated / trial) ──
  prospect_user: {
    system: {
      live: {
        body: 'spine:marketingCrossSell.bookSpace',
        tone: 'upsell',
        ctas: [
          { label: 'Get Started', href: '/auth', kind: 'primary' },
        ],
      },
    },
    dashboard: {
      empty: {
        title: 'Ready to Transform Your Workspace?',
        body: 'Join hundreds of businesses using WorkCentral to streamline operations, book premium spaces, and scale smarter.',
        tone: 'upsell',
        ctas: [
          { label: 'Start Free Trial', href: '/auth', kind: 'primary' },
          { label: 'View Plans', href: '/pricing', kind: 'secondary' },
        ],
      },
    },
  },

  // ── Internal Ops ──
  internal_ops: {
    system: {
      live: {
        body: 'spine:productionSignals.monitoring',
        tone: 'trust',
        badges: ['LIVE', 'INTERNAL'],
      },
    },
    dashboard: {
      live: {
        body: 'Hub operations are running in real-time. All changes are immediately reflected across the platform.',
        tone: 'governance',
      },
    },
    admin_users: {
      live: {
        body: 'spine:adminImpact.liveOrgDataWarning',
        tone: 'governance',
        badges: ['LIVE DATA'],
      },
    },
  },

  // ── Super Admin ──
  super_admin: {
    system: {
      impersonation: {
        title: 'Super Admin Impersonation',
        body: 'You are impersonating a tenant account. All actions are audit-logged. Changes here affect live operations.',
        tone: 'warning',
        badges: ['IMPERSONATION', 'SUPER_ADMIN', 'AUDIT'],
      },
      live: {
        body: 'spine:productionSignals.enterpriseControls',
        tone: 'governance',
        badges: ['LIVE', 'SUPER_ADMIN'],
      },
    },
    admin_users: {
      live: {
        body: 'spine:adminImpact.liveOrgDataWarning',
        tone: 'governance',
        badges: ['LIVE DATA'],
      },
      pending: {
        body: 'spine:adminImpact.destructiveAction',
        tone: 'warning',
      },
    },
    billing: {
      live: {
        body: 'You have full billing access across all tenants. Changes here directly impact live subscriptions.',
        tone: 'governance',
        badges: ['LIVE', 'SUPER_ADMIN'],
      },
    },
  },

  // ── Finance Team ──
  finance_team: {
    billing: {
      live: {
        body: 'You are viewing live financial data. All modifications are audit-logged.',
        tone: 'governance',
        badges: ['FINANCE', 'LIVE DATA'],
      },
    },
    reports: {
      live: {
        body: 'Financial reports reflect real-time transaction data.',
        tone: 'trust',
      },
    },
  },

  // ── Support Team ──
  support_team: {
    tickets: {
      live: {
        body: 'Active support queue. Responses are tracked against SLA targets.',
        tone: 'trust',
        badges: ['SUPPORT', 'SLA'],
      },
      pending: {
        body: 'Ticket is awaiting customer response or internal escalation.',
        tone: 'neutral',
      },
    },
  },

  // ── Sales Team ──
  sales_team: {
    dashboard: {
      live: {
        body: 'Your pipeline is live. Lead updates sync in real-time across the team.',
        tone: 'trust',
      },
    },
  },
};
