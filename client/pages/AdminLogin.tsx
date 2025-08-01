import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle, Shield } from "lucide-react";

export default function AdminLogin() {
  const [credentials, setCredentials] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    // Simple hardcoded authentication for demo
    if (credentials.username === "admin" && credentials.password === "admin123") {
      localStorage.setItem("isAdminLoggedIn", "true");
      navigate("/admin/dashboard");
    } else {
      setError("Invalid username or password");
    }
    
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-yellow-50 to-orange-50 flex items-center justify-center p-4">
      <div className="card-educational w-full max-w-lg">
        <div className="text-center space-y-6 p-8">
          {/* 10on10-inspired logo */}
          <div className="mx-auto w-24 h-24 bg-brand-primary rounded-full flex items-center justify-center shadow-brand relative">
            <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center">
              <Shield className="w-8 h-8 text-brand-neutral" />
            </div>
            {/* Smiley elements */}
            <div className="absolute top-4 left-6 w-2 h-2 bg-brand-neutral rounded-full"></div>
            <div className="absolute top-4 right-6 w-2 h-2 bg-brand-neutral rounded-full"></div>
            <div className="absolute bottom-5 left-1/2 transform -translate-x-1/2 w-6 h-3 border-b-2 border-brand-neutral rounded-full"></div>
          </div>
          <h1 className="font-display text-4xl font-black text-brand-neutral">
            ADMIN PORTAL
          </h1>
          <p className="text-brand-neutral/70 text-lg font-semibold">
            Sign in to create amazing events!
          </p>
        </div>
        <div className="px-8 pb-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            
            <div className="space-y-2">
              <Label htmlFor="username" className="text-base font-bold text-brand-neutral">
                Username
              </Label>
              <Input
                id="username"
                type="text"
                value={credentials.username}
                onChange={(e) => setCredentials(prev => ({ ...prev, username: e.target.value }))}
                placeholder="Enter your username"
                required
                className="h-14 border-2 border-gray-200 focus:border-brand-primary focus:ring-brand-primary text-lg font-medium rounded-xl"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="password" className="text-base font-bold text-brand-neutral">
                Password
              </Label>
              <Input
                id="password"
                type="password"
                value={credentials.password}
                onChange={(e) => setCredentials(prev => ({ ...prev, password: e.target.value }))}
                placeholder="Enter your password"
                required
                className="h-14 border-2 border-gray-200 focus:border-brand-primary focus:ring-brand-primary text-lg font-medium rounded-xl"
              />
            </div>
            
            <Button
              type="submit"
              className="btn-educational w-full text-xl"
              disabled={isLoading}
            >
              {isLoading ? "Signing in..." : "Sign In"}
            </Button>
          </form>
          
          <div className="mt-8 text-center text-base text-brand-neutral bg-brand-primary/20 py-4 px-6 rounded-2xl border-2 border-brand-primary/30">
            <strong className="font-black">Demo credentials:</strong> admin / admin123
          </div>
        </div>
      </div>
    </div>
  );
}
