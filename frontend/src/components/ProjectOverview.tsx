import { useState } from 'react';
import { useUpdateProject } from '../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Users, TrendingUp, AlertTriangle, Edit } from 'lucide-react';
import { toast } from 'sonner';
import type { Project, Stakeholder, ProjectAnalytics, ProjectStatus } from '../backend';

interface ProjectOverviewProps {
  project: Project;
  stakeholders: Stakeholder[];
  analytics: ProjectAnalytics | null | undefined;
}

export default function ProjectOverview({ project, stakeholders, analytics }: ProjectOverviewProps) {
  const updateProject = useUpdateProject();
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editName, setEditName] = useState(project.name);
  const [editDescription, setEditDescription] = useState(project.description);
  const [editStatus, setEditStatus] = useState<ProjectStatus>(project.status);

  const handleUpdateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editName.trim()) {
      toast.error('Please enter a project name');
      return;
    }

    try {
      await updateProject.mutateAsync({
        projectId: project.id,
        name: editName.trim(),
        description: editDescription.trim(),
        status: editStatus,
      });
      toast.success('Project updated successfully!');
      setIsEditDialogOpen(false);
    } catch (error) {
      toast.error('Failed to update project');
      console.error(error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
      case 'completed':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400';
      case 'onHold':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400';
      case 'cancelled':
        return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'active':
        return 'Active';
      case 'completed':
        return 'Completed';
      case 'onHold':
        return 'On Hold';
      case 'cancelled':
        return 'Cancelled';
      default:
        return status;
    }
  };

  const getRiskLevel = (risk: number) => {
    if (risk >= 75) return { label: 'High Risk', color: 'text-red-600 dark:text-red-400' };
    if (risk >= 50) return { label: 'Medium Risk', color: 'text-yellow-600 dark:text-yellow-400' };
    if (risk >= 25) return { label: 'Low Risk', color: 'text-green-600 dark:text-green-400' };
    return { label: 'Minimal Risk', color: 'text-blue-600 dark:text-blue-400' };
  };

  const riskInfo = analytics ? getRiskLevel(Number(analytics.riskAssessment)) : null;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div>
              <CardTitle>Project Information</CardTitle>
              <CardDescription>Overview of your change management project</CardDescription>
            </div>
            <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm">
                  <Edit className="w-4 h-4 mr-2" />
                  Edit
                </Button>
              </DialogTrigger>
              <DialogContent>
                <form onSubmit={handleUpdateProject}>
                  <DialogHeader>
                    <DialogTitle>Edit Project</DialogTitle>
                    <DialogDescription>Update project details and status</DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label htmlFor="edit-name">Project Name</Label>
                      <Input
                        id="edit-name"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        disabled={updateProject.isPending}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="edit-description">Description</Label>
                      <Textarea
                        id="edit-description"
                        value={editDescription}
                        onChange={(e) => setEditDescription(e.target.value)}
                        disabled={updateProject.isPending}
                        rows={4}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="edit-status">Status</Label>
                      <Select value={editStatus} onValueChange={(value) => setEditStatus(value as ProjectStatus)} disabled={updateProject.isPending}>
                        <SelectTrigger id="edit-status">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="active">Active</SelectItem>
                          <SelectItem value="completed">Completed</SelectItem>
                          <SelectItem value="onHold">On Hold</SelectItem>
                          <SelectItem value="cancelled">Cancelled</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button type="button" variant="outline" onClick={() => setIsEditDialogOpen(false)} disabled={updateProject.isPending}>
                      Cancel
                    </Button>
                    <Button type="submit" disabled={updateProject.isPending}>
                      {updateProject.isPending ? 'Saving...' : 'Save Changes'}
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <p className="text-sm text-muted-foreground mb-1">Status</p>
            <Badge className={getStatusColor(project.status)}>{getStatusLabel(project.status)}</Badge>
          </div>
          <div>
            <p className="text-sm text-muted-foreground mb-1">Created</p>
            <p className="text-sm">{new Date(Number(project.createdAt) / 1000000).toLocaleDateString()}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground mb-1">Last Updated</p>
            <p className="text-sm">{new Date(Number(project.updatedAt) / 1000000).toLocaleDateString()}</p>
          </div>
        </CardContent>
      </Card>

      <div className="grid md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Users className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              Stakeholders
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stakeholders.length}</div>
            <p className="text-xs text-muted-foreground mt-1">Total stakeholders</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-green-600 dark:text-green-400" />
              Engagement
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{analytics ? Number(analytics.engagementLevel) : 0}</div>
            <p className="text-xs text-muted-foreground mt-1">Total engagement score</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-yellow-600 dark:text-yellow-400" />
              Risk Assessment
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className={`text-3xl font-bold ${riskInfo?.color || ''}`}>
              {analytics ? Number(analytics.riskAssessment) : 0}%
            </div>
            <p className="text-xs text-muted-foreground mt-1">{riskInfo?.label || 'No data'}</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
