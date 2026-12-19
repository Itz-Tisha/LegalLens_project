import { useEffect, useState } from "react";
import API from "../api/axios";
import { useNavigate } from "react-router-dom";
import { Scale } from "lucide-react";
import Chatbot from "./Chatbot";
import TopBar from "../components/layout/TopBar";
import FolderGrid from "../components/dashboard/FolderGrid";
import DocumentList from "../components/dashboard/DocumentList";
import SummaryModal from "../components/dashboard/SummaryModal";
import RiskModal from "../components/dashboard/RiskModal";
import DatesModal from "../components/dashboard/DatesModal";

const Dashboard = () => {
    const [user, setUser] = useState(null);
    const [categories, setCategories] = useState([]);
    const [documents, setDocuments] = useState([]);

    const [selectedCategory, setSelectedCategory] = useState(null);
    const [loadingDocs, setLoadingDocs] = useState(false);
    const [openingDocument, setOpeningDocument] = useState(null);

    const [summarizingDocument, setSummarizingDocument] = useState(null);
    const [summary, setSummary] = useState("");
    const [showSummary, setShowSummary] = useState(false);

    const [selectedRiskDocument, setSelectedRiskDocument] = useState(null);
    const [selectedDateDocument, setSelectedDateDocument] = useState(null);
    const [selectedChatDocument, setSelectedChatDocument] = useState(null);

    const [error, setError] = useState("");

    const navigate = useNavigate();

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

        } catch {
            setError("Unable to load documents.");
        } finally {
            setLoadingDocs(false);
        }
    };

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

    const handleCloseSummary = () => {
        setShowSummary(false);
        setSummary("");
    };

    const handleViewRisk = (document) => {
        setSelectedRiskDocument(document);
    };

    const handleViewDates = (document) => {
        setSelectedDateDocument(document);
    };

    const handleBack = () => {
        setSelectedCategory(null);
        setDocuments([]);
        setError("");
    };

    const handleLogout = async () => {
        try {
            await API.post("/auth/logout");
            navigate("/login");
        } catch (error) {
            console.error("Logout failed", error);
        }
    };

    if (!user) {
        return (
            <div className="boot">
                <span className="brand-seal" aria-hidden="true">
                    <Scale size={18} />
                </span>
                <p>Loading...</p>
            </div>
        );
    }

    return (
        <div className="app-shell">
            <TopBar user={user} onLogout={handleLogout} />

            <main className="page">
                <section className="welcome">
                    <p className="eyebrow">Library</p>
                    <h1>Welcome, {user.name}</h1>
                    <p>{user.email}</p>
                </section>

                {error && (
                    <p className="banner" role="alert">{error}</p>
                )}

                {!selectedCategory ? (
                    <section className="panel">
                        <div className="section-head">
                            <h2>My Folders</h2>
                            <p>Each folder is a document category created from your uploads.</p>
                        </div>
                        <FolderGrid
                            categories={categories}
                            onOpen={handleFolderClick}
                        />
                    </section>
                ) : (
                    <DocumentList
                        category={selectedCategory}
                        documents={documents}
                        loading={loadingDocs}
                        openingDocument={openingDocument}
                        summarizingDocument={summarizingDocument}
                        onBack={handleBack}
                        onOpen={handleOpenDocument}
                        onSummarize={handleSummarizeDocument}
                        onViewRisk={handleViewRisk}
                        onViewDates={handleViewDates}
                        onChat={setSelectedChatDocument}
                    />
                )}
            </main>

            {showSummary && (
                <SummaryModal
                    summary={summary}
                    generating={Boolean(summarizingDocument)}
                    onClose={handleCloseSummary}
                />
            )}

            {selectedRiskDocument && (
                <RiskModal
                    document={selectedRiskDocument}
                    onClose={() => setSelectedRiskDocument(null)}
                />
            )}

            {selectedDateDocument && (
                <DatesModal
                    document={selectedDateDocument}
                    onClose={() => setSelectedDateDocument(null)}
                />
            )}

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
