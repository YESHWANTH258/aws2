'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { 
  MessageSquare, AlertTriangle, Clock, Package, 
  Send, Plus, Filter, User, Calendar, Tag,
  ExclamationTriangle, Info, AlertCircle, CheckCircle
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { generateCommentId, generateTicketId } from '@/lib/id-generators';

interface Comment {
  id: string;
  taskId: string;
  userId: string;
  userName: string;
  userRole: 'engineer' | 'worker' | 'contractor';
  content: string;
  type: 'comment' | 'delay' | 'material' | 'issue';
  priority?: 'low' | 'medium' | 'high';
  createdAt: string;
  attachments?: string[];
  resolved?: boolean;
  resolvedBy?: string;
  resolvedAt?: string;
}

interface Ticket {
  id: string;
  taskId: string;
  title: string;
  description: string;
  type: 'delay' | 'material-shortage' | 'equipment-issue' | 'safety-concern' | 'other';
  priority: 'low' | 'medium' | 'high' | 'critical';
  status: 'open' | 'in-progress' | 'resolved' | 'closed';
  reportedBy: string;
  reportedByName: string;
  assignedTo?: string;
  createdAt: string;
  updatedAt: string;
  dueDate?: string;
  attachments?: string[];
  comments: Comment[];
}

interface TaskCommentsProps {
  taskId: string;
  currentUser: {
    id: string;
    name: string;
    role: 'engineer' | 'worker' | 'contractor';
  };
  className?: string;
}

// Mock data
const mockComments: Comment[] = [
  {
    id: 'CMT-001',
    taskId: 'TSK-748291-QWER',
    userId: 'WRK-345678-GHI',
    userName: 'John Martinez',
    userRole: 'worker',
    content: 'Started the foundation work. Weather conditions are good.',
    type: 'comment',
    createdAt: '2024-12-22T08:30:00Z'
  },
  {
    id: 'CMT-002',
    taskId: 'TSK-748291-QWER',
    userId: 'WRK-345678-GHI',
    userName: 'John Martinez',
    userRole: 'worker',
    content: 'We are facing a delay due to cement shortage. Expected delay of 2 days.',
    type: 'delay',
    priority: 'high',
    createdAt: '2024-12-22T14:15:00Z'
  },
  {
    id: 'CMT-003',
    taskId: 'TSK-748291-QWER',
    userId: 'ENG-123456-ABC',
    userName: 'Sarah Johnson',
    userRole: 'engineer',
    content: 'I will arrange for cement delivery by tomorrow. Please continue with other prep work.',
    type: 'comment',
    createdAt: '2024-12-22T15:00:00Z'
  }
];

const mockTickets: Ticket[] = [
  {
    id: 'TCK-001',
    taskId: 'TSK-748291-QWER',
    title: 'Cement Shortage - Foundation Work',
    description: 'We need 50 bags of cement to continue foundation work. Current stock is insufficient.',
    type: 'material-shortage',
    priority: 'high',
    status: 'open',
    reportedBy: 'WRK-345678-GHI',
    reportedByName: 'John Martinez',
    createdAt: '2024-12-22T14:15:00Z',
    updatedAt: '2024-12-22T14:15:00Z',
    dueDate: '2024-12-25T00:00:00Z',
    comments: []
  }
];

export function TaskComments({ taskId, currentUser, className }: TaskCommentsProps) {
  const [comments, setComments] = useState<Comment[]>(mockComments.filter(c => c.taskId === taskId));
  const [tickets, setTickets] = useState<Ticket[]>(mockTickets.filter(t => t.taskId === taskId));
  const [newComment, setNewComment] = useState('');
  const [commentType, setCommentType] = useState<'comment' | 'delay' | 'material' | 'issue'>('comment');
  const [showTicketForm, setShowTicketForm] = useState(false);
  const [newTicket, setNewTicket] = useState({
    title: '',
    description: '',
    type: 'other' as Ticket['type'],
    priority: 'medium' as Ticket['priority']
  });
  const { toast } = useToast();

  const handleSubmitComment = async () => {
    if (!newComment.trim()) {
      toast({
        title: "Empty Comment",
        description: "Please enter a comment before submitting",
        variant: "destructive"
      });
      return;
    }

    const comment: Comment = {
      id: generateCommentId(),
      taskId,
      userId: currentUser.id,
      userName: currentUser.name,
      userRole: currentUser.role,
      content: newComment,
      type: commentType,
      priority: commentType !== 'comment' ? 'medium' : undefined,
      createdAt: new Date().toISOString()
    };

    setComments(prev => [comment, ...prev]);
    setNewComment('');
    setCommentType('comment');

    toast({
      title: "Comment Added",
      description: `Your ${commentType} has been posted`,
      variant: "default"
    });
  };

  const handleCreateTicket = async () => {
    if (!newTicket.title.trim() || !newTicket.description.trim()) {
      toast({
        title: "Incomplete Ticket",
        description: "Please fill in all required fields",
        variant: "destructive"
      });
      return;
    }

    const ticket: Ticket = {
      id: generateTicketId(),
      taskId,
      title: newTicket.title,
      description: newTicket.description,
      type: newTicket.type,
      priority: newTicket.priority,
      status: 'open',
      reportedBy: currentUser.id,
      reportedByName: currentUser.name,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      comments: []
    };

    setTickets(prev => [ticket, ...prev]);
    setNewTicket({ title: '', description: '', type: 'other', priority: 'medium' });
    setShowTicketForm(false);

    toast({
      title: "Ticket Created",
      description: `Ticket ${ticket.id} has been created successfully`,
      variant: "default"
    });
  };

  const getCommentIcon = (type: Comment['type']) => {
    switch (type) {
      case 'delay': return <Clock className="h-4 w-4 text-orange-600" />;
      case 'material': return <Package className="h-4 w-4 text-blue-600" />;
      case 'issue': return <AlertTriangle className="h-4 w-4 text-red-600" />;
      default: return <MessageSquare className="h-4 w-4 text-gray-600" />;
    }
  };

  const getCommentTypeColor = (type: Comment['type']) => {
    switch (type) {
      case 'delay': return 'border-orange-200 bg-orange-50';
      case 'material': return 'border-blue-200 bg-blue-50';
      case 'issue': return 'border-red-200 bg-red-50';
      default: return 'border-gray-200 bg-white';
    }
  };

  const getTicketStatusColor = (status: Ticket['status']) => {
    switch (status) {
      case 'open': return 'bg-red-100 text-red-800';
      case 'in-progress': return 'bg-yellow-100 text-yellow-800';
      case 'resolved': return 'bg-green-100 text-green-800';
      case 'closed': return 'bg-gray-100 text-gray-800';
    }
  };

  const getTicketPriorityColor = (priority: Ticket['priority']) => {
    switch (priority) {
      case 'critical': return 'bg-red-600 text-white';
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
    }
  };

  const getUserRoleColor = (role: string) => {
    switch (role) {
      case 'engineer': return 'bg-blue-100 text-blue-800';
      case 'worker': return 'bg-green-100 text-green-800';
      case 'contractor': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-semibold flex items-center gap-2">
          <MessageSquare className="h-5 w-5" />
          Task Comments & Issues
        </h3>
        <Button
          onClick={() => setShowTicketForm(!showTicketForm)}
          variant="outline"
          size="sm"
        >
          <Plus className="h-4 w-4 mr-2" />
          Create Ticket
        </Button>
      </div>

      {/* Tickets Section */}
      {tickets.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-orange-600" />
              Open Tickets ({tickets.length})
            </CardTitle>
            <CardDescription>
              Issues and requests that need attention
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {tickets.map(ticket => (
                <div
                  key={ticket.id}
                  className="border rounded-lg p-4 hover:shadow-sm transition-shadow"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h4 className="font-semibold">{ticket.title}</h4>
                        <Badge variant="outline" className="font-mono text-xs">
                          {ticket.id}
                        </Badge>
                        <Badge className={getTicketStatusColor(ticket.status)}>
                          {ticket.status.replace('-', ' ').toUpperCase()}
                        </Badge>
                        <Badge className={getTicketPriorityColor(ticket.priority)}>
                          {ticket.priority.toUpperCase()}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">{ticket.description}</p>
                      <div className="flex items-center gap-4 text-xs text-gray-500">
                        <span>Reported by: {ticket.reportedByName}</span>
                        <span>Type: {ticket.type.replace('-', ' ')}</span>
                        <span>{formatDistanceToNow(new Date(ticket.createdAt), { addSuffix: true })}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Create Ticket Form */}
      {showTicketForm && (
        <Card className="border-orange-200 bg-orange-50">
          <CardHeader>
            <CardTitle className="text-orange-800">Create New Ticket</CardTitle>
            <CardDescription className="text-orange-600">
              Report an issue, delay, or material shortage
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="ticket-title">Title</Label>
                <Input
                  id="ticket-title"
                  value={newTicket.title}
                  onChange={(e) => setNewTicket(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="Brief summary of the issue"
                />
              </div>
              <div>
                <Label htmlFor="ticket-type">Type</Label>
                <Select 
                  value={newTicket.type} 
                  onValueChange={(value) => setNewTicket(prev => ({ ...prev, type: value as Ticket['type'] }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="delay">Project Delay</SelectItem>
                    <SelectItem value="material-shortage">Material Shortage</SelectItem>
                    <SelectItem value="equipment-issue">Equipment Issue</SelectItem>
                    <SelectItem value="safety-concern">Safety Concern</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div>
              <Label htmlFor="ticket-priority">Priority</Label>
              <Select 
                value={newTicket.priority} 
                onValueChange={(value) => setNewTicket(prev => ({ ...prev, priority: value as Ticket['priority'] }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="critical">Critical</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="ticket-description">Description</Label>
              <Textarea
                id="ticket-description"
                value={newTicket.description}
                onChange={(e) => setNewTicket(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Detailed description of the issue..."
                rows={4}
              />
            </div>

            <div className="flex gap-2">
              <Button onClick={handleCreateTicket}>
                <AlertTriangle className="h-4 w-4 mr-2" />
                Create Ticket
              </Button>
              <Button variant="outline" onClick={() => setShowTicketForm(false)}>
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Comment Form */}
      <Card>
        <CardHeader>
          <CardTitle>Add Comment</CardTitle>
          <CardDescription>
            Share updates, report issues, or ask questions about this task
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="comment-type">Comment Type</Label>
            <Select value={commentType} onValueChange={(value) => setCommentType(value as Comment['type'])}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="comment">General Comment</SelectItem>
                <SelectItem value="delay">Report Delay</SelectItem>
                <SelectItem value="material">Material Request</SelectItem>
                <SelectItem value="issue">Report Issue</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="new-comment">Comment</Label>
            <Textarea
              id="new-comment"
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder={
                commentType === 'delay' ? 'Describe the delay and expected duration...' :
                commentType === 'material' ? 'Specify the materials needed...' :
                commentType === 'issue' ? 'Describe the issue in detail...' :
                'Share an update about this task...'
              }
              rows={3}
            />
          </div>

          <Button onClick={handleSubmitComment} className="w-full">
            <Send className="h-4 w-4 mr-2" />
            Post Comment
          </Button>
        </CardContent>
      </Card>

      {/* Comments List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            Comments ({comments.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {comments.length === 0 ? (
            <div className="text-center py-8">
              <MessageSquare className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              <h4 className="text-lg font-semibold text-gray-600">No comments yet</h4>
              <p className="text-gray-500">Be the first to comment on this task</p>
            </div>
          ) : (
            <div className="space-y-4">
              {comments.map(comment => (
                <div
                  key={comment.id}
                  className={`border rounded-lg p-4 ${getCommentTypeColor(comment.type)}`}
                >
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-full bg-white shadow-sm">
                      {getCommentIcon(comment.type)}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="font-medium">{comment.userName}</span>
                        <Badge className={getUserRoleColor(comment.userRole)} variant="secondary">
                          {comment.userRole}
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          {comment.type.replace('-', ' ')}
                        </Badge>
                        {comment.priority && (
                          <Badge className={getTicketPriorityColor(comment.priority)}>
                            {comment.priority}
                          </Badge>
                        )}
                      </div>
                      <p className="text-gray-800 mb-2">{comment.content}</p>
                      <p className="text-xs text-gray-500">
                        {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
                      </p>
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