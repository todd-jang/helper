import { Badge } from "@/components/Badge";
import { RatingStars } from "@/components/RatingStars";
import { ArrowLeft, Phone, MessageCircle, Clock, MapPin } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { orm } from "@/prisma/db";

export const dynamic = "force-dynamic";

export default async function HelperDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const helperId = Number(id);
  if (!Number.isFinite(helperId)) notFound();

  const profile = await orm.HelperProfile
    .where({ id: helperId })
    .include("user", (u) =>
      u.select("id", "name", "phone", "isPhoneVerified", "membershipType"),
    )
    .first();

  if (!profile) notFound();

  const reviews = await orm.Review
    .where({ targetId: profile.userId, itemType: "HELPER" })
    .include("author", (a) => a.select("id", "name"))
    .orderBy((r) => r.createdAt.desc())
    .all();

  const badge = profile.isElderly
    ? ("senior" as const)
    : profile.user.membershipType === "PREMIUM"
      ? ("premium" as const)
      : profile.user.isPhoneVerified
        ? ("verified" as const)
        : ("new" as const);

  const certifications = JSON.parse(profile.certificationsJson) as string[];
  const availableDays = JSON.parse(profile.availableDaysJson) as string[];

  return (
    <div className="min-h-screen bg-white pb-24">
      {/* Header */}
      <div className="sticky top-0 bg-white border-b px-4 py-3 flex items-center gap-3">
        <Link href="/helpers" className="p-1">
          <ArrowLeft size={24} />
        </Link>
        <h1 className="font-bold">헬퍼 프로필</h1>
      </div>

      {/* Profile Header */}
      <div className="px-4 py-6 text-center border-b">
        <div className="w-24 h-24 bg-gray-200 rounded-full mx-auto mb-4 flex items-center justify-center">
          <span className="text-gray-500 text-3xl font-medium">{profile.user.name[0]}</span>
        </div>
        <div className="flex items-center justify-center gap-2 mb-2">
          <h2 className="text-xl font-bold">{profile.user.name}</h2>
          <Badge type={badge} size="md" />
        </div>
        <p className="text-gray-500 mb-3">{profile.category} 전문 · {profile.location}</p>
        <RatingStars rating={profile.rating} count={profile.reviewCount} size="md" />
      </div>

      {/* Bio */}
      <div className="px-4 py-4 border-b">
        <h3 className="font-medium mb-2">자기소개</h3>
        <p className="text-gray-600 text-sm leading-relaxed">{profile.bio}</p>
      </div>

      {/* Info */}
      <div className="px-4 py-4 border-b">
        <div className="grid grid-cols-2 gap-4">
          <div className="flex items-center gap-2 text-sm">
            <Clock size={16} className="text-gray-400" />
            <span>{profile.availableHours ?? "09:00-18:00"}</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <MapPin size={16} className="text-gray-400" />
            <span>{profile.address ?? profile.location}</span>
          </div>
        </div>
        {availableDays.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {availableDays.map((day) => (
              <span key={day} className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-xs">
                {day}
              </span>
            ))}
          </div>
        )}
        {certifications.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {certifications.map((cert) => (
              <span key={cert} className="px-2.5 py-1 bg-blue-50 text-blue-600 rounded-full text-xs font-medium">
                {cert}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Reviews */}
      <div className="px-4 py-4">
        <h3 className="font-medium mb-3">후기 ({reviews.length})</h3>
        {reviews.length === 0 ? (
          <p className="text-sm text-gray-400">아직 등록된 후기가 없습니다.</p>
        ) : (
          <div className="space-y-3">
            {reviews.map((rev) => (
              <div key={rev.id} className="p-3 bg-gray-50 rounded-xl">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium">{rev.author.name}</span>
                  <span className="text-xs text-amber-500">★ {rev.rating}.0</span>
                </div>
                {rev.content && <p className="text-sm text-gray-600">{rev.content}</p>}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Bottom CTA */}
      <div className="fixed bottom-16 left-0 right-0 bg-white border-t px-4 py-3 flex items-center justify-between max-w-lg mx-auto">
        <div>
          <p className="text-xs text-gray-400">시간당 요금</p>
          <p className="text-lg font-bold text-blue-600">₩{profile.price.toLocaleString()}</p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/community"
            className="px-4 py-2.5 bg-gray-100 text-gray-700 rounded-xl text-sm font-medium flex items-center gap-1.5"
          >
            <MessageCircle size={16} />
            커뮤니티
          </Link>
          <a
            href={`tel:${profile.user.phone}`}
            className="px-5 py-2.5 bg-blue-500 text-white rounded-xl text-sm font-medium flex items-center gap-1.5"
          >
            <Phone size={16} />
            연락하기
          </a>
        </div>
      </div>
    </div>
  );
}
