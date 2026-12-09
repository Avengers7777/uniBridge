import { ArrowLeft, Shield, FileText } from "lucide-react";

export const LegalPage = ({ type = "privacy", onBack }) => {
  const isPrivacy = type === "privacy";

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-neutral-700 dark:text-neutral-200 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors mb-6"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back</span>
      </button>

      <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-6 sm:p-10 space-y-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
        <div className="flex items-center gap-3 pb-5 border-b border-neutral-200 dark:border-neutral-800">
          <div className="w-10 h-10 rounded-xl bg-[#F15A29]/10 text-[#F15A29] flex items-center justify-center shrink-0">
            {isPrivacy ? <Shield className="w-5 h-5" /> : <FileText className="w-5 h-5" />}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-neutral-900 dark:text-white">
              {isPrivacy ? "Privacy Policy" : "Terms and Conditions"}
            </h1>
            <p className="text-xs text-neutral-500 mt-0.5">
              Effective Date: December 2026 · uniBridge Placement Platform
            </p>
          </div>
        </div>

        {isPrivacy ? (
          <div className="space-y-5 text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
            <section className="space-y-2">
              <h2 className="text-base font-bold text-neutral-900 dark:text-white">1. Information We Collect</h2>
              <p>
                uniBridge collects account details provided during registration and profile updates, including your name, institutional or corporate email address, role (Student, Training and Placement Officer, or Recruiter), organization, academic degree, GPA, skills, and application notes.
              </p>
            </section>
            <section className="space-y-2">
              <h2 className="text-base font-bold text-neutral-900 dark:text-white">2. How We Use Your Data</h2>
              <p>
                Your profile and academic records are stored in PostgreSQL and used solely to facilitate campus job applications, placement drive coordination, skill-gap analysis, and communication between verified students, university placement cells, and recruiting organizations.
              </p>
            </section>
            <section className="space-y-2">
              <h2 className="text-base font-bold text-neutral-900 dark:text-white">3. Access Control and Retention</h2>
              <p>
                Access to records is restricted by role-based permissions. Passwords are stored as cryptographic hashes and are never returned in API responses. You may request profile updates or account removal through your university Training and Placement Office.
              </p>
            </section>
          </div>
        ) : (
          <div className="space-y-5 text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
            <section className="space-y-2">
              <h2 className="text-base font-bold text-neutral-900 dark:text-white">1. Platform Usage</h2>
              <p>
                uniBridge is an academic placement and recruitment management platform. Users must provide accurate institutional or corporate information and use the platform solely for legitimate placement, internship, and academic collaboration activities.
              </p>
            </section>
            <section className="space-y-2">
              <h2 className="text-base font-bold text-neutral-900 dark:text-white">2. Account Responsibilities</h2>
              <p>
                You are responsible for maintaining the confidentiality of your account credentials. Misrepresentation of academic grades, university affiliation, or corporate job postings may result in account suspension by the placement cell administrator.
              </p>
            </section>
            <section className="space-y-2">
              <h2 className="text-base font-bold text-neutral-900 dark:text-white">3. Service Availability</h2>
              <p>
                Campus drive schedules, job postings, and partnership records are managed by participating universities and recruiters. uniBridge provides the software workspace and does not guarantee employment outcomes.
              </p>
            </section>
          </div>
        )}
      </div>
    </div>
  );
};
