import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  initGoogleAuth,
  signInWithGoogleForSlides,
  signOutGoogle,
  type AuthSession,
} from '../services/googleAuth';
import { exportDeckToGoogleSlides, type ExportResult } from '../services/googleSlidesExport';
import { SLIDES } from '../slides';
import { useSlideStore } from '../store/slideStore';

export function GoogleSlidesModal() {
  const isOpen = useSlideStore((s) => s.slidesModalOpen);
  const setOpen = useSlideStore((s) => s.setSlidesModalOpen);

  const [session, setSession] = useState<AuthSession | null>(null);
  const [signingIn, setSigningIn] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [result, setResult] = useState<ExportResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsub = initGoogleAuth(
      (s) => setSession(s),
      () => setSession(null),
    );
    return unsub;
  }, []);

  if (!isOpen) return null;

  const handleSignIn = async () => {
    setSigningIn(true);
    setError(null);
    try {
      const nextSession = await signInWithGoogleForSlides();
      setSession(nextSession);
    } catch {
      setError('Sign-in was cancelled or blocked. Allow pop-ups and try again.');
    } finally {
      setSigningIn(false);
    }
  };

  const handleExport = async () => {
    if (!session) return;
    setConfirming(false);
    setExporting(true);
    setError(null);
    setResult(null);
    try {
      const exported = await exportDeckToGoogleSlides(session.accessToken, SLIDES);
      setResult(exported);
    } catch (err) {
      if (err instanceof Error && err.message === 'AUTH_EXPIRED') {
        await signOutGoogle();
        setSession(null);
        setError('Your Google session expired. Please sign in again.');
      } else {
        setError(err instanceof Error ? err.message : 'Failed to create Google Slides deck.');
      }
    } finally {
      setExporting(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="slides-modal-title"
      onClick={() => setOpen(false)}
    >
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 id="slides-modal-title" className="modal-title">
            Export to Google Slides
          </h2>
          <button
            type="button"
            className="chrome-icon-btn"
            aria-label="Close Google Slides dialog"
            onClick={() => setOpen(false)}
          >
            <X size={15} aria-hidden="true" />
          </button>
        </div>

        <p className="modal-copy">
          This 3D presentation runs offline during class. Optionally sign in with Google to create a
          12-slide Google Slides backup copy containing all titles, bullet points, and equations.
        </p>

        {!session ? (
          <div>
            <button
              type="button"
              className="gsi-material-button"
              disabled={signingIn}
              onClick={() => void handleSignIn()}
            >
              <span className="gsi-material-button-icon" aria-hidden="true">
                <svg viewBox="0 0 48 48" width="18" height="18">
                  <path
                    fill="#EA4335"
                    d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                  />
                  <path
                    fill="#4285F4"
                    d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                  />
                  <path
                    fill="#34A853"
                    d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                  />
                </svg>
              </span>
              <span>{signingIn ? 'Signing in...' : 'Sign in with Google'}</span>
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            <div className="modal-status">
              Signed in as <strong>{session.user.email ?? session.user.displayName}</strong>
            </div>

            {confirming ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                <p className="modal-copy">
                  Create a new 12-slide presentation titled &ldquo;Ozone (O₃) — Unit 9.3&rdquo; in
                  your Google Slides account?
                </p>
                <div className="control-row">
                  <button
                    type="button"
                    className="action-chip action-chip--active"
                    onClick={() => void handleExport()}
                  >
                    Confirm create deck
                  </button>
                  <button
                    type="button"
                    className="action-chip"
                    onClick={() => setConfirming(false)}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="control-row">
                <button
                  type="button"
                  className="action-chip action-chip--active"
                  disabled={exporting}
                  onClick={() => setConfirming(true)}
                >
                  {exporting ? 'Creating presentation...' : 'Create 12-slide Google deck'}
                </button>
                <button
                  type="button"
                  className="action-chip"
                  onClick={() => {
                    void signOutGoogle().then(() => setSession(null));
                  }}
                >
                  Sign out
                </button>
              </div>
            )}
          </div>
        )}

        {error && <div className="modal-status modal-status--error">{error}</div>}

        {result && (
          <div className="modal-status">
            Deck created.{' '}
            <a className="modal-link" href={result.url} target="_blank" rel="noreferrer">
              Open in Google Slides
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
