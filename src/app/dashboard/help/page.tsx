"use client";

import { useState } from "react";
import { useApp } from "@/contexts/AppContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  ChevronDown,
  ChevronUp,
  BookOpen,
  Mail,
  MessageSquare,
  Phone,
  Send,
} from "lucide-react";
import { toast } from "sonner";

const SUPPORT_EMAIL = "mohdabdultauheed098@gmail.com";
const SUPPORT_PHONE = "+91 6281391309";

const faqs = [
  {
    question: "Who can use Campus360?",
    answer:
      "Students, maintenance staff, and administrators can use their role based portals. People without a KITSW email can enter a private guest demo with sample data only.",
  },
  {
    question: "How do I report a campus issue?",
    answer:
      "Open Report an Issue from the sidebar, enter the title and description, choose a category and location, then submit. Your complaint receives a unique ID and starts with the Reported status.",
  },
  {
    question: "How is my role decided?",
    answer:
      "For KITSW accounts, your role comes from your verified email pattern. Student IDs use the b24ec105 format and staff use es.department. Admin access is limited to the two approved accounts.",
  },
  {
    question: "Can I track my complaint after submitting it?",
    answer:
      "Yes. Open My Complaints to see the status timeline, assigned department, assigned staff, work notes, and resolution updates for each complaint.",
  },
  {
    question: "What should I do if the issue is still not fixed?",
    answer:
      "Open the complaint and select Still Not Fixed. The complaint is reopened so the maintenance team can review it again.",
  },
  {
    question: "How do I contact support?",
    answer:
      "Email mohdabdultauheed098@gmail.com or call +91 6281391309. You can also use the request form on this page, which opens your email app with the request ready to send.",
  },
];

export default function HelpPage() {
  const { currentUser } = useApp();
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!subject.trim() || !message.trim()) {
      toast.error("Add a subject and a short description.");
      return;
    }

    const body = [
      `Name: ${currentUser?.name || "Not provided"}`,
      `Email: ${currentUser?.email || "Not provided"}`,
      `Role: ${currentUser?.role || "Guest"}`,
      "",
      message.trim(),
    ].join("\n");

    const mailto = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(
      `Campus360 support: ${subject.trim()}`
    )}&body=${encodeURIComponent(body)}`;

    window.location.href = mailto;
    toast.success("Your email app is opening with the request ready to send.");
    setSubject("");
    setMessage("");
  };

  return (
    <div className="min-h-screen bg-transparent">
      <div className="mx-auto max-w-7xl p-4 sm:p-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-foreground md:text-3xl">
            Help &amp; Support
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Answers and direct support for Campus360
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Card className="glass-card lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <BookOpen className="h-4 w-4 text-primary" />
                Frequently asked questions
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {faqs.map((faq, index) => (
                <div
                  key={faq.question}
                  className="overflow-hidden rounded-xl border border-white/[0.06]"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(openFaq === index ? null : index)}
                    className="flex w-full items-center justify-between gap-4 p-3 text-left transition-colors hover:bg-white/[0.02]"
                  >
                    <span className="text-sm font-medium text-foreground">
                      {faq.question}
                    </span>
                    {openFaq === index ? (
                      <ChevronUp className="h-4 w-4 text-muted-foreground" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-muted-foreground" />
                    )}
                  </button>
                  {openFaq === index && (
                    <p className="px-3 pb-3 text-sm leading-relaxed text-muted-foreground/80">
                      {faq.answer}
                    </p>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>

          <div className="space-y-6">
            <Card className="glass-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <MessageSquare className="h-4 w-4 text-[#00D4FF]" />
                  Contact support
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <a
                  href={`mailto:${SUPPORT_EMAIL}`}
                  className="flex items-center gap-3 rounded-lg bg-white/[0.02] p-2 transition-colors hover:bg-white/[0.05]"
                >
                  <Mail className="h-4 w-4 text-primary" />
                  <span>
                    <span className="block text-xs text-muted-foreground/60">
                      Email
                    </span>
                    <span className="block text-sm text-foreground">
                      {SUPPORT_EMAIL}
                    </span>
                  </span>
                </a>
                <a
                  href={`tel:${SUPPORT_PHONE.replace(/\s/g, "")}`}
                  className="flex items-center gap-3 rounded-lg bg-white/[0.02] p-2 transition-colors hover:bg-white/[0.05]"
                >
                  <Phone className="h-4 w-4 text-[#22C98B]" />
                  <span>
                    <span className="block text-xs text-muted-foreground/60">
                      Phone
                    </span>
                    <span className="block text-sm text-foreground">
                      {SUPPORT_PHONE}
                    </span>
                  </span>
                </a>
              </CardContent>
            </Card>

            <Card className="glass-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Send className="h-4 w-4 text-[#FFB84D]" />
                  Submit a request
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-3">
                  <Input
                    placeholder="Subject"
                    value={subject}
                    onChange={(event) => setSubject(event.target.value)}
                  />
                  <Textarea
                    placeholder="Describe your issue"
                    value={message}
                    onChange={(event) => setMessage(event.target.value)}
                  />
                  <Button type="submit" variant="gradient" className="w-full">
                    Send request by email
                  </Button>
                  <p className="text-xs leading-relaxed text-muted-foreground/60">
                    This opens your email app with the request addressed to{" "}
                    {SUPPORT_EMAIL}.
                  </p>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
