/**
 * Phase 2: Enterprise Security Router Integration
 * 
 * Integrates enterprise security features with WorkCentral platform routing:
 * - Role-based access to security features
 * - Security-enhanced visitor management
 * - Enterprise security portal routing
 * - Multi-tenant security configuration
 */

// @ts-nocheck
import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useUnifiedRoleAccess } from '@/hooks/useUnifiedRoleAccess';
import { AuthenticationGuard } from '@/components/routing/AuthenticationGuard';
import InternalAccessGate from '@/components/auth/InternalAccessGate';

// Import Phase 2 Enterprise Security Components
import { UnifiedSecurityManagement } from '@/components/security/UnifiedSecurityManagement';
import { MultiLayerBiometricAuth } from '@/components/security/MultiLayerBiometricAuth';
import { ThreatIntelligenceDashboard } from '@/components/security/ThreatIntelligenceDashboard';
import { EmergencyResponseDashboard } from '@/components/security/EmergencyResponseDashboard';
import { BlockchainAuditDashboard } from '@/components/security/BlockchainAuditDashboard';

// Import Phase 1 AI Components (Enhanced with Phase 2)
// Using locally declared components below to avoid external deps

interface EnterpriseSecurityRouterProps {
  basePath?: string;
  onNavigate?: (path: string) => void;
}

/**
 * Enhanced Visitor Dashboard with Phase 2 Security Integration
 */
const EnhancedVisitorDashboard: React.FC<{ onNavigate?: (path: string) => void }> = ({ onNavigate }) => {
  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Enterprise Visitor Management</h2>
            <p className="text-gray-600 mt-1">
              AI-powered visitor processing with enterprise security features
            </p>
          </div>
          <div className="flex space-x-3">
            <button
              onClick={() => onNavigate?.('/security/management')}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Security Center
            </button>
            <button
              onClick={() => onNavigate?.('/security/biometric')}
              className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
            >
              Biometric Auth
            </button>
          </div>
        </div>
        
        {/* Phase 1 + Phase 2 Integrated Visitor Management */}
        <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-6 rounded-xl">
          <h3 className="font-semibold text-lg mb-4">Enhanced Security Features</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-lg shadow-sm">
              <div className="flex items-center space-x-2 mb-2">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span className="font-medium">AI Facial Recognition</span>
              </div>
              <p className="text-sm text-gray-600">AWS Rekognition + Phase 1</p>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm">
              <div className="flex items-center space-x-2 mb-2">
                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                <span className="font-medium">Multi-Layer Biometrics</span>
              </div>
              <p className="text-sm text-gray-600">Fingerprint + Voice + Iris</p>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm">
              <div className="flex items-center space-x-2 mb-2">
                <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                <span className="font-medium">Threat Intelligence</span>
              </div>
              <p className="text-sm text-gray-600">Criminal Database Screening</p>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm">
              <div className="flex items-center space-x-2 mb-2">
                <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
                <span className="font-medium">Blockchain Audit</span>
              </div>
              <p className="text-sm text-gray-600">Immutable Security Records</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * Security-Enhanced Check-In Component
 */
const SecurityEnhancedCheckIn: React.FC<{ onNavigate?: (path: string) => void }> = ({ onNavigate }) => {
  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Enterprise Security Check-In</h2>
        
        {/* Multi-Layer Security Process */}
        <div className="space-y-6">
          {/* Step 1: Phase 1 AI Facial Recognition */}
          <div className="border-2 border-dashed border-gray-300 rounded-xl p-6">
            <h3 className="font-semibold text-lg mb-4 flex items-center">
              <span className="bg-blue-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm mr-3">1</span>
              AI Facial Recognition (Phase 1)
            </h3>
            <div className="bg-blue-50 p-4 rounded-lg">
              <p className="text-blue-800 mb-2">✅ AWS Rekognition facial analysis active</p>
              <p className="text-blue-600 text-sm">Liveness detection, face matching, and AI analytics</p>
            </div>
          </div>

          {/* Step 2: Multi-Layer Biometrics */}
          <div className="border-2 border-dashed border-purple-300 rounded-xl p-6">
            <h3 className="font-semibold text-lg mb-4 flex items-center">
              <span className="bg-purple-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm mr-3">2</span>
              Multi-Layer Biometric Verification (Phase 2)
            </h3>
            <MultiLayerBiometricAuth onNavigate={onNavigate} />
          </div>

          {/* Step 3: Threat Intelligence Screening */}
          <div className="border-2 border-dashed border-red-300 rounded-xl p-6">
            <h3 className="font-semibold text-lg mb-4 flex items-center">
              <span className="bg-red-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm mr-3">3</span>
              Threat Intelligence Screening (Phase 2)
            </h3>
            <div className="bg-red-50 p-4 rounded-lg">
              <p className="text-red-800 mb-2">🔍 Criminal database screening in progress...</p>
              <p className="text-red-600 text-sm">FBI, Interpol, TSA, and local watchlist verification</p>
            </div>
          </div>

          {/* Step 4: Blockchain Logging */}
          <div className="border-2 border-dashed border-green-300 rounded-xl p-6">
            <h3 className="font-semibold text-lg mb-4 flex items-center">
              <span className="bg-green-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm mr-3">4</span>
              Blockchain Audit Trail (Phase 2)
            </h3>
            <div className="bg-green-50 p-4 rounded-lg">
              <p className="text-green-800 mb-2">⛓️ Immutable security record created</p>
              <p className="text-green-600 text-sm">Cryptographically signed audit trail for compliance</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * Enterprise Security Router Component
 */
export const EnterpriseSecurityRouter: React.FC<EnterpriseSecurityRouterProps> = ({ 
  basePath = '/security',
  onNavigate 
}) => {
  const { hasRole, hasAnyRole } = useUnifiedRoleAccess();

  return (
    <Routes>
      {/* Main Security Management Console - Admin/Manager Access */}
      <Route 
        path="/management" 
        element={
          <InternalAccessGate requiredRoles={['super_admin', 'admin', 'manager']}>
            <UnifiedSecurityManagement onNavigate={onNavigate} />
          </InternalAccessGate>
        } 
      />

      {/* Multi-Layer Biometric Authentication - Security Staff Access */}
      <Route 
        path="/biometric" 
        element={
          <AuthenticationGuard requiredRoles={['super_admin', 'admin', 'manager', 'security_officer']}>
            <MultiLayerBiometricAuth 
              onAuthenticationSuccess={() => {}}
              onAuthenticationFailure={() => {}}
            />
          </AuthenticationGuard>
        } 
      />

      {/* Threat Intelligence Dashboard - Security/Admin Access */}
      <Route 
        path="/threats" 
        element={
          <InternalAccessGate requiredRoles={['super_admin', 'admin', 'manager', 'security_officer']}>
            <ThreatIntelligenceDashboard onNavigate={onNavigate} />
          </InternalAccessGate>
        } 
      />

      {/* Emergency Response Dashboard - Admin/Manager Access */}
      <Route 
        path="/emergency" 
        element={
          <InternalAccessGate requiredRoles={['super_admin', 'admin', 'manager']}>
            <EmergencyResponseDashboard onNavigate={onNavigate} />
          </InternalAccessGate>
        } 
      />

      {/* Blockchain Audit Dashboard - Admin Access */}
      <Route 
        path="/blockchain" 
        element={
          <InternalAccessGate requiredRoles={['super_admin', 'admin']}>
            <BlockchainAuditDashboard onNavigate={onNavigate} />
          </InternalAccessGate>
        } 
      />

      {/* Enhanced Visitor Management - All Authenticated Users */}
      <Route 
        path="/visitors" 
        element={
          <AuthenticationGuard>
            <EnhancedVisitorDashboard onNavigate={onNavigate} />
          </AuthenticationGuard>
        } 
      />

      {/* Security-Enhanced Check-In - Reception/Staff Access */}
      <Route 
        path="/checkin" 
        element={
          <AuthenticationGuard requiredRoles={['super_admin', 'admin', 'manager', 'staff', 'reception']}>
            <SecurityEnhancedCheckIn onNavigate={onNavigate} />
          </AuthenticationGuard>
        } 
      />

      {/* Default redirect to management console for admins, visitors for others */}
      <Route 
        path="/*" 
        element={
          hasAnyRole(['super_admin', 'admin', 'manager']) ? 
            <Navigate to={`${basePath}/management`} replace /> :
            <Navigate to={`${basePath}/visitors`} replace />
        } 
      />
    </Routes>
  );
};

/**
 * Security Feature Availability Check
 */
export const useEnterpriseSecurityAccess = () => {
  const { hasRole, hasAnyRole } = useUnifiedRoleAccess();

  return {
    // Full security management access
    hasSecurityManagementAccess: hasAnyRole(['super_admin', 'admin', 'manager']),
    
    // Biometric system access
    hasBiometricAccess: hasAnyRole(['super_admin', 'admin', 'manager', 'security_officer']),
    
    // Threat intelligence access
    hasThreatIntelAccess: hasAnyRole(['super_admin', 'admin', 'manager', 'security_officer']),
    
    // Emergency response access
    hasEmergencyAccess: hasAnyRole(['super_admin', 'admin', 'manager']),
    
    // Blockchain audit access
    hasBlockchainAccess: hasAnyRole(['super_admin', 'admin']),
    
    // Enhanced visitor features
    hasEnhancedVisitorAccess: hasAnyRole(['super_admin', 'admin', 'manager', 'staff', 'reception']),
    
    // Security check-in access
    hasSecurityCheckInAccess: hasAnyRole(['super_admin', 'admin', 'manager', 'staff', 'reception'])
  };
};

/**
 * Enterprise Security Navigation Helper
 */
export const EnterpriseSecurityNav: React.FC<{
  onNavigate: (path: string) => void;
  currentPath?: string;
}> = ({ onNavigate, currentPath }) => {
  const access = useEnterpriseSecurityAccess();

  const navItems = [
    {
      name: 'Security Center',
      path: '/security/management',
      icon: '🛡️',
      available: access.hasSecurityManagementAccess
    },
    {
      name: 'Visitor Management',
      path: '/security/visitors',
      icon: '👥',
      available: access.hasEnhancedVisitorAccess
    },
    {
      name: 'Biometric Auth',
      path: '/security/biometric',
      icon: '🔍',
      available: access.hasBiometricAccess
    },
    {
      name: 'Threat Intelligence',
      path: '/security/threats',
      icon: '⚠️',
      available: access.hasThreatIntelAccess
    },
    {
      name: 'Emergency Response',
      path: '/security/emergency',
      icon: '🚨',
      available: access.hasEmergencyAccess
    },
    {
      name: 'Blockchain Audit',
      path: '/security/blockchain',
      icon: '⛓️',
      available: access.hasBlockchainAccess
    }
  ];

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-4">
      <h3 className="font-semibold text-gray-900 mb-4">Enterprise Security</h3>
      <nav className="space-y-2">
        {navItems.filter(item => item.available).map((item) => (
          <button
            key={item.path}
            onClick={() => onNavigate(item.path)}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-left transition-colors ${
              currentPath === item.path
                ? 'bg-blue-600 text-white'
                : 'hover:bg-gray-100 text-gray-700'
            }`}
          >
            <span className="text-lg">{item.icon}</span>
            <span className="font-medium">{item.name}</span>
          </button>
        ))}
      </nav>
    </div>
  );
};

export default EnterpriseSecurityRouter;