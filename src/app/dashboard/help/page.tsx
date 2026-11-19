"use client";

import { useState } from "react";
import { useApp } from "@/contexts/AppContext";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  HelpCircle,
  MessageSquare,
  Mail,
  Phone,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Send,
} from "lucide-react";

const faqs = [
  {
    question: "How do I report a campus issue?",
    answer:
      "Navigate to 'Report an Issue' from the sidebar, fill in the issue details, and submit. You'll receive a unique complaint ID to track progress.",
  },
  {
    question: "How long does it take to resolve a complaint?",
    answer:
      "Resolution times vary by issue type. Electrical and plumbing issues typically take 2-3 days, while complex maintenance may take up to a week.",
  },
  {
    question: "Can I track my complaint status?",
    answer:
      "Yes! Go to 'My Complaints' to see real-time status updates, assigned staff, and resolution notes for all your submitted issues.",
  },
  {
    question: "What if my issue is not resolved?",
    answer:
      "If an issue is marked resolved but you're not satisfied, use the 'Still Not Fixed' button on the complaint detail page to reopen it.",
  },
  {
    question: "How do I contact support?",
    answer:
      "You can reach our support team via email at support@campus360.com or call +91-870-2345678 during business hours.",
  },
];

export default function HelpPage() {
  const { currentUser, addNotification } = useApp();
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) return;
    addNotification({
      type: "status_changed",
      title: "Support Request Submitted",
      message: `Your support request "${subject}" has been submitted`,
      userId: currentUser?.id || "",
      read: false,
    });
    setSubmitted(true);
    setSubject("");
    setMessage("");
    setTimeout(() => setSubmitted(false), 3000);
  };

  return (
    <div className="min-h-screen bg-transparent">
      <div className="max-w-7xl mx-auto p-4 sm:p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-foreground">
              Help & Support
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Get help with Campus360
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* FAQ */}
          <Card className="glass-card lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-primary" />
                Frequently Asked Questions
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {faqs.map((faq, i) => (
                <div key={i} className="border border-white/[0.06] rounded-xl overflow-hidden">
                  <button
                    onClick={() => setOpenFaq(openFaq === i ? null : i)}
                    className="w-full flex items-center justify-between p-3 text-left hover:bg-white/[0.02] transition-colors"
                  >
                    <span className="text-sm font-medium text-foreground">
                      {faq.question}
                    </span>
                    {openFaq === i ? (
                      <ChevronUp className="h-4 w-4 text-muted-foreground" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-muted-foreground" />
                    )}
                  </button>
                  {openFaq === i && (
                    <div className="px-3 pb-3 text-sm text-muted-foreground/80">
                      {faq.answer}
                    </div>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Contact */}
          <div className="space-y-6">
            <Card className="glass-card">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <MessageSquare className="h-4 w-4 text-[#00D4FF]" />
                  Contact Support
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-3 p-2 rounded-lg bg-white/[0.02]">
                  <Mail className="h-4 w-4 text-primary" />
                  <div>
                    <p className="text-xs text-muted-foreground/60">Email</p>
                    <p className="text-sm text-foreground">support@campus360.com</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-2 rounded-lg bg-white/[0.02]">
                  <Phone className="h-4 w-4 text-[#22C98B]" />
                  <div>
                    <p className="text-xs text-muted-foreground/60">Phone</p>
                    <p className="text-sm text-foreground">+91-870-2345678</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Submit Request */}
            <Card className="glass-card">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Send className="h-4 w-4 text-[#FFB84D]" />
                  Submit a Request
                </CardTitle>
              </CardHeader>
              <CardContent>
                {submitted ? (
                  <div className="p-4 rounded-xl bg-[#22C98B]/10 border border-[#22C98B]/20 text-center">
                    <p className="text-sm font-medium text-[#22C98B]">
                      Request submitted successfully!
                    </p>
                    <p className="text-xs text-muted-foreground/60 mt-1">
                      We'll get back to you soon.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-3">
                    <Input
                      placeholder="Subject"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                    />
                    <Textarea
                      placeholder="Describe your issue..."
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                    />
                    <Button type="submit" variant="gradient" className="w-full">
                      Submit Request
                    </Button>
                  </form>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}