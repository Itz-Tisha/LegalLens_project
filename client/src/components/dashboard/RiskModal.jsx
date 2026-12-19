import Modal from "../ui/Modal";
import { riskTone } from "../../utils/documentLabels";

const RiskModal = ({ document, onClose }) => {
    const risk = document?.riskAnalysis;
    const ready = risk?.status === "completed" && Number.isInteger(risk.score);
    const tone = riskTone(risk?.level);

    return (
        <Modal
            title="AI Risk Analysis"
            subtitle={document.originalName}
            onClose={onClose}
        >
            {ready ? (
                <>
                    <div className="score-card">
                        <p>Overall Risk Attention Score</p>
                        <div className="score-row">
                            <strong data-risk={tone}>{risk.score}/100</strong>
                            <span className="pill" data-risk={tone}>
                                {risk.level?.toUpperCase()} RISK
                            </span>
                        </div>
                        <div className="score-track">
                            <div
                                className="score-fill"
                                data-risk={tone}
                                style={{ width: `${risk.score}%` }}
                            />
                        </div>
                    </div>

                    <h3 className="block-title">Potential Risk Findings</h3>

                    {risk.findings?.length > 0 ? (
                        risk.findings.map((finding, index) => (
                            <article
                                key={index}
                                className="finding"
                                data-risk={riskTone(finding.severity)}
                            >
                                <strong>{finding.title}</strong>
                                <p className="severity" data-risk={riskTone(finding.severity)}>
                                    {finding.severity?.toUpperCase()} SEVERITY
                                </p>
                                <p>
                                    <strong>Explanation:</strong> {finding.explanation}
                                </p>
                                {finding.clause && (
                                    <p>
                                        <strong>Relevant clause:</strong> {finding.clause}
                                    </p>
                                )}
                                {finding.recommendation && (
                                    <p>
                                        <strong>Recommendation:</strong> {finding.recommendation}
                                    </p>
                                )}
                            </article>
                        ))
                    ) : (
                        <p className="quiet-copy">
                            No potential risk findings were returned.
                            This does not guarantee that the document is risk-free.
                        </p>
                    )}
                </>
            ) : (
                <div className={`status-box ${risk?.status === "failed" ? "status-fail" : ""}`}>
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

            <p className="disclaimer">
                AI-generated risk findings are informational only.
                They are not professional legal advice and do not
                guarantee that a document is legally safe or unsafe.
            </p>

            <div className="modal-foot">
                <button type="button" className="btn btn-ink" onClick={onClose}>
                    Close
                </button>
            </div>
        </Modal>
    );
};

export default RiskModal;
