import { useState, useEffect, useRef } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { useToast } from '../contexts/ToastContext'
import fitnessService from '../services/fitnessService'
import {
  Bot,
  Send,
  Sparkles,
  Trash2,
  ExternalLink,
  Shield,
  User,
  Flame,
  Lightbulb
} from 'lucide-react'

export default function AICoach() {
  const { user } = useAuth()
  const { addToast } = useToast()
  
  const [messages, setMessages] = useState([])
  const [conversationId, setConversationId] = useState(null)
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const messagesEndRef = useRef(null)

  const quickPrompts = [
    "How do I hit 130g protein on a vegetarian Indian diet?",
    "I exceeded my calorie target by 400 kcal today, what should I do?",
    "Explain progressive overload for muscle building.",
    "Give me healthy Indian snacks under 150 calories."
  ]

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  // Initial welcome message
  useEffect(() => {
    setMessages([
      {
        id: 'welcome',
        role: 'assistant',
        content: `### ⚡ Welcome to CALCY AI Coach!

I'm your 24/7 intelligent fitness and nutrition coach, powered by Google Gemini and real-time search grounding.

I have secure access to your calibrated fitness targets and recorded progress:
- **Calorie & Macro guidance** (including rich Indian food knowledge)
- **Workout programming & progressive overload**
- **Metabolic calculations & plateaus**
- **Guilt-free recovery after high-calorie days**

How can I help you level up your training today?`,
        searchSources: []
      }
    ])
  }, [])

  const handleSend = async (messageText = input) => {
    const textToSend = messageText.trim()
    if (!textToSend || loading) return

    setInput('')
    const tempUserMsg = {
      id: Date.now(),
      role: 'user',
      content: textToSend,
      searchSources: []
    }

    setMessages(prev => [...prev, tempUserMsg])
    setLoading(true)

    try {
      const response = await fitnessService.sendAiMessage({
        conversationId,
        message: textToSend,
        includeUserContext: true
      })

      if (response.conversationId) {
        setConversationId(response.conversationId)
      }

      setMessages(prev => [
        ...prev,
        {
          id: response.messageId || Date.now() + 1,
          role: 'assistant',
          content: response.content,
          searchSources: response.searchSources || []
        }
      ])
    } catch (err) {
      addToast({ type: 'error', message: 'Failed to communicate with CALCY AI' })
      setMessages(prev => [
        ...prev,
        {
          id: Date.now() + 1,
          role: 'assistant',
          content: "I encountered a momentary connection hiccup. Remember: focus on whole nutrition, hydrate sufficiently, and maintain a consistent daily deficit/surplus!",
          searchSources: []
        }
      ])
    } finally {
      setLoading(false)
    }
  }

  const handleClear = async () => {
    if (conversationId) {
      try {
        await fitnessService.deleteAiConversation(conversationId)
      } catch (err) {
        console.error('Failed to delete conversation on server:', err)
      }
    }
    setMessages([
      {
        id: 'welcome',
        role: 'assistant',
        content: "Conversation cleared. How else can I assist your fitness journey today?",
        searchSources: []
      }
    ])
    setConversationId(null)
    addToast({ type: 'success', message: 'Chat history cleared' })
  }

  return (
    <div className="space-y-6 animate-fadeIn max-w-4xl mx-auto flex flex-col h-[82vh]">
      
      {/* Top Banner */}
      <div className="flex items-center justify-between bg-charcoal/40 border border-charcoal-light/60 p-4 sm:p-5 rounded-3xl backdrop-blur-md flex-shrink-0">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-primary to-rose-600 flex items-center justify-center text-white shadow-lg shadow-primary/25">
            <Bot className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-lg font-black text-white">CALCY AI Coach</h1>
              <span className="px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-wider bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                Live & Grounded
              </span>
            </div>
            <p className="text-[11px] text-gray-400">Powered by Gemini & Google Search Grounding</p>
          </div>
        </div>

        <button
          onClick={handleClear}
          className="p-2 rounded-xl text-gray-400 hover:text-white hover:bg-charcoal transition-colors"
          title="Clear conversation"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto space-y-4 p-4 rounded-3xl bg-charcoal/30 border border-charcoal-light/40 custom-scrollbar">
        {messages.map((m) => {
          const isUser = m.role === 'user'

          return (
            <div
              key={m.id}
              className={`flex items-start space-x-3 ${isUser ? 'flex-row-reverse space-x-reverse' : ''}`}
            >
              {/* Avatar */}
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold ${
                  isUser
                    ? 'bg-primary text-white shadow-md shadow-primary/30'
                    : 'bg-charcoal border border-charcoal-light text-primary'
                }`}
              >
                {isUser ? user?.fullName?.charAt(0).toUpperCase() || 'U' : <Bot className="w-4 h-4" />}
              </div>

              {/* Message Bubble */}
              <div
                className={`max-w-[85%] sm:max-w-[75%] p-4 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                  isUser
                    ? 'bg-primary text-white rounded-tr-none shadow-md shadow-primary/20'
                    : 'bg-dark/90 border border-charcoal text-gray-200 rounded-tl-none space-y-3'
                }`}
              >
                <div className="whitespace-pre-wrap font-normal">
                  {m.content}
                </div>

                {/* Grounding Sources */}
                {m.searchSources && m.searchSources.length > 0 && (
                  <div className="pt-2 border-t border-charcoal space-y-1">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider flex items-center">
                      <Sparkles className="w-3 h-3 text-amber-400 mr-1" /> External Research Sources:
                    </p>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {m.searchSources.map((source, i) => (
                        <a
                          key={i}
                          href={source.uri}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-md bg-charcoal hover:bg-charcoal-light text-[10px] text-primary hover:underline border border-charcoal"
                        >
                          <span className="truncate max-w-[140px]">{source.title || 'Source link'}</span>
                          <ExternalLink className="w-2.5 h-2.5 ml-1 flex-shrink-0" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )
        })}

        {loading && (
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-full bg-charcoal border border-charcoal-light flex items-center justify-center text-primary">
              <Bot className="w-4 h-4" />
            </div>
            <div className="p-3.5 rounded-2xl bg-dark/90 border border-charcoal text-xs text-gray-400 flex items-center space-x-2">
              <div className="w-2 h-2 rounded-full bg-primary animate-ping" />
              <span>CALCY AI is thinking & researching...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Prompts Ribbon */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-1 custom-scrollbar flex-shrink-0">
        <Lightbulb className="w-4 h-4 text-amber-400 flex-shrink-0" />
        {quickPrompts.map((p, i) => (
          <button
            key={i}
            onClick={() => handleSend(p)}
            className="px-3 py-1.5 rounded-xl bg-charcoal/60 hover:bg-charcoal border border-charcoal text-[11px] text-gray-300 hover:text-white whitespace-nowrap transition-colors"
          >
            {p}
          </button>
        ))}
      </div>

      {/* Chat Input Bar */}
      <div className="flex-shrink-0 space-y-2">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            handleSend()
          }}
          className="flex items-center space-x-2 bg-charcoal/60 border border-charcoal-light p-2 rounded-2xl"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask CALCY AI about macros, Indian diet options, workout routines, or form..."
            className="flex-1 bg-transparent px-3 py-1 text-xs sm:text-sm text-white focus:outline-none"
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="p-2.5 rounded-xl bg-primary hover:bg-primary-dark text-white font-bold disabled:opacity-40 transition-all flex items-center justify-center"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>

        <p className="text-[10px] text-center text-gray-500">
          CALCY AI provides science-backed fitness insights. Not medical diagnosis or prescription.
        </p>
      </div>

    </div>
  )
}
