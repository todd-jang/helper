import { createHash } from 'node:crypto';
import { getServerSession, type NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import { orm } from '@/prisma/db';

export function hashPassword(password: string): string {
  return createHash('sha256').update(password).digest('hex');
}

/**
 * Normalizes a phone number into E.164 format when a countryCode is provided
 * or when the input starts with '+'. Falls back to Korean dashed format for
 * legacy local numbers (e.g. 010-0000-0000).
 */
export function normalizePhone(phone: string, countryCode?: string): string {
  const trimmed = phone.trim();
  if (trimmed.startsWith('+')) {
    return '+' + trimmed.replace(/\D/g, '');
  }

  const digits = trimmed.replace(/\D/g, '');
  if (countryCode) {
    const cc = countryCode.replace(/\D/g, '');
    const national = cc === '82' && digits.startsWith('0') ? digits.slice(1) : digits;
    return `+${cc}${national}`;
  }

  if (digits.length === 11 && digits.startsWith('010')) {
    return `${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7)}`;
  }
  return trimmed;
}

/**
 * Returns candidate phone representations so legacy seeded Korean numbers
 * (010-0000-0000) and E.164 (+821000000000) both resolve during login/lookup.
 */
export function getPhoneLookupCandidates(phone: string, countryCode?: string): string[] {
  const primary = normalizePhone(phone, countryCode);
  const candidates = new Set<string>([primary]);

  if (primary.startsWith('+82') && primary.length === 13) {
    const local = '0' + primary.slice(3);
    candidates.add(`${local.slice(0, 3)}-${local.slice(3, 7)}-${local.slice(7)}`);
  } else if (/^010-\d{4}-\d{4}$/.test(primary)) {
    candidates.add('+82' + primary.replace(/-/g, '').slice(1));
  }

  return [...candidates];
}

export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET ?? 'helper-match-dev-secret-change-in-prod',
  providers: [
    CredentialsProvider({
      name: 'Phone',
      credentials: {
        phone: { label: 'Phone', type: 'text' },
        countryCode: { label: 'Country Code', type: 'text' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.phone || !credentials?.password) {
          return null;
        }
        const candidates = getPhoneLookupCandidates(credentials.phone, credentials.countryCode);

        for (const candidate of candidates) {
          const blockedPhone = await orm.BlockedPhone.where({ phone: candidate }).first();
          if (blockedPhone) {
            throw new Error('영구 차단된 전화번호입니다.');
          }
        }

        let user = null;
        for (const candidate of candidates) {
          user = await orm.User.where({ phone: candidate }).first();
          if (user) break;
        }

        if (!user) {
          return null;
        }
        if (user.isBlocked) {
          throw new Error(user.blockReason ?? '이용이 정지된 계정입니다.');
        }
        if (user.passwordHash && user.passwordHash !== hashPassword(credentials.password)) {
          return null;
        }

        return {
          id: String(user.id),
          name: user.name,
          email: user.email ?? undefined,
          phone: user.phone,
          membershipType: user.membershipType,
          isPhoneVerified: user.isPhoneVerified,
        };
      },
    }),
  ],
  session: { strategy: 'jwt' },
  pages: { signIn: '/auth/login' },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.phone = (user as { phone?: string }).phone;
        token.membershipType = (user as { membershipType?: string }).membershipType;
        token.isPhoneVerified = (user as { isPhoneVerified?: boolean }).isPhoneVerified;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as { id?: string }).id = token.id as string;
        (session.user as { phone?: string }).phone = token.phone as string;
        (session.user as { membershipType?: string }).membershipType = token.membershipType as string;
        (session.user as { isPhoneVerified?: boolean }).isPhoneVerified = token.isPhoneVerified as boolean;
      }
      return session;
    },
  },
};

export async function getCurrentUser() {
  const session = await getServerSession(authOptions);
  const idStr = (session?.user as { id?: string } | undefined)?.id;
  if (!idStr) return null;
  const id = Number(idStr);
  if (!Number.isFinite(id)) return null;
  return orm.User.where({ id }).first();
}
