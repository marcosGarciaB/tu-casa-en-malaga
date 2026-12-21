import { Fraunces, Geist } from "next/font/google";

// Sans legible para los textos y una serifa elegante para los títulos.
export const geist = Geist({ subsets: ["latin"], variable: "--font-sans" });
export const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-display" });
