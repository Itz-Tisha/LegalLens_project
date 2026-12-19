
import { useEffect, useRef, useState } from "react";
import API from "../api/axios";

const Chatbot = ({ documentId, documentTitle, onClose }) => {
    const [messages, setMessages] = useState([]);
    const [question, setQuestion] = useState("");
    const [loading, setLoading] = useState(false);
    const [historyLoading, setHistoryLoading] = useState(true);

    const messagesEndRef = useRef(null);

    // Load previous conversation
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

    // Scroll to latest message
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({
            behavior: "smooth"
        });
    }, [messages, loading]);

    // Send message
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

    // Clear conversation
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
        <div style={styles.overlay}>
            <div style={styles.chatWindow}>

                {/* Header */}
                <div style={styles.header}>
                    <div>
                        <h3 style={styles.headerTitle}>
                            LegalLens AI Assistant
                        </h3>

                        <p style={styles.documentTitle}>
                            {documentTitle}
                        </p>
                    </div>

                    <div style={styles.headerActions}>
                        <button
                            onClick={handleClearChat}
                            style={styles.headerButton}
                            title="Clear conversation"
                            disabled={loading}
                        >
                            Clear
                        </button>

                        <button
                            onClick={onClose}
                            style={styles.closeButton}
                        >
                            ✕
                        </button>
                    </div>
                </div>

                {/* Messages */}
                <div style={styles.messageArea}>

                    {historyLoading ? (
                        <p style={styles.centerText}>
                            Loading conversation...
                        </p>
                    ) : (
                        <>
                            {messages.length === 0 && (
                                <div style={styles.welcome}>
                                    <h3>
                                        Ask your document anything
                                    </h3>

                                    <p>
                                        I can help explain clauses,
                                        payment conditions, deadlines
                                        and other details in this
                                        document.
                                    </p>

                                    <div style={styles.suggestions}>
                                        {suggestions.map(item => (
                                            <button
                                                key={item}
                                                onClick={() =>
                                                    setQuestion(item)
                                                }
                                                style={styles.suggestionButton}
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
                                    style={{
                                        ...styles.messageRow,
                                        justifyContent:
                                            message.role === "user"
                                                ? "flex-end"
                                                : "flex-start"
                                    }}
                                >
                                    <div
                                        style={{
                                            ...styles.messageBubble,
                                            ...(message.role === "user"
                                                ? styles.userBubble
                                                : styles.assistantBubble),
                                            ...(message.isError
                                                ? styles.errorBubble
                                                : {})
                                        }}
                                    >
                                        <div style={styles.roleLabel}>
                                            {message.role === "user"
                                                ? "You"
                                                : "LegalLens AI"}
                                        </div>

                                        <div style={styles.messageText}>
                                            {message.content}
                                        </div>

                                        {message.sources?.length > 0 && (
                                            <div style={styles.sources}>
                                                <strong>
                                                    Sources from document
                                                </strong>

                                                {message.sources.map(
                                                    (source, index) => (
                                                        <div
                                                            key={index}
                                                            style={styles.sourceItem}
                                                        >
                                                            <div>
                                                                Chunk {source.chunkIndex}
                                                            </div>

                                                            <p>
                                                                {source.text}
                                                            </p>

                                                            {source.pageNumber && (
                                                                <small>
                                                                    Page {source.pageNumber}
                                                                </small>
                                                            )}
                                                        </div>
                                                    )
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}

                            {loading && (
                                <div style={styles.messageRow}>
                                    <div style={styles.assistantBubble}>
                                        LegalLens is thinking...
                                    </div>
                                </div>
                            )}
                        </>
                    )}

                    <div ref={messagesEndRef} />
                </div>

                {/* Input */}
                <form
                    onSubmit={handleSendMessage}
                    style={styles.inputArea}
                >
                    <input
                        type="text"
                        value={question}
                        onChange={e => setQuestion(e.target.value)}
                        placeholder="Ask something about this document..."
                        style={styles.input}
                        disabled={loading || historyLoading}
                    />

                    <button
                        type="submit"
                        disabled={
                            !question.trim() ||
                            loading ||
                            historyLoading
                        }
                        style={styles.sendButton}
                    >
                        {loading ? "..." : "Send"}
                    </button>
                </form>

                <div style={styles.disclaimer}>
                    AI-generated explanations are informational,
                    not professional legal advice.
                </div>

            </div>
        </div>
    );
};

const styles = {
    overlay: {
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.55)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        zIndex: 1000,
        padding: "16px"
    },

    chatWindow: {
        width: "100%",
        maxWidth: "750px",
        height: "85vh",
        background: "#ffffff",
        borderRadius: "14px",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        boxShadow: "0 10px 40px rgba(0,0,0,0.2)"
    },

    header: {
        padding: "18px 22px",
        borderBottom: "1px solid #e5e7eb",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        gap: "12px"
    },

    headerTitle: {
        margin: 0,
        fontSize: "18px",
        color: "#111827"
    },

    documentTitle: {
        margin: "5px 0 0",
        fontSize: "12px",
        color: "#6b7280"
    },

    headerActions: {
        display: "flex",
        gap: "8px",
        alignItems: "center"
    },

    headerButton: {
        border: "1px solid #d1d5db",
        background: "white",
        padding: "7px 12px",
        borderRadius: "7px",
        cursor: "pointer"
    },

    closeButton: {
        border: "none",
        background: "#f3f4f6",
        borderRadius: "7px",
        padding: "8px 11px",
        cursor: "pointer"
    },

    messageArea: {
        flex: 1,
        overflowY: "auto",
        padding: "20px",
        background: "#f9fafb"
    },

    centerText: {
        textAlign: "center",
        color: "#6b7280"
    },

    welcome: {
        textAlign: "center",
        maxWidth: "500px",
        margin: "35px auto"
    },

    suggestions: {
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        gap: "9px",
        marginTop: "22px"
    },

    suggestionButton: {
        padding: "9px 12px",
        borderRadius: "20px",
        border: "1px solid #d1d5db",
        background: "white",
        cursor: "pointer"
    },

    messageRow: {
        display: "flex",
        marginBottom: "16px"
    },

    messageBubble: {
        maxWidth: "82%",
        padding: "13px 15px",
        borderRadius: "12px",
        overflowWrap: "anywhere"
    },

    userBubble: {
        background: "#2563eb",
        color: "white",
        borderBottomRightRadius: "3px"
    },

    assistantBubble: {
        background: "white",
        color: "#111827",
        border: "1px solid #e5e7eb",
        borderBottomLeftRadius: "3px"
    },

    errorBubble: {
        border: "1px solid #ef4444",
        color: "#b91c1c"
    },

    roleLabel: {
        fontSize: "11px",
        fontWeight: "bold",
        marginBottom: "7px",
        opacity: 0.75
    },

    messageText: {
        fontSize: "14px",
        lineHeight: 1.6,
        whiteSpace: "pre-wrap"
    },

    sources: {
        marginTop: "13px",
        paddingTop: "10px",
        borderTop: "1px solid #e5e7eb",
        fontSize: "12px"
    },

    sourceItem: {
        marginTop: "9px",
        padding: "9px",
        background: "#f3f4f6",
        borderRadius: "7px"
    },

    inputArea: {
        display: "flex",
        gap: "10px",
        padding: "15px",
        borderTop: "1px solid #e5e7eb"
    },

    input: {
        flex: 1,
        minWidth: 0,
        padding: "12px",
        border: "1px solid #d1d5db",
        borderRadius: "8px",
        outline: "none"
    },

    sendButton: {
        padding: "10px 20px",
        border: "none",
        borderRadius: "8px",
        background: "#2563eb",
        color: "white",
        cursor: "pointer"
    },

    disclaimer: {
        padding: "0 12px 12px",
        textAlign: "center",
        fontSize: "11px",
        color: "#9ca3af"
    }
};

export default Chatbot;
