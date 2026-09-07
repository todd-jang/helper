import { AlertTriangle } from 'lucide-react';

interface WarningBannerProps {
  message?: string;
}

export default function WarningBanner({ message }: WarningBannerProps) {
  return (
    <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
      <AlertTriangle className="text-amber-500 flex-shrink-0 mt-0.5" size={20} />
      <div>
        <p className="text-sm font-medium text-amber-800">
          {message || '이 정보는 인증된 회원에게만 공개됩니다'}
        </p>
        <p className="text-xs text-amber-600 mt-1">
          회원가입 후 인증을 완료하면 상세 정보를 확인할 수 있습니다.
        </p>
      </div>
    </div>
  );
}