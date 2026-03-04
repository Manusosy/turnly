import { Construction } from "lucide-react";

interface AdminPagePlaceholderProps {
    title: string;
    description: string;
}

export function AdminPagePlaceholder({ title, description }: AdminPagePlaceholderProps) {
    return (
        <div className="flex flex-col items-center justify-center h-[60vh] text-center space-y-4">
            <div className="bg-slate-50 p-4 rounded-full">
                <Construction className="h-12 w-12 text-slate-300" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900">{title}</h2>
            <p className="text-slate-500 max-w-md">{description}</p>
        </div>
    );
}
