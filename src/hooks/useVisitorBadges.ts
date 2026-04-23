import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { generateQRCode, generateBadgePDF, printBadge, downloadBadge, type BadgeData } from '@/utils/badgeGenerator';
import { logBadgeIssuance } from '@/utils/visitorIntegrationLogger';

export interface VisitorBadge {
  id: string;
  badge_number: string;
  badge_type: string;
  visitor_id?: string;
  is_active: boolean;
  valid_from?: string;
  valid_until?: string;
  access_areas?: string[];
  qr_data?: string;
  visitor?: {
    first_name: string;
    last_name: string;
    company: string;
    host_name?: string;
    workspace_id: string;
    purpose_of_visit?: string;
  };
  created_at?: string;
}

export function useVisitorBadges() {
  const [badges, setBadges] = useState<VisitorBadge[]>([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const fetchBadges = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('visitor_badges')
        .select(`
          *,
          visitor:reception_visitors (
            first_name,
            last_name,
            company,
            host_name,
            workspace_id,
            purpose_of_visit
          )
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setBadges(data || []);
    } catch (error) {
      console.error('Error fetching badges:', error);
      toast({
        title: 'Error',
        description: 'Failed to fetch badges',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const issueBadge = async (visitorId: string, badgeType: string = 'temporary', accessAreas: string[] = ['lobby']) => {
    try {
      // Generate badge number
      const badgeNumber = `VB-${Date.now().toString().slice(-6)}`;
      
      // Generate QR data for check-out
      const qrData = JSON.stringify({
        badge_id: badgeNumber,
        visitor_id: visitorId,
        type: 'checkout',
        issued_at: new Date().toISOString()
      });

      const validFrom = new Date().toISOString();
      const validUntil = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(); // 24 hours

      const { data, error } = await supabase
        .from('visitor_badges')
        .insert({
          visitor_id: visitorId,
          badge_number: badgeNumber,
          badge_type: badgeType,
          is_active: true,
          valid_from: validFrom,
          valid_until: validUntil,
          access_areas: accessAreas,
          qr_data: qrData
        } as any)
        .select(`
          *,
          visitor:reception_visitors (
            first_name,
            last_name,
            company,
            host_name,
            workspace_id,
            purpose_of_visit
          )
        `)
        .single();

      if (error) throw error;

      // Log badge issuance
      await logBadgeIssuance(visitorId, badgeNumber, true);

      setBadges(prev => [data, ...prev]);
      
      toast({
        title: 'Badge Issued',
        description: `Badge ${badgeNumber} issued successfully`,
      });

      return data;
    } catch (error) {
      console.error('Error issuing badge:', error);
      await logBadgeIssuance(visitorId, 'unknown', false);
      
      toast({
        title: 'Error',
        description: 'Failed to issue badge',
        variant: 'destructive'
      });
      throw error;
    }
  };

  const returnBadge = async (badgeId: string) => {
    try {
      const { error } = await supabase
        .from('visitor_badges')
        .update({
          is_active: false,
          valid_until: new Date().toISOString()
        })
        .eq('id', badgeId);

      if (error) throw error;

      setBadges(prev => prev.map(badge =>
        badge.id === badgeId 
          ? { ...badge, is_active: false, valid_until: new Date().toISOString() }
          : badge
      ));

      toast({
        title: 'Badge Returned',
        description: 'Badge returned successfully'
      });
    } catch (error) {
      console.error('Error returning badge:', error);
      toast({
        title: 'Error',
        description: 'Failed to return badge',
        variant: 'destructive'
      });
    }
  };

  const printBadgeForVisitor = async (badge: VisitorBadge) => {
    if (!badge.visitor) {
      toast({
        title: 'Error',
        description: 'Visitor information not available',
        variant: 'destructive'
      });
      return;
    }

    try {
      const badgeData: BadgeData = {
        visitorName: `${badge.visitor.first_name} ${badge.visitor.last_name}`,
        company: badge.visitor.company,
        hostName: badge.visitor.host_name,
        badgeNumber: badge.badge_number,
        validFrom: badge.valid_from || badge.created_at || new Date().toISOString(),
        validUntil: badge.valid_until,
        accessAreas: badge.access_areas,
        qrData: badge.qr_data || badge.badge_number,
        visitorId: badge.visitor_id,
        locationId: badge.visitor.workspace_id || '',
        purposeOfVisit: badge.visitor.purpose_of_visit || ''
      };

      await printBadge(badgeData);
      
      toast({
        title: 'Badge Sent to Printer',
        description: 'Badge is being printed'
      });
    } catch (error) {
      console.error('Error printing badge:', error);
      toast({
        title: 'Print Error',
        description: 'Failed to print badge',
        variant: 'destructive'
      });
    }
  };

  const downloadBadgeForVisitor = async (badge: VisitorBadge) => {
    if (!badge.visitor) {
      toast({
        title: 'Error',
        description: 'Visitor information not available',
        variant: 'destructive'
      });
      return;
    }

    try {
      const badgeData: BadgeData = {
        visitorName: `${badge.visitor.first_name} ${badge.visitor.last_name}`,
        company: badge.visitor.company,
        hostName: badge.visitor.host_name,
        badgeNumber: badge.badge_number,
        validFrom: badge.valid_from || badge.created_at || new Date().toISOString(),
        validUntil: badge.valid_until,
        accessAreas: badge.access_areas,
        qrData: badge.qr_data || badge.badge_number,
        visitorId: badge.visitor_id,
        locationId: badge.visitor.workspace_id || '',
        purposeOfVisit: badge.visitor.purpose_of_visit || ''
      };

      await downloadBadge(badgeData);
      
      toast({
        title: 'Badge Downloaded',
        description: 'Badge PDF saved to downloads'
      });
    } catch (error) {
      console.error('Error downloading badge:', error);
      toast({
        title: 'Download Error',
        description: 'Failed to download badge',
        variant: 'destructive'
      });
    }
  };

  return {
    badges,
    loading,
    fetchBadges,
    issueBadge,
    returnBadge,
    printBadgeForVisitor,
    downloadBadgeForVisitor
  };
}