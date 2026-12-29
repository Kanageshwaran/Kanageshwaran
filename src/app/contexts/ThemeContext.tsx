import React, { createContext, useContext, useLayoutEffect, useState } from "react";
type Theme = "light" | "dark";
interface ThemeContextType {theme:Theme;toggleTheme:()=>void;}
const ThemeContext=createContext<ThemeContextType|undefined>(undefined);
export function ThemeProvider({children}:{children:React.ReactNode}){
 const [theme,setTheme]=useState<Theme>(()=>{try{const saved=localStorage.getItem("theme");if(saved==="light"||saved==="dark")return saved;}catch{}return window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";});
 useLayoutEffect(()=>{document.documentElement.classList.toggle("dark",theme==="dark");try{localStorage.setItem("theme",theme)}catch{}},[theme]);
 const toggleTheme=()=>setTheme(t=>t==="light"?"dark":"light");
 return <ThemeContext.Provider value={{theme,toggleTheme}}>{children}</ThemeContext.Provider>;
}
export function useTheme(){const context=useContext(ThemeContext);if(!context)throw new Error("useTheme must be used within ThemeProvider");return context;}
