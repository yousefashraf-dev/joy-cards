"use client";

import styles from "./Birthday.module.css";
import { MiniEnvelopeArt } from "./BirthdayArt";

interface BirthdayLockScreenProps {
  password: string;
  onPasswordChange: (value: string) => void;
  error: string;
  shake: boolean;
  onSubmit: () => void;
}

export default function BirthdayLockScreen({
  password,
  onPasswordChange,
  error,
  shake,
  onSubmit,
}: BirthdayLockScreenProps) {
  return (
    <div className={`bday-root ${styles.root}`} dir="ltr">
      <div className={styles.content}>
        <div className={styles.lockScreen}>
          <div className={`${styles.lockInner} ${styles.pageEnter}`}>
            <MiniEnvelopeArt className={styles.miniEnvelope} />
            <p className={styles.kicker}>A LITTLE SOMETHING</p>
            <h1 className={styles.scriptTitle}>just for you</h1>
            <span className={styles.lockDivider} aria-hidden="true" />
            <label htmlFor="bday-password" className="sr-only">
              Password
            </label>
            <input
              id="bday-password"
              type="password"
              value={password}
              onChange={(e) => onPasswordChange(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && onSubmit()}
              placeholder="••••"
              autoFocus
              autoComplete="off"
              aria-label="Password"
              className={`${styles.passwordInput} ${shake ? styles.shake : ""}`}
            />
            {error && (
              <p className={styles.error} role="alert">
                {error}
              </p>
            )}
            <button type="button" onClick={onSubmit} className={styles.unlockBtn}>
              UNLOCK
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
