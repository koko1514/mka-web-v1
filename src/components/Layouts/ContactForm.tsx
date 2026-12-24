"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, Loader2, AlertCircle, LogIn, X } from "lucide-react";
import FormField from "@/components/Elements/FormField";
import { Button } from "@/components/Elements/Button";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { Suspense } from "react";

const ContactFormContent = () => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  
  const defaultSubject = searchParams.get("subject") || "";
  const defaultQuestion = searchParams.get("question") || "";

  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [userData, setUserData] = useState({
    name: "",
    email: "",
    phone: "",
    company: ""
  });

  useEffect(() => {
    // Load user data from localStorage for auto-fill
    setUserData({
      name: localStorage.getItem("userName") || "",
      email: localStorage.getItem("userEmail") || "",
      phone: localStorage.getItem("userPhone") || "",
      company: localStorage.getItem("userCompany") || ""
    });
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Check Login Status
    const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";
    if (!isLoggedIn) {
      setShowLoginModal(true);
      return;
    }

    setStatus("submitting");

    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData.entries());

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      if (response.ok) {
        setStatus("success");
        // Trigger Admin Notification
        try {
          await fetch("/api/admin/notifications", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              name: data.name,
              email: data.email,
              subject: data.subject,
              message: data.question,
            }),
          });
        } catch (notifErr) {
          console.warn("Failed to trigger admin notification:", notifErr);
        }
      } else {
        setStatus("error");
      }
    } catch (err) {
      console.error("Submission error:", err);
      setStatus("error");
    }
  };

  if (status === "success") {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-2xl bg-white p-12 rounded-3xl shadow-xl border border-primary/10 text-center flex flex-col items-center gap-6"
      >
        <div className="p-4 bg-primary/10 rounded-full text-primary">
          <CheckCircle2 size={64} />
        </div>
        <div>
          <h2 className="text-3xl font-black text-admin mb-3">Pesan Terkirim!</h2>
          <p className="text-gray-600 leading-relaxed max-w-md mx-auto">
            Terima kasih telah menghubungi MKA. Tim kami akan segera meninjau pesan Anda dan membalas melalui email secepatnya.
          </p>
        </div>
        <Button 
          variant="outline" 
          onClick={() => setStatus("idle")}
          className="mt-4 border-2 border-primary text-secondary hover:bg-primary hover:text-admin font-black"
        >
          Kirim Pesan Lainnya
        </Button>
      </motion.div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-2xl">
      {/* Configuration FormSubmit */}
      <input type="hidden" name="_subject" value="New Message from MKA Website!" />
      <input type="hidden" name="_template" value="basic" />
      <input type="hidden" name="_captcha" value="false" />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4" key={userData.email}>
        <FormField 
          label="Name *" 
          name="name" 
          placeholder="John Doe" 
          defaultValue={userData.name}
        />
        <FormField
          label="Phone Number"
          name="phone"
          placeholder="081234567890"
          defaultValue={userData.phone}
        />
        <FormField
          label="Email *"
          name="email"
          type="email"
          placeholder="john@gmail.com"
          defaultValue={userData.email}
        />
        <FormField
          label="Company"
          name="company"
          placeholder="Your Company Name"
          defaultValue={userData.company}
        />
      </div>
      <FormField 
        label="Subject *" 
        name="subject" 
        placeholder="Your subject" 
        defaultValue={defaultSubject}
      />
      <FormField
        label="Question *"
        name="question"
        textarea={true}
        placeholder="Type your question here..."
        defaultValue={defaultQuestion}
      />
      
      {status === "error" && (
        <div className="flex items-center gap-2 text-red-500 mb-4 font-bold text-sm bg-red-50 p-3 rounded-xl border border-red-100">
          <AlertCircle size={18} />
          Terjadi kesalahan. Silakan coba lagi nanti.
        </div>
      )}

      <Button 
        type="submit" 
        size="lg" 
        disabled={status === "submitting"}
        className="w-full md:w-auto mt-4 px-12 relative overflow-hidden"
      >
        {status === "submitting" ? (
          <div className="flex items-center gap-2">
            <Loader2 className="animate-spin" size={20} />
            Sending...
          </div>
        ) : (
          "Send Message"
        )}
      </Button>

      {/* Login Redirection Modal */}
      <AnimatePresence>
        {showLoginModal && (
          <div className="fixed inset-0 z-[999] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowLoginModal(false)}
              className="absolute inset-0 bg-slate-950/60 backdrop-blur-md"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative z-10 w-full max-w-md bg-white rounded-[2.5rem] shadow-2xl border border-white/20 p-8 text-center overflow-hidden"
            >
              {/* Background Glow */}
              <div className="absolute -top-24 -right-24 w-48 h-48 bg-primary/10 rounded-full blur-3xl" />
              <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-secondary/10 rounded-full blur-3xl" />

              <button 
                onClick={() => setShowLoginModal(false)}
                className="absolute top-6 right-6 p-2 text-gray-400 hover:text-admin transition-colors"
              >
                <X size={20} />
              </button>

              <div className="flex flex-col items-center gap-6 relative z-10">
                <div className="w-20 h-20 bg-primary/10 rounded-3xl flex items-center justify-center text-primary rotate-6 shadow-lg shadow-primary/5">
                  <LogIn size={40} />
                </div>

                <div className="space-y-2">
                  <h3 className="text-3xl font-black text-admin uppercase tracking-tight leading-none">
                    Login Dulu Yuk!
                  </h3>
                  <p className="text-gray-500 font-medium text-sm px-4">
                    Silakan login terlebih dahulu untuk mengirimkan pesan atau pertanyaan kepada tim kami.
                  </p>
                </div>

                <div className="flex flex-col w-full gap-3 mt-2">
                  <Button
                    size="lg"
                    onClick={() => router.push(`/login?redirect=${pathname}`)}
                    className="w-full h-14 bg-primary hover:bg-secondary text-admin font-black text-lg rounded-2xl shadow-xl shadow-primary/20 transition-all active:scale-95"
                  >
                    MASUK SEKARANG
                  </Button>
                  <button
                    onClick={() => setShowLoginModal(false)}
                    className="text-gray-400 font-bold text-sm hover:text-admin transition-colors py-2"
                  >
                    Mungkin Nanti
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </form>
  );
};

const ContactForm = () => {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center p-12">
        <Loader2 className="animate-spin text-primary" size={32} />
      </div>
    }>
      <ContactFormContent />
    </Suspense>
  );
};

export default ContactForm;
