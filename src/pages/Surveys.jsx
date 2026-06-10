import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { db } from '@/api/supabaseClient';
import { useAuth } from '@/lib/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { BarChart3, Users, Clock, Plus, ChevronRight } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import SEO from '@/components/shared/SEO';

function SurveyCard({ survey }) {
  const timeAgo = survey.created_date ? formatDistanceToNow(new Date(survey.created_date), { addSuffix: true }) : '';

  return (
    <Link to={`/survey/${survey.id}`}>
      <Card className="hover:border-primary/20 hover:shadow-lg hover:shadow-primary/5 transition-all cursor-pointer">
        <CardContent className="p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <Badge variant={survey.status === 'active' ? 'default' : 'secondary'}>
                  {survey.status}
                </Badge>
                {survey.is_anonymous && <Badge variant="outline">Anonymous</Badge>}
              </div>
              <h3 className="font-heading font-semibold text-base mb-1">{survey.title}</h3>
              {survey.description && (
                <p className="text-sm text-muted-foreground line-clamp-2">{survey.description}</p>
              )}
              <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
                <span className="flex items-center gap-1"><Users className="w-3 h-3" /> {survey.response_count || 0} responses</span>
                <span className="flex items-center gap-1"><BarChart3 className="w-3 h-3" /> {survey.questions?.length || 0} questions</span>
                <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {timeAgo}</span>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-muted-foreground shrink-0 mt-2" />
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

export default function Surveys() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const { data: surveys = [], isLoading } = useQuery({
    queryKey: ['surveys'],
    queryFn: () => db.entities.Survey.list('-created_date', 50),
  });

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <SEO
        title="Surveys"
        description="Participate in community surveys and polls, and share your opinion."
        url="/surveys"
      />
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-heading font-bold text-2xl sm:text-3xl flex items-center gap-2">
            <BarChart3 className="w-7 h-7 text-primary" /> Surveys
          </h1>
          <p className="text-muted-foreground mt-1">Participate in community surveys and share your opinion</p>
        </div>
        {user && (
          <Button onClick={() => navigate('/create-survey')} className="rounded-full">
            <Plus className="w-4 h-4 mr-2" /> Create Survey
          </Button>
        )}
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1,2,3].map(i => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-5">
                <div className="h-4 bg-muted rounded w-1/4 mb-2" />
                <div className="h-5 bg-muted rounded w-3/4 mb-2" />
                <div className="h-3 bg-muted rounded w-1/2" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : surveys.length === 0 ? (
        <div className="text-center py-16 bg-card rounded-xl border border-dashed border-border">
          <BarChart3 className="w-12 h-12 mx-auto text-muted-foreground/30 mb-3" />
          <p className="text-muted-foreground mb-4">No surveys yet</p>
          {user && <Button onClick={() => navigate('/create-survey')}>Create the first survey</Button>}
        </div>
      ) : (
        <div className="space-y-3">
          {surveys.map(survey => <SurveyCard key={survey.id} survey={survey} />)}
        </div>
      )}
    </div>
  );
}
