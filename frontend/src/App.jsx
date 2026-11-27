import React from "react";
import { Routes, Route } from "react-router-dom";
import { ToastProvider } from "./context/ToastContext";
import { WalletProvider } from "./context/WalletContext";
import Layout from "./components/Layout";

import LandingPage from "./pages/LandingPage";
import UniversityDashboard from "./pages/UniversityDashboard";
import IssueCredentialPage from "./pages/IssueCredentialPage";
import IssuedCredentialsPage from "./pages/IssuedCredentialsPage";
import StudentDashboard from "./pages/StudentDashboard";
import MyCertificatesPage from "./pages/MyCertificatesPage";
import VerifyCredentialPage from "./pages/VerifyCredentialPage";
import CertificateDetailsPage from "./pages/CertificateDetailsPage";
import AboutProjectPage from "./pages/AboutProjectPage";

export default function App() {
  return (
    <ToastProvider>
      <WalletProvider>
        <Layout>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/university" element={<UniversityDashboard />} />
            <Route path="/university/issue" element={<IssueCredentialPage />} />
            <Route path="/university/issued" element={<IssuedCredentialsPage />} />
            <Route path="/student" element={<StudentDashboard />} />
            <Route path="/student/certificates" element={<MyCertificatesPage />} />
            <Route path="/verify" element={<VerifyCredentialPage />} />
            <Route path="/verify/:credentialId" element={<VerifyCredentialPage />} />
            <Route path="/certificate/:credentialId" element={<CertificateDetailsPage />} />
            <Route path="/about" element={<AboutProjectPage />} />
          </Routes>
        </Layout>
      </WalletProvider>
    </ToastProvider>
  );
}
