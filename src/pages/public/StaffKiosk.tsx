// StaffKiosk.tsx — /kiosk/staff
// Minimal, purpose-built clock-in / clock-out kiosk for WorkCentral staff
// who don't have access to the /internal portal.
//
// Flow:
//   1. Enter phone or email
//   2. System resolves employee profile (auto-provisions on first use)
//   3. One large button: Clock In OR Clock Out (determined by current state)
//   4. Success screen with duration shown on clock-out

import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Clock,
  Phone,
  Mail,
  LogIn,
  LogOut,
  CheckCircle,
  AlertCircle,
  ArrowLeft,
  Loader2,
  MapPin,
  HelpCircle,
  UserCog,
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useKioskWorkspaceId } from '@/hooks/useKioskWorkspace';
import { useNavigate } from 'react-router-dom';
import { NetworkStatusIndicator } from '@/components/kiosk/NetworkStatusIndicator';

// ── Types ──────────────────────────────────────────────────────────────────────
type Screen = 'lookup' | 'confirm' | 'processing' | 'success' | 'error';
type Action  = 'clock_in' | 'clock_out';

interface StaffSession {
  employee_id: string;
  employee_name: string;
  currently_clocked_in: boolean;
  last_clock_in?: string;
}

interface ClockResult {
  action: Action;
  clock_in?: string;
  clock_out?: string;
  duration_minutes?: number;
}

// ── Helpers ───────────────────────────────────────────────────────────────────
const normalisePhone = (p: string) => p.replace(/[^0-9+]/g, '');
const formatDuration = (mins?: number) => {
  if (!mins) return '';
  const h = Math.floor(mins / 60);
  const m = Math.round(mins % 60);
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
};
const formatTime = (iso?: string) => {
  if (!iso) return '';
  return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

// ── Component ─────────────────────────────────────────────────────────────────
const StaffKiosk: React.FC = () => {
  const navigate    = useNavigate();
  const workspaceId = useKioskWorkspaceId();

  const [screen,       setScreen]     = useState<Screen>('lookup');
  const [method,       setMethod]     = useState<'phone' | 'email'>('phone');
  const [input,        setInput]      = useState('');
  const [inputError,   setInputError] = useState('');
  const [isLoading,    setIsLoading]  = useState(false);
  const [session,      setSession]    = useState<StaffSession | null>(null);
  const [result,       setResult]     = useState<ClockResult | null>(null);
  const [errorMsg,     setErrorMsg]   = useState('');
  const [currentTime,  setCurrentTime]= useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  // ── Step 1: Lookup employee by phone or email ─────────────────────────────
  const handleLookup = async () => {
    setInputError('');
    const val = input.trim();
    if (!val) { setInputError('Please enter your ' + (method === 'phone' ? 'phone number' : 'email')); return; }
    if (method === 'phone' && normalisePhone(val).length < 7) {
      setInputError('Enter a valid phone number'); return;
    }
    if (method === 'email' && !val.includes('@')) {
      setInputError('Enter a valid email address'); return;
    }

    setIsLoading(true);
    try {
      // Look up the employee and their current clock-in status
      const { data, error } = await supabase.rpc('kiosk_staff_lookup', {
        p_workspace_id: workspaceId,
        p_email:  method === 'email' ? val.toLowerCase() : null,
        p_phone:  method === 'phone' ? normalisePhone(val) : null,
      });

      if (error) throw error;

      if (!data || data.found === false) {
        // Not found — that's ok, auto-provision will happen on clock-in
        setSession({
          employee_id: '',
          employee_name: method === 'email'
            ? val.split('@')[0]
            : 'Staff member',
          currently_clocked_in: false,
        });
      } else {
        setSession({
          employee_id:           data.employee_id || '',
          employee_name:         data.employee_name || val,
          currently_clocked_in:  data.currently_clocked_in || false,
          last_clock_in:         data.last_clock_in || undefined,
        });
      }
      setScreen('confirm');
    } catch (e: any) {
      setErrorMsg(e.message || 'Lookup failed. Please try again.');
      setScreen('error');
    } finally {
      setIsLoading(false);
    }
  };

  // ── Step 2: Execute clock-in or clock-out ─────────────────────────────────
  const handleClock = async (action: Action) => {
    setScreen('processing');
    const val = input.trim();

    try {
      const fnName = action === 'clock_in' ? 'rpc_staff_clock_in' : 'rpc_staff_clock_out';
      const { data, error } = await supabase.rpc(fnName, {
        p_workspace_id: workspaceId || null,
        p_source: 'kiosk_staff',
      });

      if (error) throw error;

      const res = data as any;
      if (!res.ok) throw new Error(res.message || 'Clock action failed');

      setResult({
        action,
        clock_in:          res.clock_in,
        clock_out:         res.clock_out,
        duration_minutes:  res.duration_minutes,
      });
      setScreen('success');
    } catch (e: any) {
      setErrorMsg(e.message || 'Something went wrong. Please try again or see reception.');
      setScreen('error');
    }
  };

  const reset = () => {
    setScreen('lookup');
    setInput('');
    setInputError('');
    setSession(null);
    setResult(null);
    setErrorMsg('');
  };

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-purple-50 to-background flex flex-col">
      <Helmet>
        <title>Staff Clock-In — WorkCentral</title>
      </Helmet>

      {/* Header */}
      <header className="p-4 sm:p-6 border-b bg-background/80 backdrop-blur-sm">
        <div className="container mx-auto flex items-center justify-between max-w-lg">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('/kiosk')} className="min-h-[44px] min-w-[44px]">
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent">
                WorkCentral — Staff
              </h1>
              <p className="text-xs text-muted-foreground">Attendance clock-in / clock-out</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <NetworkStatusIndicator />
            <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <Clock className="h-4 w-4" />
              <span className="tabular-nums">{currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-sm">
          <AnimatePresence mode="wait">

            {/* ── Screen 1: Lookup ──────────────────────────────────────────── */}
            {screen === 'lookup' && (
              <motion.div key="lookup"
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
                className="space-y-6"
              >
                {/* Icon + heading */}
                <div className="text-center space-y-3">
                  <div className="w-20 h-20 mx-auto rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-xl">
                    <UserCog className="h-10 w-10 text-white" />
                  </div>
                  <h2 className="text-2xl font-bold text-foreground">Staff Check-In</h2>
                  <p className="text-muted-foreground text-sm">Enter your phone or email to clock in or out</p>
                </div>

                <Card>
                  <CardContent className="p-6 space-y-4">
                    {/* Method toggle */}
                    <div className="flex gap-2">
                      <Button
                        variant={method === 'phone' ? 'default' : 'outline'}
                        className="flex-1 min-h-[44px]"
                        onClick={() => { setMethod('phone'); setInput(''); setInputError(''); }}
                      >
                        <Phone className="h-4 w-4 mr-2" /> Phone
                      </Button>
                      <Button
                        variant={method === 'email' ? 'default' : 'outline'}
                        className="flex-1 min-h-[44px]"
                        onClick={() => { setMethod('email'); setInput(''); setInputError(''); }}
                      >
                        <Mail className="h-4 w-4 mr-2" /> Email
                      </Button>
                    </div>

                    {/* Input */}
                    <div className="space-y-1.5">
                      <Input
                        type={method === 'email' ? 'email' : 'tel'}
                        placeholder={method === 'email' ? 'your.email@workcentral.io' : '+234 800 000 0000'}
                        value={input}
                        onChange={e => { setInput(e.target.value); setInputError(''); }}
                        onKeyDown={e => e.key === 'Enter' && handleLookup()}
                        className="text-lg h-14 text-center tracking-wide"
                        autoFocus
                        autoComplete={method === 'email' ? 'email' : 'tel'}
                        inputMode={method === 'phone' ? 'tel' : 'email'}
                      />
                      {inputError && (
                        <p className="text-sm text-destructive text-center">{inputError}</p>
                      )}
                    </div>

                    {/* Submit */}
                    <Button
                      onClick={handleLookup}
                      disabled={isLoading || !input.trim()}
                      className="w-full h-14 text-base bg-gradient-to-r from-violet-500 to-purple-600 hover:from-violet-600 hover:to-purple-700"
                    >
                      {isLoading
                        ? <><Loader2 className="h-5 w-5 mr-2 animate-spin" /> Looking up…</>
                        : 'Continue →'
                      }
                    </Button>
                  </CardContent>
                </Card>

                <div className="text-center">
                  <Button variant="link" className="text-xs text-muted-foreground" onClick={() => navigate('/kiosk')}>
                    <HelpCircle className="h-3 w-3 mr-1" /> Not staff? Go back
                  </Button>
                </div>
              </motion.div>
            )}

            {/* ── Screen 2: Confirm + Clock button ─────────────────────────── */}
            {screen === 'confirm' && session && (
              <motion.div key="confirm"
                initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                {/* Profile card */}
                <Card className={`overflow-hidden border-2 ${
                  session.currently_clocked_in
                    ? 'border-amber-300 bg-amber-50/50'
                    : 'border-violet-200 bg-violet-50/30'
                }`}>
                  <CardContent className="p-6 space-y-4">
                    {/* Avatar + name */}
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-lg shrink-0">
                        <span className="text-2xl font-bold text-white">
                          {(session.employee_name || 'S').charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <p className="text-xl font-bold text-foreground">{session.employee_name}</p>
                        <div className={`flex items-center gap-1.5 mt-1 text-sm font-medium ${
                          session.currently_clocked_in ? 'text-amber-600' : 'text-emerald-600'
                        }`}>
                          <div className={`w-2 h-2 rounded-full ${
                            session.currently_clocked_in ? 'bg-amber-500 animate-pulse' : 'bg-emerald-500'
                          }`} />
                          {session.currently_clocked_in
                            ? `Clocked in since ${formatTime(session.last_clock_in)}`
                            : 'Not clocked in'}
                        </div>
                      </div>
                    </div>

                    {/* Big action button */}
                    {session.currently_clocked_in ? (
                      <Button
                        onClick={() => handleClock('clock_out')}
                        className="w-full h-16 text-lg font-bold bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 shadow-lg"
                      >
                        <LogOut className="h-6 w-6 mr-3" /> Clock Out
                      </Button>
                    ) : (
                      <Button
                        onClick={() => handleClock('clock_in')}
                        className="w-full h-16 text-lg font-bold bg-gradient-to-r from-violet-500 to-purple-600 hover:from-violet-600 hover:to-purple-700 shadow-lg"
                      >
                        <LogIn className="h-6 w-6 mr-3" /> Clock In
                      </Button>
                    )}
                  </CardContent>
                </Card>

                <Button variant="ghost" onClick={reset} className="w-full text-muted-foreground">
                  ← Use a different phone / email
                </Button>
              </motion.div>
            )}

            {/* ── Screen 3: Processing ─────────────────────────────────────── */}
            {screen === 'processing' && (
              <motion.div key="processing"
                initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
                className="text-center space-y-6 py-16"
              >
                <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-xl animate-pulse">
                  <Clock className="h-10 w-10 text-white" />
                </div>
                <div>
                  <p className="text-xl font-semibold text-foreground">Recording…</p>
                  <p className="text-sm text-muted-foreground mt-1">Just a moment</p>
                </div>
              </motion.div>
            )}

            {/* ── Screen 4: Success ────────────────────────────────────────── */}
            {screen === 'success' && result && (
              <motion.div key="success"
                initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
                className="space-y-6"
              >
                <Card className={`border-2 ${
                  result.action === 'clock_in'
                    ? 'border-emerald-300 bg-emerald-50/50'
                    : 'border-blue-300 bg-blue-50/50'
                }`}>
                  <CardContent className="p-8 text-center space-y-5">
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', stiffness: 200, damping: 15 }}
                      className={`w-24 h-24 mx-auto rounded-full flex items-center justify-center shadow-xl ${
                        result.action === 'clock_in'
                          ? 'bg-gradient-to-br from-emerald-500 to-teal-600'
                          : 'bg-gradient-to-br from-blue-500 to-indigo-600'
                      }`}
                    >
                      <CheckCircle className="h-12 w-12 text-white" />
                    </motion.div>

                    <div className="space-y-1">
                      <h2 className={`text-3xl font-bold ${
                        result.action === 'clock_in' ? 'text-emerald-700' : 'text-blue-700'
                      }`}>
                        {result.action === 'clock_in' ? 'Clocked In!' : 'Clocked Out!'}
                      </h2>
                      {session?.employee_name && (
                        <p className="text-lg text-muted-foreground">{session.employee_name}</p>
                      )}
                    </div>

                    <div className="bg-background/70 rounded-xl p-4 space-y-2 text-sm">
                      {result.action === 'clock_in' && result.clock_in && (
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Clock-in time</span>
                          <span className="font-semibold">{formatTime(result.clock_in)}</span>
                        </div>
                      )}
                      {result.action === 'clock_out' && (
                        <>
                          {result.clock_in && (
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Started</span>
                              <span className="font-medium">{formatTime(result.clock_in)}</span>
                            </div>
                          )}
                          {result.clock_out && (
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Ended</span>
                              <span className="font-medium">{formatTime(result.clock_out)}</span>
                            </div>
                          )}
                          {result.duration_minutes && (
                            <div className="flex justify-between border-t pt-2 mt-2">
                              <span className="text-muted-foreground font-medium">Total duration</span>
                              <span className="font-bold text-base">{formatDuration(result.duration_minutes)}</span>
                            </div>
                          )}
                        </>
                      )}
                    </div>

                    <Button onClick={reset} size="lg" className="w-full">
                      Done
                    </Button>

                    {/* Hub Log CTA — shown on clock-in only */}
                    {result.action === 'clock_in' && (
                      <div className="mt-2 p-4 rounded-xl border border-amber-200 bg-amber-50/60 space-y-2">
                        <div className="flex items-center gap-2">
                          <span className="text-lg">📋</span>
                          <p className="text-sm font-semibold text-amber-800">
                            Log today's hub status
                          </p>
                        </div>
                        <p className="text-xs text-amber-700 leading-relaxed">
                          Takes 2 minutes. Keeps management informed on occupancy, utilities &amp; maintenance.
                        </p>
                        <Button
                          variant="outline"
                          size="sm"
                          className="w-full border-amber-300 text-amber-800 hover:bg-amber-100 font-medium"
                          onClick={() => {
                            window.location.href = '/internal/hub-operations/log';
                          }}
                        >
                          Open Hub Log →
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {/* ── Screen 5: Error ──────────────────────────────────────────── */}
            {screen === 'error' && (
              <motion.div key="error"
                initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
                className="space-y-6"
              >
                <Card className="border-destructive/40 bg-destructive/5">
                  <CardContent className="p-8 text-center space-y-5">
                    <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-red-500 to-rose-600 flex items-center justify-center shadow-xl">
                      <AlertCircle className="h-10 w-10 text-white" />
                    </div>
                    <div className="space-y-1">
                      <h2 className="text-2xl font-bold text-destructive">Something went wrong</h2>
                      <p className="text-muted-foreground text-sm">{errorMsg}</p>
                    </div>
                    <div className="flex flex-col gap-3">
                      <Button onClick={reset} size="lg">Try Again</Button>
                      <Button variant="outline" onClick={() => navigate('/kiosk')}>Back to Home</Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </main>

      {/* Footer */}
      <footer className="p-4 border-t bg-background/50 backdrop-blur-sm">
        <div className="container mx-auto max-w-lg flex items-center justify-between text-xs text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <MapPin className="h-3 w-3" />
            <span>WorkCentral Staff Kiosk</span>
          </div>
          <span>For IT issues, see reception</span>
        </div>
      </footer>
    </div>
  );
};

export default StaffKiosk;
