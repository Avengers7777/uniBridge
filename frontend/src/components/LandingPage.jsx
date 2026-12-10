import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { apiUrl } from "../utils/api";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from "recharts";
import {
  ArrowRight,
  Building2,
  GraduationCap,
  Briefcase,
  CheckCircle2,
  TrendingUp,
  Cpu
} from "lucide-react";

const PLACEMENT_TREND_DATA = [
  { month: "Jan", applications: 24, interviews: 14 },
  { month: "Feb", applications: 38, interviews: 21 },
  { month: "Mar", applications: 31, interviews: 18 },
  { month: "Apr", applications: 42, interviews: 25 },
  { month: "May", applications: 36, interviews: 22 },
  { month: "Jun", applications: 48, interviews: 29 }
];

const LandingPage = ({ onExploreRole, onOpenAuth, onOpenPortal }) => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [demoSkillText, setDemoSkillText] = useState(
    "React, TypeScript, Python, Node.js, SQL, Docker, Git"
  );
  const [demoRole, setDemoRole] = useState("Full-Stack Software Engineer");
  const [demoAnalyzing, setDemoAnalyzing] = useState(false);
  const [demoReport, setDemoReport] = useState({
    targetRole: "Full-Stack Software Engineer",
    matchingSkills: ["React", "TypeScript", "Node.js", "SQL", "Docker"],
    missingSkills: ["System Design", "Automated Testing", "Kubernetes"],
    matchPercentage: 86,
    marketDemandScore: 94,
    analysisSummary:
      "Strong full-stack foundation (86% match). Adding system design and automated testing prepares your profile for campus placement drives."
  });

  useEffect(() => {
    fetch(apiUrl("/api/stats"))
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.stats) setStats(data.stats);
      })
      .catch(() => {});
  }, []);

  const handleRunDemoAnalysis = async () => {
    setDemoAnalyzing(true);
    try {
      const skillsArr = demoSkillText
        .split(/[,;\n]/)
        .map((s) => s.trim())
        .filter(Boolean);
      const res = await fetch(apiUrl("/api/ai/skill-gap"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentSkills: skillsArr,
          targetRole: demoRole
        })
      });
      if (res.ok) {
        const data = await res.json();
        setDemoReport(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setDemoAnalyzing(false);
    }
  };

  return (
    <div className="bg-[#F4F5F7] dark:bg-[#0F1115] text-neutral-900 dark:text-neutral-100">
      {/* Compact Hero + Dashboard Preview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Copy */}
          <div className="lg:col-span-6 space-y-5">
            <span className="inline-block text-xs font-semibold text-[#F15A29] uppercase tracking-wider">
              University Placement Management
            </span>

            <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-bold tracking-tight text-neutral-900 dark:text-white leading-[1.15]">
              Clear placement workflows for students, TPOs, and recruiters.
            </h1>

            <p className="text-sm sm:text-base text-neutral-600 dark:text-neutral-400 leading-relaxed max-w-xl">
              Manage student skill profiles, campus job postings, applications, and interview schedules in one structured workspace backed by PostgreSQL.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              {user ? (
                <button
                  onClick={onOpenPortal}
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-[#1A1A1A] hover:bg-neutral-800 dark:bg-[#F15A29] dark:hover:bg-[#D94A1E] rounded-xl transition-colors flex items-center gap-2"
                >
                  <span>Open Dashboard</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  onClick={onOpenAuth}
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-[#1A1A1A] hover:bg-neutral-800 dark:bg-[#F15A29] dark:hover:bg-[#D94A1E] rounded-xl transition-colors flex items-center gap-2"
                >
                  <span>Sign In to Workspace</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
              <button
                onClick={() => onExploreRole("student")}
                className="px-5 py-2.5 text-sm font-semibold text-neutral-800 dark:text-neutral-200 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 hover:bg-neutral-50 dark:hover:bg-neutral-800 rounded-xl transition-colors"
              >
                Explore Student Demo
              </button>
            </div>
          </div>

          {/* Right: Clean Finexy-style Analytics Card */}
          <div className="lg:col-span-6 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-[#F15A29] text-white rounded-2xl p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
                <p className="text-xs font-medium text-white/85">Placement Rate</p>
                <p className="text-3xl font-bold font-mono mt-2">
                  {stats?.placementPercentage ?? 88.4}%
                </p>
                <p className="text-[11px] text-white/80 mt-2">
                  Active campus placement cycle
                </p>
              </div>
              <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                <p className="text-xs font-medium text-neutral-500">Average Package</p>
                <p className="text-3xl font-bold font-mono text-neutral-900 dark:text-white mt-2">
                  ₹{stats?.avgPackageLPA ?? 12.8} LPA
                </p>
                <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium mt-2">
                  Highest: ₹{stats?.highestPackageLPA ?? 54} LPA
                </p>
              </div>
            </div>

            <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h2 className="text-sm font-bold text-neutral-900 dark:text-white">
                    Campus Drive Activity
                  </h2>
                  <p className="text-[11px] text-neutral-500">Monthly applications and interviews</p>
                </div>
                <div className="flex items-center gap-3 text-[11px] font-medium text-neutral-500">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-sm bg-[#1A1A1A] dark:bg-neutral-300 inline-block" />
                    Interviews
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-sm bg-[#F15A29] inline-block" />
                    Applications
                  </span>
                </div>
              </div>
              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={PLACEMENT_TREND_DATA} margin={{ top: 5, right: 5, left: -24, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                    <XAxis dataKey="month" tick={{ fill: "#6b7280", fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: "#6b7280", fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#ffffff",
                        borderColor: "#e5e7eb",
                        borderRadius: "12px",
                        fontSize: "12px"
                      }}
                    />
                    <Bar dataKey="interviews" stackId="a" fill="#1A1A1A" radius={[0, 0, 6, 6]} />
                    <Bar dataKey="applications" stackId="a" fill="#F15A29" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Role Workspaces */}
      <section id="features" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              role: "student",
              title: "Student Portal",
              desc: "Track your skills, check role readiness, and apply to verified campus openings.",
              icon: GraduationCap,
              cta: "Open Student Demo"
            },
            {
              role: "tpo",
              title: "TPO Placement Cell",
              desc: "Schedule campus drives, manage industry MoUs, and review student rosters.",
              icon: Building2,
              cta: "Open TPO Demo"
            },
            {
              role: "recruiter",
              title: "Recruiter Console",
              desc: "Publish roles, review candidate match scores, schedule interviews, and send offers.",
              icon: Briefcase,
              cta: "Open Recruiter Demo"
            }
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.role}
                className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-6 flex flex-col justify-between space-y-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:border-[#F15A29]/40"
              >
                <div className="space-y-3">
                  <div className="w-10 h-10 rounded-xl bg-[#F4F5F7] dark:bg-neutral-800 text-[#1A1A1A] dark:text-[#F15A29] flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-neutral-900 dark:text-white">
                    {item.title}
                  </h3>
                  <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
                <button
                  onClick={() => onExploreRole(item.role)}
                  className="w-full py-2.5 px-4 text-xs font-semibold text-neutral-800 dark:text-neutral-200 bg-[#F4F5F7] dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 rounded-xl transition-colors flex items-center justify-between"
                >
                  <span>{item.cta}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Skill Checker */}
      <section id="skill-checker" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-6 sm:p-8 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-neutral-900 dark:text-white">
              Skill-Gap Checker
            </h2>
            <p className="text-xs text-neutral-500 mt-1">
              Compare your current skills against target placement roles.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5">
                  Target Role
                </label>
                <select
                  value={demoRole}
                  onChange={(e) => setDemoRole(e.target.value)}
                  className="w-full text-sm p-2.5 rounded-xl bg-[#F4F5F7] dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-[#F15A29]"
                >
                  <option value="Full-Stack Software Engineer">Full-Stack Software Engineer</option>
                  <option value="AI/ML Systems Specialist">AI/ML Systems Specialist</option>
                  <option value="Cloud Infrastructure Engineer">Cloud Infrastructure Engineer</option>
                  <option value="Embedded Firmware & IoT Systems Engineer">Embedded Firmware &amp; IoT Systems Engineer</option>
                  <option value="FinTech Quantitative Analyst">FinTech Quantitative Analyst</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5">
                  Skills (comma-separated)
                </label>
                <textarea
                  rows={3}
                  value={demoSkillText}
                  onChange={(e) => setDemoSkillText(e.target.value)}
                  className="w-full text-sm p-3 rounded-xl bg-[#F4F5F7] dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#F15A29]"
                />
              </div>

              <button
                onClick={handleRunDemoAnalysis}
                disabled={demoAnalyzing}
                className="w-full py-2.5 text-xs font-semibold text-white bg-[#F15A29] hover:bg-[#D94A1E] rounded-xl transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
              >
                <Cpu className="w-4 h-4" />
                <span>{demoAnalyzing ? "Analyzing..." : "Analyze Role Fit"}</span>
              </button>
            </div>

            <div className="lg:col-span-7 bg-[#F4F5F7] dark:bg-neutral-800/60 rounded-xl p-5 space-y-4 border border-neutral-200/80 dark:border-neutral-700">
              {demoReport && (
                <>
                  <div className="flex items-center justify-between gap-4 pb-3 border-b border-neutral-200 dark:border-neutral-700">
                    <div>
                      <p className="text-[11px] text-neutral-500">Target Role</p>
                      <p className="text-base font-bold text-neutral-900 dark:text-white">
                        {demoReport.targetRole}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-[11px] text-neutral-500">Match Score</p>
                      <p className="text-2xl font-bold font-mono text-[#F15A29]">
                        {demoReport.matchPercentage}%
                      </p>
                    </div>
                  </div>

                  <p className="text-xs text-neutral-700 dark:text-neutral-300 leading-relaxed">
                    {demoReport.analysisSummary}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="bg-white dark:bg-neutral-900 p-3.5 rounded-xl border border-neutral-200 dark:border-neutral-700 space-y-2">
                      <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Matched ({demoReport.matchingSkills.length})</span>
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {demoReport.matchingSkills.map((skill) => (
                          <span
                            key={skill}
                            className="text-[11px] px-2 py-0.5 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 rounded-md font-medium"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="bg-white dark:bg-neutral-900 p-3.5 rounded-xl border border-neutral-200 dark:border-neutral-700 space-y-2">
                      <span className="text-xs font-semibold text-[#F15A29] flex items-center gap-1.5">
                        <TrendingUp className="w-3.5 h-3.5" />
                        <span>To Build ({demoReport.missingSkills.length})</span>
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {demoReport.missingSkills.map((skill) => (
                          <span
                            key={skill}
                            className="text-[11px] px-2 py-0.5 bg-orange-50 dark:bg-orange-950/40 text-[#F15A29] rounded-md font-medium"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Partner Institutions */}
      <section id="universities" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { name: "Chandigarh University", loc: "Mohali, Punjab" },
            { name: "Lovely Professional University", loc: "Phagwara, Punjab" },
            { name: "IIT Ropar", loc: "Rupnagar, Punjab" },
            { name: "NIT Jalandhar", loc: "Jalandhar, Punjab" }
          ].map((uni) => (
            <div
              key={uni.name}
              className="p-4 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#F15A29]/40 hover:shadow-sm"
            >
              <p className="text-sm font-bold text-neutral-900 dark:text-white">{uni.name}</p>
              <p className="text-xs text-neutral-500 mt-0.5">{uni.loc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export { LandingPage };
