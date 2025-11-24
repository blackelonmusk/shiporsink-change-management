import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { Button } from '@/components/ui/button';
import { Ship, TrendingUp, Users, Brain } from 'lucide-react';

export default function LoginPrompt() {
  const { login, loginStatus } = useInternetIdentity();

  const handleLogin = async () => {
    try {
      await login();
    } catch (error: any) {
      console.error('Login error:', error);
    }
  };

  return (
    <div className="container mx-auto px-4 py-16">
      <div className="max-w-4xl mx-auto text-center">
        <div className="mb-8">
          <div className="inline-block bg-gradient-to-br from-blue-500 to-cyan-500 p-4 rounded-2xl mb-6">
            <Ship className="w-16 h-16 text-white" />
          </div>
          <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-blue-600 to-cyan-600 dark:from-blue-400 dark:to-cyan-400 bg-clip-text text-transparent">
            Ship Or Sink
          </h1>
          <p className="text-xl text-muted-foreground mb-8">
            Your AI-Powered Change Management Assistant
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <div className="bg-card border border-border rounded-lg p-6">
            <div className="bg-blue-100 dark:bg-blue-900/30 w-12 h-12 rounded-lg flex items-center justify-center mb-4 mx-auto">
              <Users className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <h3 className="font-semibold mb-2">Stakeholder Management</h3>
            <p className="text-sm text-muted-foreground">
              Track and rate stakeholder engagement and performance
            </p>
          </div>

          <div className="bg-card border border-border rounded-lg p-6">
            <div className="bg-cyan-100 dark:bg-cyan-900/30 w-12 h-12 rounded-lg flex items-center justify-center mb-4 mx-auto">
              <TrendingUp className="w-6 h-6 text-cyan-600 dark:text-cyan-400" />
            </div>
            <h3 className="font-semibold mb-2">Risk Analytics</h3>
            <p className="text-sm text-muted-foreground">
              View project health, trends, and risk assessments
            </p>
          </div>

          <div className="bg-card border border-border rounded-lg p-6">
            <div className="bg-purple-100 dark:bg-purple-900/30 w-12 h-12 rounded-lg flex items-center justify-center mb-4 mx-auto">
              <Brain className="w-6 h-6 text-purple-600 dark:text-purple-400" />
            </div>
            <h3 className="font-semibold mb-2">AI Assistant</h3>
            <p className="text-sm text-muted-foreground">
              Get empowering insights and project guidance
            </p>
          </div>
        </div>

        <Button size="lg" onClick={handleLogin} disabled={loginStatus === 'logging-in'} className="text-lg px-8">
          {loginStatus === 'logging-in' ? 'Logging in...' : 'Get Started'}
        </Button>
      </div>
    </div>
  );
}
