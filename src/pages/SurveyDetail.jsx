import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { db } from '@/api/supabaseClient';
import { useAuth } from '@/lib/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { ArrowLeft, Users, CheckCircle, BarChart3 } from 'lucide-react';
import StarRating from '@/components/shared/StarRating';

export default function SurveyDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const { data: surveys = [], isLoading } = useQuery({
    queryKey: ['survey', id],
    queryFn: () => db.entities.Survey.filter({ id }, '', 1),
  });
  const survey = surveys[0];

  const { data: responses = [] } = useQuery({
    queryKey: ['survey-responses', id],
    queryFn: () => db.entities.SurveyResponse.filter({ survey_id: id }),
    enabled: !!id,
  });

  const submitMutation = useMutation({
    mutationFn: (data) => db.entities.SurveyResponse.create(data),
    onSuccess: () => setSubmitted(true),
  });

  const handleSubmit = () => {
    const formattedAnswers = Object.entries(answers).map(([questionId, value]) => ({
      question_id: questionId,
      answer: typeof value === 'string' ? value : '',
      rating: typeof value === 'number' ? value : 0,
      selected_options: Array.isArray(value) ? value : typeof value === 'string' ? [value] : [],
    }));

    submitMutation.mutate({
      survey_id: id,
      respondent_id: user?.id || null,
      respondent_name: user?.full_name || 'Anonymous',
      answers: formattedAnswers,
      is_anonymous: survey?.is_anonymous || false,
    });
  };

  if (isLoading) {
    return <div className="max-w-3xl mx-auto px-4 py-8"><div className="animate-pulse h-64 bg-muted rounded-xl" /></div>;
  }

  if (!survey) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <h2 className="text-2xl font-bold mb-2">Survey not found</h2>
        <Button onClick={() => navigate('/surveys')}>Back to Surveys</Button>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <CheckCircle className="w-16 h-16 mx-auto text-green-500 mb-4" />
        <h2 className="font-heading font-bold text-2xl mb-2">Thank you!</h2>
        <p className="text-muted-foreground mb-6">Your response has been recorded.</p>
        <Button onClick={() => navigate('/surveys')}>Back to Surveys</Button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <Button variant="ghost" size="sm" onClick={() => navigate(-1)} className="mb-6">
        <ArrowLeft className="w-4 h-4 mr-2" /> Back
      </Button>

      <Card className="mb-8">
        <CardHeader>
          <div className="flex items-center gap-2 mb-2">
            <Badge variant={survey.status === 'active' ? 'default' : 'secondary'}>{survey.status}</Badge>
            {survey.is_anonymous && <Badge variant="outline">Anonymous</Badge>}
          </div>
          <CardTitle className="font-heading text-2xl">{survey.title}</CardTitle>
          {survey.description && <p className="text-muted-foreground mt-2">{survey.description}</p>}
          <div className="flex items-center gap-3 text-sm text-muted-foreground mt-3">
            <span className="flex items-center gap-1"><Users className="w-4 h-4" /> {responses.length} responses</span>
            <span className="flex items-center gap-1"><BarChart3 className="w-4 h-4" /> {survey.questions?.length || 0} questions</span>
          </div>
        </CardHeader>
      </Card>

      {survey.status === 'closed' ? (
        <div className="text-center py-12 bg-card rounded-xl border border-border">
          <p className="text-muted-foreground">This survey is closed.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {survey.questions?.map((q, index) => (
            <Card key={q.id || index}>
              <CardContent className="p-5">
                <Label className="text-base font-medium mb-3 block">
                  {index + 1}. {q.question}
                </Label>

                {q.type === 'multiple_choice' && (
                  <RadioGroup
                    value={answers[q.id] || ''}
                    onValueChange={(v) => setAnswers(prev => ({ ...prev, [q.id]: v }))}
                    className="space-y-2"
                  >
                    {q.options?.map((option, i) => (
                      <div key={i} className="flex items-center space-x-3 p-3 rounded-lg hover:bg-secondary transition-colors">
                        <RadioGroupItem value={option} id={`${q.id}-${i}`} />
                        <Label htmlFor={`${q.id}-${i}`} className="cursor-pointer flex-1">{option}</Label>
                      </div>
                    ))}
                  </RadioGroup>
                )}

                {q.type === 'rating' && (
                  <div className="py-2">
                    <StarRating rating={answers[q.id] || 0} onRate={(r) => setAnswers(prev => ({ ...prev, [q.id]: r }))} size="lg" />
                  </div>
                )}

                {q.type === 'open_text' && (
                  <Textarea
                    placeholder="Type your answer..."
                    value={answers[q.id] || ''}
                    onChange={(e) => setAnswers(prev => ({ ...prev, [q.id]: e.target.value }))}
                    className="min-h-[100px]"
                  />
                )}
              </CardContent>
            </Card>
          ))}

          <Button onClick={handleSubmit} disabled={submitMutation.isPending} className="w-full" size="lg">
            Submit Response
          </Button>
        </div>
      )}
    </div>
  );
}