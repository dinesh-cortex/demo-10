import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { LogOut, Plus, Copy, ExternalLink, Calendar } from "lucide-react";
import { toast } from "@/hooks/use-toast";

interface Event {
  id: string;
  name: string;
  type: "ADULT" | "STUDENT";
  link: string;
  createdAt: string;
}

export default function AdminDashboard() {
  const [eventName, setEventName] = useState("");
  const [eventType, setEventType] = useState<"ADULT" | "STUDENT" | "">("");
  const [events, setEvents] = useState<Event[]>([]);
  const [isCreating, setIsCreating] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // Check authentication
    const isLoggedIn = localStorage.getItem("isAdminLoggedIn");
    if (!isLoggedIn) {
      navigate("/admin/login");
      return;
    }

    // Load existing events from localStorage
    const savedEvents = localStorage.getItem("adminEvents");
    if (savedEvents) {
      setEvents(JSON.parse(savedEvents));
    }
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("isAdminLoggedIn");
    navigate("/admin/login");
  };

  const generateEventId = () => {
    return Math.random().toString(36).substr(2, 9);
  };

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventName.trim() || !eventType) return;

    setIsCreating(true);
    
    const eventId = generateEventId();
    const newEvent: Event = {
      id: eventId,
      name: eventName.trim(),
      type: eventType as "ADULT" | "STUDENT",
      link: `/register/${eventId}`,
      createdAt: new Date().toISOString()
    };

    const updatedEvents = [...events, newEvent];
    setEvents(updatedEvents);
    localStorage.setItem("adminEvents", JSON.stringify(updatedEvents));
    localStorage.setItem(`event_${eventId}`, JSON.stringify(newEvent));

    console.log("Event created with ID:", eventId);
    console.log("Saved event data:", newEvent);
    console.log("localStorage key:", `event_${eventId}`);

    toast({
      title: "Event Created Successfully",
      description: `${eventName} has been created and the registration link is ready to share.`,
    });

    setEventName("");
    setEventType("");
    setIsCreating(false);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Link Copied",
      description: "Registration link has been copied to clipboard.",
    });
  };

  const openLink = (link: string) => {
    // Use navigate for internal links
    if (link.startsWith('/')) {
      window.location.href = link;
    } else {
      window.open(link, "_blank");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-yellow-50 to-orange-50">
      {/* Header */}
      <div className="bg-white border-b-4 border-brand-primary sticky top-0 z-10 shadow-brand">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-brand-primary rounded-full flex items-center justify-center shadow-brand">
                <Calendar className="w-6 h-6 text-brand-neutral" />
              </div>
              <h1 className="font-display text-3xl font-black text-brand-neutral">
                EVENT MANAGER
              </h1>
            </div>
            <Button
              onClick={handleLogout}
              className="bg-brand-coral text-white font-bold px-6 py-3 rounded-xl hover:shadow-brand transition-all duration-300 hover:scale-105 flex items-center space-x-2"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Create Event Form */}
          <div className="lg:col-span-1">
            <Card className="shadow-brand border-0 bg-white/95 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center space-x-3 text-brand-neutral font-heading text-xl">
                  <Plus className="w-6 h-6 text-brand-primary" />
                  <span>Create New Event</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleCreateEvent} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="eventName" className="text-sm font-semibold text-brand-neutral">
                      Event Name
                    </Label>
                    <Input
                      id="eventName"
                      value={eventName}
                      onChange={(e) => setEventName(e.target.value)}
                      placeholder="Enter event name"
                      required
                      className="h-12 border-gray-200 focus:border-brand-primary focus:ring-brand-primary text-base"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="eventType" className="text-sm font-semibold text-brand-neutral">
                      Event Type
                    </Label>
                    <Select value={eventType} onValueChange={(value) => setEventType(value as "ADULT" | "STUDENT")}>
                      <SelectTrigger className="h-12 border-gray-200 focus:border-brand-primary focus:ring-brand-primary text-base">
                        <SelectValue placeholder="Select event type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="STUDENT">Student Event</SelectItem>
                        <SelectItem value="ADULT">Adult Event</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <Button
                    type="submit"
                    disabled={isCreating || !eventName.trim() || !eventType}
                    className="w-full h-12 bg-brand-gradient hover:shadow-brand text-white font-semibold text-lg transition-all duration-300"
                  >
                    {isCreating ? "Creating..." : "Create Event"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>

          {/* Events List */}
          <div className="lg:col-span-2">
            <Card className="shadow-brand border-0 bg-white/95 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-brand-neutral font-heading text-xl">Created Events ({events.length})</CardTitle>
              </CardHeader>
              <CardContent>
                {events.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <Calendar className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                    <p>No events created yet</p>
                    <p className="text-sm">Create your first event to get started</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {events.map((event) => (
                      <div key={event.id} className="border border-gray-200 rounded-lg p-4 bg-gray-50/50">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center space-x-3 mb-2">
                              <h3 className="font-semibold text-gray-800">{event.name}</h3>
                              <Badge 
                                variant={event.type === "STUDENT" ? "default" : "secondary"}
                                className={event.type === "STUDENT" ? "bg-blue-100 text-blue-800" : "bg-purple-100 text-purple-800"}
                              >
                                {event.type}
                              </Badge>
                            </div>
                            <p className="text-sm text-gray-600 mb-3">
                              Created: {new Date(event.createdAt).toLocaleDateString()} at{" "}
                              {new Date(event.createdAt).toLocaleTimeString()}
                            </p>
                            <div className="flex items-center space-x-2">
                              <code className="text-xs bg-gray-100 px-2 py-1 rounded border text-gray-700 flex-1 truncate">
                                {event.link}
                              </code>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => copyToClipboard(event.link)}
                                className="flex-shrink-0"
                              >
                                <Copy className="w-4 h-4" />
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => openLink(event.link)}
                                className="flex-shrink-0"
                              >
                                <ExternalLink className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
