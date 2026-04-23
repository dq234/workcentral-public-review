import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { FileText, CheckCircle, ArrowLeft, ArrowRight, Loader2, ShieldCheck } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

interface TemplateSection {
  heading: string;
  clauses: string[];
}

interface ContractTemplate {
  id: string;
  template_key: string;
  title: string;
  version: string;
  contract_type: string;
  content_sections: TemplateSection[];
}

interface ContractRecord {
  id: string;
  contract_type: string;
  status: string;
  signed_at: string | null;
  template_key: string | null;
}

const ContractReviewPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const subscriptionId = searchParams.get('subscription');

  const [templates, setTemplates] = useState<ContractTemplate[]>([]);
  const [contracts, setContracts] = useState<ContractRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [signing, setSigning] = useState(false);
  const [activeTemplateIdx, setActiveTemplateIdx] = useState(0);
  const [acknowledged, setAcknowledged] = useState<Record<string, boolean>>({});

  useEffect(() => {
    loadData();
  }, [subscriptionId]);

  const loadData = async () => {
    try {
      // Load templates applicable to virtual_office
      const { data: tplData, error: tplErr } = await supabase
        .from('vo_contract_templates')
        .select('*')
        .contains('applicable_products', ['virtual_office'])
        .eq('is_active', true)
        .order('contract_type');

      if (tplErr) throw tplErr;

      // Load existing contracts for this subscription
      if (subscriptionId) {
        const { data: cData } = await supabase
          .from('vo_contracts')
          .select('id, contract_type, status, signed_at, template_key')
          .eq('subscription_id', subscriptionId);
        
        setContracts((cData || []) as ContractRecord[]);
      }

      // Parse content_sections from JSON
      const parsed = (tplData || []).map(t => ({
        ...t,
        content_sections: (typeof t.content_sections === 'string' 
          ? JSON.parse(t.content_sections) 
          : t.content_sections) as TemplateSection[]
      })) as ContractTemplate[];

      setTemplates(parsed);
    } catch (err: any) {
      toast.error('Failed to load contracts: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const currentTemplate = templates[activeTemplateIdx];
  const allAcknowledged = templates.every(t => acknowledged[t.template_key]);

  const isContractSigned = (templateKey: string) => {
    return contracts.some(c => c.template_key === templateKey && c.signed_at);
  };

  const allContractsSigned = templates.length > 0 && templates.every(t => isContractSigned(t.template_key));

  const handleSign = async () => {
    if (!subscriptionId) {
      toast.error('No subscription found');
      return;
    }

    setSigning(true);
    try {
      // Update all vo_contracts for this subscription to signed
      for (const tpl of templates) {
        const matchingContract = contracts.find(c => 
          c.contract_type === tpl.contract_type || c.template_key === tpl.template_key
        );

        if (matchingContract && !matchingContract.signed_at) {
          await supabase
            .from('vo_contracts')
            .update({ 
              signed_at: new Date().toISOString(), 
              status: 'signed',
              template_key: tpl.template_key 
            })
            .eq('id', matchingContract.id);
        } else if (!matchingContract) {
          // Get customer_id from subscription
          const { data: sub } = await supabase
            .from('vo_subscriptions')
            .select('customer_id')
            .eq('id', subscriptionId)
            .single();

          if (sub) {
            await supabase.from('vo_contracts').insert({
              subscription_id: subscriptionId,
              customer_id: sub.customer_id,
              contract_type: tpl.contract_type,
              template_key: tpl.template_key,
              status: 'signed',
              signed_at: new Date().toISOString(),
              issued_at: new Date().toISOString(),
            });
          }
        }
      }

      // Update subscription onboarding status to pending_admin_review
      await supabase
        .from('vo_subscriptions')
        .update({ onboarding_status: 'pending_admin_review' })
        .eq('id', subscriptionId)
        .eq('onboarding_status', 'pending_contract');

      toast.success('All contracts signed successfully!');
      navigate('/app/virtual-office');
    } catch (err: any) {
      toast.error('Failed to sign contracts: ' + err.message);
    } finally {
      setSigning(false);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto p-6 flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (allContractsSigned) {
    return (
      <div className="container mx-auto p-6 max-w-3xl">
        <Helmet><title>Contracts Signed | WorkCentral</title></Helmet>
        <Card className="border-primary/30">
          <CardContent className="p-12 text-center">
            <CheckCircle className="h-16 w-16 mx-auto text-primary mb-4" />
            <h2 className="text-2xl font-bold mb-2">All Contracts Signed</h2>
            <p className="text-muted-foreground mb-6">
              Your documents are under review. We'll notify you once your Virtual Office is fully activated.
            </p>
            <Button onClick={() => navigate('/app/virtual-office')}>
              Back to Virtual Office
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>Review & Sign Contracts | WorkCentral</title>
        <meta name="description" content="Review and sign your Virtual Office agreements" />
      </Helmet>

      <div className="container mx-auto p-6 max-w-4xl space-y-6">
        {/* Header */}
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <FileText className="h-6 w-6 text-primary" />
              Review & Sign Contracts
            </h1>
            <p className="text-sm text-muted-foreground">
              Please review all documents before signing
            </p>
          </div>
        </div>

        {/* Progress tabs */}
        <div className="flex gap-2 overflow-x-auto pb-2">
          {templates.map((tpl, idx) => {
            const signed = isContractSigned(tpl.template_key);
            const acked = acknowledged[tpl.template_key];
            return (
              <Button
                key={tpl.template_key}
                variant={idx === activeTemplateIdx ? 'default' : 'outline'}
                size="sm"
                onClick={() => setActiveTemplateIdx(idx)}
                className="whitespace-nowrap gap-2"
              >
                {signed ? (
                  <CheckCircle className="h-4 w-4 text-primary" />
                ) : acked ? (
                  <ShieldCheck className="h-4 w-4 text-primary" />
                ) : null}
                {tpl.title.replace('Workcentral ', '')}
              </Button>
            );
          })}
        </div>

        {/* Contract content */}
        {currentTemplate && (
          <motion.div
            key={currentTemplate.template_key}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.2 }}
          >
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">{currentTemplate.title}</CardTitle>
                  <Badge variant="outline">v{currentTemplate.version}</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[50vh] pr-4">
                  <div className="prose prose-sm dark:prose-invert max-w-none">
                    <Accordion type="multiple" defaultValue={currentTemplate.content_sections.map((_, i) => `section-${i}`)}>
                      {currentTemplate.content_sections.map((section, sIdx) => (
                        <AccordionItem key={sIdx} value={`section-${sIdx}`}>
                          <AccordionTrigger className="text-sm font-semibold hover:no-underline">
                            {section.heading}
                          </AccordionTrigger>
                          <AccordionContent>
                            <ul className="space-y-2 list-none pl-0">
                              {section.clauses.map((clause, cIdx) => (
                                <li key={cIdx} className="text-sm text-muted-foreground leading-relaxed pl-3 border-l-2 border-primary/20">
                                  {clause}
                                </li>
                              ))}
                            </ul>
                          </AccordionContent>
                        </AccordionItem>
                      ))}
                    </Accordion>
                  </div>
                </ScrollArea>

                <Separator className="my-4" />

                {/* Acknowledge checkbox */}
                <div className="flex items-start gap-3">
                  <Checkbox
                    id={`ack-${currentTemplate.template_key}`}
                    checked={acknowledged[currentTemplate.template_key] || false}
                    onCheckedChange={(checked) => 
                      setAcknowledged(prev => ({ ...prev, [currentTemplate.template_key]: !!checked }))
                    }
                  />
                  <label 
                    htmlFor={`ack-${currentTemplate.template_key}`} 
                    className="text-sm leading-snug cursor-pointer"
                  >
                    I have read and understood the <strong>{currentTemplate.title}</strong> and agree to abide by its terms.
                  </label>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Navigation + Sign */}
        <div className="flex items-center justify-between">
          <Button
            variant="outline"
            disabled={activeTemplateIdx === 0}
            onClick={() => setActiveTemplateIdx(i => i - 1)}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Previous
          </Button>

          {activeTemplateIdx < templates.length - 1 ? (
            <Button
              onClick={() => setActiveTemplateIdx(i => i + 1)}
              disabled={!acknowledged[currentTemplate?.template_key]}
            >
              Next Document
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          ) : (
            <Button
              onClick={handleSign}
              disabled={!allAcknowledged || signing}
              className="gap-2"
            >
              {signing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <CheckCircle className="h-4 w-4" />
              )}
              Sign All Contracts
            </Button>
          )}
        </div>
      </div>
    </>
  );
};

export default ContractReviewPage;
