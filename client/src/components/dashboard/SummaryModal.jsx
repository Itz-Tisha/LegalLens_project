import Modal from "../ui/Modal";

const SummaryModal = ({ summary, generating, onClose }) => {
    return (
        <Modal title="AI Document Summary" onClose={onClose}>
            {generating ? (
                <div className="modal-wait">
                    <h3>Generating summary...</h3>
                    <p>Please wait while Groq AI analyzes your document.</p>
                </div>
            ) : (
                <div className="prose">{summary}</div>
            )}

            <div className="modal-foot">
                <button type="button" className="btn btn-ink" onClick={onClose}>
                    Close
                </button>
            </div>
        </Modal>
    );
};

export default SummaryModal;
