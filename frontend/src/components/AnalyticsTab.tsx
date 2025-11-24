import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { TrendingUp, TrendingDown, AlertTriangle, CheckCircle2 } from 'lucide-react';
import type { Project, Stakeholder, ProjectAnalytics } from '../backend';

interface AnalyticsTabProps {
  project: Project;
  stakeholders: Stakeholder[];
  analytics: ProjectAnalytics | null | undefined;
  isLoading: boolean;
}

export default function AnalyticsTab({ project, stakeholders, analytics, isLoading }: AnalyticsTabProps) {
  if (isLoading) {
    return (
      <div className="text-center py-12">
        <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-muted-foreground">Loading analytics...</p>
      </div>
    );
  }

  const riskLevel = analytics ? Number(analytics.riskAssessment) : 0;
  const engagementLevel = analytics ? Number(analytics.engagementLevel) : 0;

  const getRiskColor = (risk: number) => {
    if (risk >= 75) return 'text-red-600 dark:text-red-400';
    if (risk >= 50) return 'text-yellow-600 dark:text-yellow-400';
    if (risk >= 25) return 'text-green-600 dark:text-green-400';
    return 'text-blue-600 dark:text-blue-400';
  };

  const getRiskLabel = (risk: number) => {
    if (risk >= 75) return 'High Risk';
    if (risk >= 50) return 'Medium Risk';
    if (risk >= 25) return 'Low Risk';
    return 'Minimal Risk';
  };

  const getRiskIcon = (risk: number) => {
    if (risk >= 50) return <AlertTriangle className="w-6 h-6" />;
    return <CheckCircle2 className="w-6 h-6" />;
  };

  const avgEngagement = stakeholders.length > 0
    ? stakeholders.reduce((sum, s) => sum + Number(s.engagementScore), 0) / stakeholders.length
    : 0;

  const avgPerformance = stakeholders.length > 0
    ? stakeholders.reduce((sum, s) => sum + Number(s.performanceScore), 0) / stakeholders.length
    : 0;

  const highPerformers = stakeholders.filter(s => Number(s.performanceScore) >= 75).length;
  const lowEngagement = stakeholders.filter(s => Number(s.engagementScore) < 50).length;

  return (
    <div className="space-y-6">
      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <div className={getRiskColor(riskLevel)}>
                {getRiskIcon(riskLevel)}
              </div>
              Risk Assessment
            </CardTitle>
            <CardDescription>Overall project risk level based on stakeholder engagement</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="flex justify-between mb-2">
                <span className="text-sm font-medium">Risk Level</span>
                <span className={`text-sm font-bold ${getRiskColor(riskLevel)}`}>
                  {riskLevel}% - {getRiskLabel(riskLevel)}
                </span>
              </div>
              <Progress value={riskLevel} className="h-3" />
            </div>
            <div className="pt-4 border-t space-y-2">
              <p className="text-sm text-muted-foreground">
                {riskLevel >= 75 && 'Critical attention needed. Low stakeholder engagement poses significant risk to project success.'}
                {riskLevel >= 50 && riskLevel < 75 && 'Moderate risk detected. Consider strategies to improve stakeholder engagement.'}
                {riskLevel >= 25 && riskLevel < 50 && 'Project is on track with acceptable risk levels. Continue monitoring engagement.'}
                {riskLevel < 25 && 'Excellent! Project shows strong stakeholder engagement and minimal risk.'}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              Engagement Overview
            </CardTitle>
            <CardDescription>Total stakeholder engagement metrics</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="flex justify-between mb-2">
                <span className="text-sm font-medium">Total Engagement</span>
                <span className="text-sm font-bold">{engagementLevel}</span>
              </div>
              <Progress value={Math.min(engagementLevel, 100)} className="h-3" />
            </div>
            <div className="grid grid-cols-2 gap-4 pt-4 border-t">
              <div>
                <p className="text-2xl font-bold">{stakeholders.length}</p>
                <p className="text-xs text-muted-foreground">Total Stakeholders</p>
              </div>
              <div>
                <p className="text-2xl font-bold">{avgEngagement.toFixed(0)}</p>
                <p className="text-xs text-muted-foreground">Avg Engagement</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Average Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold mb-2">{avgPerformance.toFixed(1)}</div>
            <Progress value={avgPerformance} className="h-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">High Performers</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold mb-2 text-green-600 dark:text-green-400">{highPerformers}</div>
            <p className="text-xs text-muted-foreground">Stakeholders with 75+ performance</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Low Engagement</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold mb-2 text-yellow-600 dark:text-yellow-400">{lowEngagement}</div>
            <p className="text-xs text-muted-foreground">Stakeholders below 50 engagement</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Stakeholder Performance Breakdown</CardTitle>
          <CardDescription>Individual stakeholder metrics</CardDescription>
        </CardHeader>
        <CardContent>
          {stakeholders.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">No stakeholders to display</p>
          ) : (
            <div className="space-y-4">
              {stakeholders.map((stakeholder) => (
                <div key={stakeholder.id.toString()} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <h4 className="font-semibold">{stakeholder.name}</h4>
                      <p className="text-sm text-muted-foreground">{stakeholder.role}</p>
                    </div>
                    <div className="flex gap-2">
                      {Number(stakeholder.engagementScore) >= 75 ? (
                        <TrendingUp className="w-5 h-5 text-green-600 dark:text-green-400" />
                      ) : Number(stakeholder.engagementScore) < 50 ? (
                        <TrendingDown className="w-5 h-5 text-red-600 dark:text-red-400" />
                      ) : null}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-muted-foreground">Engagement</span>
                        <span className="font-medium">{Number(stakeholder.engagementScore)}</span>
                      </div>
                      <Progress value={Number(stakeholder.engagementScore)} className="h-2" />
                    </div>
                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-muted-foreground">Performance</span>
                        <span className="font-medium">{Number(stakeholder.performanceScore)}</span>
                      </div>
                      <Progress value={Number(stakeholder.performanceScore)} className="h-2" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
