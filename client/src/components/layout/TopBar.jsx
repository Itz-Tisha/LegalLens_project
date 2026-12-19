import { Link } from "react-router-dom";
import { LogOut, Scale, Upload } from "lucide-react";

const TopBar = ({ user, onLogout }) => {
    const initial = user?.name?.trim()?.charAt(0)?.toUpperCase() || "L";

    return (
        <header className="topbar">
            <Link to="/dashboard" className="brand">
                <span className="brand-seal" aria-hidden="true">
                    <Scale size={16} />
                </span>
                <span className="brand-name">Legalence</span>
            </Link>

            <div className="topbar-actions">
                <Link to="/upload" className="btn btn-brass">
                    <Upload size={16} />
                    Upload
                </Link>

                {user && (
                    <div className="user-chip">
                        {user.profilePicture ? (
                            <img
                                src={user.profilePicture}
                                alt=""
                                className="avatar"
                            />
                        ) : (
                            <span className="avatar avatar-fallback">{initial}</span>
                        )}
                        <span className="user-meta">
                            <strong>{user.name}</strong>
                            <small>{user.email}</small>
                        </span>
                    </div>
                )}

                {onLogout && (
                    <button type="button" className="btn btn-ghost" onClick={onLogout}>
                        <LogOut size={16} />
                        Logout
                    </button>
                )}
            </div>
        </header>
    );
};

export default TopBar;
