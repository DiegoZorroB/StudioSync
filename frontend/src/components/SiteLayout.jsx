/**
 * Layout contenedor para todas las vistas protegidas de la aplicación.
 */
import React from "react";
import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";
import "./SiteLayout.css";

export default function SiteLayout() {
  return (
    <div className="site-shell">
      <Navbar />
      <main className="site-main-content">
        <Outlet />
      </main>
    </div>
  );
}