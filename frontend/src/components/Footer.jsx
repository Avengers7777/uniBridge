const Footer = ({ onOpenPrivacy, onOpenTerms }) => {
  return (
    <footer className="border-t border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 py-10 text-xs text-neutral-500 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div className="space-y-2.5">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-[#F15A29] text-white flex items-center justify-center font-bold text-xs">
                U
              </div>
              <span className="text-sm font-bold text-neutral-900 dark:text-white">
                uniBridge
              </span>
            </div>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed">
              University placement, skill tracking, and campus recruitment management platform.
            </p>
          </div>

          <div>
            <span className="font-semibold text-neutral-900 dark:text-white block mb-2.5">
              Workspaces
            </span>
            <ul className="space-y-1.5 text-neutral-600 dark:text-neutral-400">
              <li>Student Portal</li>
              <li>TPO Placement Cell</li>
              <li>Recruiter Console</li>
            </ul>
          </div>

          <div>
            <span className="font-semibold text-neutral-900 dark:text-white block mb-2.5">
              Platform
            </span>
            <ul className="space-y-1.5 text-neutral-600 dark:text-neutral-400">
              <li>Skill Gap Checker</li>
              <li>Campus Drives</li>
              <li>Company Partnerships (MoUs)</li>
            </ul>
          </div>

          <div>
            <span className="font-semibold text-neutral-900 dark:text-white block mb-2.5">
              Legal
            </span>
            <ul className="space-y-1.5 text-neutral-600 dark:text-neutral-400">
              <li>
                <button
                  type="button"
                  onClick={onOpenPrivacy}
                  className="hover:text-[#F15A29] transition-colors"
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenTerms}
                  className="hover:text-[#F15A29] transition-colors"
                >
                  Terms and Conditions
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 border-t border-neutral-100 dark:border-neutral-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-neutral-400">
          <p>© 2026 uniBridge. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <button type="button" onClick={onOpenPrivacy} className="hover:text-neutral-700 dark:hover:text-neutral-200">
              Privacy Policy
            </button>
            <span aria-hidden="true">·</span>
            <button type="button" onClick={onOpenTerms} className="hover:text-neutral-700 dark:hover:text-neutral-200">
              Terms and Conditions
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};

export { Footer };
