
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { LoginForm } from '@/components/auth/forms/LoginForm';
import { RegisterForm } from '@/components/auth/forms/RegisterForm';

interface ImprovedAuthFormProps {
  onSuccess: () => void;
  defaultTab?: 'signin' | 'signup';
}

const ImprovedAuthForm: React.FC<ImprovedAuthFormProps> = ({ 
  onSuccess, 
  defaultTab = 'signin' 
}) => {
  const [activeTab, setActiveTab] = useState(defaultTab);

  const navigate = useNavigate();

  const handleForgotPassword = () => {
    navigate('/reset-password');
  };

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl font-bold">Welcome to WorkCentral, Inc.</CardTitle>
        <CardDescription>
          {activeTab === 'signin' ? 'Sign in to your account' : 'Create a new account'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as 'signin' | 'signup')}>
          <TabsList className="grid w-full grid-cols-2 mb-6">
            <TabsTrigger value="signin">Sign In</TabsTrigger>
            <TabsTrigger value="signup">Sign Up</TabsTrigger>
          </TabsList>
          
          <TabsContent value="signin">
            <LoginForm 
              onSuccess={onSuccess} 
              onForgotPassword={handleForgotPassword}
            />
          </TabsContent>
          
          <TabsContent value="signup">
            <RegisterForm onSuccess={onSuccess} />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};

export default ImprovedAuthForm;
