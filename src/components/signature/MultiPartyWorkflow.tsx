import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { 
  Plus, 
  X, 
  Users, 
  Mail, 
  Clock, 
  ArrowRight,
  ArrowDown,
  Settings,
  Send,
  Eye,
  FileText
} from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

interface Signer {
  id: string;
  name: string;
  email: string;
  role: 'signer' | 'approver' | 'cc' | 'witness';
  order: number;
  message?: string;
  required: boolean;
  reminders: boolean;
  reminderSchedule: 'daily' | 'weekly' | 'custom';
}

interface WorkflowConfig {
  type: 'sequential' | 'parallel' | 'mixed';
  title: string;
  description?: string;
  expirationDays: number;
  requireAllSignatures: boolean;
  enableReminders: boolean;
  allowDelegation: boolean;
  requireAuthentication: boolean;
  signers: Signer[];
}

const MultiPartyWorkflow: React.FC = () => {
  const [workflow, setWorkflow] = useState<WorkflowConfig>({
    type: 'sequential',
    title: '',
    description: '',
    expirationDays: 30,
    requireAllSignatures: true,
    enableReminders: true,
    allowDelegation: false,
    requireAuthentication: false,
    signers: []
  });

  const [showSignerDialog, setShowSignerDialog] = useState(false);
  const [editingSigner, setEditingSigner] = useState<Signer | null>(null);

  const addSigner = () => {
    const newSigner: Signer = {
      id: crypto.randomUUID(),
      name: '',
      email: '',
      role: 'signer',
      order: workflow.signers.length + 1,
      required: true,
      reminders: true,
      reminderSchedule: 'daily'
    };
    setEditingSigner(newSigner);
    setShowSignerDialog(true);
  };

  const saveSigner = (signer: Signer) => {
    if (editingSigner && workflow.signers.find(s => s.id === signer.id)) {
      setWorkflow(prev => ({
        ...prev,
        signers: prev.signers.map(s => s.id === signer.id ? signer : s)
      }));
    } else {
      setWorkflow(prev => ({
        ...prev,
        signers: [...prev.signers, signer]
      }));
    }
    setShowSignerDialog(false);
    setEditingSigner(null);
  };

  const removeSigner = (id: string) => {
    setWorkflow(prev => ({
      ...prev,
      signers: prev.signers.filter(s => s.id !== id).map((s, index) => ({
        ...s,
        order: index + 1
      }))
    }));
  };

  const moveSignerUp = (id: string) => {
    const currentIndex = workflow.signers.findIndex(s => s.id === id);
    if (currentIndex > 0) {
      const newSigners = [...workflow.signers];
      [newSigners[currentIndex - 1], newSigners[currentIndex]] = 
      [newSigners[currentIndex], newSigners[currentIndex - 1]];
      
      setWorkflow(prev => ({
        ...prev,
        signers: newSigners.map((s, index) => ({ ...s, order: index + 1 }))
      }));
    }
  };

  const moveSignerDown = (id: string) => {
    const currentIndex = workflow.signers.findIndex(s => s.id === id);
    if (currentIndex < workflow.signers.length - 1) {
      const newSigners = [...workflow.signers];
      [newSigners[currentIndex], newSigners[currentIndex + 1]] = 
      [newSigners[currentIndex + 1], newSigners[currentIndex]];
      
      setWorkflow(prev => ({
        ...prev,
        signers: newSigners.map((s, index) => ({ ...s, order: index + 1 }))
      }));
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'signer': return 'bg-blue-500/10 text-blue-700 border-blue-200';
      case 'approver': return 'bg-green-500/10 text-green-700 border-green-200';
      case 'cc': return 'bg-gray-500/10 text-gray-700 border-gray-200';
      case 'witness': return 'bg-purple-500/10 text-purple-700 border-purple-200';
      default: return 'bg-gray-500/10 text-gray-700 border-gray-200';
    }
  };

  const getWorkflowIcon = () => {
    switch (workflow.type) {
      case 'sequential': return <ArrowRight className="h-4 w-4" />;
      case 'parallel': return <ArrowDown className="h-4 w-4" />;
      case 'mixed': return <Settings className="h-4 w-4" />;
      default: return <FileText className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Multi-Party Signature Workflow
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Basic Configuration */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="title">Workflow Title</Label>
              <Input
                id="title"
                value={workflow.title}
                onChange={(e) => setWorkflow(prev => ({ ...prev, title: e.target.value }))}
                placeholder="Enter workflow title"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="type">Signing Order</Label>
              <Select 
                value={workflow.type} 
                onValueChange={(value: WorkflowConfig['type']) => 
                  setWorkflow(prev => ({ ...prev, type: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sequential">Sequential (One after another)</SelectItem>
                  <SelectItem value="parallel">Parallel (All at once)</SelectItem>
                  <SelectItem value="mixed">Mixed (Custom order)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description (Optional)</Label>
            <Textarea
              id="description"
              value={workflow.description}
              onChange={(e) => setWorkflow(prev => ({ ...prev, description: e.target.value }))}
              placeholder="Add workflow description or instructions"
              rows={3}
            />
          </div>

          {/* Advanced Options */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="expiration">Expiration (Days)</Label>
                <Input
                  id="expiration"
                  type="number"
                  value={workflow.expirationDays}
                  onChange={(e) => setWorkflow(prev => ({ 
                    ...prev, 
                    expirationDays: parseInt(e.target.value) || 30 
                  }))}
                />
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label htmlFor="require-all">Require All Signatures</Label>
                <Switch
                  id="require-all"
                  checked={workflow.requireAllSignatures}
                  onCheckedChange={(checked) => 
                    setWorkflow(prev => ({ ...prev, requireAllSignatures: checked }))
                  }
                />
              </div>
              
              <div className="flex items-center justify-between">
                <Label htmlFor="reminders">Enable Reminders</Label>
                <Switch
                  id="reminders"
                  checked={workflow.enableReminders}
                  onCheckedChange={(checked) => 
                    setWorkflow(prev => ({ ...prev, enableReminders: checked }))
                  }
                />
              </div>
              
              <div className="flex items-center justify-between">
                <Label htmlFor="delegation">Allow Delegation</Label>
                <Switch
                  id="delegation"
                  checked={workflow.allowDelegation}
                  onCheckedChange={(checked) => 
                    setWorkflow(prev => ({ ...prev, allowDelegation: checked }))
                  }
                />
              </div>
              
              <div className="flex items-center justify-between">
                <Label htmlFor="auth">Require Authentication</Label>
                <Switch
                  id="auth"
                  checked={workflow.requireAuthentication}
                  onCheckedChange={(checked) => 
                    setWorkflow(prev => ({ ...prev, requireAuthentication: checked }))
                  }
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Signers Configuration */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              {getWorkflowIcon()}
              Signers & Recipients ({workflow.signers.length})
            </CardTitle>
            <Button onClick={addSigner} className="gap-2">
              <Plus className="h-4 w-4" />
              Add Signer
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {workflow.signers.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No signers added yet</p>
              <p className="text-sm">Add signers to configure your workflow</p>
            </div>
          ) : (
            <div className="space-y-4">
              {workflow.signers.map((signer, index) => (
                <div 
                  key={signer.id}
                  className="flex items-center gap-4 p-4 border border-border rounded-lg"
                >
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-medium">
                      {workflow.type === 'sequential' ? signer.order : index + 1}
                    </div>
                    {workflow.type === 'sequential' && index < workflow.signers.length - 1 && (
                      <ArrowRight className="h-4 w-4 text-muted-foreground" />
                    )}
                  </div>
                  
                  <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-2">
                    <div>
                      <p className="font-medium">{signer.name || 'Unnamed Signer'}</p>
                      <p className="text-sm text-muted-foreground">{signer.email}</p>
                    </div>
                    
                    <div>
                      <Badge variant="outline" className={getRoleColor(signer.role)}>
                        {signer.role}
                      </Badge>
                      {signer.required && (
                        <Badge variant="outline" className="ml-2 text-xs">
                          Required
                        </Badge>
                      )}
                    </div>
                    
                    <div className="flex items-center gap-1">
                      {signer.reminders && (
                        <Badge variant="outline" className="text-xs">
                          <Clock className="h-3 w-3 mr-1" />
                          {signer.reminderSchedule}
                        </Badge>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    {workflow.type === 'sequential' && (
                      <>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => moveSignerUp(signer.id)}
                          disabled={index === 0}
                        >
                          ↑
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => moveSignerDown(signer.id)}
                          disabled={index === workflow.signers.length - 1}
                        >
                          ↓
                        </Button>
                      </>
                    )}
                    
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setEditingSigner(signer);
                        setShowSignerDialog(true);
                      }}
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                    
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeSigner(signer.id)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div className="flex justify-end gap-2">
        <Button variant="outline">Save as Template</Button>
        <Button className="gap-2">
          <Send className="h-4 w-4" />
          Send for Signature
        </Button>
      </div>

      {/* Signer Dialog */}
      <Dialog open={showSignerDialog} onOpenChange={setShowSignerDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingSigner?.name ? 'Edit Signer' : 'Add Signer'}
            </DialogTitle>
            <DialogDescription>
              Configure signer details and preferences
            </DialogDescription>
          </DialogHeader>
          
          {editingSigner && (
            <SignerForm
              signer={editingSigner}
              onSave={saveSigner}
              onCancel={() => setShowSignerDialog(false)}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

interface SignerFormProps {
  signer: Signer;
  onSave: (signer: Signer) => void;
  onCancel: () => void;
}

const SignerForm: React.FC<SignerFormProps> = ({ signer, onSave, onCancel }) => {
  const [formData, setFormData] = useState<Signer>(signer);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.name && formData.email) {
      onSave(formData);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="signer-name">Name *</Label>
        <Input
          id="signer-name"
          value={formData.name}
          onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
          placeholder="Enter signer name"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="signer-email">Email *</Label>
        <Input
          id="signer-email"
          type="email"
          value={formData.email}
          onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
          placeholder="Enter email address"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="signer-role">Role</Label>
        <Select 
          value={formData.role} 
          onValueChange={(value: Signer['role']) => 
            setFormData(prev => ({ ...prev, role: value }))
          }
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="signer">Signer</SelectItem>
            <SelectItem value="approver">Approver</SelectItem>
            <SelectItem value="cc">CC (View Only)</SelectItem>
            <SelectItem value="witness">Witness</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="signer-message">Personal Message (Optional)</Label>
        <Textarea
          id="signer-message"
          value={formData.message || ''}
          onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
          placeholder="Add a personal message for this signer"
          rows={3}
        />
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <Label htmlFor="required">Required Signature</Label>
          <Switch
            id="required"
            checked={formData.required}
            onCheckedChange={(checked) => 
              setFormData(prev => ({ ...prev, required: checked }))
            }
          />
        </div>

        <div className="flex items-center justify-between">
          <Label htmlFor="reminders">Send Reminders</Label>
          <Switch
            id="reminders"
            checked={formData.reminders}
            onCheckedChange={(checked) => 
              setFormData(prev => ({ ...prev, reminders: checked }))
            }
          />
        </div>

        {formData.reminders && (
          <div className="space-y-2">
            <Label>Reminder Schedule</Label>
            <RadioGroup
              value={formData.reminderSchedule}
              onValueChange={(value: Signer['reminderSchedule']) =>
                setFormData(prev => ({ ...prev, reminderSchedule: value }))
              }
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="daily" id="daily" />
                <Label htmlFor="daily">Daily</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="weekly" id="weekly" />
                <Label htmlFor="weekly">Weekly</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="custom" id="custom" />
                <Label htmlFor="custom">Custom</Label>
              </div>
            </RadioGroup>
          </div>
        )}
      </div>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">
          Save Signer
        </Button>
      </DialogFooter>
    </form>
  );
};

export default MultiPartyWorkflow;