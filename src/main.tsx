import React from "react";
import ReactDOM from "react-dom/client";
import { AppRouter } from "./app/router";
import { Toaster } from "./components/ui/sonner";
import { AppConsole } from "./components/shared/AppConsole";
import "./styles.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <AppRouter />
    <Toaster />
    <AppConsole />
  </React.StrictMode>
);
