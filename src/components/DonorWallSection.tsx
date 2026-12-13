import { type User } from 'firebase/auth';
import {
  Check,
  Copy,
  Heart,
  Loader2,
  Mail,
  Plus,
  ShieldCheck,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  approveDonorShoutout,
  deleteDonorShoutout,
  DONOR_HANDLE_MAX,
  DONOR_NAME_MAX,
  DONOR_NOTE_MAX,
  DonorShoutout,
  PendingDonorShoutout,
  submitDonorShoutout,
  subscribeToDonorShoutouts,
  subscribeToPendingDonorShoutouts,
} from '../services/supportService';

interface DonorWallSectionProps {
  user: User | null;
  authReady: boolean;
}

const CREATOR_EMAIL = 'rhynekomedia@gmail.com';

export function DonorWallSection({ user, authReady }: DonorWallSectionProps) {
  const isCreator = Boolean(
    user?.emailVerified && user.email === CREATOR_EMAIL,
  );

  const [shoutouts, setShoutouts] = useState<DonorShoutout[]>([]);
  const [pendingQueue, setPendingQueue] = useState<PendingDonorShoutout[]>([]);
  const [loadingWall, setLoadingWall] = useState(true);
  const [wallError, setWallError] = useState('');

  // Public contributor email form (no sign-in required)
  const [contributorName, setContributorName] = useState('');
  const [cashTagOrRef, setCashTagOrRef] = useState('');
  const [contributorNote, setContributorNote] = useState('');
  const [copied, setCopied] = useState(false);

  // Creator-only verified donor quick-add form
  const [showCreatorAdd, setShowCreatorAdd] = useState(false);
  const [adminName, setAdminName] = useState('');
  const [adminHandle, setAdminHandle] = useState('');
  const [adminNote, setAdminNote] = useState('');
  const [adminProof, setAdminProof] = useState('Verified via email');
  const [savingAdminAdd, setSavingAdminAdd] = useState(false);
  const [adminError, setAdminError] = useState('');

  useEffect(() => {
    setLoadingWall(true);
    setWallError('');
    const unsub = subscribeToDonorShoutouts(
      (items) => {
        setShoutouts(items);
        setLoadingWall(false);
      },
      (err) => {
        console.error('Donor wall error:', err);
        setWallError('Could not load verified supporters right now.');
        setLoadingWall(false);
      },
    );
    return unsub;
  }, []);

  useEffect(() => {
    if (!authReady || !isCreator) {
      setPendingQueue([]);
      return;
    }
    const unsub = subscribeToPendingDonorShoutouts(
      (items) => setPendingQueue(items),
      (err) => console.error('Pending donor queue error:', err),
    );
    return unsub;
  }, [authReady, isCreator]);

  const emailSubject = `RHYNEKO Contributor Wall — ${
    contributorName.trim() || 'Donation Proof'
  }`;
  const emailBody = [
    `Name / Social Media Handle: ${
      contributorName.trim() || '(Enter your name or @handle)'
    }`,
    `Cash App $tag or Receipt Ref: ${
      cashTagOrRef.trim() || '(Enter your $cashtag or amount)'
    }`,
    contributorNote.trim() ? `Message: ${contributorNote.trim()}` : '',
    '',
    'Please attach your Cash App screenshot/receipt so we can verify your contribution and thank you on the wall.',
  ]
    .filter((line) => line !== undefined)
    .join('\n');

  const mailtoHref = `mailto:${CREATOR_EMAIL}?subject=${encodeURIComponent(
    emailSubject,
  )}&body=${encodeURIComponent(emailBody)}`;

  async function handleCopyDetails() {
    const text = `To: ${CREATOR_EMAIL}\nSubject: ${emailSubject}\n\n${emailBody}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 3000);
    } catch {
      setCopied(false);
    }
  }

  async function handleCreatorAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!user || !isCreator) return;
    setAdminError('');
    setSavingAdminAdd(true);
    try {
      await submitDonorShoutout(
        user.uid,
        adminName,
        adminHandle,
        adminProof || 'Verified via email',
        adminNote,
        true,
      );
      setAdminName('');
      setAdminHandle('');
      setAdminNote('');
      setAdminProof('Verified via email');
      setShowCreatorAdd(false);
    } catch (err) {
      setAdminError(
        err instanceof Error ? err.message : 'Could not add contributor.',
      );
    } finally {
      setSavingAdminAdd(false);
    }
  }

  return (
    <section id="supporters" className="py-12 lg:py-16 border-t border-white/10">
      <div className="max-w-[1240px] mx-auto px-6 lg:px-10">
        <div className="mb-8">
          <p className="text-xs font-mono text-[#3B82F6] uppercase tracking-widest mb-1.5">
            Supporters
          </p>
          <h2 className="font-display font-bold text-3xl lg:text-4xl text-white tracking-tight">
            Thank You to Our Donors
          </h2>
          <p className="text-sm text-zinc-400 mt-2 max-w-[58ch]">
            No sign-in needed. If you contributed, send your name or social
            media handle with your receipt to{' '}
            <a
              href={`mailto:${CREATOR_EMAIL}`}
              className="text-white underline underline-offset-4 hover:text-[#60A5FA]"
            >
              {CREATOR_EMAIL}
            </a>{' '}
            to be thanked on the wall.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: No-sign-in email submission */}
          <div className="lg:col-span-5 bg-[#111216] border border-white/10 rounded-xl p-6 lg:p-8 space-y-4">
            <div className="flex items-center justify-between gap-2 pb-4 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <UserCheck
                  className="w-4 h-4 text-[#3B82F6]"
                  aria-hidden="true"
                />
                <h3 className="font-display font-semibold text-xl text-white">
                  Submit Your Name
                </h3>
              </div>
              <span className="text-xs font-mono text-zinc-500">
                NO SIGN-IN
              </span>
            </div>

            <div>
              <label
                htmlFor="donor-name"
                className="block text-xs font-medium text-zinc-300 mb-1.5"
              >
                Name or social media handle *
              </label>
              <input
                id="donor-name"
                type="text"
                maxLength={DONOR_NAME_MAX}
                value={contributorName}
                onChange={(e) => setContributorName(e.target.value)}
                placeholder="e.g. Jordan or IG @yourhandle"
                className="w-full h-10 px-3 text-sm bg-[#070709] border border-white/15 rounded-lg text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#2563EB]"
              />
            </div>

            <div>
              <label
                htmlFor="donor-cashtag"
                className="block text-xs font-medium text-zinc-300 mb-1.5"
              >
                Cash App $tag or amount sent (for proof)
              </label>
              <input
                id="donor-cashtag"
                type="text"
                maxLength={DONOR_HANDLE_MAX}
                value={cashTagOrRef}
                onChange={(e) => setCashTagOrRef(e.target.value)}
                placeholder="e.g. $yourtag · $10"
                className="w-full h-10 px-3 text-sm bg-[#070709] border border-white/15 rounded-lg text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#2563EB]"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="donor-note"
                  className="block text-xs font-medium text-zinc-300"
                >
                  Short message (optional)
                </label>
                <span className="text-xs font-mono text-zinc-500 tabular-nums">
                  {contributorNote.length}/{DONOR_NOTE_MAX}
                </span>
              </div>
              <input
                id="donor-note"
                type="text"
                maxLength={DONOR_NOTE_MAX}
                value={contributorNote}
                onChange={(e) => setContributorNote(e.target.value)}
                placeholder="Excited to support RHYNEKO!"
                className="w-full h-10 px-3 text-sm bg-[#070709] border border-white/15 rounded-lg text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#2563EB]"
              />
            </div>

            <div className="pt-2 space-y-2.5">
              <a
                href={mailtoHref}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-xs font-semibold bg-[#1D4ED8] text-white rounded-lg hover:bg-[#2563EB] transition-colors whitespace-nowrap"
              >
                <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Send to {CREATOR_EMAIL}</span>
              </a>

              <button
                type="button"
                onClick={handleCopyDetails}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-medium border border-white/15 text-zinc-200 rounded-lg hover:border-[#2563EB] hover:text-white transition-colors whitespace-nowrap cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check
                      className="w-3.5 h-3.5 text-[#60A5FA]"
                      aria-hidden="true"
                    />
                    <span>Copied! Paste into an email to {CREATOR_EMAIL}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copy Details for Email</span>
                  </>
                )}
              </button>

              <p className="text-[11px] text-zinc-500 text-center leading-relaxed">
                Attach your Cash App screenshot in the email so your
                contribution can be verified and posted.
              </p>
            </div>
          </div>

          {/* Right: Public Verified Contributors Wall */}
          <div className="lg:col-span-7 space-y-6">
            {isCreator && pendingQueue.length > 0 && (
              <div className="bg-[#111216] border border-[#1D4ED8]/60 rounded-xl p-6">
                <div className="flex items-center justify-between gap-4 pb-4 border-b border-white/10 mb-4">
                  <div className="flex items-center gap-2">
                    <ShieldCheck
                      className="w-4 h-4 text-[#3B82F6]"
                      aria-hidden="true"
                    />
                    <h3 className="font-display font-semibold text-lg text-white">
                      Pending Review
                    </h3>
                  </div>
                  <span className="text-xs font-mono text-[#60A5FA] tabular-nums">
                    {pendingQueue.length} waiting
                  </span>
                </div>

                <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                  {pendingQueue.map((item) => (
                    <div
                      key={item.id}
                      className="p-3.5 bg-[#070709] border border-white/10 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-white truncate">
                          {item.displayName}
                          {item.socialHandle ? (
                            <span className="text-xs font-mono text-[#60A5FA] ml-2">
                              {item.socialHandle}
                            </span>
                          ) : null}
                        </p>
                        <p className="text-xs text-zinc-300 mt-1 break-words">
                          Proof: {item.proofDetail || 'See emailed receipt'}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => approveDonorShoutout(item.id)}
                          className="px-3 py-1.5 text-xs font-semibold bg-[#1D4ED8] text-white rounded-md hover:bg-[#2563EB] transition-colors whitespace-nowrap cursor-pointer"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteDonorShoutout(item.id)}
                          className="px-3 py-1.5 text-xs font-medium border border-white/15 text-zinc-300 rounded-md hover:border-red-500/60 hover:text-red-400 transition-colors whitespace-nowrap cursor-pointer"
                        >
                          Decline
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="bg-[#111216] border border-white/10 rounded-xl p-6 lg:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/10 mb-5">
                <div className="flex items-center gap-2.5">
                  <Heart
                    className="w-4 h-4 text-[#3B82F6]"
                    aria-hidden="true"
                  />
                  <h3 className="font-display font-semibold text-xl text-white">
                    Verified Contributors
                  </h3>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-xs font-mono text-zinc-400 tabular-nums">
                    {shoutouts.length} verified
                  </span>
                  {isCreator && (
                    <button
                      type="button"
                      onClick={() => setShowCreatorAdd((v) => !v)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold bg-[#1D4ED8] text-white rounded-md hover:bg-[#2563EB] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Add Verified</span>
                    </button>
                  )}
                </div>
              </div>

              {isCreator && showCreatorAdd && (
                <form
                  onSubmit={handleCreatorAdd}
                  className="mb-5 p-4 bg-[#070709] border border-[#1D4ED8]/40 rounded-lg space-y-3"
                >
                  <p className="text-xs font-mono text-[#60A5FA]">
                    POST VERIFIED DONOR TO WALL
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      maxLength={DONOR_NAME_MAX}
                      value={adminName}
                      onChange={(e) => setAdminName(e.target.value)}
                      placeholder="Name *"
                      className="h-9 px-3 text-xs bg-[#111216] border border-white/15 rounded-md text-white focus:outline-none focus:border-[#2563EB]"
                    />
                    <input
                      type="text"
                      maxLength={DONOR_HANDLE_MAX}
                      value={adminHandle}
                      onChange={(e) => setAdminHandle(e.target.value)}
                      placeholder="Social handle (optional)"
                      className="h-9 px-3 text-xs bg-[#111216] border border-white/15 rounded-md text-white focus:outline-none focus:border-[#2563EB]"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      maxLength={DONOR_NOTE_MAX}
                      value={adminNote}
                      onChange={(e) => setAdminNote(e.target.value)}
                      placeholder="Short note (optional)"
                      className="h-9 px-3 text-xs bg-[#111216] border border-white/15 rounded-md text-white focus:outline-none focus:border-[#2563EB]"
                    />
                    <input
                      type="text"
                      required
                      maxLength={300}
                      value={adminProof}
                      onChange={(e) => setAdminProof(e.target.value)}
                      placeholder="Proof reference *"
                      className="h-9 px-3 text-xs bg-[#111216] border border-white/15 rounded-md text-white focus:outline-none focus:border-[#2563EB]"
                    />
                  </div>
                  {adminError && (
                    <p className="text-xs text-red-400">{adminError}</p>
                  )}
                  <button
                    type="submit"
                    disabled={savingAdminAdd}
                    className="w-full h-9 text-xs font-semibold bg-[#1D4ED8] text-white rounded-md hover:bg-[#2563EB] disabled:opacity-50 transition-colors cursor-pointer"
                  >
                    {savingAdminAdd ? (
                      <span className="inline-flex items-center gap-1.5">
                        <Loader2
                          className="w-3.5 h-3.5 animate-spin"
                          aria-hidden="true"
                        />
                        <span>Posting...</span>
                      </span>
                    ) : (
                      'Post Verified Donor'
                    )}
                  </button>
                </form>
              )}

              {wallError ? (
                <p className="text-sm text-red-400">{wallError}</p>
              ) : loadingWall ? (
                <p className="text-sm text-zinc-400">Loading supporters...</p>
              ) : shoutouts.length === 0 ? (
                <div className="py-8 text-center">
                  <p className="text-sm text-zinc-300 font-medium mb-1">
                    No verified contributors posted yet.
                  </p>
                  <p className="text-xs text-zinc-500">
                    Once your receipt emailed to {CREATOR_EMAIL} is confirmed,
                    your name or handle appears here.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 max-h-[420px] overflow-y-auto pr-1">
                  {shoutouts.map((item) => {
                    const canRemove = Boolean(
                      user && (user.uid === item.ownerUid || isCreator),
                    );
                    return (
                      <article
                        key={item.id}
                        className="bg-[#070709] border border-white/10 rounded-lg p-4 flex flex-col justify-between gap-2"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <p className="font-display font-semibold text-base text-white truncate">
                              {item.displayName}
                            </p>
                            {canRemove && (
                              <button
                                type="button"
                                onClick={() => deleteDonorShoutout(item.id)}
                                aria-label={`Remove ${item.displayName}`}
                                className="text-zinc-500 hover:text-red-400 transition-colors cursor-pointer shrink-0"
                              >
                                <Trash2
                                  className="w-3.5 h-3.5"
                                  aria-hidden="true"
                                />
                              </button>
                            )}
                          </div>

                          {item.socialHandle && (
                            <p className="text-xs font-mono text-[#60A5FA] truncate mt-0.5">
                              {item.socialHandle}
                            </p>
                          )}

                          {item.note && (
                            <p className="text-xs text-zinc-300 leading-relaxed mt-2 break-words">
                              “{item.note}”
                            </p>
                          )}
                        </div>

                        <p className="text-[11px] text-zinc-500 pt-2 border-t border-white/10">
                          Verified contributor · Thank you
                        </p>
                      </article>
                    );
                  })}
                </div>
              )}

            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
