import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Sparkles, Send, Lightbulb } from 'lucide-react';
import type { Project, Stakeholder, ProjectAnalytics } from '../backend';

interface AIAssistantTabProps {
  project: Project;
  stakeholders: Stakeholder[];
  analytics: ProjectAnalytics | null | undefined;
}

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

const API_URL = 'https://shiporsink-ai-api.vercel.app/api/chat';

export default function AIAssistantTab({ project, stakeholders, analytics }: AIAssistantTabProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    generateEmpoweringStatement();
  }, []);

  const buildProjectContext = () => {
    return {
      projectName: project.name,
      status: project.status,
      riskLevel: analytics ? Number(analytics.riskAssessment) : 0,
      totalEngagement: analytics ? Number(analytics.engagementLevel) : 0,
      stakeholders: stakeholders.map(s => ({
        name: s.name,
        role: s.role,
        engagement: Number(s.engagementScore),
        performance: Number(s.performanceScore),
        comments: s.comments || ''
      }))
    };
  };

  const generateEmpoweringStatement = async () => {
    const stakeholderCount = stakeholders.length;
    
    if (stakeholderCount === 0) {
      setMessages([{ 
        role: 'assistant', 
        content: "🚀 Ready to set sail! Start by adding stakeholders to your project. Every great change begins with understanding who's on board. Once you add stakeholders and rate their engagement, I can provide personalized ADKAR-based coaching to help you navigate your change initiative." 
      }]);
      return;
    }

    setIsGenerating(true);
    
    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          question: "Give me a brief empowering status update on my project. What's going well and what should I focus on? Keep it to 2-3 short paragraphs.",
          projectContext: buildProjectContext()
        })
      });

      const data = await response.json();
      
      if (data.error) {
        setMessages([{ role: 'assistant', content: "I'm having trouble connecting right now. Please try asking a question below." }]);
      } else {
        setMessages([{ role: 'assistant', content: data.response }]);
      }
    } catch (error) {
      setMessages([{ role: 'assistant', content: "I'm having trouble connecting right now. Please try asking a question below." }]);
    }
    
    setIsGenerating(false);
  };

  const handleSendMessage = async () => {
    if (!input.trim() || isGenerating) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setIsGenerating(true);

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          question: userMessage,
          projectContext: buildProjectContext()
        })
      });

      const data = await response.json();
      
      if (data.error) {
        setMessages(prev => [...prev, { role: 'assistant', content: "Sorry, I encountered an error. Please try again." }]);
      } else {
        setMessages(prev => [...prev, { role: 'assistant', content: data.response }]);
      }
    } catch (error) {
      setMessages(prev => [...prev, { role: 'assistant', content: "Sorry, I'm having trouble connecting. Please try again." }]);
    }

    setIsGenerating(false);
  };

  const suggestedQuestions = [
    "What's my current risk level?",
    "How can I improve stakeholder engagement?",
    "Which stakeholders need attention?",
    "Help me prepare for a difficult conversation",
    "What ADKAR stage are my stakeholders in?",
  ];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-purple-600 dark:text-purple-400" />
            AI Change Management Coach
          </CardTitle>
          <CardDescription>Get ADKAR-based coaching and conversation strategies for your project</CardDescription>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[400px] pr-4">
            <div className="space-y-4">
              {messages.map((message, index) => (
                <div
                  key={index}
                  className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] rounded-lg p-4 ${
                      message.role === 'user'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted'
                    }`}
                  >
                    <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                  </div>
                </div>
              ))}
              {isGenerating && (
                <div className="flex justify-start">
                  <div className="bg-muted rounded-lg p-4">
                    <div className="flex gap-2">
                      <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                      <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                      <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>

          <div className="mt-4 space-y-4">
            <div className="flex gap-2">
              <Textarea
                placeholder="Ask me anything about your change project..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
                disabled={isGenerating}
                rows={2}
              />
              <Button onClick={handleSendMessage} disabled={isGenerating || !input.trim()} size="icon" className="h-auto">
                <Send className="w-5 h-5" />
              </Button>
            </div>

            <div className="flex flex-wrap gap-2">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Lightbulb className="w-4 h-4" />
                <span>Try asking:</span>
              </div>
              {suggestedQuestions.map((question, index) => (
                <Button
                  key={index}
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setInput(question);
                  }}
                  disabled={isGenerating}
                >
                  {question}
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
