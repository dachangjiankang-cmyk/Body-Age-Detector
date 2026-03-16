/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import * as htmlToImage from 'html-to-image';
import { 
  Heart, 
  Activity, 
  ChevronRight, 
  RotateCcw, 
  CheckCircle2, 
  AlertCircle,
  Coffee,
  Moon,
  Eye,
  Thermometer,
  Zap,
  Share2,
  Download
} from 'lucide-react';

interface Option {
  label: string;
  score: number;
}

interface Question {
  id: number;
  text: string;
  icon: React.ReactNode;
  options: Option[];
  feedback: string;
}

const QUESTIONS: Question[] = [
  {
    id: 1,
    text: "蹲下站起膝蓋是否發出聲響？",
    icon: <Activity className="w-6 h-6 text-emerald-600" />,
    options: [
      { label: "不會", score: 0 },
      { label: "響", score: 1 },
      { label: "響 + 痛", score: 2 },
      { label: "無法蹲下", score: 3 },
    ],
    feedback: "膝蓋的聲音反映了關節的潤滑與磨損狀況，適度的伸展很有幫助喔。"
  },
  {
    id: 2,
    text: "看手機/螢幕是否容易感到眼睛乾澀、模糊？",
    icon: <Eye className="w-6 h-6 text-blue-600" />,
    options: [
      { label: "不會", score: 0 },
      { label: "長看會", score: 1 },
      { label: "短看會", score: 2 },
      { label: "看不清", score: 3 },
    ],
    feedback: "現代人常用眼過度，記得每 30 分鐘要讓眼睛休息一下。"
  },
  {
    id: 3,
    text: "手指、腳趾是否常常覺得冰冷？",
    icon: <Thermometer className="w-6 h-6 text-cyan-600" />,
    options: [
      { label: "不會", score: 0 },
      { label: "冬天會", score: 1 },
      { label: "四季都冷", score: 2 },
      { label: "冷 + 麻", score: 3 },
    ],
    feedback: "末梢循環與代謝息息相關，多泡腳或運動能改善血液循環。"
  },
  {
    id: 4,
    text: "排便狀況如何？",
    icon: <Zap className="w-6 h-6 text-amber-600" />,
    options: [
      { label: "順暢", score: 0 },
      { label: "硬顆粒", score: 1 },
      { label: "2-3 天一次", score: 2 },
      { label: "腹瀉 / 水便", score: 2 },
    ],
    feedback: "腸道是第二個大腦，攝取足夠的纖維與水分是關鍵。"
  },
  {
    id: 5,
    text: "睡眠品質如何？",
    icon: <Moon className="w-6 h-6 text-indigo-600" />,
    options: [
      { label: "6-8 小時", score: 0 },
      { label: "低於 6 小時", score: 1 },
      { label: "低於 6 小時或中途醒", score: 2 },
      { label: "破碎 / 難回睡", score: 3 },
    ],
    feedback: "優質的睡眠是身體修復的黃金時間，睡前遠離螢幕吧。"
  },
  {
    id: 6,
    text: "白天感到疲勞嗎？",
    icon: <Coffee className="w-6 h-6 text-orange-600" />,
    options: [
      { label: "不會", score: 0 },
      { label: "稍微", score: 1 },
      { label: "常常", score: 2 },
      { label: "昏昏欲睡", score: 3 },
    ],
    feedback: "慢性疲勞可能是身體發出的警訊，適時的休息不是懶惰喔。"
  },
  {
    id: 7,
    text: "會常常抽筋嗎？",
    icon: <Activity className="w-6 h-6 text-rose-600" />,
    options: [
      { label: "不會", score: 0 },
      { label: "偶爾", score: 1 },
      { label: "常常", score: 2 },
      { label: "頻繁且持久", score: 3 },
    ],
    feedback: "抽筋可能與電解質不平衡或過度疲勞有關，多補充礦物質試試。"
  },
  {
    id: 8,
    text: "爬樓梯是否感到無力？",
    icon: <Activity className="w-6 h-6 text-slate-600" />,
    options: [
      { label: "4 樓以上才累", score: 0 },
      { label: "3 樓酸喘", score: 1 },
      { label: "每層需休息", score: 2 },
      { label: "每階都累", score: 3 },
    ],
    feedback: "心肺耐力與肌力是長壽的基石，循序漸進的運動很重要。"
  }
];

const RESULTS = [
  { min: 0, max: 4, title: "活力滿滿的年輕人", color: "text-emerald-600", bg: "bg-emerald-50", suggestion: "您的身體機能維持得非常好！請繼續保持均衡飲食與規律運動，這份活力是您最珍貴的資產。" },
  { min: 5, max: 9, title: "健康穩定的壯年人", color: "text-blue-600", bg: "bg-blue-50", suggestion: "您的狀態相當穩定，但要注意生活中的小細節。適度增加伸展運動，能讓身體更柔軟有彈性。" },
  { min: 10, max: 14, title: "輕度勞累的辛苦族", color: "text-amber-600", bg: "bg-amber-50", suggestion: "身體已經開始發出微弱的抗議囉。建議調整作息，每天多給自己 15 分鐘的靜心時間。" },
  { min: 15, max: 19, title: "機能下降的危險族！", color: "text-orange-600", bg: "bg-orange-50", suggestion: "警報響起！您的身體機能正在加速老化。請務必正視睡眠與壓力問題，必要時諮詢專業意見。" },
  { min: 20, max: 24, title: "嚴重老化", color: "text-rose-600", bg: "bg-rose-50", suggestion: "您的身體正處於高度負荷狀態。請立即調整生活型態，加強營養補充與保養，愛護自己永遠不嫌晚。" }
];

type AppState = 'welcome' | 'quiz' | 'feedback' | 'result';

interface UserAnswer {
  question: string;
  answer: string;
  score: number;
}

export default function App() {
  const [state, setState] = useState<AppState>('welcome');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [userAnswers, setUserAnswers] = useState<UserAnswer[]>([]);
  const [lastFeedback, setLastFeedback] = useState("");
  const [shareStatus, setShareStatus] = useState<'idle' | 'copied'>('idle');
  const reviewRef = useRef<HTMLDivElement>(null);

  const totalScore = useMemo(() => userAnswers.reduce((a, b) => a + b.score, 0), [userAnswers]);
  
  const resultData = useMemo(() => {
    return RESULTS.find(r => totalScore >= r.min && totalScore <= r.max) || RESULTS[RESULTS.length - 1];
  }, [totalScore]);

  const handleStart = () => {
    setState('quiz');
    setCurrentIdx(0);
    setUserAnswers([]);
  };

  const handleAnswer = (option: Option) => {
    const newAnswer: UserAnswer = {
      question: QUESTIONS[currentIdx].text,
      answer: option.label,
      score: option.score
    };
    setUserAnswers([...userAnswers, newAnswer]);
    setLastFeedback(QUESTIONS[currentIdx].feedback);
    setState('feedback');
  };

  const nextQuestion = () => {
    if (currentIdx < QUESTIONS.length - 1) {
      setCurrentIdx(prev => prev + 1);
      setState('quiz');
    } else {
      setState('result');
    }
  };

  const reset = () => {
    setState('welcome');
    setCurrentIdx(0);
    setUserAnswers([]);
    setShareStatus('idle');
  };

  const handleShareLine = () => {
    const shareText = `我的身體年齡檢測結果是：【${resultData.title}】！總積分：${totalScore}。快來測測你的身體年齡吧！`;
    const shareUrl = window.location.href;
    const lineUrl = `https://social-plugins.line.me/lineit/share?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareText)}`;
    window.open(lineUrl, '_blank');
  };

  const handleShareFB = () => {
    const shareUrl = window.location.href;
    const fbUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`;
    window.open(fbUrl, '_blank');
  };

  const handleSaveImage = async () => {
    if (reviewRef.current === null) return;
    
    try {
      const dataUrl = await htmlToImage.toPng(reviewRef.current, {
        backgroundColor: '#FDFCFB',
        pixelRatio: 2,
      });
      const link = document.createElement('a');
      link.download = `身體年齡檢測回顧-${new Date().toLocaleDateString()}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Save image failed:', err);
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFCFB] text-slate-800 font-sans selection:bg-emerald-100">
      <div className={`mx-auto px-6 py-12 md:py-20 transition-all duration-500 ${state === 'result' ? 'max-w-5xl' : 'max-w-xl'}`}>
        
        <AnimatePresence mode="wait">
          {state === 'welcome' && (
            <motion.div
              key="welcome"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="text-center space-y-8 max-w-md mx-auto"
            >
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-emerald-50 text-emerald-600 mb-4">
                <Heart className="w-10 h-10 fill-current" />
              </div>
              <div className="space-y-4">
                <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-900">身體年齡檢測顧問</h1>
                <p className="text-lg text-slate-600 leading-relaxed">
                  您好！我是您的專屬顧問。身體的機能往往與實際年齡不同，透過這份快速檢測，讓我們一起了解您的身體現狀。
                </p>
              </div>
              <button
                onClick={handleStart}
                className="group relative inline-flex items-center justify-center px-10 py-4 font-semibold text-white transition-all duration-200 bg-emerald-600 rounded-full hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-600 shadow-lg shadow-emerald-200"
              >
                開始測驗
                <ChevronRight className="w-5 h-5 ml-2 transition-transform group-hover:translate-x-1" />
              </button>
            </motion.div>
          )}

          {state === 'quiz' && (
            <motion.div
              key={`q-${currentIdx}`}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full">
                  問題 {currentIdx + 1} / {QUESTIONS.length}
                </span>
                <div className="w-32 md:w-48 h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-emerald-500 transition-all duration-300" 
                    style={{ width: `${((currentIdx + 1) / QUESTIONS.length) * 100}%` }}
                  />
                </div>
              </div>

              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="mt-1 p-3 rounded-xl bg-white shadow-sm border border-slate-100">
                    {QUESTIONS[currentIdx].icon}
                  </div>
                  <h2 className="text-2xl md:text-3xl font-semibold text-slate-900 leading-tight">
                    {QUESTIONS[currentIdx].text}
                  </h2>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  {QUESTIONS[currentIdx].options.map((option, i) => (
                    <button
                      key={i}
                      onClick={() => handleAnswer(option)}
                      className="flex items-center justify-between p-5 text-left transition-all duration-200 bg-white border border-slate-200 rounded-2xl hover:border-emerald-500 hover:bg-emerald-50 group shadow-sm hover:shadow-md"
                    >
                      <span className="text-lg font-medium group-hover:text-emerald-700">{option.label}</span>
                      <div className="w-6 h-6 rounded-full border-2 border-slate-200 group-hover:border-emerald-500 flex items-center justify-center shrink-0">
                        <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {state === 'feedback' && (
            <motion.div
              key="feedback"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              className="text-center space-y-8 py-8 max-w-md mx-auto"
            >
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-blue-50 text-blue-600">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div className="space-y-4">
                <p className="text-xl font-medium text-slate-800 italic">「了解，這部分確實很重要呢。」</p>
                <div className="p-8 bg-white rounded-3xl border border-slate-100 shadow-sm text-slate-600 leading-relaxed text-lg">
                  {lastFeedback}
                </div>
              </div>
              <button
                onClick={nextQuestion}
                className="inline-flex items-center justify-center px-10 py-4 font-semibold text-white bg-slate-900 rounded-full hover:bg-slate-800 transition-all shadow-lg"
              >
                下一題
                <ChevronRight className="w-5 h-5 ml-2" />
              </button>
            </motion.div>
          )}

          {state === 'result' && (
            <motion.div
              key="result"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-8"
            >
              <div className="grid md:grid-cols-12 gap-8 items-start">
                {/* Left Column: Summary & Suggestion */}
                <div className="md:col-span-5 space-y-6">
                  <div className={`p-8 rounded-[2.5rem] ${resultData.bg} text-center space-y-6 shadow-sm`}>
                    <div className="space-y-2">
                      <p className="text-sm font-bold uppercase tracking-widest opacity-60">測驗結果稱號</p>
                      <h2 className={`text-3xl md:text-4xl font-black ${resultData.color}`}>
                        {resultData.title}
                      </h2>
                    </div>
                    
                    <div className="flex justify-center gap-6">
                      <div className="text-center">
                        <p className="text-4xl font-bold text-slate-900">{totalScore}</p>
                        <p className="text-xs font-medium text-slate-500 uppercase tracking-tighter">總積分</p>
                      </div>
                      <div className="w-px h-10 bg-slate-200 self-center" />
                      <div className="text-center">
                        <p className="text-4xl font-bold text-slate-900">8</p>
                        <p className="text-xs font-medium text-slate-500 uppercase tracking-tighter">檢測項</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-4 p-6 bg-white rounded-3xl border border-slate-100 shadow-sm">
                    <div className="mt-1 p-2 rounded-full bg-emerald-50 text-emerald-600 shrink-0">
                      <AlertCircle className="w-5 h-5" />
                    </div>
                    <div className="space-y-2">
                      <h3 className="font-bold text-slate-900">顧問的溫馨建議</h3>
                      <p className="text-slate-600 leading-relaxed">
                        {resultData.suggestion}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <button
                      onClick={handleShareLine}
                      className="flex flex-col items-center justify-center gap-1 p-3 font-semibold text-white bg-[#06C755] rounded-2xl hover:bg-[#05b34c] transition-colors shadow-sm"
                    >
                      <div className="w-6 h-6 flex items-center justify-center">
                        <Share2 className="w-5 h-5" />
                      </div>
                      <span className="text-[10px] md:text-xs">LINE</span>
                    </button>
                    <button
                      onClick={handleShareFB}
                      className="flex flex-col items-center justify-center gap-1 p-3 font-semibold text-white bg-[#1877F2] rounded-2xl hover:bg-[#166fe5] transition-colors shadow-sm"
                    >
                      <div className="w-6 h-6 flex items-center justify-center">
                        <Share2 className="w-5 h-5" />
                      </div>
                      <span className="text-[10px] md:text-xs">FB 分享</span>
                    </button>
                    <button
                      onClick={handleSaveImage}
                      className="flex flex-col items-center justify-center gap-1 p-3 font-semibold text-slate-700 bg-white border border-slate-200 rounded-2xl hover:bg-slate-50 transition-colors shadow-sm"
                    >
                      <div className="w-6 h-6 flex items-center justify-center">
                        <Download className="w-5 h-5" />
                      </div>
                      <span className="text-[10px] md:text-xs">儲存圖片</span>
                    </button>
                  </div>

                  <button
                    onClick={reset}
                    className="w-full flex items-center justify-center gap-2 p-4 font-semibold text-slate-600 bg-slate-100 rounded-2xl hover:bg-slate-200 transition-colors"
                  >
                    <RotateCcw className="w-5 h-5" />
                    重新檢測
                  </button>
                </div>

                {/* Right Column: Review List */}
                <div className="md:col-span-7">
                  <div ref={reviewRef} className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
                    <div className="px-6 py-4 bg-slate-50 border-bottom border-slate-100">
                      <h3 className="font-bold text-slate-900 flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                        作答內容回顧
                      </h3>
                    </div>
                    <div className="divide-y divide-slate-50">
                      {userAnswers.map((ans, i) => (
                        <div key={i} className="px-6 py-5 space-y-1">
                          <div className="flex justify-between items-start">
                            <p className="text-xs font-medium text-slate-400">問題 {i + 1}</p>
                            <span className="text-[10px] font-mono bg-slate-100 text-slate-500 px-2 py-0.5 rounded">+{ans.score} 分</span>
                          </div>
                          <p className="text-sm md:text-base font-semibold text-slate-800">{ans.question}</p>
                          <p className="text-sm text-emerald-600 font-medium">您的選擇：{ans.answer}</p>
                        </div>
                      ))}
                      <div className="px-6 py-5 bg-emerald-50/50">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-bold text-slate-900">檢測總分</p>
                          <p className="text-xl font-black text-emerald-600">{totalScore} 分</p>
                        </div>
                        <p className="text-xs font-bold text-emerald-700 mt-1">結果：{resultData.title}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <p className="text-center text-xs text-slate-400 pt-4">
                本測驗僅供參考，若有身體不適請務必諮詢專業醫師。
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
