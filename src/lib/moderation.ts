import { orm } from '@/prisma/db';

const BLOCKED_PATTERNS: RegExp[] = [
  /(씨발|시발|병신|좆|존나|개새끼|미친|느금마|ㅅㅂ|ㅂㅅ|ㄱㅅㄲ)/i,
  /(fuck|shit|bitch|asshole|dick|bastard|kill yourself)/i,
  /(くそ|死ね|ばか|きえろ)/i,
  /(puta|mierda|gilipollas)/i,
];

async function checkOpenAiModeration(text: string): Promise<boolean> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return false;

  try {
    const res = await fetch('https://api.openai.com/v1/moderations', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ model: 'omni-moderation-latest', input: text }),
    });
    if (!res.ok) return false;
    const data = await res.json();
    return Boolean(data?.results?.[0]?.flagged);
  } catch {
    return false;
  }
}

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

export async function moderateAndRecordMessage(userId: number, text: string): Promise<{
  allowed: boolean;
  blocked: boolean;
  warningCount: number;
  reason?: string;
}> {
  const user = await orm.User.where({ id: userId }).first();
  if (!user) {
    return { allowed: false, blocked: true, warningCount: 0, reason: '사용자를 찾을 수 없습니다.' };
  }
  if (user.isBlocked) {
    return {
      allowed: false,
      blocked: true,
      warningCount: user.warningCount,
      reason: user.blockReason ?? '영구 차단된 계정입니다.',
    };
  }

  const hasProfanity = containsBlockedContent(text) || (await checkOpenAiModeration(text));
  if (!hasProfanity) {
    return { allowed: true, blocked: false, warningCount: user.warningCount };
  }

  const nextWarningCount = user.warningCount + 1;
  const shouldBlock = nextWarningCount >= VIOLATION_LIMIT;
  const blockReason = shouldBlock
    ? '불량/폭력 언어 반복 사용으로 자동 영구 차단되었습니다.'
    : '부적절한 언어 사용이 감지되었습니다.';

  await orm.User.where({ id: userId }).update({
    warningCount: nextWarningCount,
    riskLevel: shouldBlock ? 'HIGH' : nextWarningCount >= 2 ? 'HIGH' : 'MEDIUM',
    ...(shouldBlock
      ? {
          isBlocked: true,
          blockedAt: new Date().toISOString(),
          blockReason,
        }
      : {}),
  });

  if (shouldBlock) {
    const existingPhoneBlock = await orm.BlockedPhone.where({ phone: user.phone }).first();
    if (!existingPhoneBlock) {
      await orm.BlockedPhone.create({
        phone: user.phone,
        reason: blockReason,
      });
    }
  }

  return {
    allowed: false,
    blocked: shouldBlock,
    warningCount: nextWarningCount,
    reason: blockReason,
  };
}
