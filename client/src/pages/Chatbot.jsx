import { useEffect, useRef, useState } from "react";
import { Scale, Send, Trash2, X } from "lucide-react";
import API from "../api/axios";

const Chatbot = ({ documentId, documentTitle, onClose }) => {
    const [messages, setMessages] = useState([]);
    const [question, setQuestion] = useState("");
    const [loading, setLoading] = useState(false);
    const [historyLoading, setHistoryLoading] = useState(true);

    const messagesEndRef = useRef(null);

    useEffect(() => {
        const loadHistory = async () => {
            try {
                const response = await API.get(
                    `/documents/${documentId}/chat/history`
                );

                setMessages(response.data.messages || []);

            } catch (error) {
                console.error(
                    "Failed to load chat history:",
                    error
                );
            } finally {
                setHistoryLoading(false);
            }
        };

        loadHistory();
    }, [documentId]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({
            behavior: "smooth"
        });
    }, [messages, loading]);

    const handleSendMessage = async (e) => {
        e.preventDefault();

        const trimmedQuestion = question.trim();

        if (!trimmedQuestion || loading) return;

        const userMessage = {
            _id: `temp-${Date.now()}`,
            role: "user",
            content: trimmedQuestion
        };

        setMessages(prev => [...prev, userMessage]);
        setQuestion("");
        setLoading(true);

        try {
            const response = await API.post(
                `/documents/${documentId}/chat`,
                {
                    question: trimmedQuestion
                }
            );

            const assistantMessage = {
                _id: `assistant-${Date.now()}`,
                role: "assistant",
                content: response.data.answer,
                sources: response.data.sources || []
            };

            setMessages(prev => [
                ...prev,
                assistantMessage
            ]);

        } catch (error) {
            console.error("Chat error:", error);

            setMessages(prev => [
                ...prev,
                {
                    _id: `error-${Date.now()}`,
                    role: "assistant",
                    content:
                        error.response?.data?.message ||
                        "Something went wrong. Please try again.",
                    sources: [],
                    isError: true
                }
            ]);
        } finally {
            setLoading(false);
        }
    };

    const handleClearChat = async () => {
        const confirmed = window.confirm(
            "Are you sure you want to clear this conversation?"
        );

        if (!confirmed) return;

        try {
            await API.delete(
                `/documents/${documentId}/chat/history`
            );

            setMessages([]);

        } catch (error) {
            console.error("Failed to clear chat:", error);
            alert("Unable to clear chat history.");
        }
    };

    const suggestions = [
        "What is the monthly rent?",
        "What is the security deposit?",
        "What are the termination conditions?",
        "When does this agreement expire?"
    ];

    return (
        <div className="chat-overlay">
            <div className="chat-window">
                <header className="chat-head">
                    <div className="chat-brand">
                        <span className="brand-seal" aria-hidden="true">
                            <Scale size={15} />
                        </span>
                        <div>
                            <h3>Legalence AI Assistant</h3>
                            <p>{documentTitle}</p>
                        </div>
                    </div>

                    <div className="chat-head-actions">
                        <button
                            type="button"
                            onClick={handleClearChat}
                            className="btn btn-ghost btn-on-dark"
                            title="Clear conversation"
                            disabled={loading}
                        >
                            <Trash2 size={14} />
                            Clear
                        </button>
                        <button
                            type="button"
                            onClick={onClose}
                            className="icon-btn icon-btn-dark"
                            aria-label="Close"
                        >
                            <X size={18} />
                        </button>
                    </div>
                </header>

                <div className="chat-stream">
                    {historyLoading ? (
                        <p className="center-note">Loading conversation...</p>
                    ) : (
                        <>
                            {messages.length === 0 && (
                                <div className="chat-welcome">
                                    <h3>Ask your document anything</h3>
                                    <p>
                                        I can help explain clauses,
                                        payment conditions, deadlines
                                        and other details in this
                                        document.
                                    </p>
                                    <div className="suggestion-row">
                                        {suggestions.map(item => (
                                            <button
                                                type="button"
                                                key={item}
                                                onClick={() => setQuestion(item)}
                                                className="suggestion"
                                            >
                                                {item}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {messages.map(message => (
                                <div
                                    key={message._id}
                                    className={`msg-row ${message.role === "user" ? "msg-row-user" : ""}`}
                                >
                                    <div
                                        className={`bubble ${
                                            message.role === "user" ? "bubble-user" : "bubble-ai"
                                        } ${message.isError ? "bubble-error" : ""}`}
                                    >
                                        <div className="role-label">
                                            {message.role === "user"
                                                ? "You"
                                                : "Legalence AI"}
                                        </div>
                                        <div className="bubble-text">
                                            {message.content}
                                        </div>

                                        {message.sources?.length > 0 && (
                                            <div className="sources">
                                                <strong>Sources from document</strong>
                                                {message.sources.map((source, index) => (
                                                    <div key={index} className="source-item">
                                                        <div>Chunk {source.chunkIndex}</div>
                                                        <p>{source.text}</p>
                                                        {source.pageNumber && (
                                                            <small>Page {source.pageNumber}</small>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}

                            {loading && (
                                <div className="msg-row">
                                    <div className="bubble bubble-ai">
                                        Legalence is thinking...
                                    </div>
                                </div>
                            )}
                        </>
                    )}

                    <div ref={messagesEndRef} />
                </div>

                <form onSubmit={handleSendMessage} className="chat-form">
                    <input
                        type="text"
                        value={question}
                        onChange={e => setQuestion(e.target.value)}
                        placeholder="Ask something about this document..."
                        disabled={loading || historyLoading}
                    />
                    <button
                        type="submit"
                        className="btn btn-ink"
                        disabled={!question.trim() || loading || historyLoading}
                    >
                        <Send size={15} />
                        {loading ? "..." : "Send"}
                    </button>
                </form>

                <p className="chat-disclaimer">
                    AI-generated explanations are informational,
                    not professional legal advice.
                </p>
            </div>
        </div>
    );
};

export default Chatbot;
