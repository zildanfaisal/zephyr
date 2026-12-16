type LoginAttempt = {
  count: number;
  resetAt: number;
};

const maxAttempts = 5;
const windowMs = 15 * 60 * 1000;
const maxTrackedEmails = 1000;

const globalForLoginAttempts = globalThis as typeof globalThis & {
  loginAttempts?: Map<string, LoginAttempt>;
};

const loginAttempts =
  globalForLoginAttempts.loginAttempts ?? new Map<string, LoginAttempt>();

globalForLoginAttempts.loginAttempts = loginAttempts;

function removeExpiredAttempts(now: number): void {
  for (const [email, attempt] of loginAttempts) {
    if (attempt.resetAt <= now) {
      loginAttempts.delete(email);
    }
  }
}

export function registerLoginAttempt(email: string): boolean {
  const now = Date.now();
  removeExpiredAttempts(now);

  const currentAttempt = loginAttempts.get(email);

  if (!currentAttempt && loginAttempts.size >= maxTrackedEmails) {
    return false;
  }

  if (currentAttempt && currentAttempt.count >= maxAttempts) {
    return false;
  }

  loginAttempts.set(email, {
    count: (currentAttempt?.count ?? 0) + 1,
    resetAt: currentAttempt?.resetAt ?? now + windowMs,
  });

  return true;
}

export function clearLoginAttempts(email: string): void {
  loginAttempts.delete(email);
}
