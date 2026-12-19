import React from "react";

import { GoogleLogin } from "@react-oauth/google";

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

        <div>

            <h1>Welcome to LegalLence</h1>

            <p>
                AI-powered Legal Document Intelligence
            </p>

            <GoogleLogin
                onSuccess={handleGoogleSuccess}
                onError={() => {
                    console.log("Google Login Failed");
                }}
            />

        </div>

    );

};

export default Login;