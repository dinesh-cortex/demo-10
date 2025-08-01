import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Calendar, AlertCircle } from "lucide-react";

interface Event {
  id: string;
  name: string;
  type: "ADULT" | "STUDENT";
  link: string;
  createdAt: string;
}

interface StudentFormData {
  studentName: string;
  studentAge: string;
  studentClass: string;
  schoolName: string;
  studentMobile: string;
  studentEmail: string;
  parentName: string;
  parentMobile: string;
  parentEmail: string;
}

interface AdultFormData {
  name: string;
  email: string;
  mobile: string;
  organization: string;
  designation: string;
  experience: string;
  interests: string;
}

export default function Registration() {
  const { eventId } = useParams();
  const navigate = useNavigate();

  console.log("URL params:", useParams());
  console.log("Event ID from params:", eventId);
  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [studentForm, setStudentForm] = useState<StudentFormData>({
    studentName: "",
    studentAge: "",
    studentClass: "",
    schoolName: "",
    studentMobile: "",
    studentEmail: "",
    parentName: "",
    parentMobile: "",
    parentEmail: ""
  });

  const [adultForm, setAdultForm] = useState<AdultFormData>({
    name: "",
    email: "",
    mobile: "",
    organization: "",
    designation: "",
    experience: "",
    interests: ""
  });

  useEffect(() => {
    if (!eventId) {
      navigate("/");
      return;
    }

    console.log("Looking for event with ID:", eventId);
    console.log("localStorage key:", `event_${eventId}`);

    // Load event data from localStorage
    const eventData = localStorage.getItem(`event_${eventId}`);
    console.log("Event data found:", eventData);

    if (eventData) {
      const parsedEvent = JSON.parse(eventData);
      console.log("Parsed event:", parsedEvent);
      setEvent(parsedEvent);
    } else {
      // Event not found - let's check all localStorage keys
      console.log("Event not found. All localStorage keys:");
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        console.log(`${i}: ${key}`);
      }
      setEvent(null);
    }
    setLoading(false);
  }, [eventId, navigate]);

  const validateStudentForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    // Mandatory fields for student
    if (!studentForm.studentName.trim()) newErrors.studentName = "Student name is required";
    if (!studentForm.studentAge.trim()) newErrors.studentAge = "Student age is required";
    if (!studentForm.studentClass.trim()) newErrors.studentClass = "Student class is required";
    if (!studentForm.parentName.trim()) newErrors.parentName = "Parent name is required";
    if (!studentForm.parentMobile.trim()) newErrors.parentMobile = "Parent mobile number is required";
    if (!studentForm.parentEmail.trim()) newErrors.parentEmail = "Parent email is required";

    // Validate email format if provided
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (studentForm.studentEmail && !emailRegex.test(studentForm.studentEmail)) {
      newErrors.studentEmail = "Invalid email format";
    }
    if (studentForm.parentEmail && !emailRegex.test(studentForm.parentEmail)) {
      newErrors.parentEmail = "Invalid email format";
    }

    // Validate age is a number
    if (studentForm.studentAge && (isNaN(Number(studentForm.studentAge)) || Number(studentForm.studentAge) <= 0)) {
      newErrors.studentAge = "Age must be a valid positive number";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateAdultForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!adultForm.name.trim()) newErrors.name = "Name is required";
    if (!adultForm.email.trim()) newErrors.email = "Email is required";
    if (!adultForm.mobile.trim()) newErrors.mobile = "Mobile number is required";

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (adultForm.email && !emailRegex.test(adultForm.email)) {
      newErrors.email = "Invalid email format";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleStudentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStudentForm()) return;

    setSubmitting(true);

    // Save registration data
    const registrationData = {
      eventId,
      type: "STUDENT",
      data: studentForm,
      submittedAt: new Date().toISOString()
    };

    const registrationId = Math.random().toString(36).substr(2, 9);
    localStorage.setItem(`registration_${registrationId}`, JSON.stringify(registrationData));

    // Navigate to subject entry form
    navigate(`/subjects/${registrationId}`);
  };

  const handleAdultSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateAdultForm()) return;

    setSubmitting(true);

    // Save registration data
    const registrationData = {
      eventId,
      type: "ADULT",
      data: adultForm,
      submittedAt: new Date().toISOString()
    };

    const registrationId = Math.random().toString(36).substr(2, 9);
    localStorage.setItem(`registration_${registrationId}`, JSON.stringify(registrationData));

    // For adult events, navigate to consent form
    navigate(`/consent/${registrationId}`);
    setSubmitting(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading event details...</p>
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6 text-center">
            <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">Event Not Found</h2>
            <p className="text-gray-600 mb-4">
              The event you're looking for doesn't exist or may have been removed.
            </p>
            <Button onClick={() => navigate("/")} variant="outline">
              Go to Homepage
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 py-8 px-4">
      <div className="max-w-3xl mx-auto">
        {/* Event Header */}
        <Card className="mb-8 shadow-brand border-0 bg-white/95 backdrop-blur-sm">
          <CardHeader className="text-center">
            <div className="flex items-center justify-center space-x-4 mb-4">
              <div className="w-12 h-12 bg-brand-gradient rounded-2xl flex items-center justify-center shadow-brand">
                <Calendar className="w-6 h-6 text-white" />
              </div>
              <CardTitle className="font-heading text-3xl bg-gradient-to-r from-brand-primary to-brand-secondary bg-clip-text text-transparent">
                {event.name}
              </CardTitle>
            </div>
            <div className="flex justify-center">
              <Badge 
                variant={event.type === "STUDENT" ? "default" : "secondary"}
                className={event.type === "STUDENT" ? "bg-brand-primary/10 text-brand-primary" : "bg-brand-secondary/10 text-brand-secondary"}
              >
                {event.type} EVENT
              </Badge>
            </div>
          </CardHeader>
        </Card>

        {/* Registration Form */}
        <Card className="shadow-brand border-0 bg-white/95 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="font-heading text-2xl text-brand-neutral">Registration Form</CardTitle>
          </CardHeader>
          <CardContent>
            {event.type === "STUDENT" ? (
              <form onSubmit={handleStudentSubmit} className="space-y-6">
                {/* Student Information */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-800 border-b pb-2">Student Information</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="studentName" className="text-sm font-medium">
                        Student Name <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="studentName"
                        value={studentForm.studentName}
                        onChange={(e) => setStudentForm(prev => ({ ...prev, studentName: e.target.value }))}
                        className={errors.studentName ? "border-red-500" : ""}
                      />
                      {errors.studentName && (
                        <p className="text-sm text-red-500">{errors.studentName}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="studentAge" className="text-sm font-medium">
                        Age <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="studentAge"
                        type="number"
                        value={studentForm.studentAge}
                        onChange={(e) => setStudentForm(prev => ({ ...prev, studentAge: e.target.value }))}
                        className={errors.studentAge ? "border-red-500" : ""}
                      />
                      {errors.studentAge && (
                        <p className="text-sm text-red-500">{errors.studentAge}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="studentClass" className="text-sm font-medium">
                        Class <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="studentClass"
                        value={studentForm.studentClass}
                        onChange={(e) => setStudentForm(prev => ({ ...prev, studentClass: e.target.value }))}
                        className={errors.studentClass ? "border-red-500" : ""}
                      />
                      {errors.studentClass && (
                        <p className="text-sm text-red-500">{errors.studentClass}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="schoolName" className="text-sm font-medium">
                        School/College/Institution
                      </Label>
                      <Input
                        id="schoolName"
                        value={studentForm.schoolName}
                        onChange={(e) => setStudentForm(prev => ({ ...prev, schoolName: e.target.value }))}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="studentMobile" className="text-sm font-medium">
                        Student Mobile Number
                      </Label>
                      <Input
                        id="studentMobile"
                        value={studentForm.studentMobile}
                        onChange={(e) => setStudentForm(prev => ({ ...prev, studentMobile: e.target.value }))}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="studentEmail" className="text-sm font-medium">
                        Student Email ID
                      </Label>
                      <Input
                        id="studentEmail"
                        type="email"
                        value={studentForm.studentEmail}
                        onChange={(e) => setStudentForm(prev => ({ ...prev, studentEmail: e.target.value }))}
                        className={errors.studentEmail ? "border-red-500" : ""}
                      />
                      {errors.studentEmail && (
                        <p className="text-sm text-red-500">{errors.studentEmail}</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Parent Information */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-800 border-b pb-2">Parent Information</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="parentName" className="text-sm font-medium">
                        Parent Name <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="parentName"
                        value={studentForm.parentName}
                        onChange={(e) => setStudentForm(prev => ({ ...prev, parentName: e.target.value }))}
                        className={errors.parentName ? "border-red-500" : ""}
                      />
                      {errors.parentName && (
                        <p className="text-sm text-red-500">{errors.parentName}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="parentMobile" className="text-sm font-medium">
                        Parent Mobile Number <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="parentMobile"
                        value={studentForm.parentMobile}
                        onChange={(e) => setStudentForm(prev => ({ ...prev, parentMobile: e.target.value }))}
                        className={errors.parentMobile ? "border-red-500" : ""}
                      />
                      {errors.parentMobile && (
                        <p className="text-sm text-red-500">{errors.parentMobile}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="parentEmail" className="text-sm font-medium">
                        Parent Email ID <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="parentEmail"
                        type="email"
                        value={studentForm.parentEmail}
                        onChange={(e) => setStudentForm(prev => ({ ...prev, parentEmail: e.target.value }))}
                        className={errors.parentEmail ? "border-red-500" : ""}
                      />
                      {errors.parentEmail && (
                        <p className="text-sm text-red-500">{errors.parentEmail}</p>
                      )}
                    </div>
                  </div>
                </div>

                <Button 
                  type="submit" 
                  disabled={submitting}
                  className="w-full h-12 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-medium text-lg"
                >
                  {submitting ? "Submitting..." : "Submit Registration"}
                </Button>
              </form>
            ) : (
              // Adult Form
              <form onSubmit={handleAdultSubmit} className="space-y-6">
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-800 border-b pb-2">Personal Information</h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="name" className="text-sm font-medium">
                        Full Name <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="name"
                        value={adultForm.name}
                        onChange={(e) => setAdultForm(prev => ({ ...prev, name: e.target.value }))}
                        className={errors.name ? "border-red-500" : ""}
                        placeholder="Enter your full name"
                      />
                      {errors.name && (
                        <p className="text-sm text-red-500">{errors.name}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="email" className="text-sm font-medium">
                        Email ID <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="email"
                        type="email"
                        value={adultForm.email}
                        onChange={(e) => setAdultForm(prev => ({ ...prev, email: e.target.value }))}
                        className={errors.email ? "border-red-500" : ""}
                        placeholder="Enter your email address"
                      />
                      {errors.email && (
                        <p className="text-sm text-red-500">{errors.email}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="mobile" className="text-sm font-medium">
                        Mobile Number <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="mobile"
                        value={adultForm.mobile}
                        onChange={(e) => setAdultForm(prev => ({ ...prev, mobile: e.target.value }))}
                        className={errors.mobile ? "border-red-500" : ""}
                        placeholder="Enter your mobile number"
                      />
                      {errors.mobile && (
                        <p className="text-sm text-red-500">{errors.mobile}</p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-800 border-b pb-2">Professional Information</h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="organization" className="text-sm font-medium">
                        Organization
                      </Label>
                      <Input
                        id="organization"
                        value={adultForm.organization}
                        onChange={(e) => setAdultForm(prev => ({ ...prev, organization: e.target.value }))}
                        placeholder="Enter your organization"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="designation" className="text-sm font-medium">
                        Designation
                      </Label>
                      <Input
                        id="designation"
                        value={adultForm.designation}
                        onChange={(e) => setAdultForm(prev => ({ ...prev, designation: e.target.value }))}
                        placeholder="Enter your job title"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="experience" className="text-sm font-medium">
                        Years of Experience
                      </Label>
                      <Input
                        id="experience"
                        value={adultForm.experience}
                        onChange={(e) => setAdultForm(prev => ({ ...prev, experience: e.target.value }))}
                        placeholder="e.g., 5 years"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="interests" className="text-sm font-medium">
                        Areas of Interest
                      </Label>
                      <Input
                        id="interests"
                        value={adultForm.interests}
                        onChange={(e) => setAdultForm(prev => ({ ...prev, interests: e.target.value }))}
                        placeholder="e.g., Technology, Education"
                      />
                    </div>
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={submitting}
                  className="w-full h-12 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-medium text-lg"
                >
                  {submitting ? "Submitting..." : "Submit Registration"}
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
