import React from 'react';
import { notFound, redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import { QuizService } from '@/services/quiz.service';
import { QuizEngine } from '@/components/quiz/quiz-engine';

export default async function QuizPage({
  params,
}: {
  params: Promise<{ quizId: string }>;
}) {
  const session = await auth();
  if (!session?.user) redirect('/login');

  const { quizId } = await params;

  const quiz = await QuizService.getQuizForLearner(quizId);
  if (!quiz) notFound();

  const attempts = await QuizService.getUserAttempts(session.user.id, quizId);

  return (
    <QuizEngine
      quiz={quiz}
      attempts={attempts}
      userId={session.user.id}
    />
  );
}
