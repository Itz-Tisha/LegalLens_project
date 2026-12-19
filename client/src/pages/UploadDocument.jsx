import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, FileUp, Scale } from "lucide-react";
import API from "../api/axios";

const UploadDocument = () => {
    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);

    const handleUpload = async () => {
        if (!file) {
            alert("Please select a document");
            return;
        }

        const formData = new FormData();
        formData.append("document", file);

        try {
            setLoading(true);
            setResult(null);

            const response = await API.post(
                "/documents/upload",
                formData
            );

            setResult(response.data.document);

        } catch (error) {
            alert(
                error.response?.data?.message ||
                "Upload failed"
            );

        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="app-shell">
            <header className="topbar">
                <Link to="/dashboard" className="brand">
                    <span className="brand-seal" aria-hidden="true">
                        <Scale size={16} />
                    </span>
                    <span className="brand-name">Legalence</span>
                </Link>
                <Link to="/dashboard" className="btn btn-ghost">
                    <ArrowLeft size={16} />
                    Library
                </Link>
            </header>

            <main className="page page-narrow">
                <section className="welcome">
                    <p className="eyebrow">Intake</p>
                    <h1>Upload Legal Document</h1>
                    <p>PDF or Word. The file is classified into a folder after upload.</p>
                </section>

                <section className="upload-card">
                    <label className="dropzone">
                        <FileUp size={22} />
                        <span className="dropzone-title">
                            {file ? file.name : "Choose a PDF or Word file"}
                        </span>
                        <span className="dropzone-hint">.pdf or .docx</span>
                        <input
                            type="file"
                            accept=".pdf,.docx"
                            onChange={(e) => {
                                setFile(e.target.files[0]);
                            }}
                        />
                    </label>

                    <button
                        type="button"
                        className="btn btn-ink btn-block"
                        onClick={handleUpload}
                        disabled={loading}
                    >
                        {loading ? "Analyzing Document..." : "Upload Document"}
                    </button>
                </section>

                {result && (
                    <section className="result-card">
                        <p className="eyebrow">Complete</p>
                        <h2>Document Analyzed Successfully!</h2>
                        <dl className="result-grid">
                            <div>
                                <dt>Title</dt>
                                <dd>{result.title}</dd>
                            </div>
                            <div>
                                <dt>Document Type</dt>
                                <dd>{result.documentType}</dd>
                            </div>
                            <div>
                                <dt>Category</dt>
                                <dd>{result.category}</dd>
                            </div>
                            <div>
                                <dt>Confidence</dt>
                                <dd>{result.confidence}</dd>
                            </div>
                            <div>
                                <dt>Status</dt>
                                <dd>{result.classificationStatus}</dd>
                            </div>
                        </dl>
                        <Link to="/dashboard" className="btn btn-brass">
                            Back to folders
                        </Link>
                    </section>
                )}
            </main>
        </div>
    );
};

export default UploadDocument;
