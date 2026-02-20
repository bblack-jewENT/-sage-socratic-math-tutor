import React, { useState, useRef, useEffect, useCallback } from "react";
import { Role, Message, ChatState } from "./types";
import { getGeminiResponse } from "./services/geminiService";
import MessageBubble from "./components/MessageBubble";
import ThinkingIndicator from "./components/ThinkingIndicator";

const App: React.FC = () => {
  const [state, setState] = useState<ChatState>({
    messages: [
      {
        role: Role.MODEL,
        text: "Hello there. I'm Sage. Math can sometimes feel like a daunting mountain, but we can climb it together, one step at a time. Do you have a problem you'd like to explore? You can share a photo of it with me.",
      },
    ],
    isAnalyzing: false,
    currentImage: null,
  });

  const [inputText, setInputText] = useState("");
  const chatEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [state.messages, state.isAnalyzing]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setState((prev) => ({
          ...prev,
          currentImage: reader.result as string,
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSendMessage = async (
    e?: React.FormEvent,
    overrideText?: string,
  ) => {
    if (e) e.preventDefault();
    const textToSubmit = overrideText || inputText;
    if (!textToSubmit && !state.currentImage) return;

    const userMessage: Message = {
      role: Role.USER,
      text: textToSubmit,
      image: state.currentImage || undefined,
    };

    setState((prev) => ({
      ...prev,
      messages: [...prev.messages, userMessage],
      isAnalyzing: true,
      currentImage: null,
    }));
    setInputText("");

    try {
      const response = await getGeminiResponse(
        state.messages,
        textToSubmit,
        userMessage.image,
      );

      if (response === "ERROR_KEY_EXPIRED") {
        // This would ideally trigger a key selection if we were using Veo/Pro Image flow,
        // but for general usage we'll just show an error.
        throw new Error("API Key issue. Please check your configuration.");
      }

      setState((prev) => ({
        ...prev,
        messages: [...prev.messages, { role: Role.MODEL, text: response }],
        isAnalyzing: false,
      }));
    } catch (error) {
      console.error(error);
      setState((prev) => ({
        ...prev,
        messages: [
          ...prev.messages,
          {
            role: Role.MODEL,
            text: "I'm so sorry, I hit a little snag while thinking. Could you try saying that again?",
          },
        ],
        isAnalyzing: false,
      }));
    }
  };

  const quickPrompts = [
    "Why did we do that?",
    "I'm stuck, what's next?",
    "I don't understand this step.",
    "Can you explain the rule?",
  ];

  return (
    <div className="flex flex-col h-screen max-w-4xl mx-auto bg-[#fcfbf7] shadow-xl overflow-hidden">
      {/* Header */}
      <header className="bg-white border-b border-stone-200 px-6 py-4 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-full bg-emerald-600 flex items-center justify-center shadow-inner">
            <span className="text-white font-serif italic text-xl">S</span>
          </div>
          <div>
            <h1 className="text-stone-800 font-semibold tracking-tight">
              Sage
            </h1>
            <p className="text-emerald-600 text-xs font-medium uppercase tracking-widest">
              Socratic Tutor
            </p>
          </div>
        </div>
        <div className="text-xs text-stone-400 font-medium">
          Thinking Mode Active (32k)
        </div>
      </header>

      {/* Chat Area */}
      <main className="flex-1 overflow-y-auto p-4 md:p-8 space-y-4">
        {state.messages.map((msg, idx) => (
          <MessageBubble key={idx} message={msg} />
        ))}
        {state.isAnalyzing && <ThinkingIndicator />}
        <div ref={chatEndRef} />
      </main>

      {/* Input Area */}
      <footer className="bg-white border-t border-stone-200 p-4 md:p-6 space-y-4">
        {/* Current Image Preview */}
        {state.currentImage && (
          <div className="flex items-center space-x-3 bg-stone-50 p-2 rounded-lg border border-stone-200 animate-in fade-in slide-in-from-bottom-2">
            <img
              src={state.currentImage}
              alt="Preview"
              className="w-16 h-16 object-cover rounded border border-stone-300"
            />
            <div className="flex-1">
              <p className="text-xs text-stone-500 font-medium">
                Image attached
              </p>
              <p className="text-xs text-stone-400 italic">Ready to solve...</p>
            </div>
            <button
              onClick={() =>
                setState((prev) => ({ ...prev, currentImage: null }))
              }
              className="p-1 hover:bg-stone-200 rounded-full transition-colors"
              title="Remove image"
            >
              <svg
                className="w-4 h-4 text-stone-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>
        )}

        {/* Quick Prompts */}
        {!state.isAnalyzing && state.messages.length > 2 && (
          <div className="flex flex-wrap gap-2 overflow-x-auto pb-2 no-scrollbar">
            {quickPrompts.map((p, i) => (
              <button
                key={i}
                onClick={() => handleSendMessage(undefined, p)}
                className="whitespace-nowrap px-3 py-1.5 bg-emerald-50 text-emerald-700 text-sm rounded-full border border-emerald-100 hover:bg-emerald-100 transition-colors"
                title={`Quick prompt: ${p}`}
              >
                {p}
              </button>
            ))}
          </div>
        )}

        <form
          onSubmit={handleSendMessage}
          className="relative flex items-end space-x-2"
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleImageUpload}
            accept="image/*"
            className="hidden"
            title="Upload image file"
            placeholder="Choose an image file"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="p-3 bg-stone-100 text-stone-500 rounded-xl hover:bg-stone-200 transition-all hover:scale-105 active:scale-95"
            title="Upload problem image"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
          </button>

          <div className="flex-1 relative">
            <textarea
              rows={1}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="What's on your mind? Or upload a photo..."
              className="w-full p-3 pr-12 bg-stone-100 border-none rounded-xl focus:ring-2 focus:ring-emerald-500 resize-none max-h-32 text-stone-800 placeholder-stone-400"
              title="Message input"
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage();
                }
              }}
            />
            <button
              type="submit"
              disabled={
                state.isAnalyzing || (!inputText && !state.currentImage)
              }
              className="absolute right-2 bottom-2 p-1.5 bg-emerald-600 text-white rounded-lg disabled:opacity-50 disabled:bg-stone-400 transition-all hover:bg-emerald-700"
              title="Send message"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 10l7-7m0 0l7 7m-7-7v18"
                />
              </svg>
            </button>
          </div>
        </form>
        <p className="text-[10px] text-center text-stone-400 font-medium uppercase tracking-tighter">
          Sage encourages thinking over calculating. Let's learn.
        </p>
      </footer>
    </div>
  );
};

export default App;
