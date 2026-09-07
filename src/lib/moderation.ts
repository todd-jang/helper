const BLOCKED_PATTERNS: RegExp[] = [
  /(씨발|시발|병신|좆|존나|개새끼|미친|느금마|ㅅㅂ|ㅂㅅ|ㄱㅅㄲ)/i,
  /(fuck|shit|bitch|asshole|dick|bastard)/i,
];

const SPAM_THRESHOLD_MS = 1_000;
const VIOLATION_LIMIT = 3;

type Violation = {
  userId: string;
  count: number;
  lastViolationAt: number;
  blockedAt: number | null;
};

const violations = new Map<string, Violation>();

export function containsBlockedContent(text: string): boolean {
  return BLOCKED_PATTERNS.some((pattern) => pattern.test(text));
}

export function checkAndGetViolation(userId: string, text: string): Violation {
  const now = Date.now();
  const current = violations.get(userId) ?? {
    userId,
    count: 0,
    lastViolationAt: 0,
    blockedAt: null,
  };

  if (current.blockedAt) return current;

  const hit = containsBlockedContent(text);
  const isSpam = now - current.lastViolationAt < SPAM_THRESHOLD_MS;

  if (hit || isSpam) {
    current.count += 1;
    current.lastViolationAt = now;

    if (current.count >= VIOLATION_LIMIT) {
      current.blockedAt = now;
    }
    violations.set(userId, current);
  }

  return current;
}

export function isBlocked(userId: string): boolean {
  const v = violations.get(userId);
  return v?.blockedAt != null;
}

export function isSpamMessage(userId: string, now = Date.now()): boolean {
  const v = violations.get(userId);
  return v != null && now - v.lastViolationAt < SPAM_THRESHOLD_MS;
}

export function resetViolations(userId: string): void {
  violations.delete(userId);
}