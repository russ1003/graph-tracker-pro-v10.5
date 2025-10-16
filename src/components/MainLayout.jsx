// src/components/MainLayout.jsx
import React from "react";
import { Outlet } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import TopNav from "./TopNav";
import { useAppContext } from "../context/AppContext";

const pageVariants = {
  initial: { opacity: 0, y: 8 },
  in: { opacity: 1, y: 0 },
  out: { opacity: 0, y: -6 },
};

const pageTransition = { type: "tween", ease: "anticipate", duration: 0.35 };

const MainLayout = () => {
  const { accent } = useAppContext();

  return (
    <div className="app-root">
      <TopNav />
      <main className="main-container">
        <div className="inner-wrap" style={{ borderColor: `${accent}40` }}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={location.pathname}
              initial="initial"
              animate="in"
              exit="out"
              variants={pageVariants}
              transition={pageTransition}
              className="page-motion"
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
      <footer className="app-footer">Graph Tracker Pro • v16 (dev)</footer>
    </div>
  );
};

export default MainLayout;
