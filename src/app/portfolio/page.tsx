import PortfolioView from "@/components/portfolio/PortfolioView";

export default function PortfolioPage() {
    return (
        <div className="container mx-auto max-w-7xl p-4 md:p-8">
            <div className="mb-6">
                <h1 className="text-3xl font-bold tracking-tight">My Portfolio</h1>
                <p className="text-muted-foreground">Track your investments and performance.</p>
            </div>
            <PortfolioView />
        </div>
    );
}
