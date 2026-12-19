
import React, { useEffect, useState } from "react";
import API from "../api/axios";
import { useNavigate } from "react-router-dom";
import Chatbot from "./Chatbot";

const Dashboard = () => {
    const [user, setUser] = useState(null);
    const [categories, setCategories] = useState([]);
    const [documents, setDocuments] = useState([]);

    const [selectedCategory, setSelectedCategory] = useState(null);
    const [loadingDocs, setLoadingDocs] = useState(false);
    const [openingDocument, setOpeningDocument] = useState(null);

    // Summary states
    const [summarizingDocument, setSummarizingDocument] = useState(null);
    const [summary, setSummary] = useState("");
    const [showSummary, setShowSummary] = useState(false);

    // Risk analysis states
    const [selectedRiskDocument, setSelectedRiskDocument] = useState(null);

    // Important dates states
    const [selectedDateDocument, setSelectedDateDocument] = useState(null);

    // AI Chatbot state
    const [selectedChatDocument, setSelectedChatDocument] = useState(null);

    const [error, setError] = useState("");

    const navigate = useNavigate();

    // Fetch user and categories
    useEffect(() => {
        const fetchDashboard = async () => {
            try {
                const userResponse = await API.get("/auth/me");
                setUser(userResponse.data.user);

                const categoryResponse = await API.get("/categories");
                setCategories(categoryResponse.data.categories || []);

            } catch (error) {
                if (error.response?.status === 401) {
                    navigate("/login");
                } else {
                    setError("Unable to load dashboard data.");
                }
            }
        };

        fetchDashboard();
    }, [navigate]);

    // Fetch documents inside selected folder
    const handleFolderClick = async (category) => {
        setSelectedCategory(category);
        setDocuments([]);
        setLoadingDocs(true);
        setError("");

        try {
            const response = await API.get(
                `/categories/${category._id}/documents`
            );

            setDocuments(response.data.documents || []);

        } catch (error) {
            setError("Unable to load documents.");
        } finally {
            setLoadingDocs(false);
        }
    };

    // Open original document
    const handleOpenDocument = async (document) => {
        let newTab;

        try {
            setOpeningDocument(document._id);
            setError("");

            newTab = window.open("", "_blank");

            if (!newTab) {
                setError("Please allow pop-ups to open the document.");
                return;
            }

            const response = await API.get(
                `/documents/${document._id}/file`,
                { responseType: "blob" }
            );

            const blob = new Blob([response.data], {
                type: document.mimeType || "application/pdf"
            });

            const previewUrl = window.URL.createObjectURL(blob);
            newTab.location.href = previewUrl;

            setTimeout(() => {
                window.URL.revokeObjectURL(previewUrl);
            }, 60000);

        } catch (error) {
            if (newTab && !newTab.closed) {
                newTab.close();
            }

            console.error("Document opening error:", error);
            setError("Unable to open document. Please try again.");
        } finally {
            setOpeningDocument(null);
        }
    };

    // Generate AI summary
    const handleSummarizeDocument = async (document) => {
        try {
            setSummarizingDocument(document._id);
            setSummary("");
            setShowSummary(true);
            setError("");

            const response = await API.post(
                `/documents/${document._id}/summarize`
            );

            setSummary(response.data.summary);

        } catch (error) {
            console.error("Summarization error:", error);

            setShowSummary(false);
            setError(
                error.response?.data?.message ||
                "Unable to generate document summary."
            );

        } finally {
            setSummarizingDocument(null);
        }
    };

    // Get risk color
    const getRiskColor = (level) => {
        switch (level) {
            case "low":
                return "#16a34a";
            case "medium":
                return "#d97706";
            case "high":
                return "#dc2626";
            default:
                return "#64748b";
        }
    };

    // Get risk information label
    const getRiskLabel = (riskAnalysis) => {
        if (!riskAnalysis || riskAnalysis.status === "not_assessed") {
            return "Not Assessed";
        }

        if (riskAnalysis.status === "failed") {
            return "Analysis Failed";
        }

        if (riskAnalysis.status !== "completed") {
            return "Not Assessed";
        }

        return `${riskAnalysis.level?.toUpperCase()} RISK`;
    };

    // Format date safely
    const formatDate = (date) => {
        if (!date) return "Date not specified";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return "Date not specified";
        }

        return parsedDate.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "long",
            year: "numeric",
            timeZone: "UTC"
        });
    };

    // Get readable date type
    const getDateTypeLabel = (type) => {
        const labels = {
            payment_deadline: "Payment Deadline",
            renewal: "Renewal",
            expiry: "Expiry",
            notice_deadline: "Notice Deadline",
            compliance: "Compliance",
            other: "Other"
        };

        return labels[type] || "Important Date";
    };

    // Get date type color
    const getDateTypeColor = (type) => {
        switch (type) {
            case "payment_deadline":
                return "#2563eb";
            case "renewal":
                return "#7c3aed";
            case "expiry":
                return "#dc2626";
            case "notice_deadline":
                return "#d97706";
            case "compliance":
                return "#0891b2";
            default:
                return "#64748b";
        }
    };

    // Close summary modal
    const handleCloseSummary = () => {
        setShowSummary(false);
        setSummary("");
    };

    // Open risk details
    const handleViewRisk = (document) => {
        setSelectedRiskDocument(document);
    };

    // Open important dates
    const handleViewDates = (document) => {
        setSelectedDateDocument(document);
    };

    // Return to folders
    const handleBack = () => {
        setSelectedCategory(null);
        setDocuments([]);
        setError("");
    };

    // Logout
    const handleLogout = async () => {
        try {
            await API.post("/auth/logout");
            navigate("/login");
        } catch (error) {
            console.error("Logout failed", error);
        }
    };

    if (!user) {
        return <h2>Loading...</h2>;
    }

    const risk = selectedRiskDocument?.riskAnalysis;
    const dateExtraction = selectedDateDocument?.dateExtraction;

    return (
        <div style={{ padding: "30px" }}>

            {/* Header */}
            <header style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center"
            }}>
                <h1>LegalLens</h1>

                <button onClick={handleLogout}>
                    Logout
                </button>
            </header>

            {/* User details */}
            <div style={{ marginBottom: "30px" }}>
                <h2>Welcome, {user.name}</h2>
                <p>{user.email}</p>

                {user.profilePicture && (
                    <img
                        src={user.profilePicture}
                        alt="Profile"
                        width="60"
                        style={{ borderRadius: "50%" }}
                    />
                )}
            </div>

            <hr />

            {/* Folder view */}
            {!selectedCategory ? (
                <section>
                    <h2>My Folders</h2>

                    {categories.length === 0 ? (
                        <p>No folders yet. Upload a document to create one.</p>
                    ) : (
                        <div style={{
                            display: "grid",
                            gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))",
                            gap: "20px"
                        }}>
                            {categories.map((category) => (
                                <div
                                    key={category._id}
                                    onClick={() => handleFolderClick(category)}
                                    style={{
                                        border: "1px solid #ddd",
                                        borderRadius: "10px",
                                        padding: "20px",
                                        cursor: "pointer"
                                    }}
                                >
                                    <div style={{ fontSize: "35px" }}>
                                        📁
                                    </div>

                                    <h3>{category.name}</h3>

                                    <p>
                                        {category.documentCount ?? 0} documents
                                    </p>
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            ) : (
                <section>
                    <button onClick={handleBack}>
                        ← Back to folders
                    </button>

                    <h2>📁 {selectedCategory.name}</h2>

                    {loadingDocs ? (
                        <p>Loading documents...</p>
                    ) : documents.length === 0 ? (
                        <p>No documents in this folder.</p>
                    ) : (
                        documents.map((document) => {
                            const riskAnalysis = document.riskAnalysis;
                            const riskColor = getRiskColor(
                                riskAnalysis?.level
                            );

                            const assessed =
                                riskAnalysis?.status === "completed" &&
                                Number.isInteger(riskAnalysis.score);

                            const extractedDates =
                                document.dateExtraction?.dates || [];

                            const datesAvailable =
                                document.dateExtraction?.status === "completed" &&
                                extractedDates.length > 0;

                            return (
                                <div
                                    key={document._id}
                                    style={{
                                        border: "1px solid #ddd",
                                        padding: "15px",
                                        marginBottom: "12px",
                                        borderRadius: "8px",
                                        display: "flex",
                                        justifyContent: "space-between",
                                        alignItems: "center",
                                        gap: "15px",
                                        flexWrap: "wrap"
                                    }}
                                >
                                    <div style={{
                                        display: "flex",
                                        flexDirection: "column",
                                        gap: "8px"
                                    }}>
                                        <strong>
                                            📄 {document.originalName || document.title}
                                        </strong>

                                        <div style={{
                                            display: "flex",
                                            alignItems: "center",
                                            gap: "10px",
                                            flexWrap: "wrap"
                                        }}>
                                            <span style={{
                                                color: riskColor,
                                                fontWeight: "bold",
                                                fontSize: "13px"
                                            }}>
                                                {assessed
                                                    ? `${riskAnalysis.score}/100`
                                                    : getRiskLabel(riskAnalysis)}
                                            </span>

                                            {assessed && (
                                                <span style={{
                                                    backgroundColor: `${riskColor}18`,
                                                    color: riskColor,
                                                    padding: "4px 10px",
                                                    borderRadius: "20px",
                                                    fontSize: "12px",
                                                    fontWeight: "bold"
                                                }}>
                                                    {getRiskLabel(riskAnalysis)}
                                                </span>
                                            )}
                                        </div>

                                        {/* Date extraction status */}
                                        <span style={{
                                            fontSize: "13px",
                                            color: datesAvailable ? "#16a34a" : "#64748b"
                                        }}>
                                            📅 {datesAvailable
                                                ? `${extractedDates.length} important dates found`
                                                : document.dateExtraction?.status === "failed"
                                                    ? "Date extraction failed"
                                                    : document.dateExtraction?.status === "not_found"
                                                        ? "No important dates found"
                                                        : "Dates not assessed"}
                                        </span>
                                    </div>

                                    <div style={{
                                        display: "flex",
                                        gap: "10px",
                                        flexWrap: "wrap"
                                    }}>
                                        <button
                                            onClick={() => handleOpenDocument(document)}
                                            disabled={openingDocument === document._id}
                                        >
                                            {openingDocument === document._id
                                                ? "Opening..."
                                                : "Open Document"}
                                        </button>

                                        <button
                                            onClick={() => handleSummarizeDocument(document)}
                                            disabled={summarizingDocument !== null}
                                        >
                                            {summarizingDocument === document._id
                                                ? "Generating..."
                                                : "AI Summarize"}
                                        </button>

                                        <button
                                            onClick={() => handleViewRisk(document)}
                                        >
                                            View Risk Details
                                        </button>

                                        <button
                                            onClick={() => handleViewDates(document)}
                                        >
                                            View Important Dates
                                        </button>

                                        {/* AI Chatbot button */}
                                        <button
                                            onClick={() => setSelectedChatDocument(document)}
                                        >
                                            💬 Chat with AI
                                        </button>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </section>
            )}

            {/* Error */}
            {error && (
                <p style={{ color: "red" }}>{error}</p>
            )}

            {/* Summary Modal */}
            {showSummary && (
                <div style={{
                    position: "fixed",
                    inset: 0,
                    backgroundColor: "rgba(0,0,0,0.6)",
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    padding: "20px",
                    zIndex: 1000
                }}>
                    <div style={{
                        backgroundColor: "white",
                        color: "#222",
                        width: "100%",
                        maxWidth: "750px",
                        maxHeight: "85vh",
                        overflowY: "auto",
                        padding: "25px",
                        borderRadius: "12px"
                    }}>
                        <div style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center"
                        }}>
                            <h2>AI Document Summary</h2>

                            <button onClick={handleCloseSummary}>
                                ✕
                            </button>
                        </div>

                        {summarizingDocument ? (
                            <div style={{
                                textAlign: "center",
                                padding: "40px"
                            }}>
                                <h3>Generating summary...</h3>
                                <p>Please wait while Groq AI analyzes your document.</p>
                            </div>
                        ) : (
                            <div style={{
                                whiteSpace: "pre-wrap",
                                lineHeight: "1.7"
                            }}>
                                {summary}
                            </div>
                        )}

                        <div style={{ marginTop: "20px" }}>
                            <button onClick={handleCloseSummary}>
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Risk Details Modal */}
            {selectedRiskDocument && (
                <div style={{
                    position: "fixed",
                    inset: 0,
                    backgroundColor: "rgba(0,0,0,0.6)",
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    padding: "20px",
                    zIndex: 1100
                }}>
                    <div style={{
                        backgroundColor: "white",
                        color: "#222",
                        width: "100%",
                        maxWidth: "750px",
                        maxHeight: "85vh",
                        overflowY: "auto",
                        padding: "25px",
                        borderRadius: "12px"
                    }}>
                        <div style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            gap: "10px"
                        }}>
                            <h2>AI Risk Analysis</h2>

                            <button onClick={() => setSelectedRiskDocument(null)}>
                                ✕
                            </button>
                        </div>

                        <h3>{selectedRiskDocument.originalName}</h3>

                        {risk?.status === "completed" &&
                        Number.isInteger(risk.score) ? (
                            <>
                                <div style={{
                                    margin: "20px 0",
                                    padding: "20px",
                                    borderRadius: "10px",
                                    backgroundColor: "#f8fafc"
                                }}>
                                    <p style={{ margin: "0 0 8px" }}>
                                        Overall Risk Attention Score
                                    </p>

                                    <div style={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: "15px"
                                    }}>
                                        <h1 style={{
                                            color: getRiskColor(risk.level),
                                            margin: 0,
                                            fontSize: "36px"
                                        }}>
                                            {risk.score}/100
                                        </h1>

                                        <strong style={{
                                            color: getRiskColor(risk.level)
                                        }}>
                                            {risk.level?.toUpperCase()} RISK
                                        </strong>
                                    </div>

                                    <div style={{
                                        height: "10px",
                                        backgroundColor: "#e5e7eb",
                                        borderRadius: "10px",
                                        marginTop: "15px",
                                        overflow: "hidden"
                                    }}>
                                        <div style={{
                                            width: `${risk.score}%`,
                                            height: "100%",
                                            backgroundColor: getRiskColor(risk.level),
                                            borderRadius: "10px"
                                        }} />
                                    </div>
                                </div>

                                <h3>Potential Risk Findings</h3>

                                {risk.findings?.length > 0 ? (
                                    risk.findings.map((finding, index) => (
                                        <div
                                            key={index}
                                            style={{
                                                border: "1px solid #ddd",
                                                borderLeft: `5px solid ${getRiskColor(finding.severity)}`,
                                                padding: "15px",
                                                borderRadius: "8px",
                                                marginBottom: "15px"
                                            }}
                                        >
                                            <strong>{finding.title}</strong>

                                            <p style={{
                                                color: getRiskColor(finding.severity),
                                                fontWeight: "bold",
                                                fontSize: "13px"
                                            }}>
                                                {finding.severity?.toUpperCase()} SEVERITY
                                            </p>

                                            <p>
                                                <strong>Explanation:</strong>
                                                {" "}{finding.explanation}
                                            </p>

                                            {finding.clause && (
                                                <p>
                                                    <strong>Relevant clause:</strong>
                                                    {" "}{finding.clause}
                                                </p>
                                            )}

                                            {finding.recommendation && (
                                                <p>
                                                    <strong>Recommendation:</strong>
                                                    {" "}{finding.recommendation}
                                                </p>
                                            )}
                                        </div>
                                    ))
                                ) : (
                                    <p>
                                        No potential risk findings were returned.
                                        This does not guarantee that the document is risk-free.
                                    </p>
                                )}
                            </>
                        ) : (
                            <div style={{
                                padding: "20px",
                                backgroundColor: "#f8fafc",
                                borderRadius: "10px"
                            }}>
                                <h3>
                                    {risk?.status === "failed"
                                        ? "Risk analysis failed"
                                        : "Risk assessment unavailable"}
                                </h3>

                                <p>
                                    {risk?.status === "failed"
                                        ? "The AI service could not analyze this document. Please try again later."
                                        : "This document has not received a completed risk assessment."}
                                </p>
                            </div>
                        )}

                        <p style={{
                            marginTop: "20px",
                            fontSize: "12px",
                            color: "#64748b"
                        }}>
                            AI-generated risk findings are informational only.
                            They are not professional legal advice and do not
                            guarantee that a document is legally safe or unsafe.
                        </p>

                        <button
                            onClick={() => setSelectedRiskDocument(null)}
                            style={{ marginTop: "10px" }}
                        >
                            Close
                        </button>
                    </div>
                </div>
            )}

            {/* Important Dates Modal */}
            {selectedDateDocument && (
                <div style={{
                    position: "fixed",
                    inset: 0,
                    backgroundColor: "rgba(0,0,0,0.6)",
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    padding: "20px",
                    zIndex: 1200
                }}>
                    <div style={{
                        backgroundColor: "white",
                        color: "#222",
                        width: "100%",
                        maxWidth: "800px",
                        maxHeight: "85vh",
                        overflowY: "auto",
                        padding: "25px",
                        borderRadius: "12px"
                    }}>
                        {/* Modal Header */}
                        <div style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            gap: "10px"
                        }}>
                            <h2>📅 Important Dates & Deadlines</h2>

                            <button
                                onClick={() => setSelectedDateDocument(null)}
                            >
                                ✕
                            </button>
                        </div>

                        <h3>{selectedDateDocument.originalName}</h3>

                        {/* Completed */}
                        {dateExtraction?.status === "completed" &&
                        dateExtraction.dates?.length > 0 ? (
                            <>
                                <p style={{
                                    color: "#16a34a",
                                    fontWeight: "bold"
                                }}>
                                    {dateExtraction.dates.length} important dates identified
                                </p>

                                {dateExtraction.dates.map((item, index) => (
                                    <div
                                        key={index}
                                        style={{
                                            border: "1px solid #e2e8f0",
                                            borderLeft: `5px solid ${getDateTypeColor(item.type)}`,
                                            borderRadius: "8px",
                                            padding: "18px",
                                            marginBottom: "15px",
                                            backgroundColor: "#fff"
                                        }}
                                    >
                                        <div style={{
                                            display: "flex",
                                            justifyContent: "space-between",
                                            alignItems: "center",
                                            flexWrap: "wrap",
                                            gap: "10px"
                                        }}>
                                            <h3 style={{ margin: 0 }}>
                                                {item.title}
                                            </h3>

                                            <span style={{
                                                backgroundColor: `${getDateTypeColor(item.type)}18`,
                                                color: getDateTypeColor(item.type),
                                                padding: "5px 10px",
                                                borderRadius: "20px",
                                                fontSize: "12px",
                                                fontWeight: "bold"
                                            }}>
                                                {getDateTypeLabel(item.type)}
                                            </span>
                                        </div>

                                        {item.date && (
                                            <div style={{
                                                marginTop: "15px",
                                                padding: "12px",
                                                backgroundColor: "#f8fafc",
                                                borderRadius: "8px"
                                            }}>
                                                <strong>Due Date: </strong>
                                                <span>
                                                    {formatDate(item.date)}
                                                </span>
                                            </div>
                                        )}

                                        {item.isRecurring && (
                                            <p>
                                                <strong>Recurring: </strong>
                                                {item.recurrence || "Yes"}
                                                {item.dayOfMonth
                                                    ? ` (Day ${item.dayOfMonth} of every month)`
                                                    : ""}
                                            </p>
                                        )}

                                        {item.relativeDays && (
                                            <p>
                                                <strong>Relative Deadline: </strong>
                                                {item.relativeTo
                                                    ? `${item.relativeDays} days relative to ${item.relativeTo.replaceAll("_", " ")}`
                                                    : `${item.relativeDays} days`}
                                            </p>
                                        )}

                                        {item.dateText && (
                                            <p>
                                                <strong>Original Wording: </strong>
                                                {item.dateText}
                                            </p>
                                        )}

                                        {item.description && (
                                            <p>
                                                <strong>Description: </strong>
                                                {item.description}
                                            </p>
                                        )}

                                        {item.sourceClause && (
                                            <div style={{
                                                backgroundColor: "#f8fafc",
                                                padding: "12px",
                                                borderRadius: "8px",
                                                marginTop: "10px"
                                            }}>
                                                <strong>Supporting Clause:</strong>

                                                <p style={{
                                                    marginBottom: 0,
                                                    lineHeight: "1.6"
                                                }}>
                                                    {item.sourceClause}
                                                </p>
                                            </div>
                                        )}

                                        {typeof item.confidence === "number" && (
                                            <p style={{
                                                fontSize: "12px",
                                                color: "#64748b",
                                                marginBottom: 0
                                            }}>
                                                AI confidence: {Math.round(item.confidence * 100)}%
                                            </p>
                                        )}
                                    </div>
                                ))}
                            </>
                        ) : dateExtraction?.status === "not_found" ? (
                            <div style={{
                                padding: "20px",
                                backgroundColor: "#f8fafc",
                                borderRadius: "10px"
                            }}>
                                <h3>No Important Dates Found</h3>
                                <p>
                                    {dateExtraction.reason ||
                                        "No important dates or deadlines were identified in this document."}
                                </p>
                            </div>
                        ) : dateExtraction?.status === "failed" ? (
                            <div style={{
                                padding: "20px",
                                backgroundColor: "#fef2f2",
                                borderRadius: "10px"
                            }}>
                                <h3>Date Extraction Failed</h3>
                                <p>
                                    {dateExtraction.reason ||
                                        "The AI service could not extract dates from this document."}
                                </p>
                            </div>
                        ) : (
                            <div style={{
                                padding: "20px",
                                backgroundColor: "#f8fafc",
                                borderRadius: "10px"
                            }}>
                                <h3>Dates Not Assessed</h3>
                                <p>
                                    Important dates have not been assessed for this document.
                                </p>
                            </div>
                        )}

                        <p style={{
                            marginTop: "20px",
                            fontSize: "12px",
                            color: "#64748b"
                        }}>
                            AI-extracted dates are informational. Always verify
                            deadlines and obligations against the original
                            legal document before taking action.
                        </p>

                        <button
                            onClick={() => setSelectedDateDocument(null)}
                            style={{ marginTop: "10px" }}
                        >
                            Close
                        </button>
                    </div>
                </div>
            )}

            {/* AI Document Chatbot */}
            {selectedChatDocument && (
                <Chatbot
                    documentId={selectedChatDocument._id}
                    documentTitle={
                        selectedChatDocument.originalName ||
                        selectedChatDocument.title
                    }
                    onClose={() => setSelectedChatDocument(null)}
                />
            )}

        </div>
    );
};

export default Dashboard;
