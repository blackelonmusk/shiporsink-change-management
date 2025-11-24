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

export default function AIAssistantTab({ project, stakeholders, analytics }: AIAssistantTabProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    generateEmpoweringStatement();
  }, [stakeholders, analytics]);

  const generateEmpoweringStatement = () => {
    const engagementLevel = analytics ? Number(analytics.engagementLevel) : 0;
    const riskLevel = analytics ? Number(analytics.riskAssessment) : 0;
    const stakeholderCount = stakeholders.length;

    let statement = '';

    if (stakeholderCount === 0) {
      statement = "🚀 Ready to set sail! Start by adding stakeholders to your project. Every great change begins with understanding who's on board.";
    } else if (riskLevel >= 75) {
      statement = "⚓ Navigating rough waters! Your stakeholder engagement needs attention. Focus on building stronger connections and addressing concerns. Remember, every challenge is an opportunity for growth.";
    } else if (riskLevel >= 50) {
      statement = "🌊 Steady as she goes! You're making progress, but there's room to strengthen stakeholder engagement. Consider one-on-one check-ins to boost involvement.";
    } else if (riskLevel >= 25) {
      statement = "⛵ Smooth sailing! Your stakeholders are engaged and the project is on track. Keep up the momentum with regular communication and recognition.";
    } else {
      statement = "🎉 Full speed ahead! Excellent stakeholder engagement! Your change initiative is thriving. This is the kind of momentum that drives successful transformation.";
    }

    const avgEngagement = stakeholderCount > 0
      ? stakeholders.reduce((sum, s) => sum + Number(s.engagementScore), 0) / stakeholderCount
      : 0;

    if (avgEngagement < 50 && stakeholderCount > 0) {
      statement += "\n\n💡 Tip: Consider hosting a stakeholder workshop to address concerns and build buy-in.";
    } else if (avgEngagement >= 75) {
      statement += "\n\n✨ Your high engagement levels show strong leadership. Share your success strategies with other change leaders!";
    }

    setMessages([{ role: 'assistant', content: statement }]);
  };

  const handleSendMessage = async () => {
    if (!input.trim()) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setIsGenerating(true);

    setTimeout(() => {
      const response = generateAIResponse(userMessage);
      setMessages(prev => [...prev, { role: 'assistant', content: response }]);
      setIsGenerating(false);
    }, 1000);
  };

  const generateAIResponse = (question: string): string => {
    const lowerQuestion = question.toLowerCase();
    const engagementLevel = analytics ? Number(analytics.engagementLevel) : 0;
    const riskLevel = analytics ? Number(analytics.riskAssessment) : 0;
    const stakeholderCount = stakeholders.length;

    if (lowerQuestion.includes('risk') || lowerQuestion.includes('danger')) {
      if (riskLevel >= 75) {
        return "Your project currently shows high risk (75%+) due to low stakeholder engagement. I recommend: 1) Schedule immediate one-on-one meetings with key stakeholders, 2) Identify and address specific concerns, 3) Create a communication plan to increase touchpoints. Would you like specific strategies for any of these areas?";
      } else if (riskLevel >= 50) {
        return "Your project has moderate risk (50-75%). To improve: 1) Increase communication frequency, 2) Celebrate small wins to build momentum, 3) Identify champions who can influence others. The good news is you're in a position to turn this around quickly!";
      } else {
        return "Great news! Your project shows low risk levels. Your stakeholder engagement is strong. Continue your current approach and maintain regular check-ins to sustain this positive trajectory.";
      }
    }

    if (lowerQuestion.includes('engagement') || lowerQuestion.includes('involve')) {
      return `With ${stakeholderCount} stakeholders and total engagement of ${engagementLevel}, here are my recommendations: 1) Create engagement opportunities through workshops and feedback sessions, 2) Recognize and reward active participants, 3) Make the change journey visible with progress updates. Engagement thrives on involvement and recognition!`;
    }

    if (lowerQuestion.includes('stakeholder') || lowerQuestion.includes('people')) {
      const lowEngagement = stakeholders.filter(s => Number(s.engagementScore) < 50);
      if (lowEngagement.length > 0) {
        return `You have ${lowEngagement.length} stakeholder(s) with engagement below 50. Focus on these individuals: ${lowEngagement.map(s => s.name).join(', ')}. Schedule personal conversations to understand their concerns and find ways to increase their involvement.`;
      } else {
        return `Your stakeholders are well-engaged! Continue nurturing these relationships through regular communication, recognition of contributions, and involving them in decision-making processes.`;
      }
    }

    if (lowerQuestion.includes('improve') || lowerQuestion.includes('better') || lowerQuestion.includes('help')) {
      return "To improve your change management success: 1) **Communication**: Increase transparency about goals and progress, 2) **Involvement**: Give stakeholders meaningful roles in the change process, 3) **Support**: Provide training and resources, 4) **Recognition**: Celebrate contributions and milestones. Which area would you like to explore further?";
    }

    if (lowerQuestion.includes('status') || lowerQuestion.includes('how') || lowerQuestion.includes('doing')) {
      return `Project "${project.name}" is currently ${project.status}. You have ${stakeholderCount} stakeholders with a total engagement level of ${engagementLevel}. Risk assessment: ${riskLevel}%. ${riskLevel < 50 ? 'Your project is on a positive trajectory!' : 'There are opportunities to strengthen stakeholder engagement.'}`;
    }

    return "I'm here to help with your change management project! I can provide insights on risk assessment, stakeholder engagement strategies, communication plans, and best practices. What specific aspect of your project would you like to discuss?";
  };

  const suggestedQuestions = [
    "What's my current risk level?",
    "How can I improve stakeholder engagement?",
    "Which stakeholders need attention?",
    "What's the project status?",
  ];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-purple-600 dark:text-purple-400" />
            AI Change Management Assistant
          </CardTitle>
          <CardDescription>Get empowering insights and ask questions about your project</CardDescription>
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
                placeholder="Ask me anything about your project..."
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
