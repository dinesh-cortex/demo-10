import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield, Calendar, Users, ArrowRight } from "lucide-react";

export default function Index() {
  const navigate = useNavigate();

  useEffect(() => {
    // Check if admin is already logged in
    const isAdminLoggedIn = localStorage.getItem("isAdminLoggedIn");
    if (isAdminLoggedIn) {
      navigate("/admin/dashboard");
    }
  }, [navigate]);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center">
            <div className="flex justify-center mb-12">
              <div className="w-20 h-20 bg-brand-primary rounded-lg flex items-center justify-center shadow-brand">
                <Calendar className="w-10 h-10 text-white" />
              </div>
            </div>
            
            <h1 className="text-4xl md:text-6xl font-bold text-brand-neutral mb-8 text-center">
              Event Management System
            </h1>
            
            <p className="text-lg md:text-xl text-brand-neutral/70 max-w-3xl mx-auto mb-12 leading-relaxed">
              A comprehensive platform for creating and managing events with dynamic registration forms.
              Perfect for educational institutions, organizations, and event coordinators.
            </p>

            <div className="flex justify-center">
              <Button
                onClick={() => navigate("/admin/login")}
                className="btn-institutional text-lg"
              >
                <Shield className="w-5 h-5 mr-2" />
                Admin Portal
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-brand-neutral mb-4">Platform Features</h2>
            <p className="text-lg text-brand-neutral/70 max-w-2xl mx-auto">
              Everything you need to manage events and registrations efficiently
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="card-institutional text-center p-8">
              <div className="w-16 h-16 bg-brand-primary/10 rounded-lg flex items-center justify-center mx-auto mb-6">
                <Shield className="w-8 h-8 text-brand-primary" />
              </div>
              <h3 className="text-brand-neutral text-xl font-semibold mb-4">Admin Authentication</h3>
              <p className="text-brand-neutral/70 text-base">
                Secure admin login system to protect event management functionality
              </p>
            </div>

            <div className="card-institutional text-center p-8">
              <div className="w-16 h-16 bg-brand-primary/10 rounded-lg flex items-center justify-center mx-auto mb-6">
                <Calendar className="w-8 h-8 text-brand-primary" />
              </div>
              <h3 className="text-brand-neutral text-xl font-semibold mb-4">Event Creation</h3>
              <p className="text-brand-neutral/70 text-base">
                Create events with custom types and generate shareable registration links
              </p>
            </div>

            <div className="card-institutional text-center p-8">
              <div className="w-16 h-16 bg-brand-primary/10 rounded-lg flex items-center justify-center mx-auto mb-6">
                <Users className="w-8 h-8 text-brand-primary" />
              </div>
              <h3 className="text-brand-neutral text-xl font-semibold mb-4">Dynamic Forms</h3>
              <p className="text-brand-neutral/70 text-base">
                Intelligent registration forms that adapt based on event type (Student/Adult)
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* How it Works Section */}
      <div className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-display text-4xl md:text-5xl font-black text-brand-neutral mb-6">HOW IT WORKS</h2>
            <p className="text-xl text-brand-neutral/70 max-w-3xl mx-auto font-semibold">
              Four simple steps to event success!
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { step: "1", title: "Admin Login", desc: "Secure access to the admin portal" },
              { step: "2", title: "Create Event", desc: "Add event details and select type" },
              { step: "3", title: "Share Link", desc: "Generate and share registration link" },
              { step: "4", title: "Collect Data", desc: "Receive registrations and subject details" }
            ].map((item, index) => (
              <div key={index} className="text-center">
                <div className="w-20 h-20 bg-brand-primary rounded-full flex items-center justify-center mx-auto mb-6 text-brand-neutral font-black text-2xl shadow-brand border-4 border-white">
                  {item.step}
                </div>
                <h3 className="font-display font-bold text-brand-neutral text-xl mb-3">{item.title}</h3>
                <p className="text-brand-neutral/70 text-lg font-medium">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="bg-brand-neutral text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="mb-6">
            <div className="w-16 h-16 bg-brand-primary rounded-full flex items-center justify-center mx-auto mb-4">
              <Calendar className="w-8 h-8 text-brand-neutral" />
            </div>
            <h3 className="font-display text-2xl font-bold mb-2">Event Magic</h3>
          </div>
          <p className="text-white/70 text-lg font-medium">
            © 2024 Event Management System. Making events educational and fun!
          </p>
        </div>
      </div>
    </div>
  );
}
