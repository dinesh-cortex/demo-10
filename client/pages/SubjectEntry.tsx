import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, BookOpen, AlertCircle } from "lucide-react";

interface SubjectData {
  subjectName: string;
  scoreObtained: string;
  passFailStatus: "PASS" | "FAIL" | "";
}

interface RegistrationData {
  eventId: string;
  type: string;
  data: any;
  submittedAt: string;
}

export default function SubjectEntry() {
  const { registrationId } = useParams();
  const navigate = useNavigate();
  const [registration, setRegistration] = useState<RegistrationData | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [subjects, setSubjects] = useState<SubjectData[]>([
    { subjectName: "", scoreObtained: "", passFailStatus: "" },
    { subjectName: "", scoreObtained: "", passFailStatus: "" },
    { subjectName: "", scoreObtained: "", passFailStatus: "" },
    { subjectName: "", scoreObtained: "", passFailStatus: "" },
    { subjectName: "", scoreObtained: "", passFailStatus: "" }
  ]);

  useEffect(() => {
    if (!registrationId) {
      navigate("/");
      return;
    }

    // Load registration data
    const registrationData = localStorage.getItem(`registration_${registrationId}`);
    if (registrationData) {
      const parsed = JSON.parse(registrationData);
      setRegistration(parsed);
      
      // Only allow subject entry for student events
      if (parsed.type !== "STUDENT") {
        navigate("/");
        return;
      }
    } else {
      navigate("/");
      return;
    }
    
    setLoading(false);
  }, [registrationId, navigate]);

  const updateSubject = (index: number, field: keyof SubjectData, value: string) => {
    setSubjects(prev => 
      prev.map((subject, i) => 
        i === index ? { ...subject, [field]: value } : subject
      )
    );
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};
    
    subjects.forEach((subject, index) => {
      if (subject.subjectName.trim() || subject.scoreObtained.trim() || subject.passFailStatus) {
        // If any field is filled, require all fields
        if (!subject.subjectName.trim()) {
          newErrors[`subject_${index}_name`] = "Subject name is required";
        }
        if (!subject.scoreObtained.trim()) {
          newErrors[`subject_${index}_score`] = "Score is required";
        }
        if (!subject.passFailStatus) {
          newErrors[`subject_${index}_status`] = "Pass/Fail status is required";
        }
        
        // Validate score is a number
        if (subject.scoreObtained && isNaN(Number(subject.scoreObtained))) {
          newErrors[`subject_${index}_score`] = "Score must be a valid number";
        }
      }
    });

    // Check if at least one subject is filled
    const hasAnySubject = subjects.some(subject => 
      subject.subjectName.trim() || subject.scoreObtained.trim() || subject.passFailStatus
    );
    
    if (!hasAnySubject) {
      newErrors.general = "Please enter at least one subject";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setSubmitting(true);

    // Filter out empty subjects
    const validSubjects = subjects.filter(subject => 
      subject.subjectName.trim() && subject.scoreObtained.trim() && subject.passFailStatus
    );

    // Save subject data
    const subjectData = {
      registrationId,
      subjects: validSubjects,
      submittedAt: new Date().toISOString()
    };

    localStorage.setItem(`subjects_${registrationId}`, JSON.stringify(subjectData));

    // Navigate to consent form instead of showing success page
    navigate(`/consent/${registrationId}`);
    setSubmitting(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!registration) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6 text-center">
            <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">Registration Not Found</h2>
            <p className="text-gray-600 mb-4">
              The registration you're looking for doesn't exist.
            </p>
            <Button onClick={() => navigate("/")} variant="outline">
              Go to Homepage
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-white via-yellow-50 to-orange-50 flex items-center justify-center p-4">
        <div className="w-full max-w-4xl">
          {/* Success Card with Design Image */}
          <div className="card-educational text-center relative overflow-hidden">
            {/* Background Design Image */}
            <div className="absolute inset-0 opacity-10">
              <img
                src="https://cdn.builder.io/o/assets%2Fb121decf6ed341f798b44d40d2f91ec6%2Feec1429490154580beb5e82763927b1c?alt=media&token=ccb9eca1-b9d8-4d08-8323-be8efab9a741&apiKey=b121decf6ed341f798b44d40d2f91ec6"
                alt="Success Design"
                className="w-full h-full object-cover"
              />
            </div>

            {/* Content */}
            <div className="relative z-10 p-12">
              {/* Celebratory Icon */}
              <div className="mb-8">
                <div className="w-32 h-32 bg-brand-primary rounded-full flex items-center justify-center mx-auto shadow-brand relative">
                  <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center">
                    <CheckCircle className="w-16 h-16 text-green-500" />
                  </div>
                  {/* Floating celebration elements */}
                  <div className="absolute -top-2 -right-2 w-8 h-8 bg-brand-secondary rounded-full animate-bounce"></div>
                  <div className="absolute -bottom-2 -left-2 w-6 h-6 bg-brand-coral rounded-full animate-pulse"></div>
                  <div className="absolute top-4 -left-4 w-4 h-4 bg-brand-orange rounded-full animate-ping"></div>
                </div>
              </div>

              {/* Success Message */}
              <h1 className="font-display text-4xl md:text-6xl font-black text-brand-neutral mb-6">
                🎉 AMAZING WORK! 🎉
              </h1>

              <div className="bg-brand-primary text-brand-neutral px-8 py-4 rounded-3xl inline-block mb-8 transform -rotate-1 shadow-brand">
                <h2 className="font-display text-2xl md:text-3xl font-black">
                  REGISTRATION COMPLETE!
                </h2>
              </div>

              <p className="text-xl md:text-2xl text-brand-neutral/80 mb-8 font-semibold max-w-3xl mx-auto">
                Fantastic! You've successfully submitted your subject information.
                Your academic journey starts here! 🚀
              </p>

              {/* Registration Details */}
              <div className="bg-white/90 border-4 border-brand-secondary rounded-3xl p-8 mb-8 shadow-brand">
                <div className="grid md:grid-cols-2 gap-6 items-center">
                  <div>
                    <h3 className="font-display text-xl font-black text-brand-neutral mb-4">
                      📋 YOUR DETAILS
                    </h3>
                    <div className="text-left space-y-2">
                      <p className="text-brand-neutral font-bold">
                        <span className="text-brand-secondary">Student:</span> {registration?.data?.studentName}
                      </p>
                      <p className="text-brand-neutral font-bold">
                        <span className="text-brand-secondary">Class:</span> {registration?.data?.studentClass}
                      </p>
                      <p className="text-brand-neutral font-bold">
                        <span className="text-brand-secondary">Age:</span> {registration?.data?.studentAge}
                      </p>
                    </div>
                  </div>
                  <div>
                    <h3 className="font-display text-xl font-black text-brand-neutral mb-4">
                      🎯 REGISTRATION ID
                    </h3>
                    <div className="bg-brand-primary/20 border-2 border-brand-primary rounded-2xl p-4">
                      <p className="font-mono text-2xl font-black text-brand-neutral">
                        {registrationId}
                      </p>
                      <p className="text-brand-neutral/70 text-sm font-bold mt-1">
                        Keep this safe!
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* What's Next Section */}
              <div className="bg-gradient-to-r from-brand-secondary to-brand-coral rounded-3xl p-8 mb-8 text-white">
                <h3 className="font-display text-2xl font-black mb-6">
                  🌟 WHAT HAPPENS NEXT?
                </h3>
                <div className="grid md:grid-cols-3 gap-6 text-center">
                  <div>
                    <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4">
                      <span className="text-2xl">📧</span>
                    </div>
                    <h4 className="font-bold text-lg mb-2">We'll Contact You</h4>
                    <p className="text-white/90">Check your email for updates!</p>
                  </div>
                  <div>
                    <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4">
                      <span className="text-2xl">📚</span>
                    </div>
                    <h4 className="font-bold text-lg mb-2">Prepare for Fun</h4>
                    <p className="text-white/90">Get ready for an amazing learning experience!</p>
                  </div>
                  <div>
                    <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4">
                      <span className="text-2xl">🎓</span>
                    </div>
                    <h4 className="font-bold text-lg mb-2">Start Learning</h4>
                    <p className="text-white/90">Begin your educational adventure!</p>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button
                  onClick={() => navigate("/")}
                  className="btn-educational text-xl"
                >
                  🏠 Back to Home
                </Button>
                <Button
                  onClick={() => window.print()}
                  className="bg-brand-secondary text-white font-bold text-xl px-8 py-4 rounded-2xl shadow-brand hover:shadow-xl transition-all duration-300 hover:scale-105"
                >
                  🖨️ Print Details
                </Button>
              </div>

              {/* Footer Message */}
              <div className="mt-8 p-6 bg-brand-primary/10 rounded-2xl border-2 border-brand-primary/30">
                <p className="text-brand-neutral font-bold text-lg">
                  🎈 Thank you for joining us! We're excited to have you on this learning journey! 🎈
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <Card className="mb-8 shadow-brand border-0 bg-white/95 backdrop-blur-sm">
          <CardHeader className="text-center">
            <div className="flex items-center justify-center space-x-4 mb-4">
              <div className="w-12 h-12 bg-brand-gradient rounded-2xl flex items-center justify-center shadow-brand">
                <BookOpen className="w-6 h-6 text-white" />
              </div>
              <CardTitle className="font-heading text-3xl bg-gradient-to-r from-brand-primary to-brand-secondary bg-clip-text text-transparent">
                Subject Information
              </CardTitle>
            </div>
            <p className="text-brand-neutral/70 text-lg max-w-3xl mx-auto">
              Please provide the subject name and marks obtained in the most recent exam/test for the top 5 difficult subjects
            </p>
            <Badge className="mx-auto mt-4 bg-brand-primary/10 text-brand-primary text-base px-4 py-2">
              Student: {registration.data.studentName}
            </Badge>
          </CardHeader>
        </Card>

        {/* Subject Entry Form */}
        <Card className="shadow-brand border-0 bg-white/95 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center space-x-3 font-heading text-2xl text-brand-neutral">
              <BookOpen className="w-6 h-6 text-brand-primary" />
              <span>Subject Details</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {errors.general && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                  <p className="text-red-700 text-sm">{errors.general}</p>
                </div>
              )}

              {/* Subject Table */}
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="border-b-2 border-gray-200">
                      <th className="text-left py-4 px-4 font-semibold text-brand-neutral w-1/12 bg-brand-light/30">Sr.</th>
                      <th className="text-left py-4 px-4 font-semibold text-brand-neutral w-5/12 bg-brand-light/30">Subject Name</th>
                      <th className="text-left py-4 px-4 font-semibold text-brand-neutral w-3/12 bg-brand-light/30">Score Obtained</th>
                      <th className="text-left py-4 px-4 font-semibold text-brand-neutral w-3/12 bg-brand-light/30">Pass/Fail</th>
                    </tr>
                  </thead>
                  <tbody>
                    {subjects.map((subject, index) => (
                      <tr key={index} className="border-b border-gray-100">
                        <td className="py-4 px-4 text-brand-neutral/70 font-medium">{index + 1}</td>
                        <td className="py-4 px-4">
                          <Input
                            value={subject.subjectName}
                            onChange={(e) => updateSubject(index, "subjectName", e.target.value)}
                            placeholder="Enter subject name"
                            className={`h-10 ${errors[`subject_${index}_name`] ? "border-red-500" : "border-gray-200"}`}
                          />
                          {errors[`subject_${index}_name`] && (
                            <p className="text-xs text-red-500 mt-1">{errors[`subject_${index}_name`]}</p>
                          )}
                        </td>
                        <td className="py-4 px-4">
                          <Input
                            type="number"
                            value={subject.scoreObtained}
                            onChange={(e) => updateSubject(index, "scoreObtained", e.target.value)}
                            placeholder="Enter score"
                            className={`h-10 ${errors[`subject_${index}_score`] ? "border-red-500" : "border-gray-200"}`}
                          />
                          {errors[`subject_${index}_score`] && (
                            <p className="text-xs text-red-500 mt-1">{errors[`subject_${index}_score`]}</p>
                          )}
                        </td>
                        <td className="py-4 px-4">
                          <Select 
                            value={subject.passFailStatus} 
                            onValueChange={(value) => updateSubject(index, "passFailStatus", value as "PASS" | "FAIL")}
                          >
                            <SelectTrigger className={`h-10 ${errors[`subject_${index}_status`] ? "border-red-500" : "border-gray-200"}`}>
                              <SelectValue placeholder="Select" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="PASS">PASS</SelectItem>
                              <SelectItem value="FAIL">FAIL</SelectItem>
                            </SelectContent>
                          </Select>
                          {errors[`subject_${index}_status`] && (
                            <p className="text-xs text-red-500 mt-1">{errors[`subject_${index}_status`]}</p>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="bg-brand-light/50 border border-brand-primary/20 rounded-lg p-4">
                <p className="text-brand-neutral text-sm">
                  <strong>Note:</strong> You can enter details for up to 5 subjects. If you have fewer than 5 subjects, you can leave the remaining rows empty.
                </p>
              </div>

              <div className="flex justify-center pt-4">
                <Button
                  type="submit"
                  disabled={submitting}
                  className="px-12 h-14 bg-brand-gradient hover:shadow-brand text-white font-semibold text-xl transition-all duration-300 hover:scale-105"
                >
                  {submitting ? "Submitting..." : "Submit Subject Details"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
