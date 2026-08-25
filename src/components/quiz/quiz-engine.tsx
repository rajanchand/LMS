'use client';

import React, { useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  HelpCircle,
  CheckCircle2,
  XCircle,
  Clock,
  Award,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Sparkles,
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
  CheckSquare,
  Square,
  Circle,
} from 'lucide-react';
import { submitQuizAction } from '@/actions/quiz.actions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';

interface QuizEngineProps {
  quiz: any;
  attempts: any[];
  userId: string;
}

export function QuizEngine({ quiz, attempts, userId }: QuizEngineProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, { selectedOptionIds: string[]; textAnswer?: string }>>({});
  const [submittedResult, setSubmittedResult] = useState<any>(null);

  const questions = quiz.questions || [];
  const totalQuestions = questions.length;
  const currentQuestion = questions[currentQuestionIndex];

  const maxAttempts = quiz.maxAttempts || 3;
  const usedAttempts = attempts.length;
  const canAttempt = usedAttempts < maxAttempts;

  // Handle Option selection
  const handleSelectOption = (questionId: string, optionId: string, isSingle: boolean) => {
    setAnswers((prev) => {
      const existing = prev[questionId]?.selectedOptionIds || [];
      if (isSingle) {
        return {
          ...prev,
          [questionId]: { selectedOptionIds: [optionId] },
        };
      } else {
        const next = existing.includes(optionId)
          ? existing.filter((id) => id !== optionId)
          : [...existing, optionId];
        return {
          ...prev,
          [questionId]: { selectedOptionIds: next },
        };
      }
    });
  };

  const handleTextAnswer = (questionId: string, text: string) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: { selectedOptionIds: [], textAnswer: text },
    }));
  };

  const handleSubmit = async () => {
    const formattedAnswers = questions.map((q: any) => ({
      questionId: q.id,
      selectedOptionIds: answers[q.id]?.selectedOptionIds || [],
      textAnswer: answers[q.id]?.textAnswer || '',
    }));

    startTransition(async () => {
      const res: any = await submitQuizAction({
        quizId: quiz.id,
        answers: formattedAnswers,
      });

      if (res && res.success) {
        setSubmittedResult(res);
        if (res.passed) {
          toast.success(`Congratulations! You passed with ${res.score}% 🎉`);
        } else {
          toast.error(`Score: ${res.score}%. Pass mark is ${res.passPercentage}%.`);
        }
        router.refresh();
      } else {
        toast.error(res?.error || 'Failed to submit quiz.');
      }
    });
  };

  // Result Screen
  if (submittedResult) {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <Card className="border border-slate-200/90 shadow-lg text-center p-8 bg-white rounded-lg">
          <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-lg bg-slate-50 border border-slate-100">
            {submittedResult.passed ? (
              <CheckCircle2 className="h-12 w-12 text-emerald-600" />
            ) : (
              <XCircle className="h-12 w-12 text-rose-600" />
            )}
          </div>

          <Badge
            className={`text-xs px-3 py-1 font-bold uppercase tracking-wider mb-2 ${
              submittedResult.passed
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-rose-50 text-rose-700 border-rose-200'
            }`}
          >
            {submittedResult.passed ? 'Assessment Passed' : 'Assessment Not Passed'}
          </Badge>

          <CardTitle className="text-3xl font-bold text-slate-900 mt-2">
            Final Score: {submittedResult.score}%
          </CardTitle>
          <CardDescription className="text-xs text-slate-500 mt-1">
            Required threshold: {submittedResult.passPercentage}%
          </CardDescription>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Button variant="outline" asChild className="rounded-xl text-xs">
              <Link href={`/learn/${quiz.courseId}`}>
                <ChevronLeft className="h-4 w-4 mr-1.5" /> Back to Course
              </Link>
            </Button>

            {submittedResult.passed ? (
              <Button asChild className="rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs shadow-xs">
                <Link href="/certificates">
                  View Verified Certificate <Award className="h-4 w-4 ml-1.5" />
                </Link>
              </Button>
            ) : canAttempt ? (
              <Button
                onClick={() => {
                  setSubmittedResult(null);
                  setAnswers({});
                  setCurrentQuestionIndex(0);
                }}
                className="rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs shadow-xs"
              >
                <RotateCcw className="h-4 w-4 mr-1.5" /> Retake Quiz ({maxAttempts - (usedAttempts + 1)} attempts left)
              </Button>
            ) : (
              <p className="text-xs text-rose-600 font-semibold">Maximum attempts reached for this assessment.</p>
            )}
          </div>
        </Card>
      </div>
    );
  }

  if (totalQuestions === 0) {
    return (
      <Card className="max-w-2xl mx-auto p-8 text-center border-dashed border-slate-200 bg-white rounded-lg">
        <HelpCircle className="h-10 w-10 text-slate-300 mx-auto mb-2" />
        <CardTitle className="text-base text-slate-900">No questions added yet</CardTitle>
        <CardDescription className="text-xs text-slate-500 mt-1">
          This assessment does not have any questions configured.
        </CardDescription>
        <Button asChild className="mt-4 rounded-xl" variant="outline">
          <Link href={`/learn/${quiz.courseId}`}>Return to Course</Link>
        </Button>
      </Card>
    );
  }

  const selectedForCurrent = answers[currentQuestion.id]?.selectedOptionIds || [];
  const isSingle =
    currentQuestion.type === 'SINGLE_CHOICE' || currentQuestion.type === 'TRUE_FALSE';
  const isMultiple = currentQuestion.type === 'MULTIPLE_CHOICE';
  const isParagraph = currentQuestion.type === 'SHORT_ANSWER';

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Quiz Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-200/90 bg-white p-5 rounded-lg border shadow-2xs">
        <div>
          <Link
            href={`/learn/${quiz.courseId}`}
            className="inline-flex items-center gap-1.5 text-xs text-indigo-600 font-semibold hover:text-indigo-800 mb-1"
          >
            <ChevronLeft className="h-3.5 w-3.5" /> Exit to Course
          </Link>
          <h1 className="text-xl font-bold tracking-tight text-slate-900">{quiz.title}</h1>
        </div>

        <div className="text-right">
          <Badge className="text-[10px] font-bold bg-indigo-50 text-indigo-700 border-indigo-100">
            Question {currentQuestionIndex + 1} of {totalQuestions}
          </Badge>
          <p className="text-[11px] text-slate-400 font-medium mt-1">Pass mark: {quiz.passPercentage}%</p>
        </div>
      </div>

      <Progress value={((currentQuestionIndex + 1) / totalQuestions) * 100} className="h-2 bg-slate-100" />

      {/* Question Card */}
      <Card className="border border-slate-200/90 shadow-2xs bg-white rounded-lg overflow-hidden">
        <CardHeader className="p-6 pb-4 border-b border-slate-100 bg-slate-50/50">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1.5">
            <span className="font-bold uppercase tracking-wider text-indigo-600 text-[10px]">
              {currentQuestion.type === 'TRUE_FALSE' && '⚖️ True / False Question'}
              {currentQuestion.type === 'SINGLE_CHOICE' && '🔘 Single Choice (Select 1)'}
              {currentQuestion.type === 'MULTIPLE_CHOICE' && '☑️ Multiple Choice (Select All That Apply)'}
              {currentQuestion.type === 'SHORT_ANSWER' && '📝 Paragraph / Written Response'}
              {' '}• {currentQuestion.points} {currentQuestion.points === 1 ? 'Point' : 'Points'}
            </span>
          </div>
          <CardTitle className="text-base font-bold text-slate-900 leading-relaxed">
            {currentQuestion.text}
          </CardTitle>
        </CardHeader>

        <CardContent className="p-6 pt-4 space-y-3">
          {/* 📝 Paragraph / Free-Text Response */}
          {isParagraph && (
            <div className="space-y-2">
              <Textarea
                placeholder="Type your detailed explanation or answer response here..."
                value={answers[currentQuestion.id]?.textAnswer || ''}
                onChange={(e) => handleTextAnswer(currentQuestion.id, e.target.value)}
                className="w-full p-4 rounded-xl border border-slate-200 text-xs focus:ring-1 focus:ring-indigo-500 leading-relaxed"
                rows={5}
              />
              <p className="text-[11px] text-slate-400">
                Your response will be recorded and scored against the course grading rubric.
              </p>
            </div>
          )}

          {/* ⚖️ True / False Selection */}
          {currentQuestion.type === 'TRUE_FALSE' && (
            <div className="grid grid-cols-2 gap-3 pt-2">
              {currentQuestion.options.map((opt: any) => {
                const isSelected = selectedForCurrent.includes(opt.id);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleSelectOption(currentQuestion.id, opt.id, true)}
                    className={`flex items-center justify-between p-4 rounded-xl border text-sm font-bold transition-all cursor-pointer ${
                      isSelected
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-900 shadow-2xs'
                        : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <span>{opt.text}</span>
                    <div
                      className={`h-5 w-5 rounded-full border flex items-center justify-center ${
                        isSelected ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-slate-300'
                      }`}
                    >
                      {isSelected && <CheckCircle2 className="h-3.5 w-3.5" />}
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* 🔘 Single Choice & ☑️ Multiple Choice Options */}
          {(currentQuestion.type === 'SINGLE_CHOICE' || currentQuestion.type === 'MULTIPLE_CHOICE') && (
            <div className="space-y-2.5">
              {currentQuestion.options.map((opt: any) => {
                const isSelected = selectedForCurrent.includes(opt.id);

                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleSelectOption(currentQuestion.id, opt.id, isSingle)}
                    className={`flex w-full items-center justify-between p-4 rounded-xl border text-left text-xs font-medium transition-all cursor-pointer ${
                      isSelected
                        ? 'border-indigo-600 bg-indigo-50/70 text-indigo-950 font-semibold shadow-2xs'
                        : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <span>{opt.text}</span>
                    <div
                      className={`h-5 w-5 rounded-${isSingle ? 'full' : 'md'} border flex items-center justify-center shrink-0 ${
                        isSelected ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-slate-300'
                      }`}
                    >
                      {isSelected && <CheckCircle2 className="h-3.5 w-3.5" />}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </CardContent>

        <CardFooter className="flex items-center justify-between p-5 border-t border-slate-100 bg-slate-50/40">
          <Button
            variant="outline"
            size="sm"
            disabled={currentQuestionIndex === 0}
            onClick={() => setCurrentQuestionIndex((i) => i - 1)}
            className="rounded-xl text-xs border-slate-200"
          >
            <ChevronLeft className="h-4 w-4 mr-1" /> Previous
          </Button>

          {currentQuestionIndex < totalQuestions - 1 ? (
            <Button
              size="sm"
              onClick={() => setCurrentQuestionIndex((i) => i + 1)}
              className="rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs shadow-xs"
            >
              Next Question <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          ) : (
            <Button
              size="sm"
              onClick={handleSubmit}
              disabled={isPending}
              className="rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs shadow-xs"
            >
              {isPending ? 'Grading Assessment...' : 'Submit Assessment'}
            </Button>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}
