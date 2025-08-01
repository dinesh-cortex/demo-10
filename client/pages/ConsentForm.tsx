import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Shield, CheckCircle, AlertCircle } from "lucide-react";

interface RegistrationData {
  eventId: string;
  type: string;
  data: any;
  submittedAt: string;
}

export default function ConsentForm() {
  const { registrationId } = useParams();
  const navigate = useNavigate();
  const [registration, setRegistration] = useState<RegistrationData | null>(null);
  const [loading, setLoading] = useState(true);
  const [consentGiven, setConsentGiven] = useState<boolean | null>(null);
  const [showPrivateService, setShowPrivateService] = useState(false);
  const [privateServiceResponse, setPrivateServiceResponse] = useState<boolean | null>(null);
  const [finalResponse, setFinalResponse] = useState<string>("");
  const [paymentCompleted, setPaymentCompleted] = useState(false);
  const [captchaVerified, setCaptchaVerified] = useState(false);
  const [captchaInput, setCaptchaInput] = useState("");
  const [captchaCode, setCaptchaCode] = useState("");
  const [captchaError, setCaptchaError] = useState("");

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
    } else {
      navigate("/");
      return;
    }

    // Generate captcha code
    generateCaptcha();

    setLoading(false);
  }, [registrationId, navigate]);

  const generateCaptcha = () => {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let result = "";
    for (let i = 0; i < 6; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setCaptchaCode(result);
  };

  const verifyCaptcha = () => {
    if (captchaInput.toUpperCase() === captchaCode) {
      setCaptchaVerified(true);
      setCaptchaError("");
    } else {
      setCaptchaError("Invalid captcha code. Please try again.");
      generateCaptcha();
      setCaptchaInput("");
    }
  };

  const handleConsentResponse = (consent: boolean) => {
    setConsentGiven(consent);
    
    if (consent) {
      // User gave consent - go to payment (for now just show success)
      setFinalResponse("consent_given");
    } else {
      // User declined consent - show private service question
      setShowPrivateService(true);
    }
  };

  const handlePrivateServiceResponse = (response: boolean) => {
    setPrivateServiceResponse(response);
    
    if (response) {
      // User wants to be contacted for private service
      setFinalResponse("private_service_yes");
    } else {
      // User doesn't want to be contacted - delete data
      setFinalResponse("private_service_no");
      // In a real app, you would delete the registration data here
      localStorage.removeItem(`registration_${registrationId}`);
      localStorage.removeItem(`subjects_${registrationId}`);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-white via-yellow-50 to-orange-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-primary mx-auto"></div>
          <p className="mt-4 text-brand-neutral">Loading...</p>
        </div>
      </div>
    );
  }

  if (!registration) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-white via-yellow-50 to-orange-50 flex items-center justify-center p-4">
        <div className="card-educational max-w-md">
          <div className="p-6 text-center">
            <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">Registration Not Found</h2>
            <p className="text-brand-neutral/60 mb-4">
              The registration you're looking for doesn't exist.
            </p>
            <Button onClick={() => navigate("/")} className="btn-educational">
              Go to Homepage
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Final response screens
  if (finalResponse === "consent_given") {
    // Generate payment URL for QR code (using registration ID and amount)
    const paymentAmount = registration?.type === "STUDENT" ? "500" : "750"; // Example pricing
    const paymentURL = `upi://pay?pa=10on10foundation@paytm&pn=10on10 Foundation&am=${paymentAmount}&cu=INR&tn=Event Registration Payment - ${registrationId}`;
    const qrCodeURL = `https://api.qrserver.com/v1/create-qr-code/?size=400x400&data=${encodeURIComponent(paymentURL)}`;

    if (!paymentCompleted) {
      return (
        <div className="min-h-screen bg-white flex flex-col items-center justify-center p-4">
          <img
            src={qrCodeURL}
            alt="Payment QR Code"
            className="max-w-[400px] w-full mb-8"
          />
          <Button
            onClick={() => setPaymentCompleted(true)}
            className="btn-educational text-xl"
          >
            ✅ Payment Completed
          </Button>
        </div>
      );
    }

    if (paymentCompleted && !captchaVerified) {
      return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
          <div className="card-institutional max-w-md">
            <div className="p-8 text-center">
              <div className="w-16 h-16 bg-brand-primary rounded-lg flex items-center justify-center mx-auto mb-6">
                <Shield className="w-8 h-8 text-white" />
              </div>
              <h1 className="text-2xl font-bold text-brand-neutral mb-6">
                Security Verification
              </h1>

              {/* Captcha Display */}
              <div className="bg-gray-100 border border-gray-300 rounded-lg p-6 mb-6">
                <div className="font-mono text-3xl font-bold text-brand-neutral tracking-wider mb-4 select-none"
                     style={{fontFamily: 'monospace', letterSpacing: '6px'}}>
                  {captchaCode}
                </div>
                <Button
                  onClick={generateCaptcha}
                  className="text-sm bg-gray-600 text-white font-medium px-4 py-2 rounded-md"
                >
                  Refresh Code
                </Button>
              </div>

              {/* Captcha Input */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-brand-neutral mb-2">
                  Enter the code shown above
                </label>
                <input
                  type="text"
                  value={captchaInput}
                  onChange={(e) => setCaptchaInput(e.target.value)}
                  placeholder="Enter captcha code"
                  className="w-full h-12 border border-gray-300 rounded-md px-4 text-lg font-medium text-center tracking-wider uppercase focus:ring-2 focus:ring-brand-primary focus:border-brand-primary"
                  maxLength={6}
                />
                {captchaError && (
                  <p className="text-red-600 text-sm mt-2">{captchaError}</p>
                )}
              </div>

              <Button
                onClick={verifyCaptcha}
                disabled={captchaInput.length !== 6}
                className="btn-institutional w-full"
              >
                Verify Code
              </Button>
            </div>
          </div>
        </div>
      );
    }

    if (captchaVerified) {
      return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
          <div className="card-institutional max-w-2xl text-center">
            <div className="p-8">
              {/* Success Icon */}
              <div className="mb-8">
                <div className="w-20 h-20 bg-green-500 rounded-lg flex items-center justify-center mx-auto shadow-brand">
                  <CheckCircle className="w-12 h-12 text-white" />
                </div>
              </div>

              <h1 className="text-3xl md:text-4xl font-bold text-brand-neutral mb-6">
                Registration Successful
              </h1>

              <p className="text-lg text-brand-neutral/80 mb-8">
                Thank you for registering with the 10on10 Foundation.
              </p>

              {/* Registration Summary */}
              <div className="bg-green-50 border border-green-200 rounded-lg p-6 mb-8">
                <h3 className="text-lg font-semibold text-brand-neutral mb-4">
                  Registration Details
                </h3>
                <div className="space-y-2 text-left">
                  <p className="text-brand-neutral">
                    <span className="font-medium">Name:</span> {registration?.data?.studentName || registration?.data?.name}
                  </p>
                  <p className="text-brand-neutral">
                    <span className="font-medium">Type:</span> {registration?.type}
                  </p>
                  <p className="text-brand-neutral">
                    <span className="font-medium">Payment:</span> Confirmed
                  </p>
                  <p className="text-brand-neutral">
                    <span className="font-medium">Registration ID:</span> {registrationId}
                  </p>
                </div>
              </div>

              {/* Next Steps */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-8">
                <h3 className="text-lg font-semibold text-brand-neutral mb-4">
                  What Happens Next
                </h3>
                <div className="text-left space-y-3 text-sm text-brand-neutral/80">
                  <p>• A confirmation email will be sent to your registered email address</p>
                  <p>• You will receive the event schedule and program details</p>
                  <p>• Our team will contact you if any additional information is required</p>
                </div>
              </div>

              <Button
                onClick={() => navigate("/")}
                className="btn-institutional"
              >
                Return to Home
              </Button>

              {/* Footer Message */}
              <div className="mt-6 p-4 bg-gray-100 rounded-lg">
                <p className="text-brand-neutral/70 text-sm">
                  Thank you for choosing the 10on10 Foundation. We look forward to your participation.
                </p>
              </div>
            </div>
          </div>
        </div>
      );
    }
  }

  if (finalResponse === "private_service_yes") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-white via-yellow-50 to-orange-50 flex items-center justify-center p-4">
        <div className="card-educational max-w-2xl text-center">
          <div className="p-8">
            <CheckCircle className="w-20 h-20 text-brand-secondary mx-auto mb-6" />
            <h1 className="font-display text-3xl font-black text-brand-neutral mb-4">
              📞 THANK YOU!
            </h1>
            <p className="text-xl text-brand-neutral/80 mb-6">
              Thank you. Our staff will contact you soon.
            </p>
            <Button className="btn-educational" onClick={() => navigate("/")}>
              Return to Homepage
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (finalResponse === "private_service_no") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-white via-yellow-50 to-orange-50 flex items-center justify-center p-4">
        <div className="card-educational max-w-2xl text-center">
          <div className="p-8">
            <Shield className="w-20 h-20 text-brand-coral mx-auto mb-6" />
            <h1 className="font-display text-3xl font-black text-brand-neutral mb-4">
              🔒 PRIVACY RESPECTED
            </h1>
            <p className="text-xl text-brand-neutral/80 mb-6">
              Thank you for your response. We respect your privacy. We shall delete all data you have provided.
            </p>
            <Button className="btn-educational" onClick={() => navigate("/")}>
              Return to Homepage
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-yellow-50 to-orange-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="card-educational mb-8 bg-brand-primary">
          <div className="p-8 text-center">
            <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto mb-6">
              <Shield className="w-10 h-10 text-brand-primary" />
            </div>
            <h1 className="font-display text-4xl font-black text-brand-neutral mb-4">
              CONSENT FORM
            </h1>
            <Badge className="bg-white text-brand-primary font-bold text-lg px-4 py-2">
              {registration.data.studentName || registration.data.name}
            </Badge>
          </div>
        </div>

        {/* 10on10 Foundation Information */}
        <div className="card-educational mb-8">
          <div className="p-8">
            <div className="text-center mb-8">
              <h2 className="font-display text-3xl font-black text-brand-neutral mb-6">
                🌟 10on10 FOUNDATION 🌟
              </h2>
            </div>

            {/* Vision and Mission */}
            <div className="space-y-6">
              <div className="bg-brand-secondary/10 rounded-2xl p-6">
                <h3 className="font-display text-xl font-black text-brand-neutral mb-4">
                  💭 VISION AND MISSION
                </h3>
                <p className="text-brand-neutral/80 text-lg font-medium leading-relaxed">
                  The 10on10 Foundation envisions a world of <strong>Resourceful, Responsible and Resilient</strong> young adults, 
                  pursuing excellence in their lives and the world around them.
                </p>
              </div>

              <div className="bg-brand-orange/10 rounded-2xl p-6">
                <p className="text-brand-neutral/80 text-lg font-medium leading-relaxed">
                  We endeavour to achieve this vision by working through the Associates of the 10on10 Foundation 
                  delivering our programs, to help <strong>10 million youth in 10 years</strong> become their very best in all areas of development - 
                  Academics, Communication, Creativity, Emotional health, Family, Money attitude, Personal discipline, 
                  Physical health, Relationships and Social health.
                </p>
              </div>

              <div className="bg-brand-coral/10 rounded-2xl p-6">
                <p className="text-brand-neutral/80 text-lg font-medium leading-relaxed">
                  As part of conducting our programs, we will be taking <strong>photographs and video footage</strong> of the event, 
                  in both group and individual settings.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Consent Section */}
        {!showPrivateService && consentGiven === null && (
          <div className="card-educational mb-8">
            <div className="p-8">
              <h3 className="font-display text-2xl font-black text-brand-neutral mb-6 text-center">
                📝 CONSENT AGREEMENT
              </h3>
              
              <div className="bg-brand-light/50 rounded-2xl p-6 mb-8">
                <p className="text-brand-neutral text-lg font-medium leading-relaxed">
                  {registration.type === "STUDENT" ? (
                    <>
                      I, <strong>{registration.data.parentName}</strong>, am the parent or legal guardian of the child{" "}
                      <strong>{registration.data.studentName}</strong>. I hereby give consent for 10on10 foundation to record, use, 
                      and publicly display photographs and video footage featuring my child for educational use, as promotional materials, 
                      on print, online and social media platforms.
                    </>
                  ) : (
                    <>
                      I hereby give consent for 10on10 foundation to record, use, and publicly display photographs and video footage 
                      featuring myself for educational use, as promotional materials, on print, online and social media platforms.
                    </>
                  )}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button 
                  onClick={() => handleConsentResponse(true)}
                  className="btn-educational text-xl"
                >
                  ✅ YES, I give my consent
                </Button>
                <Button 
                  onClick={() => handleConsentResponse(false)}
                  className="bg-brand-coral text-white font-bold text-xl px-8 py-4 rounded-2xl shadow-brand hover:shadow-xl transition-all duration-300 hover:scale-105"
                >
                  ❌ NO, I do not give my consent
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Private Service Question */}
        {showPrivateService && privateServiceResponse === null && (
          <div className="card-educational mb-8">
            <div className="p-8">
              <h3 className="font-display text-2xl font-black text-brand-neutral mb-6 text-center">
                🔒 PRIVACY RESPECTED
              </h3>
              
              <div className="bg-brand-light/50 rounded-2xl p-6 mb-8">
                <p className="text-brand-neutral text-lg font-medium leading-relaxed text-center">
                  Thank you for your response. We respect your privacy. Can the 10on10 Foundation contact you to offer an 
                  <strong> exclusive, private 1-1 service</strong>?
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button 
                  onClick={() => handlePrivateServiceResponse(true)}
                  className="bg-brand-secondary text-white font-bold text-xl px-8 py-4 rounded-2xl shadow-brand hover:shadow-xl transition-all duration-300 hover:scale-105"
                >
                  📞 YES, Please contact me
                </Button>
                <Button 
                  onClick={() => handlePrivateServiceResponse(false)}
                  className="bg-brand-coral text-white font-bold text-xl px-8 py-4 rounded-2xl shadow-brand hover:shadow-xl transition-all duration-300 hover:scale-105"
                >
                  🚫 NO, Do not contact me
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
