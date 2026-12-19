import {
    ArrowLeft,
    CalendarDays,
    ExternalLink,
    FileText,
    MessageSquare,
    ShieldAlert,
    Sparkles
} from "lucide-react";
import { getRiskLabel, riskTone } from "../../utils/documentLabels";

const DocumentList = ({
    category,
    documents,
    loading,
    openingDocument,
    summarizingDocument,
    onBack,
    onOpen,
    onSummarize,
    onViewRisk,
    onViewDates,
    onChat
}) => {
    return (
        <section className="panel">
            <button type="button" className="back-link" onClick={onBack}>
                <ArrowLeft size={16} />
                Back to folders
            </button>

            <div className="section-head">
                <h2>{category.name}</h2>
                <p>Documents filed in this folder.</p>
            </div>

            {loading ? (
                <p className="muted">Loading documents...</p>
            ) : documents.length === 0 ? (
                <div className="empty-panel">
                    <FileText size={28} />
                    <p>No documents in this folder.</p>
                </div>
            ) : (
                <div className="doc-list">
                    {documents.map((document) => {
                        const riskAnalysis = document.riskAnalysis;
                        const assessed =
                            riskAnalysis?.status === "completed" &&
                            Number.isInteger(riskAnalysis.score);
                        const extractedDates = document.dateExtraction?.dates || [];
                        const datesAvailable =
                            document.dateExtraction?.status === "completed" &&
                            extractedDates.length > 0;
                        const tone = riskTone(riskAnalysis?.level);

                        let dateNote = "Dates not assessed";
                        if (datesAvailable) {
                            dateNote = `${extractedDates.length} important dates found`;
                        } else if (document.dateExtraction?.status === "failed") {
                            dateNote = "Date extraction failed";
                        } else if (document.dateExtraction?.status === "not_found") {
                            dateNote = "No important dates found";
                        }

                        return (
                            <article key={document._id} className="doc-card">
                                <div className="doc-main">
                                    <span className="doc-icon" aria-hidden="true">
                                        <FileText size={18} />
                                    </span>
                                    <div>
                                        <h3>
                                            {document.originalName || document.title}
                                        </h3>
                                        <div className="chip-row">
                                            <span className="risk-score" data-risk={tone}>
                                                {assessed
                                                    ? `${riskAnalysis.score}/100`
                                                    : getRiskLabel(riskAnalysis)}
                                            </span>
                                            {assessed && (
                                                <span className="pill" data-risk={tone}>
                                                    {getRiskLabel(riskAnalysis)}
                                                </span>
                                            )}
                                            <span
                                                className={`date-note ${datesAvailable ? "date-note-ok" : ""}`}
                                            >
                                                <CalendarDays size={13} />
                                                {dateNote}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div className="doc-actions">
                                    <button
                                        type="button"
                                        className="btn btn-ink"
                                        onClick={() => onOpen(document)}
                                        disabled={openingDocument === document._id}
                                    >
                                        <ExternalLink size={15} />
                                        {openingDocument === document._id
                                            ? "Opening..."
                                            : "Open Document"}
                                    </button>
                                    <button
                                        type="button"
                                        className="btn btn-ghost"
                                        onClick={() => onSummarize(document)}
                                        disabled={summarizingDocument !== null}
                                    >
                                        <Sparkles size={15} />
                                        {summarizingDocument === document._id
                                            ? "Generating..."
                                            : "AI Summarize"}
                                    </button>
                                    <button
                                        type="button"
                                        className="btn btn-ghost"
                                        onClick={() => onViewRisk(document)}
                                    >
                                        <ShieldAlert size={15} />
                                        View Risk Details
                                    </button>
                                    <button
                                        type="button"
                                        className="btn btn-ghost"
                                        onClick={() => onViewDates(document)}
                                    >
                                        <CalendarDays size={15} />
                                        View Important Dates
                                    </button>
                                    <button
                                        type="button"
                                        className="btn btn-brass"
                                        onClick={() => onChat(document)}
                                    >
                                        <MessageSquare size={15} />
                                        Chat with AI
                                    </button>
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}
        </section>
    );
};

export default DocumentList;
