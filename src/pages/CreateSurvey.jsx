import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { db } from '@/api/supabaseClient';
import { useAuth } from '@/lib/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { ArrowLeft, Plus, Trash2, Send } from 'lucide-react';

export default function CreateSurvey() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: '',
    description: '',
    is_anonymous: false,
    questions: [{ id: '1', type: 'multiple_choice', question: '', options: ['', ''] }],
  });

  const createMutation = useMutation({
    mutationFn: (data) => db.entities.Survey.create(data),
    onSuccess: (survey) => navigate(`/survey/${survey.id}`),
  });

  const addQuestion = () => {
    setForm(prev => ({
      ...prev,
      questions: [...prev.questions, {
        id: String(Date.now()),
        type: 'multiple_choice',
        question: '',
        options: ['', ''],
      }],
    }));
  };

  const updateQuestion = (index, field, value) => {
    setForm(prev => ({
      ...prev,
      questions: prev.questions.map((q, i) => i === index ? { ...q, [field]: value } : q),
    }));
  };

  const removeQuestion = (index) => {
    if (form.questions.length <= 1) return;
    setForm(prev => ({ ...prev, questions: prev.questions.filter((_, i) => i !== index) }));
  };

  const addOption = (qIndex) => {
    setForm(prev => ({
      ...prev,
      questions: prev.questions.map((q, i) =>
        i === qIndex ? { ...q, options: [...(q.options || []), ''] } : q
      ),
    }));
  };

  const updateOption = (qIndex, oIndex, value) => {
    setForm(prev => ({
      ...prev,
      questions: prev.questions.map((q, i) =>
        i === qIndex ? { ...q, options: q.options.map((o, j) => j === oIndex ? value : o) } : q
      ),
    }));
  };

  const removeOption = (qIndex, oIndex) => {
    setForm(prev => ({
      ...prev,
      questions: prev.questions.map((q, i) =>
        i === qIndex ? { ...q, options: q.options.filter((_, j) => j !== oIndex) } : q
      ),
    }));
  };

  const handleSubmit = () => {
    createMutation.mutate({
      ...form,
      author_id: user.id,
      author_name: user.full_name || 'Anonymous',
      status: 'active',
    });
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <Button variant="ghost" size="sm" onClick={() => navigate(-1)} className="mb-6">
        <ArrowLeft className="w-4 h-4 mr-2" /> Back
      </Button>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="font-heading text-2xl">Create Survey</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Survey Title</Label>
            <Input
              placeholder="What's your survey about?"
              value={form.title}
              onChange={(e) => setForm(prev => ({ ...prev, title: e.target.value }))}
            />
          </div>
          <div className="space-y-2">
            <Label>Description (optional)</Label>
            <Textarea
              placeholder="Briefly describe the purpose of this survey"
              value={form.description}
              onChange={(e) => setForm(prev => ({ ...prev, description: e.target.value }))}
            />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <Switch checked={form.is_anonymous} onCheckedChange={(v) => setForm(prev => ({ ...prev, is_anonymous: v }))} />
            Allow anonymous responses
          </label>
        </CardContent>
      </Card>

      {/* Questions */}
      <div className="space-y-4 mb-6">
        {form.questions.map((q, qIndex) => (
          <Card key={q.id}>
            <CardContent className="p-5 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 space-y-3">
                  <div className="flex gap-3">
                    <span className="text-sm font-medium text-muted-foreground mt-2 shrink-0">Q{qIndex + 1}</span>
                    <Input
                      placeholder="Enter your question"
                      value={q.question}
                      onChange={(e) => updateQuestion(qIndex, 'question', e.target.value)}
                    />
                  </div>
                  <Select value={q.type} onValueChange={(v) => updateQuestion(qIndex, 'type', v)}>
                    <SelectTrigger className="w-48">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="multiple_choice">Multiple Choice</SelectItem>
                      <SelectItem value="rating">Rating Scale</SelectItem>
                      <SelectItem value="open_text">Open Text</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button variant="ghost" size="icon" onClick={() => removeQuestion(qIndex)} disabled={form.questions.length <= 1}>
                  <Trash2 className="w-4 h-4 text-destructive" />
                </Button>
              </div>

              {q.type === 'multiple_choice' && (
                <div className="space-y-2 ml-8">
                  {q.options?.map((option, oIndex) => (
                    <div key={oIndex} className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded-full border-2 border-muted-foreground/30 shrink-0" />
                      <Input
                        placeholder={`Option ${oIndex + 1}`}
                        value={option}
                        onChange={(e) => updateOption(qIndex, oIndex, e.target.value)}
                        className="flex-1"
                      />
                      {q.options.length > 2 && (
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => removeOption(qIndex, oIndex)}>
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      )}
                    </div>
                  ))}
                  <Button variant="ghost" size="sm" onClick={() => addOption(qIndex)} className="text-primary ml-6">
                    <Plus className="w-3 h-3 mr-1" /> Add Option
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <Button variant="outline" onClick={addQuestion} className="w-full mb-6">
        <Plus className="w-4 h-4 mr-2" /> Add Question
      </Button>

      <Button onClick={handleSubmit} disabled={!form.title || form.questions.some(q => !q.question) || createMutation.isPending} className="w-full" size="lg">
        <Send className="w-4 h-4 mr-2" /> Publish Survey
      </Button>
    </div>
  );
}