import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  GraduationCap,
  CheckCircle2,
  Lock,
  Zap,
  BarChart3,
  Shield,
  Target,
  ChevronRight,
  Lightbulb,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useState } from 'react';

interface Lesson {
  id: string;
  title: string;
  description: string;
  duration: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  completed: boolean;
  locked: boolean;
  content: string;
  keyPoints: string[];
}

interface Course {
  id: string;
  title: string;
  description: string;
  icon: React.ElementType;
  lessons: Lesson[];
  color: string;
}

const courses: Course[] = [
  {
    id: 'basics',
    title: 'Gap Trading Basics',
    description: 'Master the fundamentals of trading morning gaps',
    icon: Zap,
    color: 'from-orange-500 to-red-500',
    lessons: [
      {
        id: 'b1',
        title: 'What is a Gap?',
        description: 'Understanding price gaps and why they occur',
        duration: '5 min',
        difficulty: 'beginner',
        completed: true,
        locked: false,
        content: 'A gap occurs when a stock opens significantly higher or lower than its previous close. Gaps happen due to overnight news, earnings, or market sentiment shifts.',
        keyPoints: [
          'Gaps show strong buying/selling pressure',
          'Low float stocks gap more violently',
          'Premarket volume predicts gap continuation',
        ],
      },
      {
        id: 'b2',
        title: 'Types of Gaps',
        description: 'Breakaway, runaway, and exhaustion gaps',
        duration: '8 min',
        difficulty: 'beginner',
        completed: true,
        locked: false,
        content: 'Not all gaps are equal. Learn to identify which gaps have the highest probability of continuation.',
        keyPoints: [
          'Breakaway gaps start new trends',
          'Runaway gaps confirm existing trends',
          'Exhaustion gaps signal reversal',
        ],
      },
      {
        id: 'b3',
        title: 'Float & Volume',
        description: 'Why low float + high volume = explosive moves',
        duration: '10 min',
        difficulty: 'beginner',
        completed: false,
        locked: false,
        content: 'Float is the number of shares available to trade. Low float stocks move faster because supply is limited.',
        keyPoints: [
          'Float < 10M is considered low',
          'Relative volume > 2x is significant',
          'Combine both for best results',
        ],
      },
      {
        id: 'b4',
        title: 'The 5-Minute Rule',
        description: 'Why patience pays in gap trading',
        duration: '7 min',
        difficulty: 'beginner',
        completed: false,
        locked: true,
        content: 'Never enter immediately at the open. Wait for the first 5-minute candle to close for confirmation.',
        keyPoints: [
          'First 5min shows true direction',
          'Avoid FOMO entries',
          'Let the setup come to you',
        ],
      },
    ],
  },
  {
    id: 'technical',
    title: 'Technical Analysis',
    description: 'Charts, patterns, and indicators that matter',
    icon: BarChart3,
    color: 'from-blue-500 to-purple-500',
    lessons: [
      {
        id: 't1',
        title: 'Support & Resistance',
        description: 'Key levels every trader must know',
        duration: '12 min',
        difficulty: 'beginner',
        completed: false,
        locked: false,
        content: 'Support and resistance are price levels where buying or selling pressure historically emerges.',
        keyPoints: [
          'Previous highs become resistance',
          'Previous lows become support',
          'Breakouts above resistance are bullish',
        ],
      },
      {
        id: 't2',
        title: 'Volume Analysis',
        description: 'Reading volume like a pro',
        duration: '10 min',
        difficulty: 'intermediate',
        completed: false,
        locked: true,
        content: 'Volume confirms price movement. High volume on up days is bullish; high volume on down days is bearish.',
        keyPoints: [
          'Volume precedes price',
          'Spikes indicate institutional interest',
          'Low volume breakouts often fail',
        ],
      },
      {
        id: 't3',
        title: 'RSI Divergence',
        description: 'Spotting reversals before they happen',
        duration: '15 min',
        difficulty: 'intermediate',
        completed: false,
        locked: true,
        content: 'Divergence occurs when price and RSI move in opposite directions, signaling potential reversals.',
        keyPoints: [
          'Bullish div: lower price, higher RSI',
          'Bearish div: higher price, lower RSI',
          'Works best on 1H+ timeframes',
        ],
      },
    ],
  },
  {
    id: 'risk',
    title: 'Risk Management',
    description: 'Protect your capital, survive to trade another day',
    icon: Shield,
    color: 'from-green-500 to-teal-500',
    lessons: [
      {
        id: 'r1',
        title: 'Position Sizing',
        description: 'Never risk more than you can afford to lose',
        duration: '10 min',
        difficulty: 'beginner',
        completed: false,
        locked: false,
        content: 'Position sizing determines how many shares to buy based on your risk tolerance and stop loss.',
        keyPoints: [
          'Risk 1-2% of account per trade',
          'Calculate position before entry',
          'Never size based on "feeling"',
        ],
      },
      {
        id: 'r2',
        title: 'Stop Losses',
        description: 'Your insurance policy on every trade',
        duration: '8 min',
        difficulty: 'beginner',
        completed: false,
        locked: true,
        content: 'A stop loss is a predetermined price where you exit a losing trade to limit damage.',
        keyPoints: [
          'Set stop before entry',
          'Use technical levels, not random %',
          'Never move stop further away',
        ],
      },
      {
        id: 'r3',
        title: 'Risk/Reward Ratio',
        description: 'The math behind profitable trading',
        duration: '12 min',
        difficulty: 'intermediate',
        completed: false,
        locked: true,
        content: 'Risk/Reward ratio compares potential profit to potential loss. Aim for 2:1 or better.',
        keyPoints: [
          'Minimum 2:1 R/R ratio',
          '3:1 is ideal for gap trades',
          'Let winners run, cut losers fast',
        ],
      },
    ],
  },
  {
    id: 'advanced',
    title: 'Advanced Strategies',
    description: 'Level up your trading game',
    icon: Target,
    color: 'from-purple-500 to-pink-500',
    lessons: [
      {
        id: 'a1',
        title: 'Multi-Timeframe Analysis',
        description: 'Seeing the big picture',
        duration: '15 min',
        difficulty: 'advanced',
        completed: false,
        locked: true,
        content: 'Analyze multiple timeframes to confirm trends and find optimal entry points.',
        keyPoints: [
          'Start with daily trend',
          'Use 15m for direction',
          'Enter on 5m confirmation',
        ],
      },
      {
        id: 'a2',
        title: 'Divergence Trading',
        description: 'Catching reversals early',
        duration: '18 min',
        difficulty: 'advanced',
        completed: false,
        locked: true,
        content: 'Advanced divergence strategies using multiple indicators for confirmation.',
        keyPoints: [
          'Combine RSI + MACD divergence',
          'Wait for candle confirmation',
          'Use on higher timeframes',
        ],
      },
    ],
  },
];

export function Learn() {
  const [activeCourse, setActiveCourse] = useState<string>('basics');
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);

  const currentCourse = courses.find((c) => c.id === activeCourse);
  const completedLessons = courses.flatMap((c) => c.lessons).filter((l) => l.completed).length;
  const totalLessons = courses.flatMap((c) => c.lessons).length;
  const progress = (completedLessons / totalLessons) * 100;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <GraduationCap className="h-8 w-8 text-green-400" />
            Trading Academy
          </h1>
          <p className="text-muted-foreground mt-1">
            Master the skills to become a profitable trader
          </p>
        </div>
        <div className="text-right">
          <p className="text-sm text-muted-foreground">Overall Progress</p>
          <p className="text-2xl font-bold">
            {completedLessons}/{totalLessons} Lessons
          </p>
        </div>
      </div>

      {/* Progress Bar */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">Your Learning Journey</span>
            <span className="text-sm text-muted-foreground">{progress.toFixed(0)}%</span>
          </div>
          <Progress value={progress} className="h-2" />
        </CardContent>
      </Card>

      {/* Course Selection */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {courses.map((course) => {
          const courseProgress = (course.lessons.filter((l) => l.completed).length / course.lessons.length) * 100;
          const Icon = course.icon;
          
          return (
            <Card
              key={course.id}
              className={cn(
                'cursor-pointer transition-all hover:scale-[1.02]',
                activeCourse === course.id && 'ring-2 ring-orange-500'
              )}
              onClick={() => setActiveCourse(course.id)}
            >
              <CardContent className="p-4">
                <div className={cn('h-10 w-10 rounded-lg bg-gradient-to-br flex items-center justify-center mb-3', course.color)}>
                  <Icon className="h-5 w-5 text-white" />
                </div>
                <h3 className="font-bold">{course.title}</h3>
                <p className="text-xs text-muted-foreground mt-1">
                  {course.description}
                </p>
                <div className="mt-3">
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span>{course.lessons.filter((l) => l.completed).length}/{course.lessons.length} completed</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                    <div
                      className={cn('h-full rounded-full bg-gradient-to-r', course.color)}
                      style={{ width: `${courseProgress}%` }}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Lessons */}
      {currentCourse && (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className={cn('h-10 w-10 rounded-lg bg-gradient-to-br flex items-center justify-center', currentCourse.color)}>
                <currentCourse.icon className="h-5 w-5 text-white" />
              </div>
              <div>
                <CardTitle>{currentCourse.title}</CardTitle>
                <p className="text-sm text-muted-foreground">{currentCourse.description}</p>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {currentCourse.lessons.map((lesson, idx) => (
                <div
                  key={lesson.id}
                  className={cn(
                    'flex items-center gap-4 p-4 rounded-lg border transition-all',
                    lesson.locked && 'opacity-60',
                    !lesson.locked && 'hover:border-orange-500/50 cursor-pointer',
                    activeLesson?.id === lesson.id && 'border-orange-500 bg-orange-500/5'
                  )}
                  onClick={() => !lesson.locked && setActiveLesson(lesson)}
                >
                  <div className="shrink-0">
                    {lesson.completed ? (
                      <CheckCircle2 className="h-6 w-6 text-green-400" />
                    ) : lesson.locked ? (
                      <Lock className="h-6 w-6 text-muted-foreground" />
                    ) : (
                      <div className="h-6 w-6 rounded-full border-2 border-muted flex items-center justify-center">
                        <span className="text-xs">{idx + 1}</span>
                      </div>
                    )}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="font-medium">{lesson.title}</h4>
                      <Badge variant="outline" className="text-xs">
                        {lesson.difficulty}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground truncate">
                      {lesson.description}
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-4 shrink-0">
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <Zap className="h-4 w-4" />
                      {lesson.duration}
                    </div>
                    {!lesson.locked && (
                      <Button size="sm" variant={activeLesson?.id === lesson.id ? 'default' : 'outline'}>
                        {activeLesson?.id === lesson.id ? 'Reading' : 'Start'}
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Lesson Content */}
      {activeLesson && (
        <Card className="bg-gradient-to-br from-muted/50 to-muted/20">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>{activeLesson.title}</CardTitle>
              <Button variant="ghost" size="sm" onClick={() => setActiveLesson(null)}>
                Close
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <p className="text-lg leading-relaxed">{activeLesson.content}</p>
            
            <div>
              <h4 className="font-medium mb-3 flex items-center gap-2">
                <Lightbulb className="h-4 w-4 text-yellow-400" />
                Key Takeaways
              </h4>
              <ul className="space-y-2">
                {activeLesson.keyPoints.map((point, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-400 mt-0.5 shrink-0" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
            
            <div className="flex gap-2">
              <Button className="flex-1">
                <CheckCircle2 className="h-4 w-4 mr-2" />
                Mark as Complete
              </Button>
              <Button variant="outline">
                <ChevronRight className="h-4 w-4 mr-2" />
                Next Lesson
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
