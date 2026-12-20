import { createContext, useContext } from "react";

// True inside a HomeReveal section block: inner AnimatedHeading /
// Reveal elements render complete and arm no motion of their own.
export const HomeSmoothContext = createContext(false);
export const useHomeSmooth = () => useContext(HomeSmoothContext);
