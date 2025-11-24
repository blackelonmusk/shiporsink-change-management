import { useState } from 'react';
import { useAddStakeholder, useUpdateStakeholder, useRemoveStakeholder } from '../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Slider } from '@/components/ui/slider';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Plus, Edit, Trash2, UserCircle } from 'lucide-react';
import { toast } from 'sonner';
import type { ProjectId, Stakeholder, StakeholderId } from '../backend';

interface StakeholdersTabProps {
  projectId: ProjectId;
  stakeholders: Stakeholder[];
  isLoading: boolean;
}

export default function StakeholdersTab({ projectId, stakeholders, isLoading }: StakeholdersTabProps) {
  const addStakeholder = useAddStakeholder();
  const updateStakeholder = useUpdateStakeholder();
  const removeStakeholder = useRemoveStakeholder();

  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState('');

  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingStakeholder, setEditingStakeholder] = useState<Stakeholder | null>(null);
  const [editEngagement, setEditEngagement] = useState(0);
  const [editPerformance, setEditPerformance] = useState(0);
  const [editComments, setEditComments] = useState('');

  const handleAddStakeholder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newRole.trim()) {
      toast.error('Please fill in all fields');
      return;
    }

    try {
      await addStakeholder.mutateAsync({
        projectId,
        name: newName.trim(),
        role: newRole.trim(),
      });
      toast.success('Stakeholder added successfully!');
      setIsAddDialogOpen(false);
      setNewName('');
      setNewRole('');
    } catch (error) {
      toast.error('Failed to add stakeholder');
      console.error(error);
    }
  };

  const openEditDialog = (stakeholder: Stakeholder) => {
    setEditingStakeholder(stakeholder);
    setEditEngagement(Number(stakeholder.engagementScore));
    setEditPerformance(Number(stakeholder.performanceScore));
    setEditComments(stakeholder.comments);
    setIsEditDialogOpen(true);
  };

  const handleUpdateStakeholder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStakeholder) return;

    try {
      await updateStakeholder.mutateAsync({
        projectId,
        stakeholderId: editingStakeholder.id,
        engagementScore: BigInt(editEngagement),
        performanceScore: BigInt(editPerformance),
        comments: editComments.trim(),
      });
      toast.success('Stakeholder updated successfully!');
      setIsEditDialogOpen(false);
      setEditingStakeholder(null);
    } catch (error) {
      toast.error('Failed to update stakeholder');
      console.error(error);
    }
  };

  const handleRemoveStakeholder = async (stakeholderId: StakeholderId) => {
    try {
      await removeStakeholder.mutateAsync({ projectId, stakeholderId });
      toast.success('Stakeholder removed successfully');
    } catch (error) {
      toast.error('Failed to remove stakeholder');
      console.error(error);
    }
  };

  if (isLoading) {
    return (
      <div className="text-center py-12">
        <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-muted-foreground">Loading stakeholders...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Stakeholder Management</h3>
          <p className="text-sm text-muted-foreground">Add and rate stakeholders for this project</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Add Stakeholder
            </Button>
          </DialogTrigger>
          <DialogContent>
            <form onSubmit={handleAddStakeholder}>
              <DialogHeader>
                <DialogTitle>Add New Stakeholder</DialogTitle>
                <DialogDescription>Add a stakeholder to track their engagement</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="stakeholder-name">Name</Label>
                  <Input
                    id="stakeholder-name"
                    placeholder="e.g., John Smith"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    disabled={addStakeholder.isPending}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="stakeholder-role">Role</Label>
                  <Input
                    id="stakeholder-role"
                    placeholder="e.g., Department Manager"
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value)}
                    disabled={addStakeholder.isPending}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsAddDialogOpen(false)} disabled={addStakeholder.isPending}>
                  Cancel
                </Button>
                <Button type="submit" disabled={addStakeholder.isPending}>
                  {addStakeholder.isPending ? 'Adding...' : 'Add Stakeholder'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {stakeholders.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-16">
            <div className="bg-muted rounded-full p-6 mb-4">
              <UserCircle className="w-12 h-12 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-semibold mb-2">No stakeholders yet</h3>
            <p className="text-muted-foreground mb-6 text-center max-w-md">
              Add stakeholders to track their engagement and performance
            </p>
            <Button onClick={() => setIsAddDialogOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Add Your First Stakeholder
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {stakeholders.map((stakeholder) => (
            <Card key={stakeholder.id.toString()}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="bg-gradient-to-br from-purple-500 to-pink-500 p-2 rounded-full">
                      <UserCircle className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <CardTitle className="text-base">{stakeholder.name}</CardTitle>
                      <CardDescription className="text-sm">{stakeholder.role}</CardDescription>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" onClick={() => openEditDialog(stakeholder)}>
                      <Edit className="w-4 h-4" />
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Remove Stakeholder</AlertDialogTitle>
                          <AlertDialogDescription>
                            Are you sure you want to remove {stakeholder.name}? This action cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction onClick={() => handleRemoveStakeholder(stakeholder.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                            Remove
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-muted-foreground">Engagement</span>
                    <span className="font-medium">{Number(stakeholder.engagementScore)}/100</span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-blue-500 to-cyan-500 transition-all"
                      style={{ width: `${Number(stakeholder.engagementScore)}%` }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-muted-foreground">Performance</span>
                    <span className="font-medium">{Number(stakeholder.performanceScore)}/100</span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-green-500 to-emerald-500 transition-all"
                      style={{ width: `${Number(stakeholder.performanceScore)}%` }}
                    />
                  </div>
                </div>
                {stakeholder.comments && (
                  <div className="pt-2 border-t">
                    <p className="text-xs text-muted-foreground">{stakeholder.comments}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <form onSubmit={handleUpdateStakeholder}>
            <DialogHeader>
              <DialogTitle>Edit Stakeholder</DialogTitle>
              <DialogDescription>Update engagement and performance scores</DialogDescription>
            </DialogHeader>
            <div className="space-y-6 py-4">
              <div className="space-y-2">
                <Label>Engagement Score: {editEngagement}</Label>
                <Slider
                  value={[editEngagement]}
                  onValueChange={(value) => setEditEngagement(value[0])}
                  max={100}
                  step={1}
                  disabled={updateStakeholder.isPending}
                />
              </div>
              <div className="space-y-2">
                <Label>Performance Score: {editPerformance}</Label>
                <Slider
                  value={[editPerformance]}
                  onValueChange={(value) => setEditPerformance(value[0])}
                  max={100}
                  step={1}
                  disabled={updateStakeholder.isPending}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-comments">Comments</Label>
                <Textarea
                  id="edit-comments"
                  placeholder="Add notes about this stakeholder..."
                  value={editComments}
                  onChange={(e) => setEditComments(e.target.value)}
                  disabled={updateStakeholder.isPending}
                  rows={3}
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsEditDialogOpen(false)} disabled={updateStakeholder.isPending}>
                Cancel
              </Button>
              <Button type="submit" disabled={updateStakeholder.isPending}>
                {updateStakeholder.isPending ? 'Saving...' : 'Save Changes'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
