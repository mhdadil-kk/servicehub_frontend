import React from "react";
import { Link } from "react-router-dom";
import {
  ShieldCheck,
  HelpCircle,
  Mail,
  FileText,
  Lock,
  Briefcase,
  Info,
  ArrowRight,
  Search,
} from "lucide-react";
import PublicLayout from "../components/PublicLayout";

export type InfoPageKey =
  | "about"
  | "careers"
  | "blog"
  | "contact"
  | "help"
  | "safety"
  | "terms"
  | "privacy";

interface InfoSection {
  heading: string;
  body: string;
}

interface PageConfig {
  badge: string;
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ size?: number }>;
  sections: InfoSection[];
  ctaLabel: string;
  ctaTo: string;
}

const PAGE_CONFIGS: Record<InfoPageKey, PageConfig> = {
  about: {
    badge: "About ServiceHub",
    title: "Connecting Neighbors with Local Professionals",
    subtitle:
      "ServiceHub makes it straightforward to discover verified local service providers, compare transparent hourly rates, and schedule appointments online.",
    icon: Info,
    sections: [
      {
        heading: "How ServiceHub Works",
        body: "Visitors can freely browse active service categories, search providers by keyword or location radius, review public profiles, and inspect customer feedback before creating an account.",
      },
      {
        heading: "For Service Professionals",
        body: "Independent technicians and specialists can apply to join ServiceHub, submit verification documents for admin review, configure weekly availability, and manage incoming bookings in one workspace.",
      },
    ],
    ctaLabel: "Browse Services",
    ctaTo: "/browse",
  },
  careers: {
    badge: "Careers & Opportunities",
    title: "Grow Your Career or Service Business",
    subtitle:
      "Whether you want to partner with ServiceHub as an independent professional or reach our operations team, here is how to get started.",
    icon: Briefcase,
    sections: [
      {
        heading: "Independent Service Providers",
        body: "If you are a qualified cleaner, plumber, electrician, or home-service specialist, register for a Provider account and complete our onboarding review.",
      },
      {
        heading: "Platform Inquiries",
        body: "For partnership or general hiring inquiries, contact our support team and we will follow up when relevant openings are available.",
      },
    ],
    ctaLabel: "Become a Provider",
    ctaTo: "/register?role=provider",
  },
  blog: {
    badge: "Guides & Resources",
    title: "ServiceHub Guides",
    subtitle: "Helpful guidance on choosing the right service category and preparing for your appointment.",
    icon: FileText,
    sections: [
      {
        heading: "Comparing Service Providers",
        body: "Use category filters, location radius, hourly rate sorting, and real customer reviews on each provider profile to find the right fit for your job.",
      },
      {
        heading: "Smooth Booking Checklists",
        body: "Save your service address in your account, add clear arrival notes when booking, and use built-in messaging to align on scope before your scheduled time slot.",
      },
    ],
    ctaLabel: "Explore Providers",
    ctaTo: "/browse",
  },
  contact: {
    badge: "Contact Support",
    title: "Get in Touch with ServiceHub",
    subtitle: "Have a question about browsing, booking, payments, or provider onboarding? Our support channels are here to help.",
    icon: Mail,
    sections: [
      {
        heading: "Customer & Provider Support",
        body: "Email us directly at support@servicehub.adilkk.online for account questions, booking assistance, or onboarding inquiries.",
      },
      {
        heading: "Report a Booking or Profile Issue",
        body: "Signed-in users can submit reports directly from a booking or provider profile, and track updates under My Reports in their dashboard.",
      },
    ],
    ctaLabel: "Visit Help Center",
    ctaTo: "/help",
  },
  help: {
    badge: "Help Center",
    title: "Frequently Asked Questions",
    subtitle: "Answers to common questions about browsing services, scheduling bookings, and managing your account.",
    icon: HelpCircle,
    sections: [
      {
        heading: "Do I need an account to browse services?",
        body: "No. Anyone can explore categories, search providers, apply filters, and view public provider profiles without signing in. An account is only required when booking, messaging, or managing personal details.",
      },
      {
        heading: "How do OTP verification and payments work?",
        body: "When a booking is accepted, customers can pay securely via card or wallet. Arrival and completion OTPs help confirm service start and completion accurately.",
      },
    ],
    ctaLabel: "Browse Services",
    ctaTo: "/browse",
  },
  safety: {
    badge: "Trust & Safety",
    title: "Built Around Accountable Service",
    subtitle: "ServiceHub keeps booking workflows structured from provider review through job completion.",
    icon: ShieldCheck,
    sections: [
      {
        heading: "Provider Onboarding Review",
        body: "Providers submit profile details and supporting documents for admin review before appearing in public search listings.",
      },
      {
        heading: "Protected Personal Information",
        body: "Private account data, payment details, and direct messaging remain behind authenticated sessions and are never exposed on public browsing endpoints.",
      },
    ],
    ctaLabel: "Contact Support",
    ctaTo: "/contact",
  },
  terms: {
    badge: "Legal",
    title: "Terms of Service",
    subtitle: "Guidelines governing the use of the ServiceHub platform by visitors, customers, and providers.",
    icon: FileText,
    sections: [
      {
        heading: "Platform Usage",
        body: "ServiceHub provides an online marketplace connecting customers with independent service providers. Users agree to provide accurate account, address, and booking details.",
      },
      {
        heading: "Bookings, Cancellations & Conduct",
        body: "Cancellations and reschedules are subject to booking timing windows shown in the app. Abusive behavior, fraudulent listings, or misuse of the platform may result in account suspension.",
      },
    ],
    ctaLabel: "Privacy Policy",
    ctaTo: "/privacy",
  },
  privacy: {
    badge: "Legal",
    title: "Privacy Policy",
    subtitle: "How ServiceHub collects, uses, and safeguards account and booking information.",
    icon: Lock,
    sections: [
      {
        heading: "Information Visibility",
        body: "Public provider profiles show only service category, bio, public service area, hourly rate, and submitted reviews. Private customer addresses, emails, phone numbers, and payment details are restricted to authorized participants.",
      },
      {
        heading: "Data Security",
        body: "Authentication tokens, passwords, and payment operations are handled securely on the backend and are never exposed to unauthenticated visitors.",
      },
    ],
    ctaLabel: "Back to Home",
    ctaTo: "/",
  },
};

export const InfoPage: React.FC<{ page: InfoPageKey }> = ({ page }) => {
  const config = PAGE_CONFIGS[page];
  const Icon = config.icon;

  return (
    <PublicLayout>
      <section className="py-20 bg-gradient-to-b from-blue-50/40 to-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-600 px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest border border-blue-100">
              <Icon size={14} />
              <span>{config.badge}</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
              {config.title}
            </h1>
            <p className="text-base sm:text-lg text-slate-500 font-medium leading-relaxed">
              {config.subtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6">
            {config.sections.map((sec) => (
              <div
                key={sec.heading}
                className="bg-white rounded-[28px] border border-slate-100 shadow-sm p-8 space-y-3"
              >
                <h2 className="text-lg font-black text-slate-900">{sec.heading}</h2>
                <p className="text-sm font-medium text-slate-600 leading-relaxed">{sec.body}</p>
              </div>
            ))}
          </div>

          {page === "contact" && (
            <div className="bg-slate-50 rounded-[28px] border border-slate-100 p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs font-black uppercase tracking-widest text-slate-400">
                  Support Email
                </p>
                <a
                  href="mailto:support@servicehub.adilkk.online"
                  className="text-base font-black text-blue-600 hover:underline"
                >
                  support@servicehub.adilkk.online
                </a>
              </div>
              <a
                href="mailto:support@servicehub.adilkk.online"
                className="bg-blue-600 text-white px-6 py-3 rounded-xl font-bold text-xs hover:bg-blue-700 transition-colors inline-flex items-center gap-2"
              >
                <Mail size={14} />
                Email Support
              </a>
            </div>
          )}

          <div className="flex flex-wrap gap-4 pt-4">
            <Link
              to={config.ctaTo}
              className="bg-blue-600 text-white px-7 py-3.5 rounded-full font-black text-sm shadow-lg shadow-blue-100 hover:bg-blue-700 transition-all inline-flex items-center gap-2"
            >
              <span>{config.ctaLabel}</span>
              <ArrowRight size={16} />
            </Link>
            <Link
              to="/browse"
              className="bg-white border border-slate-200 text-slate-700 px-7 py-3.5 rounded-full font-black text-sm hover:bg-slate-50 transition-all inline-flex items-center gap-2"
            >
              <Search size={16} />
              <span>Browse Services</span>
            </Link>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
};

export default InfoPage;
