import React from "react";
import ReactDOM from "react-dom/client";

import App from "./App";
import "./index.css";

import { LanguageProvider } from "./context/LanguageContext";
import { HotelProvider } from "./context/HotelContext";

ReactDOM.createRoot(
  document.getElementById("root")!
).render(
  <React.StrictMode>
    <HotelProvider>
      <LanguageProvider>
        <App />
      </LanguageProvider>
    </HotelProvider>
  </React.StrictMode>
);