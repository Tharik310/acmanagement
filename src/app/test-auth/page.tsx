"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import Link from "next/link";

export default function TestAuthPage() {
  const { isAuthenticated, login, logout } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  const handleLogin = () => {
    console.log("Attempting login with:", { username, password });
    const result = login(username, password);
    console.log("Login result:", result);
    setMessage(result ? "Login successful!" : "Login failed!");
  };

  const handleLogout = () => {
    console.log("Logging out");
    logout();
    setMessage("Logged out!");
  };

  return (
    <div className="min-h-screen bg-gray-100 p-4 flex flex-col items-center justify-center">
      <div className="max-w-md w-full space-y-8">
        <h1 className="text-3xl font-bold text-center">Authentication Test</h1>
        
        <div className="bg-white p-6 rounded-lg shadow-md">
          <p className="mb-4">Authenticated: {isAuthenticated ? "Yes" : "No"}</p>
          
          {!isAuthenticated ? (
            <>
              <div className="mb-4">
                <input
                  type="text"
                  placeholder="Username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md mb-2"
                />
                <input
                  type="password"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                />
              </div>
              <button
                onClick={handleLogin}
                className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
              >
                Login
              </button>
            </>
          ) : (
            <button
              onClick={handleLogout}
              className="w-full px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
            >
              Logout
            </button>
          )}
          
          {message && (
            <div className="mt-4 p-2 bg-gray-100 rounded-md text-center">
              {message}
            </div>
          )}
        </div>
        
        <div className="text-center">
          <Link 
            href="/" 
            className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 mr-2"
          >
            Dashboard
          </Link>
          <Link 
            href="/settings" 
            className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700"
          >
            Settings
          </Link>
        </div>
      </div>
    </div>
  );
}