// src/useAuthContext.js
import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

// ✅ Backend endpoints
const BASE_URL = 'http://localhost:5000/api/auth';
const USER_PROFILE_URL = `${BASE_URL}/profile`;
const UPDATE_PROFILE_URL = (id) => `${BASE_URL}/update/${id}`;

const AuthContext = createContext();

export const useAuthContext = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  // ✅ Fetch user profile using token
  const fetchUserProfile = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      setIsAuthenticated(false);
      setLoading(false);
      return;
    }

    try {
      const response = await axios.get(USER_PROFILE_URL, {
        headers: { Authorization: `Bearer ${token}` },
      });

      console.log("✅ Profile fetched:", response.data.user);

      // ✅ Normalize user object to always have .email field
      const rawUser = response.data.user;
      const userWithToken = {
        ...rawUser,
        email: rawUser.email || rawUser.userEmail || rawUser.username || "", // Fallbacks
        token: token,
      };

      setUser(userWithToken);
      setIsAuthenticated(true);
    } catch (error) {
      console.error("❌ Failed to fetch user profile:", error.response?.data || error.message);
      localStorage.removeItem('token');
      setIsAuthenticated(false);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  // ✅ Update profile
  const updateUserProfile = async (updatedData) => {
    if (!user?._id || !user?.token)
      return console.error("❌ User ID or token not found, cannot update.");

    try {
      const response = await axios.put(UPDATE_PROFILE_URL(user._id), updatedData, {
        headers: { Authorization: `Bearer ${user.token}` },
      });
      console.log("✅ Profile updated:", response.data);
      setUser({ ...response.data, token: user.token });
      alert("Profile updated successfully ✅");
    } catch (error) {
      console.error("❌ Failed to update profile:", error.response?.data || error.message);
      alert("Error updating profile ❌");
    }
  };

  const handleLogin = (token) => {
    localStorage.setItem('token', token);
    setLoading(true);
    fetchUserProfile();
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setUser(null);
    setIsAuthenticated(false);
  };

  useEffect(() => {
    fetchUserProfile();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        loading,
        handleLogin,
        handleLogout,
        fetchUserProfile,
        updateUserProfile,
        setUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
