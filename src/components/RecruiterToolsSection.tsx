import { useState, type FormEvent } from 'react';
import { CheckCircle2, FileSearch, HelpCircle, MinusCircle } from 'lucide-react';
import { resume } from '../data/resume';
import {
  AI_LIMITS,
  hasSubstantiveResumeData,
  UNSUPPORTED_JD_LABEL,
} from '../utils/resumeHelpers';

interface JdMatchItem {
  requirement: string;
  supported: boolean;
  evidence: string;
}

export function RecruiterToolsSection() {
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [askError, setAskError] = useState('');
  const [asking, setAsking] = useState(false);

  const [jobDescription, setJobDescription] = useState('');
  const [matchRows, setMatchRows] = useState<JdMatchItem[]>([]);
  const [matchError, setMatchError] = useState('');
  const [matching, setMatching] = useState(false);

  // Strictly hide both Gemini tools while résumé data is still placeholders
  if (!hasSubstantiveResumeData(resume)) {
    return null;
  }

  const submitQuestion = async (rawQuestion: string) => {
    const trimmed = rawQuestion.trim();
    if (!trimmed) {
      setAskError('Please enter a question.');
      return;
    }
    if (trimmed.length > AI_LIMITS.maxQuestionLength) {
      setAskError(
        `Please keep questions under ${AI_LIMITS.maxQuestionLength} characters.`,
      );
      return;
    }

    setAsking(true);
    setAskError('');
    setAnswer('');
    try {
      const response = await fetch('/api/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: trimmed }),
      });
      const data = (await response.json()) as { answer?: string; error?: string };
      if (!response.ok) {
        setAskError(data.error || 'Could not retrieve an answer right now.');
        return;
      }
      setAnswer(data.answer || 'Not listed. Please contact Monalisha.');
    } catch {
      setAskError('Unable to reach the assistant right now. Please try again.');
    } finally {
      setAsking(false);
    }
  };

  const handleAskSubmit = (event: FormEvent) => {
    event.preventDefault();
    void submitQuestion(question);
  };

  const handleMatchSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const trimmed = jobDescription.trim();
    if (trimmed.length < 20) {
      setMatchError('Please paste a job description (at least 20 characters).');
      return;
    }
    if (trimmed.length > AI_LIMITS.maxJdLength) {
      setMatchError(
        `Job description must be ${AI_LIMITS.maxJdLength} characters or fewer.`,
      );
      return;
    }

    setMatching(true);
    setMatchError('');
    setMatchRows([]);
    try {
      const response = await fetch('/api/match-jd', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobDescription: trimmed }),
      });
      const data = (await response.json()) as {
        items?: JdMatchItem[];
        error?: string;
      };
      if (!response.ok) {
        setMatchError(data.error || 'Could not evaluate the job description.');
        return;
      }
      setMatchRows(Array.isArray(data.items) ? data.items : []);
    } catch {
      setMatchError('Unable to reach the matcher right now. Please try again.');
    } finally {
      setMatching(false);
    }
  };

  return (
    <section
      id="recruiter-tools"
      className="scroll-mt-20 border-b border-[rgba(26,38,57,0.08)] py-12 sm:py-16"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-7">
          <h2 className="font-display text-2xl font-medium tracking-tight text-[#1A2639] sm:text-3xl">
            {resume.recruiterTools.heading}
          </h2>
          <p className="mt-1 text-sm text-[#4E5B6E]">
            {resume.recruiterTools.subline}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* 1. Ask about Monalisha */}
          <div className="editorial-card flex flex-col p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <HelpCircle className="h-5 w-5 text-[#C85A32]" aria-hidden="true" />
              <h3 className="font-display text-xl font-medium text-[#1A2639]">
                {resume.recruiterTools.askHeading}
              </h3>
            </div>
            <p className="mt-1 text-xs text-[#4E5B6E]">
              Answers strictly from Monalisha&apos;s résumé. Unlisted details are never guessed.
            </p>

            {/* Suggested questions */}
            <div className="mt-4 flex flex-wrap gap-1.5">
              {resume.recruiterTools.suggestedQuestions.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  disabled={asking}
                  onClick={() => {
                    setQuestion(prompt);
                    void submitQuestion(prompt);
                  }}
                  className="rounded-md border border-[rgba(26,38,57,0.14)] bg-[#FAF6F0] px-2.5 py-1 text-left text-xs font-medium text-[#1A2639] transition-colors hover:border-[#C85A32] hover:text-[#C85A32] disabled:opacity-60"
                >
                  {prompt}
                </button>
              ))}
            </div>

            <form onSubmit={handleAskSubmit} className="mt-4 space-y-3">
              <div>
                <label htmlFor="ask-monalisha-input" className="sr-only">
                  Ask a question about Monalisha
                </label>
                <input
                  id="ask-monalisha-input"
                  type="text"
                  maxLength={AI_LIMITS.maxQuestionLength}
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder={resume.recruiterTools.askPlaceholder}
                  className="w-full rounded-md border border-[rgba(26,38,57,0.16)] bg-[#FAF6F0]/65 px-3.5 py-2.5 text-sm text-[#1A2639] placeholder:text-[#4E5B6E]/70 focus:border-[#C85A32] focus:bg-[#FFFDF9] focus:outline-none"
                />
                <div className="mt-1 flex items-center justify-between text-[11px] text-[#4E5B6E]">
                  <span>Short, factual answers only</span>
                  <span>
                    {question.length}/{AI_LIMITS.maxQuestionLength}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={asking}
                className="rounded-md bg-[#C85A32] px-4 py-2 text-sm font-medium text-[#FFFDF9] transition-colors hover:bg-[#A94622] disabled:opacity-60"
              >
                {asking ? 'Checking résumé…' : 'Ask'}
              </button>
            </form>

            {askError && (
              <p className="mt-3 text-xs font-medium text-[#A94622]" role="alert">
                {askError}
              </p>
            )}

            {answer && (
              <div
                role="status"
                aria-live="polite"
                className="mt-4 rounded-md border border-[rgba(26,38,57,0.12)] bg-[#FAF6F0] p-3.5 text-sm leading-relaxed text-[#1A2639]"
              >
                {answer}
              </div>
            )}
          </div>

          {/* 2. Match a job description */}
          <div className="editorial-card flex flex-col p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <FileSearch className="h-5 w-5 text-[#C85A32]" aria-hidden="true" />
              <h3 className="font-display text-xl font-medium text-[#1A2639]">
                {resume.recruiterTools.matcherHeading}
              </h3>
            </div>
            <p className="mt-1 text-xs text-[#4E5B6E]">
              Lists only requirements backed by a line on the résumé. Others are marked &ldquo;{UNSUPPORTED_JD_LABEL}&rdquo;. No scores.
            </p>

            <form onSubmit={handleMatchSubmit} className="mt-4 space-y-3">
              <div>
                <label htmlFor="jd-matcher-input" className="sr-only">
                  Paste a job description
                </label>
                <textarea
                  id="jd-matcher-input"
                  rows={4}
                  maxLength={AI_LIMITS.maxJdLength}
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  placeholder={resume.recruiterTools.matcherPlaceholder}
                  className="w-full resize-y rounded-md border border-[rgba(26,38,57,0.16)] bg-[#FAF6F0]/65 px-3.5 py-2.5 text-sm text-[#1A2639] placeholder:text-[#4E5B6E]/70 focus:border-[#C85A32] focus:bg-[#FFFDF9] focus:outline-none"
                />
                <div className="mt-1 flex items-center justify-between text-[11px] text-[#4E5B6E]">
                  <span>Evidence-only comparison</span>
                  <span>
                    {jobDescription.length}/{AI_LIMITS.maxJdLength}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={matching}
                className="rounded-md bg-[#1A2639] px-4 py-2 text-sm font-medium text-[#FFFDF9] transition-colors hover:bg-[#C85A32] disabled:opacity-60"
              >
                {matching ? 'Comparing against résumé…' : 'Check Requirements'}
              </button>
            </form>

            {matchError && (
              <p className="mt-3 text-xs font-medium text-[#A94622]" role="alert">
                {matchError}
              </p>
            )}

            {matchRows.length > 0 && (
              <ul className="mt-4 space-y-2.5" aria-live="polite">
                {matchRows.map((row, idx) => (
                  <li
                    key={`${row.requirement}-${idx}`}
                    className="rounded-md border border-[rgba(26,38,57,0.12)] bg-[#FAF6F0] p-3 text-sm"
                  >
                    <div className="flex items-start gap-2">
                      {row.supported ? (
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#C85A32]"
                          aria-hidden="true"
                        />
                      ) : (
                        <MinusCircle
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#4E5B6E]"
                          aria-hidden="true"
                        />
                      )}
                      <div>
                        <p className="font-medium text-[#1A2639]">
                          {row.requirement}
                        </p>
                        <p className="mt-0.5 text-xs text-[#4E5B6E]">
                          {row.supported ? row.evidence : UNSUPPORTED_JD_LABEL}
                        </p>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
