import { prisma } from '@/lib/prisma';
import { QuestionType, TriggerType, NotificationType } from '@/generated/prisma/enums';
import { NotificationService } from './notification.service';
import { AutomationService } from './automation.service';

export interface CreateQuizInput {
  courseId: string;
  lessonId?: string | null;
  title: string;
  passPercentage?: number;
  timeLimit?: number | null;
  maxAttempts?: number;
  randomizeQuestions?: boolean;
  randomizeAnswers?: boolean;
  showFeedback?: boolean;
  showExplanation?: boolean;
}

export interface CreateQuestionInput {
  quizId: string;
  type: QuestionType;
  text: string;
  explanation?: string;
  points?: number;
  order?: number;
  options: {
    text: string;
    isCorrect: boolean;
  }[];
}

export interface SubmitQuizAttemptInput {
  userId: string;
  quizId: string;
  timeSpent?: number;
  answers: {
    questionId: string;
    selectedOptionIds?: string[];
    textAnswer?: string;
  }[];
}

export class QuizService {
  static async getQuizById(id: string) {
    return prisma.quiz.findUnique({
      where: { id },
      include: {
        course: true,
        questions: {
          orderBy: { order: 'asc' },
          include: {
            options: {
              orderBy: { order: 'asc' },
            },
          },
        },
      },
    });
  }

  /** Learner-facing quiz: strips options.isCorrect so answers are not leaked. */
  static async getQuizForLearner(id: string) {
    const quiz = await prisma.quiz.findUnique({
      where: { id },
      include: {
        course: {
          select: {
            id: true,
            title: true,
            companyId: true,
          },
        },
        questions: {
          orderBy: { order: 'asc' },
          include: {
            options: {
              orderBy: { order: 'asc' },
              select: {
                id: true,
                text: true,
                order: true,
              },
            },
          },
        },
      },
    });

    if (!quiz) return null;

    return {
      ...quiz,
      questions: quiz.questions.map((q) => ({
        ...q,
        options: q.options.map((o) => ({
          id: o.id,
          text: o.text,
          order: o.order,
        })),
      })),
    };
  }

  static async createQuiz(data: CreateQuizInput) {
    return prisma.quiz.create({
      data: {
        courseId: data.courseId,
        lessonId: data.lessonId || null,
        title: data.title,
        passPercentage: data.passPercentage ?? 70,
        timeLimit: data.timeLimit,
        maxAttempts: data.maxAttempts ?? 3,
        randomizeQuestions: data.randomizeQuestions ?? false,
        randomizeAnswers: data.randomizeAnswers ?? false,
        showFeedback: data.showFeedback ?? true,
        showExplanation: data.showExplanation ?? true,
      },
    });
  }

  static async addQuestion(data: CreateQuestionInput) {
    const currentCount = await prisma.question.count({ where: { quizId: data.quizId } });
    return prisma.question.create({
      data: {
        quizId: data.quizId,
        type: data.type,
        text: data.text,
        explanation: data.explanation,
        points: data.points ?? 1,
        order: data.order ?? currentCount,
        options: {
          create: data.options.map((opt, idx) => ({
            text: opt.text,
            isCorrect: opt.isCorrect,
            order: idx,
          })),
        },
      },
      include: {
        options: true,
      },
    });
  }

  static async deleteQuestion(id: string) {
    return prisma.question.delete({ where: { id } });
  }

  static async getUserAttempts(userId: string, quizId: string) {
    return prisma.quizAttempt.findMany({
      where: { userId, quizId },
      include: {
        answers: {
          include: {
            question: {
              include: { options: true },
            },
          },
        },
      },
      orderBy: { startedAt: 'desc' },
    });
  }

  static async submitQuiz(data: SubmitQuizAttemptInput) {
    const quiz = await prisma.quiz.findUnique({
      where: { id: data.quizId },
      include: {
        course: true,
        questions: {
          include: { options: true },
        },
      },
    });

    if (!quiz) throw new Error('Quiz not found');

    // Check attempts limit
    const previousAttempts = await prisma.quizAttempt.count({
      where: { userId: data.userId, quizId: data.quizId },
    });

    if (previousAttempts >= quiz.maxAttempts) {
      throw new Error(`Maximum attempts (${quiz.maxAttempts}) reached for this quiz.`);
    }

    let totalPointsPossible = 0;
    let earnedPoints = 0;
    const gradedAnswers: {
      questionId: string;
      selectedOptions: string[];
      textAnswer?: string;
      isCorrect: boolean;
      points: number;
    }[] = [];

    for (const q of quiz.questions) {
      totalPointsPossible += q.points;
      const submitted = data.answers.find((a) => a.questionId === q.id);
      const selectedOptionIds = submitted?.selectedOptionIds || [];

      let isCorrect = false;

      if (q.type === QuestionType.SINGLE_CHOICE || q.type === QuestionType.TRUE_FALSE) {
        const correctOption = q.options.find((o) => o.isCorrect);
        if (correctOption && selectedOptionIds.includes(correctOption.id) && selectedOptionIds.length === 1) {
          isCorrect = true;
        }
      } else if (q.type === QuestionType.MULTIPLE_CHOICE) {
        const correctIds = q.options.filter((o) => o.isCorrect).map((o) => o.id);
        const hasAllCorrect = correctIds.every((id) => selectedOptionIds.includes(id));
        const hasNoIncorrect = selectedOptionIds.every((id) => correctIds.includes(id));
        isCorrect = hasAllCorrect && hasNoIncorrect;
      } else if (q.type === QuestionType.SHORT_ANSWER) {
        const text = submitted?.textAnswer?.trim() || '';
        // If question has specific target keywords/phrases, check them; otherwise award if written
        if (q.options && q.options.length > 0 && q.options[0].text !== 'Model Answer & Rubric') {
          isCorrect = q.options.some((o) => o.isCorrect && text.toLowerCase().includes(o.text.trim().toLowerCase()));
        } else {
          isCorrect = text.length > 5;
        }
      }

      const pointsWon = isCorrect ? q.points : 0;
      earnedPoints += pointsWon;

      gradedAnswers.push({
        questionId: q.id,
        selectedOptions: selectedOptionIds,
        textAnswer: submitted?.textAnswer,
        isCorrect,
        points: pointsWon,
      });
    }

    const calculatedScore =
      totalPointsPossible > 0 ? Math.round((earnedPoints / totalPointsPossible) * 100) : 100;
    const passed = calculatedScore >= quiz.passPercentage;

    const attempt = await prisma.quizAttempt.create({
      data: {
        userId: data.userId,
        quizId: data.quizId,
        score: calculatedScore,
        passed,
        timeSpent: data.timeSpent ?? 0,
        completedAt: new Date(),
        answers: {
          create: gradedAnswers.map((a) => ({
            questionId: a.questionId,
            selectedOptions: a.selectedOptions,
            textAnswer: a.textAnswer,
            isCorrect: a.isCorrect,
            points: a.points,
          })),
        },
      },
      include: {
        answers: true,
      },
    });

    const user = await prisma.user.findUnique({ where: { id: data.userId } });

    if (user) {
      if (passed) {
        await NotificationService.send({
          userId: data.userId,
          companyId: user.companyId,
          type: NotificationType.QUIZ_PASSED,
          title: 'Quiz Passed! 🎉',
          message: `You passed "${quiz.title}" with a score of ${calculatedScore}%.`,
          metadata: { quizId: quiz.id, score: calculatedScore },
        });

        await AutomationService.evaluateAndRun({
          companyId: user.companyId,
          triggerType: TriggerType.QUIZ_PASSED,
          userId: data.userId,
          context: {
            quizId: quiz.id,
            quizTitle: quiz.title,
            score: String(calculatedScore),
            courseId: quiz.courseId,
          },
        });
      } else {
        const remainingAttempts = quiz.maxAttempts - (previousAttempts + 1);
        await NotificationService.send({
          userId: data.userId,
          companyId: user.companyId,
          type: NotificationType.QUIZ_FAILED,
          title: 'Quiz Not Passed',
          message: `You scored ${calculatedScore}% on "${quiz.title}". Passing score is ${quiz.passPercentage}%. Attempts remaining: ${remainingAttempts}.`,
          metadata: { quizId: quiz.id, score: calculatedScore, remainingAttempts },
        });

        await AutomationService.evaluateAndRun({
          companyId: user.companyId,
          triggerType: TriggerType.QUIZ_FAILED,
          userId: data.userId,
          context: {
            quizId: quiz.id,
            quizTitle: quiz.title,
            score: String(calculatedScore),
            remainingAttempts: String(remainingAttempts),
            courseId: quiz.courseId,
          },
        });
      }
    }

    return { attempt, score: calculatedScore, passed, passPercentage: quiz.passPercentage };
  }
}
