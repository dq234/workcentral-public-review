import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Gift, 
  Share2, 
  Copy, 
  Users, 
  DollarSign, 
  TrendingUp,
  MessageCircle,
  Mail,
  Link as LinkIcon,
  CheckCircle,
  Clock,
  Award,
  Sparkles
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';

interface ReferralStats {
  totalReferrals: number;
  pendingReferrals: number;
  completedReferrals: number;
  totalEarnings: number;
  referralCode: string;
}

interface Referral {
  id: string;
  referredEmail: string;
  status: 'pending' | 'completed' | 'expired';
  reward: number;
  createdAt: string;
  completedAt?: string;
}

const REWARD_TIERS = [
  { referrals: 5, reward: 'Bronze', bonus: '₦5,000 credit' },
  { referrals: 10, reward: 'Silver', bonus: '₦15,000 credit + Free meeting room' },
  { referrals: 25, reward: 'Gold', bonus: '₦50,000 credit + 1 month free virtual office' },
  { referrals: 50, reward: 'Platinum', bonus: '₦150,000 credit + VIP perks' },
];

export const ReferralDashboard: React.FC = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<ReferralStats>({
    totalReferrals: 0,
    pendingReferrals: 0,
    completedReferrals: 0,
    totalEarnings: 0,
    referralCode: '',
  });
  const [referrals, setReferrals] = useState<Referral[]>([]);
  const [loading, setLoading] = useState(true);
  const [inviteEmail, setInviteEmail] = useState('');

  const referralLink = `${window.location.origin}/signup?ref=${stats.referralCode}`;

  useEffect(() => {
    if (user) {
      fetchReferralData();
    }
  }, [user]);

  const fetchReferralData = async () => {
    try {
      setLoading(true);

      // Try to get referral stats from edge function
      const { data, error } = await supabase.functions.invoke('referral-system', {
        body: { action: 'stats' },
      });

      if (!error && data) {
        setStats({
          totalReferrals: data.totalReferrals || 0,
          pendingReferrals: data.pendingReferrals || 0,
          completedReferrals: data.completedReferrals || 0,
          totalEarnings: data.totalEarnings || 0,
          referralCode: data.referralCode || generateReferralCode(),
        });
        setReferrals(data.referrals || []);
      } else {
        // Generate a referral code if none exists
        const code = generateReferralCode();
        setStats(prev => ({ ...prev, referralCode: code }));
      }
    } catch (error) {
      console.error('Error fetching referral data:', error);
      // Set default referral code
      setStats(prev => ({ ...prev, referralCode: generateReferralCode() }));
    } finally {
      setLoading(false);
    }
  };

  const generateReferralCode = (): string => {
    const userPrefix = user?.email?.substring(0, 3).toUpperCase() || 'WC';
    const randomPart = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `${userPrefix}${randomPart}`;
  };

  const copyToClipboard = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(`${label} copied to clipboard!`);
    } catch {
      toast.error('Failed to copy');
    }
  };

  const shareViaWhatsApp = () => {
    const message = `Join WorkCentral using my referral link and get a special discount! 🎁\n\n${referralLink}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, '_blank');
  };

  const shareViaEmail = () => {
    const subject = "You're Invited to WorkCentral!";
    const body = `Hi!\n\nI've been using WorkCentral for my business needs and I thought you might find it useful too!\n\nSign up using my referral link and we both get rewards:\n${referralLink}\n\nBest regards`;
    window.open(`mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`);
  };

  const sendEmailInvite = async () => {
    if (!inviteEmail) {
      toast.error('Please enter an email address');
      return;
    }

    try {
      const { error } = await supabase.functions.invoke('referral-system', {
        body: {
          action: 'invite',
          email: inviteEmail,
          referralCode: stats.referralCode,
        },
      });

      if (error) throw error;
      
      toast.success(`Invitation sent to ${inviteEmail}!`);
      setInviteEmail('');
    } catch (error) {
      console.error('Error sending invite:', error);
      toast.error('Failed to send invitation. Please try again.');
    }
  };

  const getCurrentTier = () => {
    for (let i = REWARD_TIERS.length - 1; i >= 0; i--) {
      if (stats.completedReferrals >= REWARD_TIERS[i].referrals) {
        return REWARD_TIERS[i];
      }
    }
    return null;
  };

  const getNextTier = () => {
    for (const tier of REWARD_TIERS) {
      if (stats.completedReferrals < tier.referrals) {
        return tier;
      }
    }
    return REWARD_TIERS[REWARD_TIERS.length - 1];
  };

  const currentTier = getCurrentTier();
  const nextTier = getNextTier();
  const progressToNextTier = nextTier 
    ? (stats.completedReferrals / nextTier.referrals) * 100 
    : 100;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-3">
              <Gift className="h-8 w-8 text-primary" />
              Referral Program
            </h1>
            <p className="text-muted-foreground mt-1">
              Invite friends and earn rewards together
            </p>
          </div>
          {currentTier && (
            <Badge className="text-lg px-4 py-2 bg-gradient-to-r from-primary to-primary/80">
              <Award className="h-5 w-5 mr-2" />
              {currentTier.reward} Member
            </Badge>
          )}
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-primary/10 rounded-xl">
                  <Users className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Referrals</p>
                  <p className="text-2xl font-bold">{stats.totalReferrals}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-yellow-500/10 rounded-xl">
                  <Clock className="h-6 w-6 text-yellow-500" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Pending</p>
                  <p className="text-2xl font-bold">{stats.pendingReferrals}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-green-500/10 rounded-xl">
                  <CheckCircle className="h-6 w-6 text-green-500" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Completed</p>
                  <p className="text-2xl font-bold">{stats.completedReferrals}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-primary/10 rounded-xl">
                  <DollarSign className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Earned</p>
                  <p className="text-2xl font-bold">₦{stats.totalEarnings.toLocaleString()}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Sharing */}
          <div className="lg:col-span-2 space-y-6">
            {/* Referral Link Card */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Share2 className="h-5 w-5" />
                  Your Referral Link
                </CardTitle>
                <CardDescription>
                  Share this link with friends to earn rewards
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Referral Code */}
                <div className="flex items-center gap-2">
                  <div className="flex-1 bg-muted p-3 rounded-lg font-mono text-lg">
                    {stats.referralCode}
                  </div>
                  <Button
                    variant="outline"
                    onClick={() => copyToClipboard(stats.referralCode, 'Referral code')}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>

                {/* Full Link */}
                <div className="flex items-center gap-2">
                  <div className="flex-1 bg-muted p-3 rounded-lg text-sm truncate">
                    {referralLink}
                  </div>
                  <Button
                    variant="outline"
                    onClick={() => copyToClipboard(referralLink, 'Referral link')}
                  >
                    <LinkIcon className="h-4 w-4" />
                  </Button>
                </div>

                {/* Share Buttons */}
                <div className="flex flex-wrap gap-3 pt-2">
                  <Button onClick={shareViaWhatsApp} className="bg-[#25D366] hover:bg-[#20BD5A]">
                    <MessageCircle className="h-4 w-4 mr-2" />
                    Share on WhatsApp
                  </Button>
                  <Button variant="outline" onClick={shareViaEmail}>
                    <Mail className="h-4 w-4 mr-2" />
                    Share via Email
                  </Button>
                </div>

                {/* Direct Email Invite */}
                <div className="pt-4 border-t">
                  <p className="text-sm text-muted-foreground mb-3">Or send a direct invitation:</p>
                  <div className="flex gap-2">
                    <Input
                      type="email"
                      placeholder="friend@email.com"
                      value={inviteEmail}
                      onChange={(e) => setInviteEmail(e.target.value)}
                    />
                    <Button onClick={sendEmailInvite}>
                      Send Invite
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Referral History */}
            <Card>
              <CardHeader>
                <CardTitle>Referral History</CardTitle>
              </CardHeader>
              <CardContent>
                {referrals.length > 0 ? (
                  <div className="space-y-3">
                    {referrals.map((referral) => (
                      <div
                        key={referral.id}
                        className="flex items-center justify-between p-4 border rounded-lg"
                      >
                        <div>
                          <p className="font-medium">{referral.referredEmail}</p>
                          <p className="text-sm text-muted-foreground">
                            {new Date(referral.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <Badge
                            variant={
                              referral.status === 'completed'
                                ? 'default'
                                : referral.status === 'pending'
                                ? 'secondary'
                                : 'destructive'
                            }
                          >
                            {referral.status}
                          </Badge>
                          {referral.status === 'completed' && (
                            <span className="text-green-600 font-medium">
                              +₦{referral.reward.toLocaleString()}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No referrals yet. Start sharing your link!</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Rewards */}
          <div className="space-y-6">
            {/* Progress to Next Tier */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Your Progress
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span>{stats.completedReferrals} referrals</span>
                    <span>{nextTier?.referrals || 'Max'} to {nextTier?.reward || 'reach'}</span>
                  </div>
                  <Progress value={progressToNextTier} className="h-3" />
                </div>
                {nextTier && stats.completedReferrals < nextTier.referrals && (
                  <p className="text-sm text-muted-foreground">
                    <Sparkles className="h-4 w-4 inline mr-1" />
                    {nextTier.referrals - stats.completedReferrals} more referrals to unlock {nextTier.reward}!
                  </p>
                )}
              </CardContent>
            </Card>

            {/* Reward Tiers */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="h-5 w-5" />
                  Reward Tiers
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {REWARD_TIERS.map((tier) => {
                  const isUnlocked = stats.completedReferrals >= tier.referrals;
                  const isCurrent = currentTier?.reward === tier.reward;
                  
                  return (
                    <div
                      key={tier.reward}
                      className={`p-4 rounded-lg border-2 transition-all ${
                        isCurrent
                          ? 'border-primary bg-primary/5'
                          : isUnlocked
                          ? 'border-green-500/50 bg-green-500/5'
                          : 'border-border opacity-60'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-semibold">{tier.reward}</span>
                        <Badge variant={isUnlocked ? 'default' : 'outline'}>
                          {tier.referrals} referrals
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">{tier.bonus}</p>
                      {isUnlocked && (
                        <CheckCircle className="h-5 w-5 text-green-500 mt-2" />
                      )}
                    </div>
                  );
                })}
              </CardContent>
            </Card>

            {/* How It Works */}
            <Card>
              <CardHeader>
                <CardTitle>How It Works</CardTitle>
              </CardHeader>
              <CardContent>
                <ol className="space-y-3 text-sm">
                  <li className="flex gap-3">
                    <span className="flex-shrink-0 w-6 h-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-xs">1</span>
                    <span>Share your unique referral link</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="flex-shrink-0 w-6 h-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-xs">2</span>
                    <span>Friend signs up and makes a purchase</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="flex-shrink-0 w-6 h-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-xs">3</span>
                    <span>You both receive ₦5,000 credit!</span>
                  </li>
                </ol>
              </CardContent>
            </Card>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default ReferralDashboard;
