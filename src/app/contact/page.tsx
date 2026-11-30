"use client";

import React, { useState } from "react";
import PublicNavbar from "@/components/navigation/PublicNavbar";
import PublicFooter from "@/components/navigation/PublicFooter";
import RoleSwitcherBar from "@/components/navigation/RoleSwitcherBar";
import AIAssistantDrawer from "@/components/ai/AIAssistantDrawer";
import { Mail, MessageSquare, MapPin, Send, CheckCircle2 } from "lucide-react";

export default function ContactPublicPage() {
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({ name: "", email: "", subject: "General Support", message: "" });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#07090e] text-slate-100">
      <RoleSwitcherBar />
      <PublicNavbar />

      <main className="flex-1 py-12 px-4 sm:px-6 max-w-4xl mx-auto space-y-12">
        <div className="text-center space-y-4">
          <span className="text-xs font-mono font-bold uppercase tracking-widest text-sky-400">
            Get in Touch
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-white font-mono uppercase">
            Contact THIRUFX
          </h1>
          <p className="text-slate-400 text-sm leading-relaxed max-w-xl mx-auto">
            Have questions regarding our platform, enterprise desk subscriptions, or educational partnerships? Our engineering desk is available.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-4 text-xs font-mono text-slate-300">
            <div className="p-4 rounded-xl bg-[#0b0f19] border border-line space-y-2">
              <Mail className="w-5 h-5 text-sky-400" />
              <h4 className="font-bold text-white text-sm">Direct Support</h4>
              <p className="text-slate-400 text-[11px]">support@thirufx.site</p>
            </div>
            <div className="p-4 rounded-xl bg-[#0b0f19] border border-line space-y-2">
              <MessageSquare className="w-5 h-5 text-emerald-400" />
              <h4 className="font-bold text-white text-sm">Trader Community</h4>
              <p className="text-slate-400 text-[11px]">community.thirufx.site</p>
            </div>
            <div className="p-4 rounded-xl bg-[#0b0f19] border border-line space-y-2">
              <MapPin className="w-5 h-5 text-amber-400" />
              <h4 className="font-bold text-white text-sm">Headquarters</h4>
              <p className="text-slate-400 text-[11px]">Financial Technology Hub, Global Digital Operations</p>
            </div>
          </div>

          <div className="md:col-span-2 p-6 sm:p-8 rounded-xl bg-[#0b0f19] border border-line">
            {submitted ? (
              <div className="flex flex-col items-center justify-center p-8 text-center space-y-3">
                <CheckCircle2 className="w-10 h-10 text-emerald-400" />
                <h3 className="font-mono font-bold text-white text-lg">Message Dispatched</h3>
                <p className="text-slate-400 text-xs max-w-sm">
                  Thank you for contacting THIRUFX. A desk engineer will respond to your inquiry within 4 operational hours.
                </p>
                <button
                  onClick={() => setSubmitted(false)}
                  className="px-4 py-2 rounded bg-sky-600 text-white text-xs font-mono"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4 text-xs font-mono">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-slate-400">FULL NAME</label>
                    <input
                      required
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Trader Name"
                      className="w-full bg-[#121824] border border-line rounded p-2.5 text-white focus:outline-none focus:border-sky-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-slate-400">EMAIL ADDRESS</label>
                    <input
                      required
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="trader@domain.com"
                      className="w-full bg-[#121824] border border-line rounded p-2.5 text-white focus:outline-none focus:border-sky-500"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-slate-400">DEPARTMENT / INQUIRY TYPE</label>
                  <select
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    className="w-full bg-[#121824] border border-line rounded p-2.5 text-white focus:outline-none focus:border-sky-500"
                  >
                    <option value="General Support">General Platform Support</option>
                    <option value="Institutional Desk">Institutional Desk Inquiries</option>
                    <option value="Billing & Subscription">Billing & Subscription</option>
                    <option value="Education Partnerships">Education Partnerships</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-slate-400">YOUR MESSAGE</label>
                  <textarea
                    required
                    rows={4}
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder="Describe your inquiry..."
                    className="w-full bg-[#121824] border border-line rounded p-2.5 text-white focus:outline-none focus:border-sky-500 resize-none"
                  ></textarea>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold rounded text-xs transition-colors shadow-md flex items-center justify-center gap-2"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Transmit Inquiry</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </main>

      <AIAssistantDrawer />
      <PublicFooter />
    </div>
  );
}
