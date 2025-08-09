import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { GRADES, TOPICS_BY_GRADE, MAX_ATTEMPTS, ENCOURAGEMENT_MESSAGES, MAX_HISTORY_ENTRIES, NUM_QUESTIONS_OPTIONS } from './constants';
import type { Grade, Topic, Question, QuizResult, QuestionResult } from './types';
import { generateQuestions } from './services/questionService';
import { useStudentProfile } from './hooks/useStudentProfile';

const HISTORY_KEY = 'calculation-training-history';

// --- Helper Functions ---
const normalizeAnswer = (input: string): string => {
  const fullWidthMap: Record<string, string> = {
    '０': '0', '１': '1', '２': '2', '３': '3', '４': '4', '５': '5', '６': '6', '７': '7', '８': '8', '９': '9',
    'ａ': 'a', 'ｂ': 'b', 'ｃ': 'c', 'ｄ': 'd', 'ｅ': 'e', 'ｆ': 'f', 'ｇ': 'g', 'ｈ': 'h', 'ｉ': 'i', 'ｊ': 'j', 'ｋ': 'k', 'ｌ': 'l', 'ｍ': 'm', 'ｎ': 'n', 'ｏ': 'o', 'ｐ': 'p', 'ｑ': 'q', 'ｒ': 'r', 'ｓ': 's', 'ｔ': 't', 'ｕ': 'u', 'ｖ': 'v', 'ｗ': 'w', 'ｘ': 'x', 'ｙ': 'y', 'ｚ': 'z',
    'Ａ': 'a', 'Ｂ': 'b', 'Ｃ': 'c', 'Ｄ': 'd', 'Ｅ': 'e', 'Ｆ': 'f', 'Ｇ': 'g', 'Ｈ': 'h', 'Ｉ': 'i', 'Ｊ': 'j', 'Ｋ': 'k', 'Ｌ': 'l', 'Ｍ': 'm', 'Ｎ': 'n', 'Ｏ': 'o', 'Ｐ': 'p', 'Ｑ': 'q', 'Ｒ': 'r', 'Ｓ': 's', 'Ｔ': 't', 'Ｕ': 'u', 'Ｖ': 'v', 'Ｗ': 'w', 'Ｘ': 'x', 'Ｙ': 'y', 'Ｚ': 'z',
    '（': '(', '）': ')', '＋': '+', '－': '-', '＊': '*', '＝': '=', '，': ',', '．': '.', '／': '/', '：': ':', '＾': '^', '√': 'sqrt'
  };

  return input
    .split('')
    .map(char => fullWidthMap[char] || char)
    .join('')
    .toLowerCase()
    .replace(/\s/g, '')
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/x\^2/g, 'x^2')
    .replace(/²/g, '^2')
    .replace(/\)\(/g, ')*(');
};


// --- Icon Components ---
const IconBookOpen = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>;
const IconHistory = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3v5h5"/><path d="M3.05 13A9 9 0 1 0 6 5.3L3 8"/><path d="M12 7v5l4 2"/></svg>;
const IconCheck = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>;
const IconX = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>;
const IconClock = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>;
const IconTrash = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>;
const IconUser = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>;
const IconFire = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>;


// --- UI Components ---
const Card: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => (
  <div className={`bg-white rounded-2xl shadow-lg p-6 sm:p-8 ${className}`}>{children}</div>
);

const Button: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement> & {variant?: 'primary' | 'secondary' | 'danger' | 'special'}> = ({ children, className, variant = 'primary', ...props }) => {
  const baseClasses = 'w-full text-center font-bold py-3 px-4 rounded-xl shadow-md transition-transform transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-4';
  const variantClasses = {
    primary: 'bg-blue-500 hover:bg-blue-600 text-white focus:ring-blue-300',
    secondary: 'bg-slate-200 hover:bg-slate-300 text-slate-700 focus:ring-slate-300',
    danger: 'bg-red-500 hover:bg-red-600 text-white focus:ring-red-300',
    special: 'bg-gradient-to-br from-orange-400 to-red-500 hover:from-orange-500 hover:to-red-600 text-white focus:ring-orange-300'
  };
  return <button className={`${baseClasses} ${variantClasses[variant]} ${className}`} {...props}>{children}</button>;
};

const FormattedText: React.FC<{ text: string }> = ({ text }) => {
    if (typeof text !== 'string') return null;
    const formattedText = text.replace(/sqrt/g, '√').replace(/\*/g, '×').replace(/\)\s*×\s*\(/g, ')(');
    const elements: React.ReactNode[] = [];
    let lastIndex = 0;
    const regex = /(\([^\)]+\)|\w+)\^(\d+)/g;
    let match;
    while ((match = regex.exec(formattedText)) !== null) {
        if (match.index > lastIndex) {
            elements.push(formattedText.slice(lastIndex, match.index));
        }
        elements.push(<span key={match.index}>{match[1]}<sup>{match[2]}</sup></span>);
        lastIndex = regex.lastIndex;
    }
    if (lastIndex < formattedText.length) {
        elements.push(formattedText.slice(lastIndex));
    }
    return <>{elements}</>;
};


// --- View Components ---
const GradeSelector: React.FC<{ 
    onSelect: (grade: Grade) => void;
    onShowHistory: () => void;
    studentName: string;
    onNameChange: (name: string) => void;
    consecutiveDays: number;
}> = ({ onSelect, onShowHistory, studentName, onNameChange, consecutiveDays }) => (
  <Card className="w-full max-w-md mx-auto">
    <div className="text-center mb-6">
      <div className="inline-block bg-blue-100 text-blue-500 p-3 rounded-full">
        <IconBookOpen />
      </div>
      <h1 className="text-3xl font-extrabold text-slate-700 mt-2">計算トレーニング</h1>
      <p className="text-slate-500 mt-2">毎日続けて計算力をアップしよう！</p>
    </div>
    
    <div className="mb-6 space-y-4">
        <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"><IconUser/></span>
            <input 
                type="text"
                placeholder="おなまえ"
                value={studentName}
                onChange={(e) => onNameChange(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-slate-100 border-2 border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition"
            />
        </div>
        {consecutiveDays > 0 && (
            <div className="flex items-center justify-center gap-2 text-orange-500 font-bold bg-orange-100 p-2 rounded-lg">
                <IconFire/> <span>{consecutiveDays}日連続で学習中！</span>
            </div>
        )}
    </div>

    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
      {GRADES.map((grade) => (
        <Button key={grade} onClick={() => onSelect(grade)}>{grade}</Button>
      ))}
    </div>
    <div className="mt-8 border-t pt-6">
        <Button onClick={onShowHistory} variant="secondary">
            <div className="flex items-center justify-center gap-2">
                <IconHistory />
                <span>過去の成績を見る</span>
            </div>
        </Button>
    </div>
  </Card>
);

const TopicSelector: React.FC<{ grade: Grade; onSelect: (topic: Topic) => void; onBack: () => void }> = ({ grade, onSelect, onBack }) => (
  <Card className="w-full max-w-lg mx-auto">
    <div className="text-center mb-8">
      <h1 className="text-3xl font-extrabold text-slate-700">{grade} のトレーニング</h1>
      <p className="text-slate-500 mt-2">挑戦したい単元を選んでください。</p>
    </div>
    <div className="space-y-4">
      {TOPICS_BY_GRADE[grade].map((topic) => (
        <Button key={topic.id} onClick={() => onSelect(topic)} variant="secondary">{topic.name}</Button>
      ))}
    </div>
    <div className="mt-8">
      <Button onClick={onBack}>ホームにもどる</Button>
    </div>
  </Card>
);

const NumQuestionsSelector: React.FC<{ 
    grade: Grade; 
    topic: Topic;
    onSelect: (num: number) => void; 
    onBack: () => void 
}> = ({ grade, topic, onSelect, onBack }) => (
  <Card className="w-full max-w-lg mx-auto">
    <div className="text-center mb-8">
      <p className="text-slate-500">{grade}</p>
      <h1 className="text-2xl font-extrabold text-slate-700 mt-1">{topic.name}</h1>
      <p className="text-slate-500 mt-4">問題数を選んで挑戦しよう！</p>
    </div>
    <div className="space-y-4">
      {NUM_QUESTIONS_OPTIONS.map(({ num, label, description }) => (
        <button 
          key={num} 
          onClick={() => onSelect(num)}
          className="w-full text-left font-bold p-4 rounded-xl shadow-md transition-all transform active:scale-95 hover:shadow-lg hover:bg-blue-50 focus:outline-none focus:ring-4 bg-slate-100 hover:ring-blue-300 text-slate-800"
        >
          <div className="flex justify-between items-center">
            <span className="text-lg">{label}</span>
            <span className="text-sm font-normal text-slate-500">{description}</span>
          </div>
        </button>
      ))}
    </div>
    <div className="mt-8">
      <Button onClick={onBack} variant="secondary">単元選択にもどる</Button>
    </div>
  </Card>
);

const Quiz: React.FC<{ grade: Grade, topic: Topic; numQuestions: number; onFinish: (result: QuizResult) => void; onGoHome: () => void; onGoToTopicSelection: () => void; }> = ({ grade, topic, numQuestions, onFinish, onGoHome, onGoToTopicSelection }) => {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userInput, setUserInput] = useState('');
  const [attempts, setAttempts] = useState(0);
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const [questionResults, setQuestionResults] = useState<QuestionResult[]>([]);
  const [startTime] = useState(Date.now());
  const inputRef = useRef<HTMLInputElement>(null);
  const [showExplanation, setShowExplanation] = useState(false);

  useEffect(() => {
    const newQuestions = generateQuestions(topic, numQuestions);
    setQuestions(newQuestions);
    if (newQuestions.length > 0 && newQuestions[0]?.id === -1) {
    } else {
        setCurrentQuestionIndex(0);
        setQuestionResults([]);
        inputRef.current?.focus();
    }
  }, [topic, numQuestions]);

  useEffect(() => {
    if (questions.length > 0 && questionResults.length === questions.length) {
        if (questions[0]?.id !== -1) {
            onFinish({ grade, topic, results: questionResults, startTime, endTime: Date.now() });
        }
    }
  }, [questionResults, questions, onFinish, grade, topic, startTime]);

  const handleNext = useCallback(() => {
    if (currentQuestionIndex < questions.length - 1) {
        setCurrentQuestionIndex(currentQuestionIndex + 1);
        setFeedback(null);
        setUserInput('');
        setAttempts(0);
        setShowExplanation(false);
        setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [currentQuestionIndex, questions.length]);

  const processAndCheckAnswer = () => {
    if (!userInput.trim()) return;

    const currentQuestion = questions[currentQuestionIndex];
    const sanitizedUserInput = normalizeAnswer(userInput);
    const sanitizedCorrectAnswer = normalizeAnswer(currentQuestion.answer);

    let isCorrect = false;
    const unorderedPairTopics = ['m2_simultaneous_equations', 'm3_quadratic_equations'];
    const unorderedFactorsTopics = ['m1_prime_factorization', 'm3_factorization'];

    if (unorderedPairTopics.some(id => topic.id.startsWith(id))) {
        isCorrect = sanitizedUserInput.split(',').sort().join(',') === sanitizedCorrectAnswer.split(',').sort().join(',');
    } else if (unorderedFactorsTopics.some(id => topic.id.startsWith(id))) {
      isCorrect = sanitizedUserInput.split('*').sort().join('*') === sanitizedCorrectAnswer.split('*').sort().join('*');
    } else {
      isCorrect = sanitizedUserInput === sanitizedCorrectAnswer;
    }

    if (isCorrect) {
      setFeedback('correct');
      setQuestionResults(prev => [...prev, { question: currentQuestion, attempts, isCorrect: true, isSkipped: false }]);
      setTimeout(handleNext, 1000);
    } else {
      const newAttempts = attempts + 1;
      setAttempts(newAttempts);
      setFeedback('incorrect');

      if (newAttempts >= MAX_ATTEMPTS) {
        setQuestionResults(prev => [...prev, { question: currentQuestion, attempts: newAttempts, isCorrect: false, isSkipped: true }]);
        setShowExplanation(true);
      } else {
         setTimeout(() => setFeedback(null), 1000);
      }
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (feedback === 'correct' || showExplanation) {
        handleNext(); 
        return;
    }
    processAndCheckAnswer();
  };
  
  if (questions.length === 0 || !questions[0]) {
      return <Card className="w-full max-w-2xl mx-auto text-center"><div className="text-2xl font-bold">問題を読み込み中...</div></Card>;
  }

  if (questions[0]?.id === -1) {
    return (
        <Card className="w-full max-w-2xl mx-auto text-center">
            <div className="text-2xl font-bold mb-4">問題が見つかりません</div>
            <p className="text-slate-600 mb-6">{questions[0].text}</p>
            <Button onClick={onGoToTopicSelection} variant="secondary">単元選択にもどる</Button>
        </Card>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  const isLastQuestion = currentQuestionIndex === questions.length - 1;
  const isQuestionAnswered = feedback === 'correct' || showExplanation;
  const progress = ((currentQuestionIndex + (isQuestionAnswered ? 1 : 0)) / questions.length) * 100;
  
  const buttonText = isQuestionAnswered
    ? (isLastQuestion ? '結果を見る' : '次の問題へ')
    : 'こたえ合わせ';

  return (
    <div className="w-full max-w-2xl mx-auto flex flex-col gap-4">
      <Card>
        <div className="mb-4">
            <div className="flex justify-between items-center text-sm text-slate-500 mb-2">
                <span>{topic.name}</span>
                <span>問題 {currentQuestionIndex + 1} / {questions.length}</span>
            </div>
            <div className="w-full bg-slate-200 rounded-full h-2.5"><div className="bg-blue-500 h-2.5 rounded-full" style={{ width: `${progress}%` }}></div></div>
        </div>
        <div className="bg-slate-100 rounded-lg p-4 text-center my-4 min-h-[260px] flex flex-col items-center justify-center">
            {currentQuestion.figure && <div className="mb-4">{currentQuestion.figure}</div>}
            <p className={`text-3xl md:text-4xl font-bold text-slate-800 ${currentQuestion.figure ? '' : 'leading-relaxed'}`} style={{fontFamily: "'Courier New', Courier, monospace"}}><FormattedText text={currentQuestion.text} /></p>
        </div>
        <form onSubmit={handleSubmit}>
          <input ref={inputRef} type="text" value={userInput} onChange={(e) => setUserInput(e.target.value)} disabled={isQuestionAnswered}
            className={`w-full text-center text-2xl p-4 border-2 rounded-lg transition-all focus:outline-none focus:ring-4 ${ feedback === 'correct' ? 'bg-green-100 border-green-500 ring-green-300' : feedback === 'incorrect' ? 'bg-red-100 border-red-500 ring-red-300 animate-shake' : 'bg-white border-slate-300 focus:border-blue-500 focus:ring-blue-300'}`}
            placeholder="答えを入力 (例: 5, 3/5, x=1,y=2)" autoComplete="off" autoCapitalize="off" spellCheck="false" />
          <div className="h-6 mt-2 text-center font-bold">
            {feedback === 'correct' && <p className="text-green-600">正解！</p>}
            {feedback === 'incorrect' && !showExplanation && <p className="text-red-600">{attempts}回まちがえたよ</p>}
          </div>
          <Button type="submit" className="mt-4">{buttonText}</Button>
        </form>
        {showExplanation && (
            <div className="mt-6 p-4 bg-amber-100 border-l-4 border-amber-500 text-amber-800 rounded-r-lg">
                <p className="font-bold">正解は: <FormattedText text={currentQuestion.answer} /></p>
                <p className="mt-2 text-sm"><FormattedText text={currentQuestion.explanation} /></p>
            </div>
        )}
        <div className="mt-6 border-t pt-6 flex flex-col sm:flex-row gap-4">
            <Button onClick={onGoToTopicSelection} variant="secondary">単元選択にもどる</Button>
            <Button onClick={onGoHome} variant="secondary">ホームにもどる</Button>
        </div>
      </Card>
      <DrawingCanvas />
    </div>
  );
};

const DrawingCanvas = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [isDrawing, setIsDrawing] = useState(false);
    
    const getCoords = (e: React.MouseEvent | React.TouchEvent): {x: number, y: number} => {
        const canvas = canvasRef.current;
        if (!canvas) return {x: 0, y: 0};
        const rect = canvas.getBoundingClientRect();
        if ('touches' in e.nativeEvent) { return { x: e.nativeEvent.touches[0].clientX - rect.left, y: e.nativeEvent.touches[0].clientY - rect.top }; }
        return { x: e.nativeEvent.offsetX, y: e.nativeEvent.offsetY };
    }
    const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
        const {x, y} = getCoords(e);
        const ctx = canvasRef.current?.getContext('2d');
        if (!ctx) return;
        setIsDrawing(true);
        ctx.beginPath();
        ctx.moveTo(x, y);
    };
    const draw = (e: React.MouseEvent | React.TouchEvent) => {
        if (!isDrawing) return;
        const {x, y} = getCoords(e);
        const ctx = canvasRef.current?.getContext('2d');
        if (!ctx) return;
        ctx.lineTo(x, y);
        ctx.stroke();
    };
    const stopDrawing = () => { canvasRef.current?.getContext('2d')?.closePath(); setIsDrawing(false); };
    const clearCanvas = () => { const c = canvasRef.current; c?.getContext('2d')?.clearRect(0, 0, c.width, c.height); }
    
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if(!ctx) return;
        const setCanvasSize = () => {
            const dpr = window.devicePixelRatio || 1;
            canvas.width = canvas.offsetWidth * dpr;
            canvas.height = canvas.offsetHeight * dpr;
            ctx.scale(dpr, dpr);
            ctx.lineWidth = 3;
            ctx.lineCap = 'round';
            ctx.strokeStyle = '#334155';
        }
        setCanvasSize();
        window.addEventListener('resize', setCanvasSize);
        return () => window.removeEventListener('resize', setCanvasSize);
    }, []);

    return (
        <Card className="w-full max-w-2xl mx-auto">
            <div className="flex justify-between items-center mb-2">
                <p className="font-bold text-slate-600">計算メモ</p>
                <Button onClick={clearCanvas} variant="secondary" className="w-auto py-1 px-3 text-sm">けす</Button>
            </div>
            <canvas ref={canvasRef} className="w-full h-48 bg-slate-50 rounded-lg cursor-crosshair touch-none"
                onMouseDown={startDrawing} onMouseMove={draw} onMouseUp={stopDrawing} onMouseLeave={stopDrawing}
                onTouchStart={startDrawing} onTouchMove={draw} onTouchEnd={stopDrawing} />
        </Card>
    );
};

const Results: React.FC<{ result: QuizResult; onGoToTopicSelection: () => void; onGoHome: () => void; studentName: string; }> = ({ result, onGoToTopicSelection, onGoHome, studentName }) => {
    const totalTime = result.endTime - result.startTime;
    const minutes = Math.floor(totalTime / 60000);
    const seconds = Math.floor((totalTime % 60000) / 1000);
    const totalSeconds = Math.floor(totalTime / 1000);
    const correctCount = result.results.filter(r => r.isCorrect).length;
    const skippedCount = result.results.filter(r => r.isSkipped).length;
    const totalQuestions = result.results.length;

    const getEncouragement = () => {
        const score = correctCount / totalQuestions;
        if (score === 1) return ENCOURAGEMENT_MESSAGES.perfect;
        if (score >= 0.8) return ENCOURAGEMENT_MESSAGES.great;
        if (score >= 0.5) return ENCOURAGEMENT_MESSAGES.good;
        return ENCOURAGEMENT_MESSAGES.effort;
    }

    return (
        <Card className="w-full max-w-2xl mx-auto">
            <div id="result-content" className="bg-white p-6 rounded-lg">
                <div className="text-center mb-6">
                    <h1 className="text-4xl font-extrabold text-blue-600">{getEncouragement()}</h1>
                    <p className="text-slate-600 mt-2 font-bold text-lg">{studentName ? `${studentName}さんの学習レポート` : '学習レポート'}</p>
                    <p className="text-slate-500 mt-1 text-sm">{new Date(result.endTime).toLocaleString('ja-JP')} の結果</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center mb-8">
                    <div className="bg-slate-100 p-4 rounded-lg">
                        <p className="text-sm text-slate-500">かかった時間</p>
                        <p className="text-2xl font-bold text-slate-800">
                            {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
                            <span className="text-base font-medium ml-2 text-slate-600">({totalSeconds}秒)</span>
                        </p>
                    </div>
                    <div className="bg-green-100 p-4 rounded-lg"><p className="text-sm text-green-600">正解数</p><p className="text-2xl font-bold text-green-700">{correctCount} / {totalQuestions}</p></div>
                    <div className="bg-red-100 p-4 rounded-lg"><p className="text-sm text-red-600">スキップ</p><p className="text-2xl font-bold text-red-700">{skippedCount}</p></div>
                </div>
                <h3 className="font-bold text-lg mb-4 text-slate-700">問題ごとの結果</h3>
                <div className="space-y-2">
                    {result.results.map((r, i) => (
                        <div key={i} className={`p-3 rounded-lg flex items-start gap-4 ${r.isCorrect ? 'bg-green-50' : 'bg-red-50'}`}>
                            <div className={`w-6 h-6 rounded-full flex-shrink-0 flex items-center justify-center text-white mt-1 ${r.isCorrect ? 'bg-green-500' : 'bg-red-500'}`}>{r.isCorrect ? <IconCheck /> : <IconX />}</div>
                            <div className="flex-grow"><p className="font-bold text-slate-600">{i + 1}. <FormattedText text={r.question.text} /></p>
                                {!r.isCorrect && !r.isSkipped && <p className="text-sm text-red-500">あなたの答え: スキップ</p>}
                                {r.isSkipped && (<div className="mt-2 text-sm p-2 bg-amber-100 rounded"><p><span className="font-bold">正解: <FormattedText text={r.question.answer} /></span> | <FormattedText text={r.question.explanation} /></p></div>)}
                            </div>
                            <div className="text-xs text-slate-500 whitespace-nowrap">{r.isCorrect ? `${r.attempts + 1}回目で正解` : `${r.attempts}回失敗`}</div>
                        </div>
                    ))}
                </div>
            </div>
            <div className="mt-8 flex flex-col sm:flex-row gap-4">
                <Button onClick={onGoToTopicSelection} variant="secondary">単元選択にもどる</Button>
                <Button onClick={onGoHome}>ホームにもどる</Button>
            </div>
        </Card>
    );
};

const HistoryView: React.FC<{ history: QuizResult[]; onBack: () => void; onClear: () => void; }> = ({ history, onBack, onClear }) => {
    const [confirmClear, setConfirmClear] = useState(false);

    const groupedHistory = useMemo(() => {
        if (!history || history.length === 0) return {};

        const groups: { [key: string]: { entries: QuizResult[], totalTime: number } } = {};
        const today = new Date();
        const todayDate = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
        const yesterdayDate = new Date(todayDate);
        yesterdayDate.setDate(yesterdayDate.getDate() - 1);
        const yesterdayTime = yesterdayDate.getTime();

        const sortedHistory = [...history].sort((a, b) => b.endTime - a.endTime);

        sortedHistory.forEach(entry => {
            const entryDate = new Date(entry.endTime);
            const entryDateMidnight = new Date(entryDate.getFullYear(), entryDate.getMonth(), entryDate.getDate()).getTime();

            let groupKey: string;

            if (entryDateMidnight === todayDate) {
                groupKey = '今日';
            } else if (entryDateMidnight === yesterdayTime) {
                groupKey = '昨日';
            } else {
                groupKey = new Intl.DateTimeFormat('ja-JP', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'short' }).format(entryDate);
            }
            
            if (!groups[groupKey]) {
                groups[groupKey] = { entries: [], totalTime: 0 };
            }
            groups[groupKey].entries.push(entry);
            groups[groupKey].totalTime += (entry.endTime - entry.startTime);
        });
        
        return groups;
    }, [history]);

    const handleClear = () => {
        if(confirmClear) { 
            onClear(); 
            setConfirmClear(false); 
        } else { 
            setConfirmClear(true); 
            setTimeout(() => setConfirmClear(false), 3000); 
        }
    };
    
    const groupOrder = ['今日', '昨日'];
    const sortedGroupKeys = Object.keys(groupedHistory).sort((a, b) => {
        const indexA = groupOrder.indexOf(a);
        const indexB = groupOrder.indexOf(b);
        if (indexA !== -1 && indexB !== -1) return indexA - indexB;
        if (indexA !== -1) return -1;
        if (indexB !== -1) return 1;
        return 0; 
    });

    return (
        <Card className="w-full max-w-3xl mx-auto">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-extrabold text-slate-700">過去の成績</h1>
                {history.length > 0 && (<Button onClick={handleClear} variant={confirmClear ? 'danger' : 'secondary'} className="w-auto py-2 px-4 text-sm"><div className="flex items-center gap-2"><IconTrash />{confirmClear ? "ほんとうに消す？" : "履歴を消す"}</div></Button>)}
            </div>
            {history.length === 0 ? <p className="text-center text-slate-500 py-10">まだ成績がありません。</p> : (
                <div className="space-y-6 max-h-[60vh] overflow-y-auto pr-2">
                    {sortedGroupKeys.map(date => {
                        const data = groupedHistory[date];
                        const totalMinutes = Math.floor(data.totalTime / 60000);
                        const totalSeconds = Math.floor((data.totalTime % 60000) / 1000);
                        return (
                            <section key={date} aria-labelledby={`history-date-${date}`}>
                                <div className="flex justify-between items-baseline pb-2 border-b border-slate-200 mb-4 sticky top-0 bg-white/90 backdrop-blur-sm pt-2 -mt-2 z-10">
                                    <h2 id={`history-date-${date}`} className="font-bold text-xl text-slate-700">{date}</h2>
                                    <p className="text-sm font-bold text-slate-500">
                                        合計: {totalMinutes}分{totalSeconds}秒
                                    </p>
                                </div>
                                <div className="space-y-4">
                                    {data.entries.map((entry, index) => {
                                        const correctCount = entry.results.filter(r => r.isCorrect).length;
                                        const totalTime = entry.endTime - entry.startTime;
                                        const minutes = Math.floor(totalTime / 60000);
                                        const seconds = Math.floor((totalTime % 60000) / 1000);
                                        return (
                                            <div key={index} className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                                                <div className="flex flex-col sm:flex-row justify-between sm:items-center">
                                                    <div><p className="font-bold text-lg text-slate-800">{entry.topic.name}</p><p className="text-sm text-slate-500">{new Date(entry.endTime).toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' })} 開始 ({entry.results.length}問)</p></div>
                                                    <div className="flex items-center gap-4 mt-2 sm:mt-0 text-sm">
                                                        <div className="flex items-center gap-1 text-slate-600"><IconClock /> {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}</div>
                                                        <div className="font-bold text-green-600">{correctCount} / {entry.results.length} 正解</div>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </section>
                        );
                    })}
                </div>
            )}
            <div className="mt-8"><Button onClick={onBack}>ホームにもどる</Button></div>
        </Card>
    );
};

// --- Main App Component ---
function App() {
  type View = 'grade' | 'topic' | 'numQuestions' | 'quiz' | 'results' | 'history';

  const [view, setView] = useState<View>('grade');
  const [selectedGrade, setSelectedGrade] = useState<Grade | null>(null);
  const [selectedTopic, setSelectedTopic] = useState<Topic | null>(null);
  const [selectedNumQuestions, setSelectedNumQuestions] = useState<number>(10);
  const [lastResult, setLastResult] = useState<QuizResult | null>(null);
  const [history, setHistory] = useState<QuizResult[]>(() => {
    try {
      const savedHistory = localStorage.getItem(HISTORY_KEY);
      return savedHistory ? JSON.parse(savedHistory) : [];
    } catch (error) {
      console.error('Failed to load history from localStorage', error);
      return [];
    }
  });
  
  const { studentName, updateStudentName, consecutiveDays, updateConsecutiveDays } = useStudentProfile();

  const saveResult = (newResult: QuizResult) => {
    setHistory(prevHistory => {
      const updatedHistory = [newResult, ...prevHistory];
      if (updatedHistory.length > MAX_HISTORY_ENTRIES) {
        updatedHistory.pop();
      }
      try {
        localStorage.setItem(HISTORY_KEY, JSON.stringify(updatedHistory));
      } catch (error) {
        console.error('Failed to save history to localStorage', error);
      }
      return updatedHistory;
    });
  };

  const clearHistory = () => {
    try {
      localStorage.removeItem(HISTORY_KEY);
      setHistory([]);
    } catch (error) {
      console.error('Failed to clear history from localStorage', error);
    }
  };

  useEffect(() => {
    updateConsecutiveDays(history);
  }, [history, updateConsecutiveDays]);


  const handleGradeSelect = (grade: Grade) => { setSelectedGrade(grade); setView('topic'); };
  const handleTopicSelect = (topic: Topic) => { setSelectedTopic(topic); setView('numQuestions'); };
  const handleNumQuestionsSelect = (num: number) => { setSelectedNumQuestions(num); setView('quiz'); };
  const handleQuizFinish = useCallback((result: QuizResult) => { 
    saveResult(result);
    setLastResult(result); 
    setView('results'); 
  }, []);
  const handleGoHome = () => { setView('grade'); setSelectedGrade(null); setSelectedTopic(null); setLastResult(null); };
  const handleGoToTopicSelection = () => { setView('topic'); setSelectedTopic(null); setLastResult(null); };
  const handleShowHistory = () => { setView('history'); };

  const renderView = () => {
    switch (view) {
      case 'topic':
        return <TopicSelector grade={selectedGrade!} onSelect={handleTopicSelect} onBack={handleGoHome} />;
      case 'numQuestions':
        return <NumQuestionsSelector grade={selectedGrade!} topic={selectedTopic!} onSelect={handleNumQuestionsSelect} onBack={handleGoToTopicSelection} />;
      case 'quiz':
        return <Quiz grade={selectedGrade!} topic={selectedTopic!} numQuestions={selectedNumQuestions} onFinish={handleQuizFinish} onGoHome={handleGoHome} onGoToTopicSelection={handleGoToTopicSelection} />;
      case 'results':
        return <Results result={lastResult!} onGoToTopicSelection={handleGoToTopicSelection} onGoHome={handleGoHome} studentName={studentName} />;
      case 'history':
        return <HistoryView history={history} onBack={handleGoHome} onClear={clearHistory} />;
      case 'grade':
      default:
        return <GradeSelector onSelect={handleGradeSelect} onShowHistory={handleShowHistory} studentName={studentName} onNameChange={updateStudentName} consecutiveDays={consecutiveDays}/>;
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 bg-gradient-to-br from-blue-100 to-indigo-200">
      <main className="w-full">{renderView()}</main>
    </div>
  );
}

export default App;
