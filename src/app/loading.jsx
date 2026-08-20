import CourierLoader from '@/components/CourierLoader';

export default function RootLoading() {
  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-white/70 backdrop-blur-xl">
      <div className="glass-card max-w-sm rounded-[32px] p-8 shadow-2xl border border-black/[0.03] bg-white/95">
        <CourierLoader 
          visible={true} 
          fullScreen={false} 
          size="lg" 
        />
      </div>
    </div>
  );
}
