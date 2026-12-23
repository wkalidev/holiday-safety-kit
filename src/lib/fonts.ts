import { Caprasimo, Inter, JetBrains_Mono } from "next/font/google";

const caprasimo = Caprasimo({ weight: "400", subsets: ["latin"], variable: "--font-caprasimo" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  preload: false,
});

export const fontVariables = `${caprasimo.variable} ${inter.variable} ${jetbrains.variable}`;
