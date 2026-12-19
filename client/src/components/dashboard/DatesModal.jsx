import Modal from "../ui/Modal";
import { formatDate, getDateTypeLabel } from "../../utils/documentLabels";

const DatesModal = ({ document, onClose }) => {
    const dateExtraction = document?.dateExtraction;

    return (
        <Modal
            title="Important Dates & Deadlines"
            subtitle={document.originalName}
            onClose={onClose}
            wide
        >
            {dateExtraction?.status === "completed" && dateExtraction.dates?.length > 0 ? (
                <>
                    <p className="dates-count">
                        {dateExtraction.dates.length} important dates identified
                    </p>

                    {dateExtraction.dates.map((item, index) => (
                        <article
                            key={index}
                            className="date-card"
                            data-date={item.type || "other"}
                        >
                            <div className="date-card-head">
                                <h3>{item.title}</h3>
                                <span className="pill" data-date={item.type || "other"}>
                                    {getDateTypeLabel(item.type)}
                                </span>
                            </div>

                            {item.date && (
                                <div className="date-due">
                                    <strong>Due Date: </strong>
                                    <span>{formatDate(item.date)}</span>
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
                                <div className="clause">
                                    <strong>Supporting Clause:</strong>
                                    <p>{item.sourceClause}</p>
                                </div>
                            )}

                            {typeof item.confidence === "number" && (
                                <p className="confidence">
                                    AI confidence: {Math.round(item.confidence * 100)}%
                                </p>
                            )}
                        </article>
                    ))}
                </>
            ) : dateExtraction?.status === "not_found" ? (
                <div className="status-box">
                    <h3>No Important Dates Found</h3>
                    <p>
                        {dateExtraction.reason ||
                            "No important dates or deadlines were identified in this document."}
                    </p>
                </div>
            ) : dateExtraction?.status === "failed" ? (
                <div className="status-box status-fail">
                    <h3>Date Extraction Failed</h3>
                    <p>
                        {dateExtraction.reason ||
                            "The AI service could not extract dates from this document."}
                    </p>
                </div>
            ) : (
                <div className="status-box">
                    <h3>Dates Not Assessed</h3>
                    <p>Important dates have not been assessed for this document.</p>
                </div>
            )}

            <p className="disclaimer">
                AI-extracted dates are informational. Always verify
                deadlines and obligations against the original
                legal document before taking action.
            </p>

            <div className="modal-foot">
                <button type="button" className="btn btn-ink" onClick={onClose}>
                    Close
                </button>
            </div>
        </Modal>
    );
};

export default DatesModal;
