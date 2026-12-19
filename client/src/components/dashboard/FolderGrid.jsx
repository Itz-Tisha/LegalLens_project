import { Folder, FolderOpen } from "lucide-react";

const FolderGrid = ({ categories, onOpen }) => {
    if (categories.length === 0) {
        return (
            <div className="empty-panel">
                <FolderOpen size={28} />
                <p>No folders yet. Upload a document to create one.</p>
            </div>
        );
    }

    return (
        <div className="folder-grid">
            {categories.map((category) => (
                <button
                    type="button"
                    key={category._id}
                    className="folder-card"
                    onClick={() => onOpen(category)}
                >
                    <span className="folder-icon" aria-hidden="true">
                        <Folder size={22} />
                    </span>
                    <span className="folder-name">{category.name}</span>
                    <span className="folder-count">
                        {category.documentCount ?? 0} documents
                    </span>
                </button>
            ))}
        </div>
    );
};

export default FolderGrid;
