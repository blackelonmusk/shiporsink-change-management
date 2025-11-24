import { useState } from 'react';
import { useGetProject, useGetStakeholders, useGetProjectAnalytics } from '../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowLeft } from 'lucide-react';
import ProjectOverview from '../components/ProjectOverview';
import StakeholdersTab from '../components/StakeholdersTab';
import AnalyticsTab from '../components/AnalyticsTab';
import AIAssistantTab from '../components/AIAssistantTab';
import type { ProjectId } from '../backend';

interface ProjectDetailProps {
  projectId: ProjectId;
  onBack: () => void;
}

export default function ProjectDetail({ projectId, onBack }: ProjectDetailProps) {
  const { data: project, isLoading: projectLoading } = useGetProject(projectId);
  const { data: stakeholders, isLoading: stakeholdersLoading } = useGetStakeholders(projectId);
  const { data: analytics, isLoading: analyticsLoading } = useGetProjectAnalytics(projectId);
  const [activeTab, setActiveTab] = useState('overview');

  if (projectLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center py-12">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading project...</p>
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Button variant="ghost" onClick={onBack} className="mb-4">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Dashboard
        </Button>
        <div className="text-center py-12">
          <p className="text-muted-foreground">Project not found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <Button variant="ghost" onClick={onBack} className="mb-6">
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to Dashboard
      </Button>

      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2">{project.name}</h1>
        <p className="text-muted-foreground">{project.description}</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4 mb-6">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="stakeholders">Stakeholders</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="ai-assistant">AI Assistant</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <ProjectOverview project={project} stakeholders={stakeholders || []} analytics={analytics} />
        </TabsContent>

        <TabsContent value="stakeholders">
          <StakeholdersTab projectId={projectId} stakeholders={stakeholders || []} isLoading={stakeholdersLoading} />
        </TabsContent>

        <TabsContent value="analytics">
          <AnalyticsTab project={project} stakeholders={stakeholders || []} analytics={analytics} isLoading={analyticsLoading} />
        </TabsContent>

        <TabsContent value="ai-assistant">
          <AIAssistantTab project={project} stakeholders={stakeholders || []} analytics={analytics} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
