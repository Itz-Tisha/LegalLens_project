import { GoogleLogin } from "@react-oauth/google";
import { CalendarDays, Scale, ShieldAlert, Sparkles } from "lucide-react";
import API from "../api/axios";
import { useNavigate } from "react-router-dom";

const Login = () => {
    const navigate = useNavigate();

    const handleGoogleSuccess = async (response) => {
        try {
            const result = await API.post(
                "/auth/google",
                {
                    credential: response.credential
                }
            );

            if (result.data.success) {
                navigate("/dashboard");
            }

        } catch (error) {
            console.error(
                "Login failed:",
                error.response?.data?.message
            );
        }
    };

    return (
        <div className="auth">
            <section className="auth-panel">
                <div className="brand brand-light">
                    <span className="brand-seal" aria-hidden="true">
                        <Scale size={16} />
                    </span>
                    <span className="brand-name">Legalence</span>
                </div>

                <div className="auth-copy">
                    <p className="eyebrow eyebrow-light">Document intelligence</p>
                    <h1>Welcome to Legalence</h1>
                    <p className="lede">
                        AI-powered Legal Document Intelligence
                    </p>
                </div>

                <ul className="auth-points">
                    <li>
                        <Sparkles size={16} />
                        <span>Plain-language summaries of long agreements</span>
                    </li>
                    <li>
                        <ShieldAlert size={16} />
                        <span>Risk findings scored against the source text</span>
                    </li>
                    <li>
                        <CalendarDays size={16} />
                        <span>Deadlines pulled out of the clauses themselves</span>
                    </li>
                </ul>
            </section>

            <section className="auth-stage">
                <div className="auth-card">
                    <p className="eyebrow">Sign in</p>
                    <h2>Open your library</h2>
                    <p>
                        Continue with Google. Your folders, documents, and chats stay on this account.
                    </p>
                    <div className="google-slot">
                        <GoogleLogin
                            onSuccess={handleGoogleSuccess}
                            onError={() => {
                                console.log("Google Login Failed");
                            }}
                            theme="outline"
                            size="large"
                            shape="rectangular"
                            width="320"
                        />
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Login;
