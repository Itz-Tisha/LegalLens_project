import React, { useState } from "react";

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

        <div>

            <h1>Upload Legal Document</h1>

            <input
                type="file"
                accept=".pdf,.docx"
                onChange={(e) => {
                    setFile(e.target.files[0]);
                }}
            />

            <button
                onClick={handleUpload}
                disabled={loading}
            >

                {loading ? "Analyzing Document..." : "Upload Document"}

            </button>

            {result && (

                <div>

                    <h2>Document Analyzed Successfully!</h2>

                    <p>Title: {result.title}</p>

                    <p>Document Type: {result.documentType}</p>

                    <p>Category: {result.category}</p>

                    <p>Confidence: {result.confidence}</p>

                    <p>Status: {result.classificationStatus}</p>

                </div>

            )}

        </div>

    );

};

export default UploadDocument;