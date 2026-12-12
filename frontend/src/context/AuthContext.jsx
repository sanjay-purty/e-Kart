import React, { createContext, useContext, useState, useEffect } from "react";
import axios from "axios";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [userInfo, setUserInfo] = useState(() => {
    const savedUser = localStorage.getItem("userInfo");
    return savedUser ? JSON.parse(savedUser) : null;
  });

  useEffect(() => {
    if (userInfo) {
      localStorage.setItem("userInfo", JSON.stringify(userInfo));
    } else {
      localStorage.removeItem("userInfo");
    }
  }, [userInfo]);

  useEffect(() => {
    const interceptor = axios.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          setUserInfo(null);
        }
        return Promise.reject(error);
      }
    );

    return () => axios.interceptors.response.eject(interceptor);
  }, []);

  useEffect(() => {
    if (!userInfo?.token) return;

    let cancelled = false;

    const validateSession = async () => {
      try {
        const { data } = await axios.get("/api/users/profile", {
          headers: { Authorization: `Bearer ${userInfo.token}` },
        });

        if (!cancelled) {
          setUserInfo((current) =>
            current ? { ...current, ...data, token: current.token } : current
          );
        }
      } catch (error) {
        if (!cancelled && error.response?.status === 401) {
          setUserInfo(null);
        }
      }
    };

    validateSession();
    return () => {
      cancelled = true;
    };
  }, [userInfo?.token]);

  const login = async (email, password) => {
    const { data } = await axios.post("/api/users/login", { email, password });
    setUserInfo(data);
  };

  const register = async (name, email, password) => {
    const { data } = await axios.post("/api/users", { name, email, password });
    setUserInfo(data);
  };

  const updateProfile = async (profileData) => {
    const config = {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${userInfo.token}`,
      },
    };
    const { data } = await axios.put("/api/users/profile", profileData, config);
    setUserInfo(data);
    return data;
  };

  const logout = () => {
    setUserInfo(null);
  };

  return (
    <AuthContext.Provider value={{ userInfo, login, register, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
