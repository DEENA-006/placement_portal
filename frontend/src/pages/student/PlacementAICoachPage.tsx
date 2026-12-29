import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Bot,
  User,
  Sparkles,
  Send,
  RotateCcw,
  Building2,
  Brain,
  Code2,
  Users,
  MessageSquare,
  ChevronLeft,
  Copy,
  Check,
  Award,
  Zap,
  Target,
  Lightbulb,
  ExternalLink,
  HelpCircle,
  TrendingUp,
  Cpu,
  GraduationCap,
  ShieldAlert,
  ArrowRight,
} from 'lucide-react';
import {
  sendPlacementChatMessage,
  getMockInterviewQuestion,
  getPlacementAiStatus,
  PlacementChatMessage,
} from '../../api/placementAi';
import { MarkdownRenderer } from '../../components/ui/MarkdownRenderer';
import { useDepartment } from '../../contexts/DepartmentContext';
import { usePageMeta } from '../../components/common/PageMeta';
import toast from 'react-hot-toast';

type CoachMode = 'mentor' | 'technical' | 'hr' | 'gd' | 'aptitude';

interface ModeConfig {
  key: CoachMode;
  label: string;
  icon: typeof Bot;
  badge: string;
  description: string;
  placeholder: string;
  starterQuestions: string[];
}

const MODES: ModeConfig[] = [
  {
    key: 'mentor',
    label: 'Placement Guidance',
    icon: Sparkles,
    badge: 'Strategy & Advice',
    description: 'General mentorship, company hiring roadmaps, tier compensation guidance, and resume advice.',
    placeholder: 'Ask about company patterns, CGPA cutoffs, off-campus strategies, or prep roadmaps...',
    starterQuestions: [
      'How should I prepare for TCS Digital vs TCS Ninja?',
      'What are the best strategies to crack Amazon SDE-1 as a fresher?',
      'How to structure my technical resume for campus recruitment?',
      'What should I prioritize in my 7th semester for Dream companies?',
    ],
  },
  {
    key: 'technical',
    label: 'Technical Screener',
    icon: Code2,
    badge: 'Branch Coding & Core',
    description: 'Algorithmic DSA problems, Big-O complexity analysis, and department-specific core engineering screening.',
    placeholder: 'Paste your code, ask an algorithmic question, or ask for a branch technical drill...',
    starterQuestions: [
      'How to solve Two Sum in O(N) time with a Hash Map?',
      'Explain B-Tree indexing vs Binary Search Tree in DBMS.',
      'Explain the 4 Pillars of OOP with a production architecture example.',
      'What is the difference between Process and Thread context switching?',
    ],
  },
  {
    key: 'hr',
    label: 'Mock HR Round',
    icon: Users,
    badge: 'STAR Method & Scoring',
    description: '1-on-1 behavioral mock interview. Submit your response to get graded /10 with constructive feedback.',
    placeholder: 'Type your answer to the interview question to receive your STAR score and review...',
    starterQuestions: [
      'Tell me about yourself and your career aspirations.',
      'Why should we hire you over other candidates with similar CGPA?',
      'Describe a challenging project where things did not go as planned.',
      'Where do you see yourself in 3 to 5 years?',
    ],
  },
  {
    key: 'aptitude',
    label: 'Aptitude Solver',
    icon: Brain,
    badge: 'Math & 20s Shortcuts',
    description: 'Step-by-step mathematical problem solving with high-speed Vedic shortcut tricks for 60-second placement tests.',
    placeholder: 'Paste any quantitative, logical, or verbal question for an instant step-by-step breakdown...',
    starterQuestions: [
      'A and B do work in 12 and 15 days. How to solve using the LCM shortcut?',
      'Relative speed formula when two trains cross each other in opposite directions.',
      'Shortcut trick to find the unit digit of large powers (e.g., 7^105).',
      'How to solve Blood Relations family tree problems quickly?',
    ],
  },
  {
    key: 'gd',
    label: 'GD Debate Partner',
    icon: MessageSquare,
    badge: 'Debate Frameworks',
    description: 'Structured points FOR and AGAINST, opening pitches, economic data points, and winning conclusions.',
    placeholder: 'Enter any GD topic to generate structured points FOR/AGAINST and speech pitches...',
    starterQuestions: [
      'AI in Software Development: Threat to Freshers or Catalyst for Productivity?',
      'Startup vs Established MNC: Which offers a superior foundation for fresh graduates?',
      'Data Privacy vs National Security: Where should democratic governments draw the line?',
      'Is India ready for a completely Cashless Digital Economy?',
    ],
  },
];

const DEPARTMENTS = [
  'CS / IT',
  'Electronics (ECE)',
  'Mechanical',
  'Electrical (EEE)',
  'Civil',
  'AI & Data Science',
];

const COMPANIES = [
  'General / All Companies',
  'TCS (Ninja & Digital)',
  'Infosys (InfyTQ & HackWithInfy)',
  'Wipro (Elite & Turbo)',
  'Cognizant (GenC & Next)',
  'Accenture (ASE & FSE)',
  'Amazon',
  'Google',
  'Microsoft',
  'Zoho',
  'Deloitte',
  'Freshworks',
];

export function PlacementAICoachPage() {
  usePageMeta(
    'Placement Preparation & Interview Screener | Campus360',
    'Comprehensive campus interview preparation: Mock HR evaluation, technical screening, STAR scoring, and aptitude problem drills.'
  );

  const { currentDepartment } = useDepartment();

  const getDeptString = (code?: string): string => {
    const c = (code || '').toUpperCase();
    if (c === 'ECE') return 'Electronics (ECE)';
    if (c === 'MECH') return 'Mechanical';
    if (c === 'EEE') return 'Electrical (EEE)';
    if (c === 'CIVIL') return 'Civil';
    if (c === 'AIDS') return 'AI & Data Science';
    return 'CS / IT';
  };

  const [selectedMode, setSelectedMode] = useState<CoachMode>('mentor');
  const [selectedDept, setSelectedDept] = useState<string>(() => getDeptString(currentDepartment?.code));

  useEffect(() => {
    if (currentDepartment?.code) {
      setSelectedDept(getDeptString(currentDepartment.code));
    }
  }, [currentDepartment?.code]);
  const [selectedCompany, setSelectedCompany] = useState<string>('General / All Companies');
  const [inputMessage, setInputMessage] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [messages, setMessages] = useState<PlacementChatMessage[]>([
    {
      role: 'assistant',
      content: `### 🎓 Welcome to the Campus360 Placement Preparation Hub!

Your dedicated **Placement Mentor & Technical Screener**, structured around recruitment patterns from **TCS, Infosys, Amazon, Zoho, and 50+ campus recruiters**.

#### What we can do together:
1. **💬 Placement Guidance:** Ask questions about company eligibility, salary packages, and preparation roadmaps.
2. **💻 Technical Screener:** Interactive coding and core engineering fundamentals tailored to **${selectedDept}**.
3. **👔 Mock HR Round:** Practice behavioral questions and receive structured **STAR scoring out of 10**.
4. **🔢 Aptitude Solver:** Master math and reasoning problems with step-by-step logic and speed shortcuts.
5. **🗣️ GD Debate Frameworks:** Study structured opening arguments and points FOR/AGAINST on trending topics.

*Select a mode above or click one of the quick prompts below to begin!*`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const currentConfig = MODES.find((m) => m.key === selectedMode) || MODES[0];

  const handleSend = async (messageToSend?: string) => {
    const text = (messageToSend || inputMessage).trim();
    if (!text || isLoading) return;

    setInputMessage('');

    // Append user message
    const userMsg: PlacementChatMessage = {
      role: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const newHistory = [...messages, userMsg];
    setMessages(newHistory);
    setIsLoading(true);

    try {
      const historyPayload = newHistory.slice(-8).map((m) => ({
        role: m.role === 'assistant' ? 'assistant' : 'user',
        content: m.content,
      }));

      const res = await sendPlacementChatMessage({
        message: text,
        mode: selectedMode,
        department: selectedDept,
        target_company: selectedCompany === 'General / All Companies' ? 'General' : selectedCompany,
        conversation_history: historyPayload,
      });

      const assistantMsg: PlacementChatMessage = {
        role: 'assistant',
        content: res.reply,
        score: res.score ?? undefined,
        feedback: res.feedback ?? undefined,
        source: res.source,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      console.error(err);
      toast.error('Could not generate a response. Please check your network connection.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleFetchMockQuestion = async () => {
    setIsLoading(true);
    try {
      const q = await getMockInterviewQuestion(
        selectedMode,
        selectedDept,
        selectedCompany === 'General / All Companies' ? 'General' : selectedCompany
      );

      const prompt = `[Mock ${selectedMode.toUpperCase()} Question]: ${q.question}`;
      handleSend(prompt);
      toast.success('Generated fresh mock question!');
    } catch {
      toast.error('Could not fetch mock question.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearChat = () => {
    setMessages([
      {
        role: 'assistant',
        content: `### 🔄 Session Reset\n\nPlacement Preparation Hub is ready in **${currentConfig.label}** mode for **${selectedDept}** targeting **${selectedCompany}**.\n\n*How can I assist you right now?*`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
    toast.success('Chat cleared');
  };

  const handleCopyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    toast.success('Copied to clipboard');
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header with Back button and Status Badge */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            to="/placements"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 hover:text-emerald-950 mb-2 transition-colors"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Back to Placements Hub</span>
          </Link>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight flex items-center gap-2.5">
              <span>Placement Practice &amp; Screener</span>
              <span className="p-1.5 rounded-xl bg-emerald-100 text-emerald-800 border border-emerald-300">
                <GraduationCap className="h-5 w-5" />
              </span>
            </h1>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-900 border border-emerald-300 shadow-2xs">
              <span className="h-2 w-2 rounded-full bg-emerald-600 animate-pulse" />
              Active Practice System
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleFetchMockQuestion}
            disabled={isLoading}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white shadow-xs transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
            title="Generate a realistic mock question"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Mock Question</span>
          </button>
          <button
            type="button"
            onClick={handleClearChat}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-gray-700 bg-white hover:bg-gray-50 border border-gray-200 transition-colors shadow-2xs cursor-pointer"
            title="Reset conversation"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </button>
        </div>
      </div>

      {/* Mode Selector Tabs (Top Pill Bar) */}
      <div className="bg-white rounded-2xl border border-gray-200/90 shadow-xs p-2 overflow-x-auto scrollbar-none">
        <div className="flex items-center gap-2 min-w-[680px]">
          {MODES.map((mode) => {
            const Icon = mode.icon;
            const isActive = selectedMode === mode.key;
            return (
              <button
                key={mode.key}
                type="button"
                onClick={() => setSelectedMode(mode.key)}
                className={`flex-1 h-12 inline-flex items-center justify-center gap-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all select-none cursor-pointer text-center ${
                  isActive
                    ? 'bg-emerald-100 text-emerald-950 border border-emerald-300 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
                }`}
              >
                <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-emerald-800' : 'text-slate-500'}`} />
                <span>{mode.label}</span>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full font-extrabold ${
                    isActive
                      ? 'bg-emerald-200 text-emerald-950 border border-emerald-300/80'
                      : 'bg-slate-200/80 text-slate-600'
                  }`}
                >
                  {mode.badge}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Target Configuration Bar: Branch + Target Company */}
      <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200/80 shadow-2xs flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-xs font-semibold text-emerald-950">
          <GraduationCap className="h-4 w-4 text-emerald-700 shrink-0" />
          <span>Active Context: <strong>{currentConfig.label}</strong> ({currentConfig.description})</span>
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          {/* Department Select */}
          <div className="flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-xl border border-emerald-300 text-xs font-semibold shadow-2xs">
            <Cpu className="h-3.5 w-3.5 text-emerald-700 shrink-0" />
            <select
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
              className="bg-transparent text-gray-800 font-bold focus:outline-none cursor-pointer"
            >
              {DEPARTMENTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          {/* Company Select */}
          <div className="flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-xl border border-emerald-300 text-xs font-semibold shadow-2xs">
            <Building2 className="h-3.5 w-3.5 text-emerald-700 shrink-0" />
            <select
              value={selectedCompany}
              onChange={(e) => setSelectedCompany(e.target.value)}
              className="bg-transparent text-gray-800 font-bold focus:outline-none cursor-pointer"
            >
              {COMPANIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Main Interactive Chat Window */}
      <div className="bg-white rounded-3xl border border-gray-200 shadow-sm flex flex-col overflow-hidden min-h-[580px] max-h-[720px]">
        {/* Messages Feed */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          {messages.map((msg, idx) => {
            const isUser = msg.role === 'user';
            const msgId = `msg-${idx}`;
            return (
              <div
                key={idx}
                className={`flex gap-3 sm:gap-4 ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                {!isUser && (
                  <div className="h-9 w-9 rounded-2xl bg-emerald-100 border border-emerald-300 flex items-center justify-center shrink-0 shadow-2xs text-emerald-800 mt-1">
                    <Bot className="h-5 w-5" />
                  </div>
                )}

                <div
                  className={`max-w-[85%] sm:max-w-[78%] rounded-3xl p-4 sm:p-5 shadow-xs transition-all ${
                    isUser
                      ? 'bg-gradient-to-r from-emerald-700 to-emerald-800 text-white rounded-tr-sm'
                      : 'bg-slate-50/90 border border-slate-200/90 text-gray-800 rounded-tl-sm'
                  }`}
                >
                  {/* Assistant Header: Score badge + Copy action */}
                  {!isUser && (
                    <div className="flex items-center justify-between gap-3 mb-2 pb-2 border-b border-slate-200/60">
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-bold text-emerald-900 bg-emerald-100/90 px-2 py-0.5 rounded-lg border border-emerald-300/80">
                          Campus360 AI Coach
                        </span>
                        {msg.score !== undefined && msg.score !== null && (
                          <span
                            className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-full border ${
                              msg.score >= 8
                                ? 'bg-emerald-100 text-emerald-950 border-emerald-300'
                                : msg.score >= 6
                                ? 'bg-amber-100 text-amber-950 border-amber-300'
                                : 'bg-rose-100 text-rose-950 border-rose-300'
                            }`}
                          >
                            Score: {msg.score} / 10
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => handleCopyText(msg.content, msgId)}
                        className="p-1 text-gray-400 hover:text-gray-700 rounded-lg hover:bg-slate-200/60 transition-colors cursor-pointer"
                        title="Copy message"
                      >
                        {copiedId === msgId ? (
                          <Check className="h-3.5 w-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                  )}

                  {/* Body Content with Rich Easy-to-Read Markdown Formatting */}
                  <div className="space-y-2">
                    <MarkdownRenderer content={msg.content} isUser={isUser} />
                  </div>

                  {/* Timestamp */}
                  <div
                    className={`text-[10px] mt-2.5 text-right font-medium ${
                      isUser ? 'text-emerald-200/80' : 'text-gray-400'
                    }`}
                  >
                    {msg.timestamp}
                  </div>
                </div>

                {isUser && (
                  <div className="h-9 w-9 rounded-2xl bg-emerald-700 flex items-center justify-center shrink-0 shadow-2xs text-white mt-1">
                    <User className="h-5 w-5" />
                  </div>
                )}
              </div>
            );
          })}

          {/* Typing Indicator */}
          {isLoading && (
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-2xl bg-emerald-100 border border-emerald-300 flex items-center justify-center shrink-0 text-emerald-800">
                <Bot className="h-5 w-5" />
              </div>
              <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-emerald-500 animate-bounce" />
                <div className="h-2 w-2 rounded-full bg-emerald-600 animate-bounce [animation-delay:0.2s]" />
                <div className="h-2 w-2 rounded-full bg-emerald-700 animate-bounce [animation-delay:0.4s]" />
                <span className="text-xs text-gray-500 font-medium ml-1">AI Coach is analyzing...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Quick Suggestion Pills */}
        <div className="px-4 py-2 bg-slate-50/70 border-t border-slate-200/70 overflow-x-auto scrollbar-none">
          <div className="flex items-center gap-2 whitespace-nowrap">
            <span className="text-[11px] font-bold text-gray-500 flex items-center gap-1 shrink-0">
              <Lightbulb className="h-3.5 w-3.5 text-amber-500" />
              Quick Prompts:
            </span>
            {currentConfig.starterQuestions.map((q, qIdx) => (
              <button
                key={qIdx}
                type="button"
                onClick={() => handleSend(q)}
                disabled={isLoading}
                className="px-3 py-1 rounded-xl text-xs font-semibold bg-white hover:bg-emerald-50 hover:text-emerald-900 border border-gray-200 hover:border-emerald-300 text-gray-700 transition-colors shadow-2xs cursor-pointer disabled:opacity-50"
              >
                {q}
              </button>
            ))}
          </div>
        </div>

        {/* Input Bar */}
        <div className="p-4 bg-white border-t border-gray-200">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-end gap-2.5"
          >
            <div className="flex-1 relative">
              <textarea
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                rows={2}
                placeholder={currentConfig.placeholder}
                disabled={isLoading}
                className="w-full resize-none p-3.5 rounded-2xl border border-gray-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 text-xs sm:text-sm text-gray-900 focus:outline-none transition-all placeholder:text-gray-400 disabled:opacity-50"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading || !inputMessage.trim()}
              className="h-12 px-5 rounded-2xl bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm transition-all active:scale-95 disabled:opacity-40 disabled:pointer-events-none cursor-pointer shrink-0"
            >
              <span>Send</span>
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
export default PlacementAICoachPage;
