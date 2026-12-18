/** Squelette de chargement affiché pendant le rendu serveur du dashboard. */
export function DashboardSkeleton() {
    return (
        <div className="mx-auto max-w-7xl animate-pulse space-y-4 px-3 py-5 sm:space-y-6 sm:px-6 sm:py-6 lg:px-8 lg:py-8">
            <div className="h-32 rounded-2xl bg-slate-200 sm:h-40 sm:rounded-3xl lg:h-48 dark:bg-slate-800" />
            <div className="grid gap-3 sm:gap-4 md:grid-cols-2 lg:gap-5">
                <div className="h-36 rounded-2xl bg-slate-200 sm:h-44 dark:bg-slate-800" />
                <div className="h-36 rounded-2xl bg-slate-200 sm:h-44 dark:bg-slate-800" />
            </div>
            <div className="h-80 rounded-2xl bg-slate-200 sm:h-96 dark:bg-slate-800" />
        </div>
    );
}