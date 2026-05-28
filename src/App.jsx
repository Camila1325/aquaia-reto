import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Welcome from "./pages/Welcome";
import Login from "./pages/Login";
import Register from "./pages/Register";
import RegisterFarm from "./pages/RegisterFarm";
import Dashboard from "./pages/Dashboard";
import Farms from "./pages/Farms";
import Monitoring from "./pages/Monitoring";
import ManualEntry from "./pages/ManualEntry";
import Reports from "./pages/Reports";
import Alerts from "./pages/Alerts";
import Profile from "./pages/Profile";
import Chat from "./pages/Chat";
import AiRecommendation from "./pages/AiRecommendation";
import NotFound from "./pages/NotFound";
import Layout from "./components/Layout";

export default function App() {
  return (
    <Router basename="/aquaia-reto/">
      <Routes>
        {/* Onboarding and Auth (Standalone Screens) */}
        <Route path="/" element={<Welcome />} />
        <Route path="/login" element={<Login />} />
        <Route path="/crear-cuenta" element={<Register />} />
        <Route path="/registrar-finca" element={<RegisterFarm />} />
        <Route path="/chat" element={<Chat />} />

        {/* Dashboard and Core App features (Wrapped in global Voice/Tab Layout) */}
        <Route
          path="/recomendacion-ia"
          element={
            <Layout>
              <AiRecommendation />
            </Layout>
          }
        />
        <Route
          path="/panel-control"
          element={
            <Layout>
              <Dashboard />
            </Layout>
          }
        />
        <Route
          path="/mis-fincas"
          element={
            <Layout>
              <Farms />
            </Layout>
          }
        />
        <Route
          path="/monitoreo"
          element={
            <Layout>
              <Monitoring />
            </Layout>
          }
        />
        <Route
          path="/ingreso-manual"
          element={
            <Layout>
              <ManualEntry />
            </Layout>
          }
        />
        <Route
          path="/reportes"
          element={
            <Layout>
              <Reports />
            </Layout>
          }
        />
        <Route
          path="/alertas"
          element={
            <Layout>
              <Alerts />
            </Layout>
          }
        />
        <Route
          path="/perfil"
          element={
            <Layout>
              <Profile />
            </Layout>
          }
        />

        {/* Fallback route */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Router>
  );
}
