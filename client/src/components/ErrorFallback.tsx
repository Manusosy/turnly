import { Button } from "@/components/ui/button";
import { AlertTriangle, RefreshCcw, Home } from "lucide-react";

interface ErrorFallbackProps {
    error: Error;
    resetErrorBoundary: () => void;
}

export function ErrorFallback({ error, resetErrorBoundary }: ErrorFallbackProps) {
    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
            <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center space-y-6">
                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto">
                    <AlertTriangle className="w-8 h-8 text-red-600" />
                </div>

                <div className="space-y-2">
                    <h2 className="text-2xl font-bold text-slate-900">Something went wrong</h2>
                    <p className="text-slate-500">
                        We apologize for the inconvenience. An unexpected error has occurred.
                    </p>
                </div>

                <div className="bg-red-50 border border-red-100 rounded-lg p-4 text-left overflow-auto max-h-40">
                    <p className="text-sm font-mono text-red-800 break-words">
                        {error.message || "Unknown error occurred"}
                    </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                    <Button
                        onClick={resetErrorBoundary}
                        className="flex-1 bg-emerald-600 hover:bg-emerald-700"
                    >
                        <RefreshCcw className="w-4 h-4 mr-2" />
                        Try Again
                    </Button>
                    <Button
                        variant="outline"
                        onClick={() => window.location.href = '/chama-dash'}
                        className="flex-1"
                    >
                        <Home className="w-4 h-4 mr-2" />
                        Dashboard
                    </Button>
                </div>
            </div>
        </div>
    );
}
