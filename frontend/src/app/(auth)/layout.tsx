export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-dark flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="text-5xl mb-3 animate-float">✨</div>
          <h1 className="text-4xl font-bold gradient-text">Spark</h1>
          <p className="text-white/50 mt-1 text-sm">Find your spark</p>
        </div>
        {children}
      </div>
    </div>
  );
}
