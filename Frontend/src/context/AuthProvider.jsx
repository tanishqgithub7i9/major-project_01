import React, { createContext, useContext, useState } from "react";
import Cookies from "js-cookie";
export const AuthContext = createContext();
export const AuthProvider = ({ children }) => {
  // ✅ Safe parse — JWT cookie is not JSON, raw parse would throw SyntaxError
  const getInitialState = () => {
    try {
      const fromCookie = Cookies.get("jwt");
      const fromStorage = localStorage.getItem("ChatApp");
      const raw = fromCookie || fromStorage;
      return raw ? JSON.parse(raw) : undefined;
    } catch {
      return undefined;
    }
  };
  const [authUser, setAuthUser] = useState(getInitialState);
  return (
    <AuthContext.Provider value={[authUser, setAuthUser]}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
