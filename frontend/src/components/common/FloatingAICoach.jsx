import { useState, useRef, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Bot, Send, X, Maximize2, Sparkles, User, RefreshCw, ExternalLink } from 'lucide-react'
import fitnessService from '../../services/fitnessService'

export default function FloatingAICoach() {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'assistant',
      content: "Hi! I'm CALCY AI, your 24/7 fitness & nutrition coach. Ask me anything about your calories, meal swaps, or workout routine!"
    }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [conversationId, setConversationId] = useState(null)
  const messagesEndRef = useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    if (isOpen) {
      scrollToBottom()
    }
  }, [messages, isOpen])

  const handleSend = async (e) => {
    e?.preventDefault()
    if (!input.trim() || loading) return

    const userText = input.trim()
    setInput('')

    const tempUserMsg = {
      id: Date.now().toString(),
      role: 'user',
      content: userText
    }

    setMessages(prev => [...prev, tempUserMsg])
    setLoading(true)

    try {
      const response = await fitnessService.sendAiMessage({
        message: userText,
        conversationId
      })

      if (response?.conversationId) {
        setConversationId(response.conversationId)
      }

      setMessages(prev => [
        ...prev,
        {
          id: response?.messageId ? response.messageId.toString() : Date.now().toString(),
          role: 'assistant',
          content: response?.content || "Focus on hitting your daily protein target and stay consistent!",
          searchSources: response?.searchSources || []
        }
      ])
    } catch (err) {
      setMessages(prev => [
        ...prev,
        {
          id: Date.now().toString(),
          role: 'assistant',
          content: "I ran into a temporary connection issue. Focus on your whole nutrition and keep hydrating!"
        }
      ])
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      {/* Floating Toggle Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-40 flex items-center space-x-2 px-4 py-3 rounded-full bg-gradient-to-r from-primary to-rose-600 text-white font-bold shadow-2xl shadow-primary/40 hover:shadow-primary/60 hover:scale-105 active:scale-95 transition-all duration-200 group border border-white/20 select-none"
          title="Open CALCY AI Quick Coach"
        >
          <Bot className="w-5 h-5 group-hover:rotate-12 transition-transform" />
          <span className="text-xs tracking-wide font-extrabold uppercase hidden sm:inline">Ask AI Coach</span>
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse ml-0.5" />
        </button>
      )}

      {/* Floating Chat Drawer Window */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 z-50 w-full max-w-sm sm:max-w-md h-[520px] max-h-[85vh] bg-charcoal border border-charcoal-light rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-fadeIn backdrop-blur-xl">
          
          {/* Header */}
          <div className="p-3.5 bg-dark/90 border-b border-charcoal flex items-center justify-between">
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-primary to-rose-600 flex items-center justify-center text-white shadow-md shadow-primary/30">
                <Bot className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center space-x-1.5">
                  <span className="text-xs font-black text-white tracking-wider">CALCY AI COACH</span>
                  <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                    ONLINE
                  </span>
                </div>
                <p className="text-[10px] text-gray-400">Context-Aware Fitness Guide</p>
              </div>
            </div>

            <div className="flex items-center space-x-1">
              <Link
                to="/ai-coach"
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 transition-colors"
                title="Expand to Full Page"
              >
                <Maximize2 className="w-4 h-4" />
              </Link>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 transition-colors"
                title="Minimize Chat"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages Area */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3 custom-scrollbar bg-dark/40 text-xs">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex gap-2 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {m.role === 'assistant' && (
                  <div className="w-6 h-6 rounded-lg bg-primary/20 text-primary flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Bot className="w-3.5 h-3.5" />
                  </div>
                )}

                <div
                  className={`max-w-[80%] rounded-2xl px-3.5 py-2.5 leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-primary text-white font-medium rounded-tr-none'
                      : 'bg-charcoal-light/70 border border-white/5 text-gray-200 rounded-tl-none'
                  }`}
                >
                  <p className="whitespace-pre-line">{m.content}</p>

                  {/* Grounding citations */}
                  {m.searchSources && m.searchSources.length > 0 && (
                    <div className="mt-2 pt-2 border-t border-white/10 space-y-1">
                      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Sources:</p>
                      {m.searchSources.slice(0, 2).map((s, idx) => (
                        <a
                          key={idx}
                          href={s.uri}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center text-[10px] text-cyan-400 hover:underline truncate"
                        >
                          <ExternalLink className="w-2.5 h-2.5 mr-1 flex-shrink-0" />
                          <span className="truncate">{s.title || s.uri}</span>
                        </a>
                      ))}
                    </div>
                  )}
                </div>

                {m.role === 'user' && (
                  <div className="w-6 h-6 rounded-lg bg-white/10 text-gray-300 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <User className="w-3.5 h-3.5" />
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex gap-2 items-center text-gray-400 text-xs">
                <div className="w-6 h-6 rounded-lg bg-primary/20 text-primary flex items-center justify-center">
                  <Bot className="w-3.5 h-3.5 animate-spin" />
                </div>
                <span className="italic">CALCY is thinking...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Suggested Prompts */}
          <div className="px-3 py-2 bg-dark/60 border-t border-charcoal flex gap-1.5 overflow-x-auto custom-scrollbar">
            {['My calories today?', 'High protein snack?', 'Leg workout ideas'].map((q, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setInput(q)
                }}
                className="whitespace-nowrap px-2.5 py-1 rounded-full bg-charcoal text-[10px] text-gray-300 hover:text-white hover:bg-primary/20 transition-colors border border-charcoal-light flex-shrink-0"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Input Footer */}
          <form onSubmit={handleSend} className="p-3 bg-dark border-t border-charcoal flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about macros, routines, form..."
              className="flex-1 bg-charcoal/80 border border-charcoal-light rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-primary"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="px-3.5 py-2 rounded-xl bg-primary hover:bg-primary-dark text-white text-xs font-bold shadow-md shadow-primary/25 disabled:opacity-40 transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>

        </div>
      )}
    </>
  )
}
