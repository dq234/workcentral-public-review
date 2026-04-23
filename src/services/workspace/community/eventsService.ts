/**
 * @deprecated This file is deprecated. Use communityEventsService.ts instead.
 * This wrapper exists for backward compatibility only.
 * 
 * Import the real service:
 * import { communityEventsService } from '@/services/workspace/community/communityEventsService';
 */

import { communityEventsService, CommunityEvent, CommunityEventRegistration } from './communityEventsService';

// Re-export types for backward compatibility
export type { CommunityEvent as CoworkingEvent };
export type { CommunityEventRegistration as EventRegistration };

/**
 * @deprecated Use communityEventsService directly instead
 */
class EventsService {
  /**
   * @deprecated Use communityEventsService.getUpcomingEvents() instead
   */
  async getUpcomingEvents(workspaceId?: string): Promise<CommunityEvent[]> {
    console.warn('[DEPRECATED] eventsService.getUpcomingEvents() is deprecated. Use communityEventsService.getUpcomingEvents()');
    return communityEventsService.getUpcomingEvents({ workspaceId });
  }

  /**
   * @deprecated Use communityEventsService.getUserRegistrations() instead
   */
  async getUserRegistrations(userId: string): Promise<(CommunityEventRegistration & { event: CommunityEvent })[]> {
    console.warn('[DEPRECATED] eventsService.getUserRegistrations() is deprecated. Use communityEventsService.getUserRegistrations()');
    return communityEventsService.getUserRegistrations(userId);
  }

  /**
   * @deprecated Use communityEventsService.registerForEvent() instead
   */
  async registerForEvent(eventId: string, userId: string, workspaceId?: string): Promise<CommunityEventRegistration> {
    console.warn('[DEPRECATED] eventsService.registerForEvent() is deprecated. Use communityEventsService.registerForEvent()');
    return communityEventsService.registerForEvent(eventId, userId, workspaceId);
  }

  /**
   * @deprecated Use communityEventsService.cancelRegistration() instead
   */
  async cancelEventRegistration(eventId: string, userId: string): Promise<void> {
    console.warn('[DEPRECATED] eventsService.cancelEventRegistration() is deprecated. Use communityEventsService.cancelRegistration()');
    return communityEventsService.cancelRegistration(eventId, userId);
  }
}

/**
 * @deprecated Use communityEventsService instead
 */
export const eventsService = new EventsService();
